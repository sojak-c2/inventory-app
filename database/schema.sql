CREATE TABLE IF NOT EXISTS users (
    user_id SERIAL PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    username VARCHAR(100) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS items (
    item_id SERIAL PRIMARY KEY,
    assoc_user_id INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    item_name VARCHAR(100) NOT NULL,
    item_description TEXT,
    item_quantity INTEGER NOT NULL DEFAULT 0
);