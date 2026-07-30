import { useState, useEffect } from 'react';
import { apiGateway } from '../apiGateway.js';

export default function ScoreboardView() {
    const [stats, setStats] = useState([]);
    const [errorMsg, setErrorMsg] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        apiGateway.fetchGlobalStats()
            .then((data) => {
                setStats(data);
                setLoading(false);
            })
            .catch((err) => {
                console.error('Scoreboard error:', err.message);
                setErrorMsg('Could not load the scoreboard.');
                setLoading(false);
            });
    }, []);

    if (loading) {
        return <div className="stats-loading">Loading scoreboard...</div>;
    }

    if (errorMsg) {
        return <div className="stats-error">{errorMsg}</div>;
    }

    return (
        <div className="scoreboard-panel">
            <h2>Global Scoreboard</h2>
            <p>Game results for each player and difficulty.</p>

            {stats.length === 0 ? (
                <p className="no-data-text">No games have been completed yet.</p>
            ) : (
                <table className="scoreboard-data-table">
                    <thead>
                        <tr>
                            <th>Player</th>
                            <th>Difficulty</th>
                            <th>Played</th>
                            <th>Won</th>
                            <th>Lost</th>
                            <th>Win Rate</th>
                        </tr>
                    </thead>

                    <tbody>
                        {stats.map((row) => (
                            <tr key={`${row.username}-${row.difficulty}`}>
                                <td><strong>{row.username}</strong></td>
                                <td>{row.difficulty}</td>
                                <td>{row.played}</td>
                                <td className="text-success">{row.won}</td>
                                <td className="text-danger">{row.lost}</td>
                                <td>
                                    <span className="badge-rate">{row.winPercentage}</span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
}