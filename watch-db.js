// watch-db.js
const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const DB_PATH = path.join(__dirname, 'quiz.db');

let db = new sqlite3.Database(DB_PATH, err => {
  if (err) return console.error('DB open error', err.message);
  console.log('Watching DB:', DB_PATH);
  printTop();
});

function printTop() {
  db.all('SELECT id, name, score, total, timestamp FROM results ORDER BY id DESC LIMIT 10', [], (err, rows) => {
    if (err) return console.error('Query error', err.message);
    console.clear();
    console.log('Latest results (top 10):\n', rows);
  });
}

// Watch file for changes (polling for robustness)
fs.watchFile(DB_PATH, { interval: 1000 }, (curr, prev) => {
  if (curr.mtimeMs !== prev.mtimeMs) {
    printTop();
  }
});

// cleanup on exit
process.on('SIGINT', () => {
  fs.unwatchFile(DB_PATH);
  db.close();
  process.exit();
});
