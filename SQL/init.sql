CREATE TABLE IF NOT EXISTS players (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) COLLATE "C" UNIQUE NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT players_username_not_blank CHECK (BTRIM(username) <> '')
);

CREATE TABLE IF NOT EXISTS progress (
    id SERIAL PRIMARY KEY,
    player_id INTEGER NOT NULL REFERENCES players(id) ON DELETE CASCADE,
    page_name VARCHAR(100) NOT NULL,
    completed BOOLEAN NOT NULL DEFAULT FALSE,
    completed_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT progress_page_name_not_blank CHECK (BTRIM(page_name) <> ''),
    CONSTRAINT progress_unique_player_page UNIQUE (player_id, page_name)
);

CREATE TABLE IF NOT EXISTS attempt_logs (
    id SERIAL PRIMARY KEY,
    player_id INTEGER REFERENCES players(id) ON DELETE SET NULL,
    page_name VARCHAR(100) NOT NULL,
    submitted_answer VARCHAR(255),
    success BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT attempt_logs_page_name_not_blank CHECK (BTRIM(page_name) <> '')
);

REVOKE CREATE ON SCHEMA public FROM PUBLIC;

CREATE INDEX IF NOT EXISTS progress_player_id_idx ON progress(player_id);
CREATE INDEX IF NOT EXISTS attempt_logs_player_id_idx ON attempt_logs(player_id);
CREATE INDEX IF NOT EXISTS attempt_logs_created_at_idx ON attempt_logs(created_at DESC);
