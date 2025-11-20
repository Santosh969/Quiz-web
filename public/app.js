

function decodeHTMLEntities(text) {
    const txt = document.createElement('textarea');
    txt.innerHTML = text;
    return txt.value;
}

// Categories mapping
const defaultCategories = [
    { id: 'any', name: 'Any Category' },
    { id: 9, name: 'General Knowledge' },
    { id: 17, name: 'Science & Nature' },
    { id: 18, name: 'Computers' },
    { id: 21, name: 'Sports' },
    { id: 23, name: 'History' },
    { id: 22, name: 'Geography' }
];

// DOM elements
const categoryEl = document.getElementById('category');
const difficultyEl = document.getElementById('difficulty');
const amountEl = document.getElementById('amount');
const timerEl = document.getElementById('timer');
const startBtn = document.getElementById('startBtn');
const shuffleBtn = document.getElementById('shuffleBtn');
const quizEl = document.getElementById('quiz');
const questionText = document.getElementById('questionText');
const optionsEl = document.getElementById('options');
const timerText = document.getElementById('timerText');
const scoreVal = document.getElementById('scoreVal');
const totalVal = document.getElementById('totalVal');
const nextBtn = document.getElementById('nextBtn');
const prevBtn = document.getElementById('prevBtn');
const explainEl = document.getElementById('explain');
const endEl = document.getElementById('end');
const finalScore = document.getElementById('finalScore');
const finalTotal = document.getElementById('finalTotal');
const percentEl = document.getElementById('percent');
const retryBtn = document.getElementById('retry');
const saveBtn = document.getElementById('saveBtn');
const lbTableBody = document.querySelector('#lbTable tbody');
const saveScoreCheckbox = document.getElementById('saveScore');
const clearLbBtn = document.getElementById('clearLb');

// State
let questions = [];
let current = 0;
let score = 0;
let perQuestionTimer = 0;
let intervalId = null;

// Populate categories
function populateCategories() {
    defaultCategories.forEach(c => {
        const opt = document.createElement('option');
        opt.value = c.id;
        opt.textContent = c.name;
        categoryEl.appendChild(opt);
    });

    fetch('https://opentdb.com/api_category.php')
        .then(r => r.json())
        .then(data => {
            data.trivia_categories.forEach(cat => {
                if (!Array.from(categoryEl.options).some(o => o.value == cat.id)) {
                    const op = document.createElement('option');
                    op.value = cat.id;
                    op.textContent = cat.name;
                    categoryEl.appendChild(op);
                }
            });
        })
        .catch(() => {});
}

populateCategories();

// Shuffle
function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

// Fetch questions
async function fetchQuestions(amount, category, difficulty) {
    let url = `https://opentdb.com/api.php?amount=${amount}&type=multiple`;
    if (category && category !== 'any') url += `&category=${category}`;
    if (difficulty && difficulty !== 'any') url += `&difficulty=${difficulty}`;

    const res = await fetch(url);
    const data = await res.json();

    if (data.response_code !== 0) throw new Error('No questions found');

    return data.results.map(q => {
        const options = [...q.incorrect_answers.map(decodeHTMLEntities), decodeHTMLEntities(q.correct_answer)];

        return {
            question: decodeHTMLEntities(q.question),
            answer: decodeHTMLEntities(q.correct_answer),
            options: shuffle(options),
            raw: q
        };
    });
}

// Render question
function renderQuestion() {
    if (!questions[current]) return;

    const q = questions[current];
    questionText.textContent = `${current + 1}. ${q.question}`;
    optionsEl.innerHTML = '';
    explainEl.textContent = '';

    q.options.forEach(optText => {
        const btn = document.createElement('div');
        btn.className = 'option';
        btn.innerHTML = `<span>${optText}</span>`;
        btn.addEventListener('click', () => chooseOption(btn, optText));
        optionsEl.appendChild(btn);
    });

    totalVal.textContent = questions.length;
    scoreVal.textContent = score;

    // Timer
    clearInterval(intervalId);
    if (perQuestionTimer > 0) {
        let t = perQuestionTimer;
        timerText.textContent = `Time: ${t}s`;

        intervalId = setInterval(() => {
            t--;
            if (t >= 0) timerText.textContent = `Time: ${t}s`;
            if (t < 0) {
                clearInterval(intervalId);
                autoMarkTimeout();
            }
        }, 1000);
    } else {
        timerText.textContent = 'Timer disabled';
    }

    prevBtn.disabled = current === 0;
    nextBtn.textContent = current < questions.length - 1 ? 'Next' : 'Finish';
}

