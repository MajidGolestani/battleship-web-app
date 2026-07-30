DROP TABLE IF EXISTS user_statistics;
DROP TABLE IF EXISTS matches;
DROP TABLE IF EXISTS tournaments;
DROP TABLE IF EXISTS users;


CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL
);


CREATE TABLE tournaments (
    code TEXT PRIMARY KEY,
    difficulty TEXT NOT NULL CHECK (difficulty IN ('Easy', 'Intermediate', 'Hard')),
    grid_size INTEGER NOT NULL CHECK (grid_size BETWEEN 5 AND 15),
    ship_layout TEXT NOT NULL
);


CREATE TABLE matches (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    tournament_code TEXT,
    difficulty TEXT NOT NULL CHECK (difficulty IN ('Easy', 'Intermediate', 'Hard')),
    grid_size INTEGER NOT NULL CHECK (grid_size BETWEEN 5 AND 15),
    torpedoes_remaining INTEGER NOT NULL CHECK (torpedoes_remaining >= 0),
    game_status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (game_status IN ('ACTIVE', 'WON', 'LOST')),
    secret_ships TEXT NOT NULL,
    shots_fired TEXT NOT NULL DEFAULT '[]',
    FOREIGN KEY(user_id) REFERENCES users(id),
    FOREIGN KEY(tournament_code) REFERENCES tournaments(code)
);


CREATE TABLE user_statistics (
    user_id INTEGER NOT NULL,
    difficulty TEXT NOT NULL CHECK (difficulty IN ('Easy', 'Intermediate', 'Hard')),
    matches_played INTEGER DEFAULT 0 CHECK (matches_played >= 0),
    matches_won INTEGER DEFAULT 0 CHECK (matches_won >= 0),
    matches_lost INTEGER DEFAULT 0 CHECK (matches_lost >= 0),
    PRIMARY KEY (user_id, difficulty),
    FOREIGN KEY(user_id) REFERENCES users(id)
);

INSERT INTO users (id, username, password_hash) VALUES
(1, 'majid', '$2b$10$9m8lESq3YEQe.7Kel/K4u.BAKbOJeZsji0qeu5Z682ds1xW9rQjSu'),
(2, 'ali', '$2b$10$2MPwQhE9ClkiGVZTAhFidu6HiHkWb8Q4K/MiSaSyBpC7zfdRRT.WG'),
(3, 'sara', '$2b$10$LK9wVYsTa4L0GstVOOXz8e99EzJGgi8yxVZ1q2RcOSjNVmED7n0w.');


INSERT INTO matches (id, user_id, tournament_code, difficulty, grid_size, torpedoes_remaining, game_status, secret_ships, shots_fired) VALUES
(1, 1, NULL, 'Easy', 5, 0, 'LOST',
 '[
   {"size":4,"coordinates":[{"x":0,"y":0,"hit":true},{"x":0,"y":1,"hit":false},{"x":0,"y":2,"hit":false},{"x":0,"y":3,"hit":false}],"sunk":false},
   {"size":3,"coordinates":[{"x":2,"y":1,"hit":false},{"x":2,"y":2,"hit":false},{"x":2,"y":3,"hit":false}],"sunk":false},
   {"size":2,"coordinates":[{"x":4,"y":0,"hit":false},{"x":4,"y":1,"hit":false}],"sunk":false},
   {"size":2,"coordinates":[{"x":4,"y":3,"hit":false},{"x":4,"y":4,"hit":false}],"sunk":false}
 ]',
 '[
   {"x":0,"y":0,"outcome":"hit"},
   {"x":1,"y":1,"outcome":"water"},
   {"x":2,"y":0,"outcome":"water"},
   {"x":3,"y":3,"outcome":"water"},
   {"x":1,"y":4,"outcome":"water"},
   {"x":2,"y":4,"outcome":"water"},
   {"x":3,"y":0,"outcome":"water"},
   {"x":0,"y":4,"outcome":"water"},
   {"x":1,"y":0,"outcome":"water"},
   {"x":1,"y":2,"outcome":"water"}
 ]'
);

INSERT INTO matches (id, user_id, tournament_code, difficulty, grid_size, torpedoes_remaining, game_status, secret_ships, shots_fired) VALUES
(2, 1, NULL, 'Easy', 5, 3, 'WON',
 '[
   {"size":4,"coordinates":[{"x":0,"y":0,"hit":true},{"x":0,"y":1,"hit":true},{"x":0,"y":2,"hit":true},{"x":0,"y":3,"hit":true}],"sunk":true},
   {"size":3,"coordinates":[{"x":2,"y":1,"hit":true},{"x":2,"y":2,"hit":true},{"x":2,"y":3,"hit":true}],"sunk":true},
   {"size":2,"coordinates":[{"x":4,"y":0,"hit":true},{"x":4,"y":1,"hit":true}],"sunk":true},
   {"size":2,"coordinates":[{"x":4,"y":3,"hit":true},{"x":4,"y":4,"hit":true}],"sunk":true}
 ]',
 '[
   {"x":0,"y":0,"outcome":"hit"},{"x":0,"y":1,"outcome":"hit"},{"x":0,"y":2,"outcome":"hit"},{"x":0,"y":3,"outcome":"hit and sunk"},
   {"x":1,"y":1,"outcome":"water"},
   {"x":2,"y":1,"outcome":"hit"},{"x":2,"y":2,"outcome":"hit"},{"x":2,"y":3,"outcome":"hit and sunk"},
   {"x":3,"y":0,"outcome":"water"},
   {"x":4,"y":0,"outcome":"hit"},{"x":4,"y":1,"outcome":"hit and sunk"},
   {"x":4,"y":3,"outcome":"hit"},{"x":4,"y":4,"outcome":"hit and sunk"}
 ]'
);

