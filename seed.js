const db = require('./db');

const createQuestions = `
CREATE TABLE IF NOT EXISTS questions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  text TEXT NOT NULL,
  choices TEXT NOT NULL,
  answer INTEGER NOT NULL
);
`;

const createResults = `
CREATE TABLE IF NOT EXISTS results (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT,
  score INTEGER,
  total INTEGER,
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
);
`;

const createUsers = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT,
  email TEXT UNIQUE,
  password TEXT
);
`;

db.serialize(() => {
  db.run(createQuestions);
  db.run(createResults);
  db.run(createUsers);

  const insert = db.prepare(
    "INSERT INTO questions (text, choices, answer) VALUES (?, ?, ?)"
  );

  insert.run(
    'What is the capital of India?',
    JSON.stringify(['Mumbai','New Delhi','Kolkata','Chennai']),
    1
  );

  insert.run(
    'Which language runs in a web browser?',
    JSON.stringify(['Java','C++','JavaScript','Python']),
    2
  );

  insert.run(
    'Which company created React?',
    JSON.stringify(['Google','Facebook','Microsoft','Apple']),
    1
  );

  insert.finalize(() => {
    console.log("✅ Questions seeded successfully");

    db.close((err) => {
      if (err) console.error(err.message);
      else console.log("✅ Database closed safely");
    });
  });
});
