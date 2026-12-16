export const impactSchema = `
CREATE TABLE receipts(id INTEGER PRIMARY KEY AUTOINCREMENT, created INTEGER NOT NULL, snapshot TEXT NOT NULL);
CREATE TABLE possessions(id INTEGER PRIMARY KEY AUTOINCREMENT,name TEXT NOT NULL,created INTEGER NOT NULL);
CREATE TABLE actions(id INTEGER PRIMARY KEY AUTOINCREMENT, kind TEXT NOT NULL CHECK(kind IN ('Rewear','Repair','Reuse','Donate','Exchange','Resell')), item TEXT NOT NULL, notes TEXT NOT NULL, date TEXT NOT NULL, photo TEXT NOT NULL, created INTEGER NOT NULL);
CREATE INDEX actions_date ON actions(date DESC,id DESC);
CREATE TABLE reviews(entry INTEGER NOT NULL REFERENCES entries(id) ON DELETE CASCADE, days INTEGER NOT NULL CHECK(days IN (7,30)), answers TEXT NOT NULL, created INTEGER NOT NULL, PRIMARY KEY(entry,days));
PRAGMA user_version=3;`;