INSERT INTO matches (id, user_id, tournament_code, difficulty, grid_size, torpedoes_remaining, game_status, secret_ships, shots_fired) VALUES
(3, 2, NULL, 'Intermediate', 10, 25, 'WON',
 '[
   {"size":5,"coordinates":[{"x":0,"y":0,"hit":true},{"x":0,"y":1,"hit":true},{"x":0,"y":2,"hit":true},{"x":0,"y":3,"hit":true},{"x":0,"y":4,"hit":true}],"sunk":true},
   {"size":4,"coordinates":[{"x":2,"y":0,"hit":true},{"x":2,"y":1,"hit":true},{"x":2,"y":2,"hit":true},{"x":2,"y":3,"hit":true}],"sunk":true},
   {"size":3,"coordinates":[{"x":4,"y":0,"hit":true},{"x":4,"y":1,"hit":true},{"x":4,"y":2,"hit":true}],"sunk":true},
   {"size":3,"coordinates":[{"x":6,"y":0,"hit":true},{"x":6,"y":1,"hit":true},{"x":6,"y":2,"hit":true}],"sunk":true},
   {"size":2,"coordinates":[{"x":8,"y":0,"hit":true},{"x":8,"y":1,"hit":true}],"sunk":true},
   {"size":2,"coordinates":[{"x":8,"y":3,"hit":true},{"x":8,"y":4,"hit":true}],"sunk":true},
   {"size":2,"coordinates":[{"x":8,"y":6,"hit":true},{"x":8,"y":7,"hit":true}],"sunk":true}
 ]',
 '[
   {"x":0,"y":0,"outcome":"hit"},{"x":0,"y":1,"outcome":"hit"},{"x":0,"y":2,"outcome":"hit"},{"x":0,"y":3,"outcome":"hit"},{"x":0,"y":4,"outcome":"hit and sunk"},
   {"x":1,"y":0,"outcome":"water"},{"x":1,"y":1,"outcome":"water"},{"x":1,"y":2,"outcome":"water"},{"x":1,"y":3,"outcome":"water"},{"x":1,"y":4,"outcome":"water"},
   {"x":2,"y":0,"outcome":"hit"},{"x":2,"y":1,"outcome":"hit"},{"x":2,"y":2,"outcome":"hit"},{"x":2,"y":3,"outcome":"hit and sunk"},
   {"x":4,"y":0,"outcome":"hit"},{"x":4,"y":1,"outcome":"hit"},{"x":4,"y":2,"outcome":"hit and sunk"},
   {"x":6,"y":0,"outcome":"hit"},{"x":6,"y":1,"outcome":"hit"},{"x":6,"y":2,"outcome":"hit and sunk"},
   {"x":8,"y":0,"outcome":"hit"},{"x":8,"y":1,"outcome":"hit and sunk"},
   {"x":8,"y":3,"outcome":"hit"},{"x":8,"y":4,"outcome":"hit and sunk"},
   {"x":8,"y":6,"outcome":"hit"},{"x":8,"y":7,"outcome":"hit and sunk"}
 ]'
);

