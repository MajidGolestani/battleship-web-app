import { useState } from 'react';
import { apiGateway } from '../apiGateway.js';

export default function GameController({ user, onGameStart }) {
    const [selectedDifficulty, setSelectedDifficulty] = useState('Easy');
    const [roomInputCode, setRoomInputCode] = useState('');
    const [statusMessage, setStatusMessage] = useState('');

    const handleCasualLaunch = () => {
        setStatusMessage('');

        apiGateway.startCasualGame(selectedDifficulty)
            .then((config) => {
                onGameStart({
                    ...config,
                    isTournament: false,
                    difficulty: selectedDifficulty
                });
            })
            .catch(() => {
                setStatusMessage('Could not start casual game.');
            });
    };

    const handleCreateTournament = () => {
        setStatusMessage('');

        apiGateway.createTournament(selectedDifficulty)
            .then((config) => {
                onGameStart({
                    ...config,
                    isTournament: true,
                    difficulty: selectedDifficulty
                });
            })
            .catch(() => {
                setStatusMessage('You must be logged in to create a tournament.');
            });
    };

    const handleJoinTournament = (e) => {
        e.preventDefault();
        setStatusMessage('');

        if (!roomInputCode.trim()) {
            setStatusMessage('Please enter a tournament code.');
            return;
        }

        apiGateway.joinTournament(roomInputCode.trim().toUpperCase())
            .then((config) => {
                onGameStart({
                    ...config,
                    isTournament: true
                });

                setRoomInputCode('');
            })
            .catch((err) => {
                setStatusMessage(err.message);
            });
    };

    return (
        <div className="game-controller-panel">
            <h3>Start a Game</h3>

            <div className="control-row">
                <label htmlFor="difficulty-select">Difficulty: </label>

                <select
                    id="difficulty-select"
                    value={selectedDifficulty}
                    onChange={(e) => setSelectedDifficulty(e.target.value)}
                >
                    <option value="Easy">Easy - 5x5 grid, 10 torpedoes</option>
                    <option value="Intermediate">Intermediate - 10x10 grid, 30 torpedoes</option>
                    <option value="Hard">Hard - 15x15 grid, 50 torpedoes</option>
                </select>
            </div>

            <div className="actions-block">
                {!user ? (
                    <button onClick={handleCasualLaunch} className="btn-casual">
                        Play Casual Game
                    </button>
                ) : (
                    <button onClick={handleCreateTournament} className="btn-tournament-create">
                        Create Tournament
                    </button>
                )}
            </div>

            {user && (
                <form onSubmit={handleJoinTournament} className="join-tournament-form">
                    <input
                        type="text"
                        placeholder="Tournament code, for example TOUR-A1B2"
                        value={roomInputCode}
                        onChange={(e) => setRoomInputCode(e.target.value)}
                    />

                    <button type="submit" className="btn-join">
                        Join Tournament
                    </button>
                </form>
            )}

            {statusMessage && (
                <div className="status-banner-alert">{statusMessage}</div>
            )}
        </div>
    );
}