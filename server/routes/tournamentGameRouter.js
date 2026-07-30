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


async function recordMatchOutcome(userId, difficulty, state) {
    await executeRun(`
        INSERT OR IGNORE INTO user_statistics (user_id, difficulty, matches_played, matches_won, matches_lost)
        VALUES (?, ?, 0, 0, 0)
    `, [userId, difficulty]);

    if (state === 'WON') {
        await executeRun(`
            UPDATE user_statistics
            SET matches_played = matches_played + 1, matches_won = matches_won + 1
            WHERE user_id = ? AND difficulty = ?
        `, [userId, difficulty]);
    } else {
        await executeRun(`
            UPDATE user_statistics
            SET matches_played = matches_played + 1, matches_lost = matches_lost + 1
            WHERE user_id = ? AND difficulty = ?
        `, [userId, difficulty]);
    }
}


router.post('/api/tournament/create', async (req, res) => {
    if (!req.isAuthenticated()) {
        return res.status(401).json({ error: 'You must be logged in to create a tournament.' });
    }

    const { difficulty } = req.body;
    const settings = getGameSettings(difficulty);

    if (!settings) {
        return res.status(400).json({ error: 'Invalid difficulty level.' });
    }

    const { N, torpedoes, shipSizes } = settings;
    const tournamentCode = `TOUR-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

    try {
        const layout = generateRandomLayout(N, shipSizes);

        await executeRun(`
            INSERT INTO tournaments (code, difficulty, grid_size, ship_layout)
            VALUES (?, ?, ?, ?)
        `, [tournamentCode, difficulty, N, JSON.stringify(layout)]);

        const result = await executeRun(`
            INSERT INTO matches (user_id, tournament_code, difficulty, grid_size, torpedoes_remaining, game_status, secret_ships, shots_fired)
            VALUES (?, ?, ?, ?, ?, 'ACTIVE', ?, '[]')
        `, [
            req.user.id,
            tournamentCode,
            difficulty,
            N,
            torpedoes,
            JSON.stringify(layout)
        ]);

        return res.json({
            tournamentCode,
            matchId: result.id,
            gridSize: N,
            torpedoesRemaining: torpedoes,
            shipSizes
        });
    } catch (error) {
        console.error('Tournament creation failure:', error.message);
        return res.status(500).json({ error: 'Failed to create tournament.' });
    }
});


router.post('/api/tournament/join', async (req, res) => {
    if (!req.isAuthenticated()) {
        return res.status(401).json({ error: 'You must be logged in to join a tournament.' });
    }

    const code = req.body.code?.trim().toUpperCase();

    if (!code) {
        return res.status(400).json({ error: 'Tournament code is required.' });
    }

    try {
        const rooms = await executeQuery(
            'SELECT * FROM tournaments WHERE code = ?',
            [code]
        );

        if (rooms.length === 0) {
            return res.status(404).json({ error: 'Invalid tournament code.' });
        }

        const room = rooms[0];
        const settings = getGameSettings(room.difficulty);

        if (!settings) {
            return res.status(500).json({ error: 'Tournament difficulty is not valid.' });
        }

        const parsedShips = JSON.parse(room.ship_layout);
        const shipSizes = parsedShips.map(ship => ship.size);

        const result = await executeRun(`
            INSERT INTO matches (user_id, tournament_code, difficulty, grid_size, torpedoes_remaining, game_status, secret_ships, shots_fired)
            VALUES (?, ?, ?, ?, ?, 'ACTIVE', ?, '[]')
        `, [
            req.user.id,
            room.code,
            room.difficulty,
            room.grid_size,
            settings.torpedoes,
            room.ship_layout
        ]);

        return res.json({
            tournamentCode: room.code,
            matchId: result.id,
            gridSize: room.grid_size,
            torpedoesRemaining: settings.torpedoes,
            shipSizes
        });
    } catch (error) {
        console.error('Tournament join failure:', error.message);
        return res.status(500).json({ error: 'Failed to join tournament.' });
    }
});


router.post('/api/tournament/game/:id/torpedoes', async (req, res) => {
    if (!req.isAuthenticated()) {
        return res.status(401).json({ error: 'Authentication missing.' });
    }

    const matchId = Number(req.params.id);
    const { x, y } = req.body;

    if (!Number.isInteger(matchId)) {
        return res.status(400).json({ error: 'Invalid match id.' });
    }

    try {
        const rows = await executeQuery(
            'SELECT * FROM matches WHERE id = ? AND user_id = ?',
            [matchId, req.user.id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ error: 'Tournament match not found.' });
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

        await executeRun(`
            UPDATE matches
            SET torpedoes_remaining = ?, secret_ships = ?, shots_fired = ?, game_status = ?
            WHERE id = ?
        `, [
            ammo,
            JSON.stringify(secretShips),
            JSON.stringify(shotsFired),
            newStatus,
            matchId
        ]);

        if (newStatus !== 'ACTIVE') {
            await recordMatchOutcome(req.user.id, match.difficulty, newStatus);
        }

        const responsePayload = {
            outcome: shotOutcome,
            torpedoesRemaining: ammo,
            gameStatus: newStatus
        };


        if (newStatus !== 'ACTIVE') {
            responsePayload.secretShips = secretShips;
        }

        return res.json(responsePayload);
    } catch (error) {
        console.error('Error in tournament torpedo route:', error.message);
        return res.status(500).json({ error: 'Internal error executing tournament shot.' });
    }
});

export default router;