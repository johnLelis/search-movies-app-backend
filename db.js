const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Create or open the database file
const db = new sqlite3.Database(path.resolve(__dirname, 'metrics.db'));

// Create the metrics table
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS metrics (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      searchTerm TEXT NOT NULL,
      count INTEGER,
      poster_url TEXT,
      movie_id INTEGER NOT NULL
    )
  `);
});

module.exports = db;
