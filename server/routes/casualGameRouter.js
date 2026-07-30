import express from 'express';
import { executeRun, executeQuery } from '../databaseConnection.js';
import { generateRandomLayout } from '../battleshipGridBuilder.js';

const router = express.Router();

function getGameSettings(difficulty) {
    if (difficulty === 'Easy') {
        return {
            N: 5,
            torpedoes: 10,
            shipSizes: [4, 3, 2, 2]
        };
    }

    if (difficulty === 'Intermediate') {
        return {
            N: 10,
            torpedoes: 30,
            shipSizes: [5, 4, 3, 3, 2, 2, 2]
        };
    }

    if (difficulty === 'Hard') {
        return {
            N: 15,
            torpedoes: 50,
            shipSizes: [5, 5, 4, 4, 3, 3, 3, 2, 2, 2, 2, 2]
        };
    }

    return null;
}

router.post('/api/casual/game', async (req, res) => {
    if (req.isAuthenticated()) {
        return res.status(403).json({ error: 'Logged-in users cannot play casual matches.' });
    }

    const { difficulty } = req.body;
    const settings = getGameSettings(difficulty);

    if (!settings) {
        return res.status(400).json({ error: 'Invalid difficulty level.' });
    }

    const { N, torpedoes, shipSizes } = settings;

    try {
        const layout = generateRandomLayout(N, shipSizes);

        const sql = `
            INSERT INTO matches (user_id, tournament_code, difficulty, grid_size, torpedoes_remaining, game_status, secret_ships, shots_fired)
            VALUES (NULL, NULL, ?, ?, ?, 'ACTIVE', ?, '[]')
        `;

        const result = await executeRun(sql, [
            difficulty,
            N,
            torpedoes,
            JSON.stringify(layout)
        ]);

        return res.json({
            matchId: result.id,
            gridSize: N,
            torpedoesRemaining: torpedoes,
            shipSizes
        });
    } catch (error) {
        console.error('Error starting casual game:', error.message);
        return res.status(500).json({ error: 'Failed to start casual game.' });
    }
});

router.post('/api/casual/game/:id/torpedoes', async (req, res) => {
    const matchId = Number(req.params.id);
    const { x, y } = req.body;

    if (!Number.isInteger(matchId)) {
        return res.status(400).json({ error: 'Invalid match id.' });
    }

    try {
        const rows = await executeQuery(
            'SELECT * FROM matches WHERE id = ? AND user_id IS NULL',
            [matchId]
        );

        if (rows.length === 0) {
            return res.status(404).json({ error: 'Anonymous game not found.' });
        }

        const match = rows[0];

        if (match.game_status !== 'ACTIVE') {
            return res.status(400).json({ error: 'This match has already finished.' });
        }

        if (
            !Number.isInteger(x) ||
            !Number.isInteger(y) ||
            x < 0 ||
            y < 0 ||
            x >= match.grid_size ||
            y >= match.grid_size
        ) {
            return res.status(400).json({ error: 'Invalid cell coordinates.' });
        }

        const secretShips = JSON.parse(match.secret_ships);
        const shotsFired = JSON.parse(match.shots_fired);
        let ammo = match.torpedoes_remaining;

        const alreadyShot = shotsFired.some(
            shot => shot.x === x && shot.y === y
        );

        if (alreadyShot) {
            return res.status(400).json({ error: 'This cell was already selected.' });
        }

        let shotOutcome = 'water';
        let targetShip = null;

        for (const ship of secretShips) {
            for (const cell of ship.coordinates) {
                if (cell.x === x && cell.y === y) {
                    cell.hit = true;
                    shotOutcome = 'hit';
                    targetShip = ship;
                    break;
                }
            }
        }

        if (shotOutcome === 'water') {
            ammo -= 1;
        } else if (targetShip) {
            const isSunk = targetShip.coordinates.every(cell => cell.hit === true);

            if (isSunk) {
                targetShip.sunk = true;
                shotOutcome = 'hit and sunk';
            }
        }

        shotsFired.push({ x, y, outcome: shotOutcome });

        let newStatus = 'ACTIVE';
        const allShipsSunk = secretShips.every(ship => ship.sunk === true);

        if (allShipsSunk) {
            newStatus = 'WON';
        } else if (ammo <= 0) {
            newStatus = 'LOST';
        }

        const updateSql = `
            UPDATE matches
            SET torpedoes_remaining = ?, secret_ships = ?, shots_fired = ?, game_status = ?
            WHERE id = ?
        `;

        await executeRun(updateSql, [
            ammo,
            JSON.stringify(secretShips),
            JSON.stringify(shotsFired),
            newStatus,
            matchId
        ]);

        const responsePayload = {
            outcome: shotOutcome,
            torpedoesRemaining: ammo,
            gameStatus: newStatus
        };

        if (newStatus !== 'ACTIVE') {
            responsePayload.secretShips = secretShips;

            await executeRun(
                'DELETE FROM matches WHERE id = ? AND user_id IS NULL',
                [matchId]
            );
        }

        return res.json(responsePayload);
    } catch (error) {
        console.error('Error handling torpedo shot:', error.message);
        return res.status(500).json({ error: 'Internal error executing torpedo attack.' });
    }
});

export default router;