INSERT INTO matches (id, user_id, tournament_code, difficulty, grid_size, torpedoes_remaining, game_status, secret_ships, shots_fired) VALUES
(4, 2, NULL, 'Intermediate', 10, 0, 'LOST',
 '[
   {"size":5,"coordinates":[{"x":0,"y":0,"hit":false},{"x":0,"y":1,"hit":false},{"x":0,"y":2,"hit":false},{"x":0,"y":3,"hit":false},{"x":0,"y":4,"hit":false}],"sunk":false},
   {"size":4,"coordinates":[{"x":2,"y":0,"hit":false},{"x":2,"y":1,"hit":false},{"x":2,"y":2,"hit":false},{"x":2,"y":3,"hit":false}],"sunk":false},
   {"size":3,"coordinates":[{"x":4,"y":0,"hit":false},{"x":4,"y":1,"hit":false},{"x":4,"y":2,"hit":false}],"sunk":false},
   {"size":3,"coordinates":[{"x":6,"y":0,"hit":false},{"x":6,"y":1,"hit":false},{"x":6,"y":2,"hit":false}],"sunk":false},
   {"size":2,"coordinates":[{"x":8,"y":0,"hit":false},{"x":8,"y":1,"hit":false}],"sunk":false},
   {"size":2,"coordinates":[{"x":8,"y":3,"hit":false},{"x":8,"y":4,"hit":false}],"sunk":false},
   {"size":2,"coordinates":[{"x":8,"y":6,"hit":false},{"x":8,"y":7,"hit":false}],"sunk":false}
 ]',
 '[
   {"x":1,"y":0,"outcome":"water"},{"x":1,"y":1,"outcome":"water"},{"x":1,"y":2,"outcome":"water"},{"x":1,"y":3,"outcome":"water"},{"x":1,"y":4,"outcome":"water"},
   {"x":3,"y":0,"outcome":"water"},{"x":3,"y":1,"outcome":"water"},{"x":3,"y":2,"outcome":"water"},{"x":3,"y":3,"outcome":"water"},{"x":3,"y":4,"outcome":"water"},
   {"x":5,"y":0,"outcome":"water"},{"x":5,"y":1,"outcome":"water"},{"x":5,"y":2,"outcome":"water"},{"x":5,"y":3,"outcome":"water"},{"x":5,"y":4,"outcome":"water"},
   {"x":7,"y":0,"outcome":"water"},{"x":7,"y":1,"outcome":"water"},{"x":7,"y":2,"outcome":"water"},{"x":7,"y":3,"outcome":"water"},{"x":7,"y":4,"outcome":"water"},
   {"x":9,"y":0,"outcome":"water"},{"x":9,"y":1,"outcome":"water"},{"x":9,"y":2,"outcome":"water"},{"x":9,"y":3,"outcome":"water"},{"x":9,"y":4,"outcome":"water"},
   {"x":9,"y":5,"outcome":"water"},{"x":9,"y":6,"outcome":"water"},{"x":9,"y":7,"outcome":"water"},{"x":9,"y":8,"outcome":"water"},{"x":9,"y":9,"outcome":"water"}
 ]'
);

INSERT INTO matches (id, user_id, tournament_code, difficulty, grid_size, torpedoes_remaining, game_status, secret_ships, shots_fired) VALUES
(5, 2, NULL, 'Intermediate', 10, 0, 'LOST',
 '[
   {"size":5,"coordinates":[{"x":0,"y":0,"hit":false},{"x":0,"y":1,"hit":false},{"x":0,"y":2,"hit":false},{"x":0,"y":3,"hit":false},{"x":0,"y":4,"hit":false}],"sunk":false},
   {"size":4,"coordinates":[{"x":2,"y":0,"hit":false},{"x":2,"y":1,"hit":false},{"x":2,"y":2,"hit":false},{"x":2,"y":3,"hit":false}],"sunk":false},
   {"size":3,"coordinates":[{"x":4,"y":0,"hit":false},{"x":4,"y":1,"hit":false},{"x":4,"y":2,"hit":false}],"sunk":false},
   {"size":3,"coordinates":[{"x":6,"y":0,"hit":false},{"x":6,"y":1,"hit":false},{"x":6,"y":2,"hit":false}],"sunk":false},
   {"size":2,"coordinates":[{"x":8,"y":0,"hit":false},{"x":8,"y":1,"hit":false}],"sunk":false},
   {"size":2,"coordinates":[{"x":8,"y":3,"hit":false},{"x":8,"y":4,"hit":false}],"sunk":false},
   {"size":2,"coordinates":[{"x":8,"y":6,"hit":false},{"x":8,"y":7,"hit":false}],"sunk":false}
 ]',
 '[
   {"x":0,"y":9,"outcome":"water"},{"x":1,"y":9,"outcome":"water"},{"x":2,"y":9,"outcome":"water"},{"x":3,"y":9,"outcome":"water"},{"x":4,"y":9,"outcome":"water"},
   {"x":5,"y":9,"outcome":"water"},{"x":6,"y":9,"outcome":"water"},{"x":7,"y":9,"outcome":"water"},{"x":8,"y":9,"outcome":"water"},{"x":9,"y":9,"outcome":"water"},
   {"x":0,"y":8,"outcome":"water"},{"x":1,"y":8,"outcome":"water"},{"x":2,"y":8,"outcome":"water"},{"x":3,"y":8,"outcome":"water"},{"x":4,"y":8,"outcome":"water"},
   {"x":5,"y":8,"outcome":"water"},{"x":6,"y":8,"outcome":"water"},{"x":7,"y":8,"outcome":"water"},{"x":8,"y":8,"outcome":"water"},{"x":9,"y":8,"outcome":"water"},
   {"x":0,"y":7,"outcome":"water"},{"x":1,"y":7,"outcome":"water"},{"x":2,"y":7,"outcome":"water"},{"x":3,"y":7,"outcome":"water"},{"x":4,"y":7,"outcome":"water"},
   {"x":5,"y":7,"outcome":"water"},{"x":6,"y":7,"outcome":"water"},{"x":7,"y":7,"outcome":"water"},{"x":8,"y":7,"outcome":"water"},{"x":9,"y":7,"outcome":"water"}
 ]'
);


INSERT INTO user_statistics (user_id, difficulty, matches_played, matches_won, matches_lost) VALUES
(1, 'Easy', 2, 1, 1),
(2, 'Intermediate', 3, 1, 2);