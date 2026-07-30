const BASE_URL = 'http://localhost:3001/api';

async function sendRequest(endpoint, options = {}) {
    const requestOptions = {
        ...options,
        credentials: 'include'
    };

    if (options.body) {
        requestOptions.headers = {
            ...options.headers,
            'Content-Type': 'application/json'
        };

        requestOptions.body = JSON.stringify(options.body);
    }

    const response = await fetch(`${BASE_URL}${endpoint}`, requestOptions);

    if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        throw new Error(errorBody.error || `Request failed with status ${response.status}`);
    }

    return response.json();
}

export const apiGateway = {

    fetchGlobalStats: () =>
        sendRequest('/stats', { method: 'GET' }),

    login: (username, password) =>
        sendRequest('/sessions', { method: 'POST', body: { username, password } }),

    logout: () =>
        sendRequest('/sessions', { method: 'DELETE' }),

    getCurrentUser: () =>
        sendRequest('/sessions/current', { method: 'GET' }),

    startCasualGame: (difficulty) =>
        sendRequest('/casual/game', { method: 'POST', body: { difficulty } }),

    fireCasualTorpedo: (matchId, x, y) =>
        sendRequest(`/casual/game/${matchId}/torpedoes`, {
            method: 'POST',
            body: { x, y }
        }),

    createTournament: (difficulty) =>
        sendRequest('/tournament/create', { method: 'POST', body: { difficulty } }),

    joinTournament: (roomCode) =>
        sendRequest('/tournament/join', {
            method: 'POST',
            body: { code: roomCode }
        }),

    fireTournamentTorpedo: (matchId, x, y) =>
        sendRequest(`/tournament/game/${matchId}/torpedoes`, {
            method: 'POST',
            body: { x, y }
        })
};