function autoMarkTimeout() {
    const q = questions[current];

    Array.from(optionsEl.children).forEach(opt => {
        opt.classList.add('disabled');
        if (opt.textContent.trim() === q.answer) opt.classList.add('correct');
    });

    explainEl.textContent = `Time's up! Correct: ${q.answer}`;
}

function chooseOption(btn, selected) {
    clearInterval(intervalId);
    const q = questions[current];

    Array.from(optionsEl.children).forEach(o => o.classList.add('disabled'));

    if (selected === q.answer) {
        btn.classList.add('correct');
        score++;
        scoreVal.textContent = score;
        explainEl.textContent = 'Correct!';
    } else {
        btn.classList.add('incorrect');

        Array.from(optionsEl.children).forEach(o => {
            if (o.textContent.trim() === q.answer) o.classList.add('correct');
        });

        explainEl.textContent = `Wrong! Correct answer: ${q.answer}`;
    }
}

// Navigation
prevBtn.addEventListener('click', () => {
    if (current > 0) {
        current--;
        renderQuestion();
    }
});

nextBtn.addEventListener('click', () => {
    if (current < questions.length - 1) {
        current++;
        renderQuestion();
    } else finishQuiz();
});

// Start quiz
startBtn.addEventListener('click', async () => {
    startBtn.disabled = true;
    startBtn.textContent = 'Loading...';

    const amount = parseInt(amountEl.value) || 10;
    const category = categoryEl.value;
    const difficulty = difficultyEl.value;
    perQuestionTimer = parseInt(timerEl.value) || 0;

    try {
        questions = await fetchQuestions(amount, category, difficulty);

        shuffleBtn.onclick = () => {
            questions = shuffle(questions);
            current = 0;
            renderQuestion();
        };

        quizEl.style.display = 'block';
        endEl.style.display = 'none';
        current = 0;
        score = 0;
        scoreVal.textContent = score;
        renderQuestion();
    } catch (err) {
        alert('Could not load questions: ' + err.message);
    } finally {
        startBtn.disabled = false;
        startBtn.textContent = 'Start Quiz';
    }
});

shuffleBtn.addEventListener('click', () => {
    questions = shuffle(questions);
    current = 0;
    renderQuestion();
});

// Finish quiz
function finishQuiz() {
    clearInterval(intervalId);

    quizEl.style.display = 'none';
    endEl.style.display = 'block';

    finalScore.textContent = score;
    finalTotal.textContent = questions.length;
    percentEl.textContent = Math.round((score / questions.length) * 100);

    saveBtn.style.display = saveScoreCheckbox.checked ? 'inline-block' : 'none';
}

// Retry
retryBtn.addEventListener('click', () => {
    endEl.style.display = 'none';
    quizEl.style.display = 'block';
    current = 0;
    score = 0;
    renderQuestion();
});

// Leaderboard
function loadLeaderboard() {
    const raw = localStorage.getItem('quiz_leaderboard');
    const arr = raw ? JSON.parse(raw) : [];

    lbTableBody.innerHTML = '';

    arr.sort((a, b) => b.score - a.score)
        .slice(0, 50)
        .forEach(row => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${row.name}</td>
                <td>${row.score}/${row.total}</td>
                <td>${new Date(row.date).toLocaleString()}</td>
            `;
            lbTableBody.appendChild(tr);
        });
}

loadLeaderboard();

saveBtn.addEventListener('click', () => {
    const name = document.getElementById("playerName").value.trim() || "Anonymous";

    fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            name: name,
            answers: questions.map((q, i) => ({
                questionId: i + 1,       // Agar OpenTrivia ka nahi, local DB ka use karna ho to alag mapping chahiye
                choiceIndex: q.options.indexOf(q.answer)
            }))
        })
    })
    .then(res => res.json())
    .then(data => {
        alert(`Score saved to database!`);
    })
    .catch(err => {
        console.error(err);
        alert("Error saving to server.");
    });
});


clearLbBtn.addEventListener('click', () => {
    if (confirm('Clear leaderboard?')) {
        localStorage.removeItem('quiz_leaderboard');
        loadLeaderboard();
    }
});

// Auto save on finish
function maybeAutoSave() {
    if (saveScoreCheckbox.checked) {
        const name = prompt('Enter name (auto-save)') || 'Anonymous';
        const raw = localStorage.getItem('quiz_leaderboard');
        const arr = raw ? JSON.parse(raw) : [];

        arr.push({
            name,
            score,
            total: questions.length,
            date: new Date().toISOString()
        });

        localStorage.setItem('quiz_leaderboard', JSON.stringify(arr));
        loadLeaderboard();
    }
}

const originalFinish = finishQuiz;
finishQuiz = function () {
    originalFinish();
    maybeAutoSave();
};

document.addEventListener('DOMContentLoaded', () => {});
