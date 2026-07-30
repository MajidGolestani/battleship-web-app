import { useState } from 'react';
import { apiGateway } from '../apiGateway.js';

export default function GameGrid({ activeGame, onMatchEnd }) {
    const { matchId, gridSize, isTournament, shipSizes } = activeGame;

    const [torpedoesLeft, setTorpedoesLeft] = useState(activeGame.torpedoesRemaining);
    const [gameStatus, setGameStatus] = useState('ACTIVE');
    const [shotsMap, setShotsMap] = useState({});
    const [revealedShips, setRevealedShips] = useState(null);

    const handleCellClick = (row, col) => {
        const key = `${row}-${col}`;

        if (gameStatus !== 'ACTIVE' || shotsMap[key]) {
            return;
        }

        const fireTorpedo = isTournament
            ? apiGateway.fireTournamentTorpedo
            : apiGateway.fireCasualTorpedo;

        fireTorpedo(matchId, row, col)
            .then((result) => {
                setShotsMap((prev) => ({
                    ...prev,
                    [key]: result.outcome
                }));

                setTorpedoesLeft(result.torpedoesRemaining);
                setGameStatus(result.gameStatus);

                if (result.gameStatus !== 'ACTIVE') {
                    setRevealedShips(result.secretShips);

                    if (onMatchEnd) {
                        onMatchEnd();
                    }
                }
            })
            .catch((err) => {
                console.error('Torpedo failed:', err.message);
            });
    };

    const getShipDisplayClass = (row, col) => {
        if (!revealedShips) {
            return '';
        }

        for (const ship of revealedShips) {
            for (const cell of ship.coordinates) {
                if (cell.x === row && cell.y === col) {
                    return ship.sunk ? 'ship-cell-sunk' : 'ship-cell-intact';
                }
            }
        }

        return '';
    };

    const buildGrid = () => {
        const rows = [];

        for (let row = 0; row < gridSize; row++) {
            const cells = [];

            for (let col = 0; col < gridSize; col++) {
                const key = `${row}-${col}`;
                const shotResult = shotsMap[key] || '';
                const shipClass = getShipDisplayClass(row, col);

                cells.push(
                    <div
                        key={key}
                        className={`grid-cell ${shotResult} ${shipClass}`}
                        onClick={() => handleCellClick(row, col)}
                    >
                        {shotResult === 'water' && '🌊'}
                        {shotResult === 'hit' && '💥'}
                        {shotResult === 'hit and sunk' && '💀'}
                    </div>
                );
            }

            rows.push(
                <div key={row} className="grid-board-row">
                    {cells}
                </div>
            );
        }

        return rows;
    };

    return (
        <div className="battlegrid-container">
            {isTournament && activeGame.tournamentCode && (
                <div className="tournament-banner" style={{ padding: '12px 16px', background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '10px', marginBottom: '18px', color: '#1e40af', fontSize: '15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>🏆 <strong>Tournament Match</strong></span>
                    <span>Code: <strong style={{ background: '#dbeafe', padding: '3px 8px', borderRadius: '6px', fontFamily: 'monospace', fontSize: '16px', letterSpacing: '0.5px' }}>{activeGame.tournamentCode}</strong></span>
                </div>
            )}

            <div className="grid-telemetry-header">
                <span>
                    Torpedoes left: <strong>{torpedoesLeft}</strong>
                </span>

                <span className={`status-badge ${gameStatus}`}>
                    Status: {gameStatus}
                </span>
            </div>

            <div className="ships-telemetry" style={{ marginBottom: '16px', color: '#475569', fontSize: '15.5px', fontWeight: '500', display: 'flex', gap: '15px' }}>
                <span>Ships: <strong>{shipSizes ? shipSizes.length : 0}</strong></span>
                <span>Sizes: <strong>{shipSizes ? shipSizes.join(', ') : ''}</strong></span>
            </div>

            <div className="game-matrix-wrapper">
                {buildGrid()}
            </div>

            {gameStatus === 'WON' && (
                <h3 className="victory-banner">You won! All ships are sunk.</h3>
            )}

            {gameStatus === 'LOST' && (
                <h3 className="defeat-banner">You lost. No torpedoes left.</h3>
            )}
        </div>
    );
}