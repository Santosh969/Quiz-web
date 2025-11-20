// server.js
const express = require('express');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const app = express();

// Middleware to parse JSON bodies
app.use(express.json());

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// Connect to SQLite DB
const db = new sqlite3.Database(path.join(__dirname, 'quiz.db'), (err) => {
  if (err) console.error(err.message);
  else console.log("Connected to SQLite database");
});

// GET /api/questions
app.get('/api/questions', (req, res) => {
  const sql = `SELECT id, text, choices FROM questions`;
  db.all(sql, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });

    const questions = rows.map(r => ({
      id: r.id,
      text: r.text,
      choices: JSON.parse(r.choices)
    }));

    res.json({ questions });
  });
});

// POST /api/submit
app.post('/api/submit', (req, res) => {
  const data = req.body;
  if (!data || !Array.isArray(data.answers)) 
    return res.status(400).json({ error: 'Invalid payload' });

  const ids = data.answers.map(a => a.questionId);
  const placeholders = ids.map(() => '?').join(',');
  const sql = `SELECT id, answer FROM questions WHERE id IN (${placeholders})`;

  db.all(sql, ids, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });

    const map = {};
    rows.forEach(r => map[r.id] = r.answer);

    let score = 0;
    data.answers.forEach(a => {
      if (map[a.questionId] === a.choiceIndex) score++;
    });

    const insert = `INSERT INTO results (name, score, total) VALUES (?, ?, ?)`;
    db.run(insert, [data.name || 'Anonymous', score, data.answers.length], function (err2) {
      if (err2) console.error(err2.message);
      res.json({ score, total: data.answers.length });
    });
  });
});

// Admin add question
app.post('/api/admin/add-question', (req, res) => {
  const { text, choices, answer } = req.body;
  if (!text || !Array.isArray(choices) || typeof answer !== 'number') 
    return res.status(400).json({ error: 'Invalid payload' });

  const sql = `INSERT INTO questions (text, choices, answer) VALUES (?, ?, ?)`;
  db.run(sql, [text, JSON.stringify(choices), answer], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: this.lastID });
  });
});

// Results
app.get('/api/results', (req, res) => {
  const sql = `SELECT id, name, score, total, timestamp FROM results ORDER BY id DESC LIMIT 50`;
  db.all(sql, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ results: rows });
  });
});

// Port
const PORT = 3000;

// Start server
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
