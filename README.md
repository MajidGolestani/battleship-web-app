# ⚓ Battleship Web Application

A full-stack web application for playing the classic **Battleship** game, featuring single-player casual matches, multi-player tournament room codes, and a global leaderboard.

Built with **React**, **Node.js**, **Express**, **SQLite3**, and **Passport.js**.

---

## ✨ Features

- 🎮 **Casual Play (Anonymous)**: Play quick single-player matches against hidden server-placed ships without logging in.
- 🏆 **Tournament Mode (Authenticated)**: Logged-in players can create or join tournament rooms using unique room codes (e.g. `TOUR-A1B2`) to compete on identical grid layouts.
- 🎯 **Multiple Difficulties**:
  - **Easy**: 5x5 grid, 10 torpedoes, 4 ships
  - **Intermediate**: 10x10 grid, 30 torpedoes, 7 ships
  - **Hard**: 15x15 grid, 50 torpedoes, 12 ships
- 🛡️ **Fair Placement Algorithm**: Server-side placement algorithm with strict 1-cell safety buffer enforcement to prevent adjacent ship overlaps.
- 🔐 **Secure Authentication**: User sessions managed via Passport.js and bcrypt password hashing.
- 📊 **Global Leaderboard**: Public statistics tracking played, won, and lost matches along with win percentages per difficulty.

---

## 🛠️ Tech Stack

- **Frontend**: React 18, Vite, CSS3
- **Backend**: Node.js, Express.js, Passport.js (Local Strategy), Express Session
- **Database**: SQLite3 (with foreign key enforcement and Promise wrappers)
- **Security**: Bcrypt password hashing, CORS protection, HTTP-only cookies

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v16 or higher)
- npm

### 1. Start the Backend Server

```bash
cd server
npm install
node index.js
```
The server will run at `http://localhost:3001`.

### 2. Start the Frontend Client

```bash
cd client
npm install
npm run dev
```
The client will run at `http://localhost:5174`.

---

## 🔑 Demo Credentials

To test authenticated features (Tournament Creation & Global Scoreboard tracking), you can log in with any of these pre-seeded demo accounts:

| Username | Password |
| :--- | :--- |
| `majid` | `password123` |
| `ali` | `hello11` |
| `sara` | `s12ara` |

---

## 📡 API Reference

### Authentication
- `POST /api/sessions` — Authenticates user and initiates session cookie.
- `DELETE /api/sessions` — Destroys current session and logs out user.
- `GET /api/sessions/current` — Returns active session profile.

### Leaderboard
- `GET /api/stats` — Returns global scoreboard records sorted by username and difficulty.

### Casual Gameplay
- `POST /api/casual/game` — Initializes a new casual game match.
- `POST /api/casual/game/:id/torpedoes` — Fires a torpedo shot at coordinates `(x, y)`.

### Tournament Gameplay
- `POST /api/tournament/create` — Creates a new tournament template and returns a room code.
- `POST /api/tournament/join` — Joins an existing tournament using a room code.
- `POST /api/tournament/game/:id/torpedoes` — Fires a torpedo shot in a tournament match.

---

## 📁 Project Structure

```text
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # UI Components (GameGrid, NavigationBar, etc.)
│   │   ├── apiGateway.js   # API Client Wrapper
│   │   ├── App.jsx         # Main App Layout & State
│   │   └── main.jsx        # Entry point
│   └── index.html
└── server/                 # Node.js Express backend
    ├── routes/             # API Routers (casual, tournament, stats)
    ├── databaseConnection.js # SQLite connection & Promise wrappers
    ├── battleshipGridBuilder.js # Ship placement algorithm
    ├── schema.sql          # Database schema & seeds
    └── index.js            # Express server entry point
```
