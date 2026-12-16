CREATE TABLE IF NOT EXISTS announcements (
 id INTEGER PRIMARY KEY CHECK(id=1),
 body TEXT NOT NULL,
 day TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS notes (
 id INTEGER PRIMARY KEY,
 writer TEXT NOT NULL,
 day TEXT NOT NULL,
 body TEXT NOT NULL,
 color TEXT NOT NULL,
 created INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS notes_quota ON notes(writer,day);
CREATE INDEX IF NOT EXISTS notes_visible ON notes(id) WHERE body<>'';
CREATE TABLE IF NOT EXISTS release_log (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 day TEXT NOT NULL,
 kind TEXT NOT NULL CHECK(kind IN ('dev','live')),
 body TEXT NOT NULL,
 UNIQUE(day,body)
);
CREATE INDEX IF NOT EXISTS release_order ON release_log(day DESC,id DESC);
