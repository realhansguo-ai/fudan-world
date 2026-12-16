-- Append-only check-ins. SQLite assigns the next integer on successful insert.
CREATE TABLE IF NOT EXISTS stamps (
  number INTEGER PRIMARY KEY,
  visitor TEXT NOT NULL UNIQUE,
  day TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS stamp_day ON stamps(day);
CREATE TABLE IF NOT EXISTS players (
  visitor TEXT PRIMARY KEY NOT NULL,
  day TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS first_play_day ON players(day);
CREATE TABLE IF NOT EXISTS daily (
  day TEXT NOT NULL,
  visitor TEXT NOT NULL,
  PRIMARY KEY(day, visitor)
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS totals (
  id INTEGER PRIMARY KEY CHECK(id=1),
  played INTEGER NOT NULL DEFAULT 0
);
INSERT OR IGNORE INTO totals(id) VALUES(1);
CREATE TRIGGER IF NOT EXISTS count_players AFTER INSERT ON players
BEGIN
  UPDATE totals SET played=played+1 WHERE id=1;
END;
