// seed.js
const db = require('./db');


const createQuestions = `
CREATE TABLE IF NOT EXISTS questions (
id INTEGER PRIMARY KEY AUTOINCREMENT,
text TEXT NOT NULL,
choices TEXT NOT NULL, -- JSON array of choices
answer INTEGER NOT NULL -- index (0-based) of correct choice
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


db.serialize(() => {
db.run(createQuestions);
db.run(createResults);


const insert = db.prepare("INSERT INTO questions (text, choices, answer) VALUES (?, ?, ?)");


// sample data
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
'Which company created the React library?',
JSON.stringify(['Google','Facebook','Microsoft','Apple']),
1
);


insert.finalize(() => {
console.log('Seeded questions.');
db.close();
});
});