import { useState } from 'react';
import { apiGateway } from '../apiGateway.js';

export default function NavigationBar({ user, onAuthChange, currentView, onViewChange }) {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [errorMsg, setErrorMsg] = useState('');

    const handleLogin = (e) => {
        e.preventDefault();
        setErrorMsg('');

        if (!username.trim() || !password.trim()) {
            setErrorMsg('Please enter both fields.');
            return;
        }

        apiGateway.login(username, password)
            .then((profile) => {
                onAuthChange(profile);
                setUsername('');
                setPassword('');
            })
            .catch(() => {
                setErrorMsg('Invalid login credentials.');
            });
    };

    const handleLogout = () => {
        apiGateway.logout()
            .then(() => {
                onAuthChange(null);
            })
            .catch((err) => {
                console.error('Logout failed:', err.message);
            });
    };

    return (
        <nav className="main-navbar">
            <div className="navbar-left-container" style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                <div className="navbar-brand" onClick={() => onViewChange('game')} style={{ cursor: 'pointer' }}>
                    Battleship
                </div>
                <div className="navbar-menu" style={{ display: 'flex', gap: '16px' }}>
                    <button
                        onClick={() => onViewChange('game')}
                        className={`nav-menu-link ${currentView === 'game' ? 'active' : ''}`}
                    >
                        Game
                    </button>
                    <button
                        onClick={() => onViewChange('statistics')}
                        className={`nav-menu-link ${currentView === 'statistics' ? 'active' : ''}`}
                    >
                        Statistics
                    </button>
                </div>
            </div>

            <div className="navbar-auth-box">
                {user ? (
                    <div className="user-logged-in">
                        <span>
                            Welcome, <strong>{user.username}</strong>
                        </span>

                        <button onClick={handleLogout} className="btn-logout">
                            Logout
                        </button>
                    </div>
                ) : (
                    <form onSubmit={handleLogin} className="login-form-inline">
                        <input
                            type="text"
                            placeholder="Username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                        />

                        <input
                            type="password"
                            placeholder="Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />

                        <button type="submit" className="btn-login">
                            Login
                        </button>

                        {errorMsg && (
                            <span className="auth-error-text">{errorMsg}</span>
                        )}
                    </form>
                )}
            </div>
        </nav>
    );
}