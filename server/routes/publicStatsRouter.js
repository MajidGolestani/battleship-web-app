import express from 'express';
import { executeQuery } from '../databaseConnection.js';

const router = express.Router();

router.get('/api/stats', async (req, res) => {
    const sql = `
        SELECT
            users.username AS username,
            user_statistics.difficulty AS difficulty,
            user_statistics.matches_played AS totalPlayed,
            user_statistics.matches_won AS totalWon,
            user_statistics.matches_lost AS totalLost
        FROM user_statistics
        JOIN users ON users.id = user_statistics.user_id
        ORDER BY users.username, user_statistics.difficulty
    `;

    try {
        const rows = await executeQuery(sql);

        const statistics = rows.map(row => {
            const winRate = row.totalPlayed > 0
                ? ((row.totalWon / row.totalPlayed) * 100).toFixed(1)
                : '0.0';

            return {
                username: row.username,
                difficulty: row.difficulty,
                played: row.totalPlayed,
                won: row.totalWon,
                lost: row.totalLost,
                winPercentage: `${winRate}%`
            };
        });

        return res.json(statistics);
    } catch (error) {
        console.error('Error fetching statistics:', error.message);
        return res.status(500).json({ error: 'Failed to retrieve scoreboard data.' });
    }
});

export default router;