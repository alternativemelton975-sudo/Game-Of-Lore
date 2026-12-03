CREATE TABLE players (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE riddles (
    id SERIAL PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    clue TEXT NOT NULL,
    answer VARCHAR(255) NOT NULL,
    difficulty VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE player_progress (
    id SERIAL PRIMARY KEY,
    player_id INTEGER REFERENCES players(id),
    riddle_id INTEGER REFERENCES riddles(id),
    solved BOOLEAN DEFAULT FALSE,
    solved_at TIMESTAMP
);
