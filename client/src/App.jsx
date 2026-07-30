import { useState, useEffect } from 'react';
import { apiGateway } from './apiGateway.js';
import NavigationBar from './components/NavigationBar.jsx';
import ScoreboardView from './components/ScoreboardView.jsx';
import GameController from './components/GameController.jsx';
import GameGrid from './components/GameGrid.jsx';

export default function App() {
  const [activeUser, setActiveUser] = useState(null);
  const [currentGame, setCurrentGame] = useState(null);
  const [scoreboardRefreshKey, setScoreboardRefreshKey] = useState(0);
  const [currentView, setCurrentView] = useState('game');



  useEffect(() => {
    apiGateway.getCurrentUser()
      .then((profile) => {
        setActiveUser(profile);
      })
      .catch(() => {
        setActiveUser(null);
      });
  }, []);

  const navigateTo = (view) => {
    setCurrentView(view);
  };

  const handleAuthChange = (user) => {
    setActiveUser(user);
    setCurrentGame(null);
  };

  const refreshScoreboard = () => {
    setScoreboardRefreshKey((prev) => prev + 1);
  };

  return (
    <div className="app-viewport-container">
      <NavigationBar
        user={activeUser}
        onAuthChange={handleAuthChange}
        currentView={currentView}
        onViewChange={navigateTo}
      />

      <main className="dashboard-layout-grid">
        {currentView === 'game' ? (
          <div className="gameplay-column">
            <GameController
              user={activeUser}
              onGameStart={setCurrentGame}
            />

            {currentGame ? (
              <GameGrid
                key={currentGame.matchId}
                activeGame={currentGame}
                onMatchEnd={refreshScoreboard}
              />
            ) : (
              <div className="empty-game-placeholder">
                <p>Select a game mode above to start playing.</p>
              </div>
            )}
          </div>
        ) : (
          <div className="scoreboard-column">
            <ScoreboardView key={scoreboardRefreshKey} />
          </div>
        )}
      </main>
    </div>
  );
}