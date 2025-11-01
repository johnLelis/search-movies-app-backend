const express = require('express');
const db = require('./db');
const app = express();
const cors = require('cors');
app.use(cors());

app.use(express.json());
app.get('/', (req, res) => {
  res.json({
    msg: 'From ExpressJS API',
  });
});

// Get all metrics
app.get('/metrics', (req, res) => {
  db.all('SELECT * FROM metrics', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Add a new metric
app.post('/metrics', (req, res) => {
  const { searchTerm, count, poster_url, movie_id } = req.body;

  if (!searchTerm || !movie_id) {
    return res
      .status(400)
      .json({ error: 'searchTerm and movie_id are required' });
  }

  db.run(
    'INSERT INTO metrics (searchTerm, count, poster_url, movie_id) VALUES (?, ?, ?, ?)',
    [searchTerm, count || 0, poster_url || '', movie_id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID, searchTerm, count, poster_url, movie_id });
    }
  );
});

app.get('/metrics/check', (req, res) => {
  const { searchTerm } = req.query;
  if (!searchTerm)
    return res.status(400).json({ error: 'searchTerm required' });

  db.get(
    'SELECT * FROM metrics WHERE searchTerm = ? LIMIT 1',
    [searchTerm],
    (err, row) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ exists: !!row, data: row || null });
    }
  );
});

// ✅ Get top 5 metrics by highest count
app.get('/metrics/top', (req, res) => {
  db.all(
    `SELECT * FROM metrics
     ORDER BY count DESC
     LIMIT 5`,
    [],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.status(200).json(rows); // or simply res.json(rows);
    }
  );
});

// ✅ Increment metric count by 1 using movie_id
app.put('/metrics/:movie_id', (req, res) => {
  const { movie_id } = req.params;

  if (!movie_id) {
    return res.status(400).json({ error: 'movie_id is required' });
  }

  // Increment directly in SQL without reading first
  db.run(
    `UPDATE metrics
     SET count = COALESCE(count, 0) + 1
     WHERE movie_id = ?`,
    [movie_id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });

      if (this.changes === 0) {
        return res.status(404).json({ error: 'Metric not found' });
      }

      // Optionally fetch updated row to return it
      db.get(
        'SELECT * FROM metrics WHERE movie_id = ?',
        [movie_id],
        (err, row) => {
          if (err) return res.status(500).json({ error: err.message });
          res.json({
            ...row,
            message: 'Metric count incremented successfully',
          });
        }
      );
    }
  );
});

app.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
});
