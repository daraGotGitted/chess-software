CREATE TABLE IF NOT EXISTS 'matches' (
    id INTEGER PRIMARY KEY,
    name TEXT,
    owner TEXT,
    opp TEXT,
    winner TEXT
);

CREATE TABLE IF NOT EXISTS rooms (
        id INTEGER PRIMARY KEY,
        name TEXT,
        owner TEXT
);
