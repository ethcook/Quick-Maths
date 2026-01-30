// Apply dark mode on page load
window.addEventListener('load', () => {
    const settings = JSON.parse(localStorage.getItem('quickmathsSettings')) || { darkMode: false };
    if (settings.darkMode) {
        document.documentElement.setAttribute('data-theme', 'dark');
    }
});

// Mobile Menu Toggle
const hamburger = document.querySelector('.hamburger');
const navLinks = document.querySelector('.nav-links');

hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navLinks.classList.toggle('active');
});

// Close menu when link is clicked
document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navLinks.classList.remove('active');
    });
});

// CTA Button functionality
document.querySelectorAll('.cta-button').forEach(button => {
    button.addEventListener('click', (e) => {
        if (button.textContent.includes('Get Started')) {
            document.querySelector('#features').scrollIntoView({ behavior: 'smooth' });
        } else if (button.type === 'submit') {
            e.preventDefault();
            handleFormSubmit(e);
        }
    });
});

// Smooth scroll for navigation
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

// Add scroll effect to navbar
window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    if (window.scrollY > 50) {
        navbar.style.boxShadow = '0 4px 15px rgba(0, 0, 0, 0.15)';
    } else {
        navbar.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
    }
});

// ===== MATH PRACTICE SYSTEM =====

let currentProblem = null;
let score = 0;
let streak = 0;
let bestStreak = 0;
let questionCount = 0;
let totalQuestions = 5;
let selectedCategory = 'arithmetic';
let selectedDifficulty = 'medium';
let answeredCount = 0;
let timerInterval = null;
let timeLeft = 0;
const IMPOSSIBLE_SECONDS_PER_QUESTION = 15;
const FEEDBACK_DELAY_CORRECT = 500;
const FEEDBACK_DELAY_INCORRECT = 300;

const POINTS_BY_DIFFICULTY = {
    easy: 5,
    medium: 10,
    hard: 20,
    impossible: 35
};

function getPointsForDifficulty(difficulty) {
    return POINTS_BY_DIFFICULTY[difficulty] || POINTS_BY_DIFFICULTY.medium;
}

// Problem generators for different categories
const problemGenerators = {
    arithmetic: {
        easy: () => {
            const a = Math.floor(Math.random() * 10) + 1;
            const b = Math.floor(Math.random() * 10) + 1;
            const ops = ['+', '-', '*'];
            const op = ops[Math.floor(Math.random() * ops.length)];
            
            let answer;
            let problem;
            if (op === '+') {
                answer = a + b;
                problem = `${a} + ${b}`;
            } else if (op === '-') {
                answer = a - b;
                problem = `${a} - ${b}`;
            } else {
                answer = a * b;
                problem = `${a} × ${b}`;
            }
            return { problem, answer };
        },
        medium: () => {
            const a = Math.floor(Math.random() * 50) + 10;
            const b = Math.floor(Math.random() * 50) + 10;
            const ops = ['+', '-', '*', '/'];
            const op = ops[Math.floor(Math.random() * ops.length)];
            
            let answer;
            let problem;
            if (op === '+') {
                answer = a + b;
                problem = `${a} + ${b}`;
            } else if (op === '-') {
                answer = a - b;
                problem = `${a} - ${b}`;
            } else if (op === '*') {
                answer = a * b;
                problem = `${a} × ${b}`;
            } else {
                answer = Math.round((a / b) * 100) / 100;
                problem = `${a} ÷ ${b}`;
            }
            return { problem, answer };
        },
        hard: () => {
            const a = Math.floor(Math.random() * 200) + 50;
            const b = Math.floor(Math.random() * 200) + 50;
            const c = Math.floor(Math.random() * 100) + 10;
            const m1 = Math.floor(Math.random() * 90) + 10;
            const m2 = Math.floor(Math.random() * 90) + 10;
            
            const ops = ['(a+b)*c', '(a-b)*c', 'a*b+c', 'a*b-c', 'm1*m2'];
            const op = ops[Math.floor(Math.random() * ops.length)];
            
            let answer;
            let problem;
            if (op === '(a+b)*c') {
                answer = (a + b) * c;
                problem = `(${a} + ${b}) × ${c}`;
            } else if (op === '(a-b)*c') {
                answer = (a - b) * c;
                problem = `(${a} - ${b}) × ${c}`;
            } else if (op === 'a*b+c') {
                answer = a * b + c;
                problem = `${a} × ${b} + ${c}`;
            } else if (op === 'a*b-c') {
                answer = a * b - c;
                problem = `${a} × ${b} - ${c}`;
            } else {
                answer = m1 * m2;
                problem = `${m1} × ${m2}`;
            }
            return { problem, answer };
        }
    },
    algebra: {
        easy: () => {
            const a = Math.floor(Math.random() * 10) + 1;
            const b = Math.floor(Math.random() * 10) + 1;
            const answer = a;
            const problem = `Solve: ${a}x = ${a * b}. Find x`;
            return { problem, answer };
        },
        medium: () => {
            const a = Math.floor(Math.random() * 10) + 1;
            const b = Math.floor(Math.random() * 10) + 1;
            const x = Math.floor(Math.random() * 10) + 1;
            const answer = x;
            const result = a * x + b;
            const problem = `Solve: ${a}x + ${b} = ${result}. Find x`;
            return { problem, answer };
        },
        hard: () => {
            const a = Math.floor(Math.random() * 10) + 1;
            const b = Math.floor(Math.random() * 10) + 1;
            const c = Math.floor(Math.random() * 10) + 1;
            const x = Math.floor(Math.random() * 10) + 1;
            const answer = x;
            const result = a * x + b * x + c;
            const problem = `Solve: ${a}x + ${b}x + ${c} = ${result}. Find x`;
            return { problem, answer };
        }
    },
    geometry: {
        easy: () => {
            const side = Math.floor(Math.random() * 10) + 2;
            const answer = side * 4;
            const problem = `Find the perimeter of a square with side ${side} cm`;
            return { problem, answer };
        },
        medium: () => {
            const length = Math.floor(Math.random() * 15) + 5;
            const width = Math.floor(Math.random() * 15) + 5;
            const answer = length * width;
            const problem = `Find the area of a rectangle with length ${length} cm and width ${width} cm`;
            return { problem, answer };
        },
        hard: () => {
            const a = Math.floor(Math.random() * 10) + 5;
            const b = Math.floor(Math.random() * 10) + 5;
            const answer = Math.round(Math.sqrt(a * a + b * b) * 100) / 100;
            const problem = `Find the hypotenuse of a right triangle with sides ${a} and ${b} (round to 2 decimals)`;
            return { problem, answer };
        }
    },
    exponents: {
        easy: () => {
            const base = Math.floor(Math.random() * 8) + 2;
            const exp = Math.floor(Math.random() * 3) + 2;
            const answer = Math.pow(base, exp);
            const problem = `Calculate: ${base}^${exp}`;
            return { problem, answer };
        },
        medium: () => {
            const base = Math.floor(Math.random() * 5) + 2;
            const exp1 = Math.floor(Math.random() * 3) + 2;
            const exp2 = Math.floor(Math.random() * 3) + 1;
            const answer = Math.pow(base, exp1 + exp2);
            const problem = `Calculate: ${base}^${exp1} × ${base}^${exp2}`;
            return { problem, answer };
        },
        hard: () => {
            const base = Math.floor(Math.random() * 5) + 2;
            const num = Math.floor(Math.random() * 20) + 10;
            const answer = Math.round(Math.sqrt(num) * 100) / 100;
            const problem = `Calculate: √${num} (round to 2 decimals)`;
            return { problem, answer };
        }
    },
    fractions: {
        easy: () => {
            const num1 = Math.floor(Math.random() * 5) + 1;
            const den1 = Math.floor(Math.random() * 4) + 2;
            const num2 = Math.floor(Math.random() * 5) + 1;
            const den2 = den1;
            const answerNum = num1 + num2;
            const answer = Math.round((answerNum / den1) * 100) / 100;
            const problem = `Add: ${num1}/${den1} + ${num2}/${den1}`;
            return { problem, answer };
        },
        medium: () => {
            const num1 = Math.floor(Math.random() * 7) + 1;
            const den1 = Math.floor(Math.random() * 4) + 2;
            const num2 = Math.floor(Math.random() * 7) + 1;
            const den2 = Math.floor(Math.random() * 4) + 2;
            const answerNum = num1 * den2 + num2 * den1;
            const answerDen = den1 * den2;
            const answer = Math.round((answerNum / answerDen) * 100) / 100;
            const problem = `Add: ${num1}/${den1} + ${num2}/${den2}`;
            return { problem, answer };
        },
        hard: () => {
            const num1 = Math.floor(Math.random() * 10) + 1;
            const den1 = Math.floor(Math.random() * 6) + 3;
            const num2 = Math.floor(Math.random() * 10) + 1;
            const den2 = Math.floor(Math.random() * 6) + 3;
            const answer = Math.round((num1 / den1) * (num2 / den2) * 100) / 100;
            const problem = `Multiply: ${num1}/${den1} × ${num2}/${den2}`;
            return { problem, answer };
        }
    },
    decimals: {
        easy: () => {
            const a = (Math.floor(Math.random() * 10) + 1) / 10;
            const b = (Math.floor(Math.random() * 10) + 1) / 10;
            const answer = Math.round((a + b) * 100) / 100;
            const problem = `Add: ${a.toFixed(1)} + ${b.toFixed(1)}`;
            return { problem, answer };
        },
        medium: () => {
            const a = (Math.floor(Math.random() * 50) + 10) / 100;
            const b = (Math.floor(Math.random() * 50) + 10) / 100;
            const answer = Math.round((a * b) * 100) / 100;
            const problem = `Multiply: ${a.toFixed(2)} × ${b.toFixed(2)}`;
            return { problem, answer };
        },
        hard: () => {
            const a = (Math.floor(Math.random() * 100) + 50) / 100;
            const b = (Math.floor(Math.random() * 100) + 50) / 100;
            const answer = Math.round((a / b) * 100) / 100;
            const problem = `Divide: ${a.toFixed(2)} ÷ ${b.toFixed(2)}`;
            return { problem, answer };
        }
    },
    percentages: {
        easy: () => {
            const whole = Math.floor(Math.random() * 100) + 50;
            const percent = Math.floor(Math.random() * 5) * 10 + 10;
            const answer = Math.round((whole * percent / 100) * 100) / 100;
            const problem = `What is ${percent}% of ${whole}?`;
            return { problem, answer };
        },
        medium: () => {
            const whole = Math.floor(Math.random() * 200) + 100;
            const percent = Math.floor(Math.random() * 10) * 5 + 15;
            const answer = Math.round((whole * percent / 100) * 100) / 100;
            const problem = `What is ${percent}% of ${whole}?`;
            return { problem, answer };
        },
        hard: () => {
            const part = Math.floor(Math.random() * 100) + 50;
            const whole = Math.floor(Math.random() * 200) + 150;
            const answer = Math.round((part / whole * 100) * 100) / 100;
            const problem = `${part} is what percent of ${whole}? (round to 1 decimal)`;
            return { problem, answer };
        }
    },
    trigonometry: {
        easy: () => {
            const angles = [30, 45, 60, 90];
            const angle = angles[Math.floor(Math.random() * angles.length)];
            let answer;
            let problem;
            if (angle === 30) {
                answer = 0.5;
                problem = `What is sin(${angle}°)?`;
            } else if (angle === 45) {
                answer = Math.round(Math.sqrt(2) / 2 * 100) / 100;
                problem = `What is sin(${angle}°)? (round to 2 decimals)`;
            } else if (angle === 60) {
                answer = Math.round(Math.sqrt(3) / 2 * 100) / 100;
                problem = `What is sin(${angle}°)? (round to 2 decimals)`;
            } else {
                answer = 1;
                problem = `What is sin(${angle}°)?`;
            }
            return { problem, answer };
        },
        medium: () => {
            const angles = [30, 45, 60];
            const angle = angles[Math.floor(Math.random() * angles.length)];
            let answer;
            const functions = ['sin', 'cos', 'tan'];
            const func = functions[Math.floor(Math.random() * functions.length)];
            
            if (func === 'sin') {
                answer = angle === 30 ? 0.5 : angle === 45 ? Math.round(Math.sqrt(2) / 2 * 100) / 100 : Math.round(Math.sqrt(3) / 2 * 100) / 100;
            } else if (func === 'cos') {
                answer = angle === 30 ? Math.round(Math.sqrt(3) / 2 * 100) / 100 : angle === 45 ? Math.round(Math.sqrt(2) / 2 * 100) / 100 : 0.5;
            } else {
                answer = angle === 30 ? Math.round(1 / Math.sqrt(3) * 100) / 100 : angle === 45 ? 1 : Math.round(Math.sqrt(3) * 100) / 100;
            }
            const problem = `What is ${func}(${angle}°)? (round to 2 decimals)`;
            return { problem, answer };
        },
        hard: () => {
            const a = Math.floor(Math.random() * 8) + 3;
            const b = Math.floor(Math.random() * 8) + 3;
            const c = Math.round(Math.sqrt(a * a + b * b) * 100) / 100;
            const angle = Math.round(Math.atan(b / a) * 180 / Math.PI * 100) / 100;
            const problem = `In a right triangle with sides ${a} and ${b}, what is the angle opposite the side of length ${b}? (round to 1 decimal in degrees)`;
            return { problem, answer: angle };
        }
    }
};

function startPractice() {
    selectedCategory = document.getElementById('categorySelect').value;
    selectedDifficulty = document.getElementById('difficultySelect').value;
    totalQuestions = parseInt(document.getElementById('questionsSelect').value);
    
    score = 0;
    streak = 0;
    bestStreak = 0;
    questionCount = 0;
    answeredCount = 0;

    if (selectedDifficulty === 'impossible') {
        timeLeft = totalQuestions * IMPOSSIBLE_SECONDS_PER_QUESTION;
        startTimer();
    } else {
        stopTimer();
        updateTimerDisplay('—');
    }
    
    // Track the session
    trackSession();
    
    document.querySelector('.practice-controls').style.display = 'none';
    document.getElementById('practiceInterface').style.display = 'block';
    document.getElementById('resultsScreen').style.display = 'none';
    
    generateNextProblem();
}

function generateNextProblem() {
    questionCount++;
    if (questionCount > totalQuestions) {
        endPractice();
        return;
    }

    const normalizedDifficulty = selectedDifficulty === 'impossible' ? 'hard' : selectedDifficulty;
    const difficultyKey = problemGenerators[selectedCategory][normalizedDifficulty] ? normalizedDifficulty : 'hard';
    const generator = problemGenerators[selectedCategory][difficultyKey];
    currentProblem = generator();

    document.getElementById('problemText').textContent = currentProblem.problem;
    document.getElementById('answerInput').value = '';
    document.getElementById('answerInput').focus();
    document.getElementById('feedback').textContent = '';
    document.getElementById('feedback').className = 'feedback';
    document.getElementById('questionNum').textContent = questionCount;
    
    updateProgressBar();
}

function submitAnswer() {
    const userAnswer = document.getElementById('answerInput').value.trim();
    const feedback = document.getElementById('feedback');
    
    if (!userAnswer) {
        feedback.textContent = 'Please enter an answer!';
        feedback.className = 'feedback error';
        return;
    }

    answeredCount += 1;
    
    const parsedAnswer = parseFloat(userAnswer);
    const correctAnswer = typeof currentProblem.answer === 'number' ? currentProblem.answer : parseFloat(currentProblem.answer);
    
    // Allow for small floating point differences
    const isCorrect = Math.abs(parsedAnswer - correctAnswer) < 0.01;

    // Track every answered question (correct or incorrect)
    trackQuestion();
    
    let delay = FEEDBACK_DELAY_CORRECT;
    
    if (isCorrect) {
        score++;
        streak++;
        if (streak > bestStreak) bestStreak = streak;

        const points = getPointsForDifficulty(selectedDifficulty);
        feedback.textContent = `✓ Correct! +${points} points`;
        feedback.className = 'feedback correct';
        
        // Award points
        awardPoints(points, selectedCategory);
    } else {
        streak = 0;
        feedback.textContent = '✗ Incorrect';
        feedback.className = 'feedback incorrect';
        delay = FEEDBACK_DELAY_INCORRECT;
    }
    
    document.getElementById('score').textContent = score;
    document.getElementById('streak').textContent = streak;
    
    setTimeout(() => {
        generateNextProblem();
    }, delay);
}

function checkAnswer(event) {
    if (event.key === 'Enter') {
        submitAnswer();
    }
}

function endPractice() {
    stopTimer();
    document.getElementById('practiceInterface').style.display = 'none';
    document.getElementById('resultsScreen').style.display = 'block';
    
    const attempted = Math.max(answeredCount, 1);
    const accuracy = Math.round((score / attempted) * 100);
    document.getElementById('finalScore').textContent = score;
    document.getElementById('accuracy').textContent = accuracy;
    document.getElementById('bestStreak').textContent = bestStreak;
    
    // Auto-reset after 4 seconds
    setTimeout(() => {
        resetPractice();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 4000);
}

function quitPractice() {
    if (confirm('Are you sure you want to quit? Your progress will be lost.')) {
        resetPractice();
    }
}

// Points tracking functions
function awardPoints(points, topic) {
    let progressData = JSON.parse(localStorage.getItem('quickmathsProgress')) || {
        totalPoints: 0,
        totalQuestions: 0,
        correctAnswers: 0,
        sessions: 0,
        topicPoints: {}
    };
    
    progressData.totalPoints += points;
    progressData.correctAnswers += 1;
    
    if (!progressData.topicPoints[topic]) {
        progressData.topicPoints[topic] = 0;
    }
    progressData.topicPoints[topic] += points;
    
    localStorage.setItem('quickmathsProgress', JSON.stringify(progressData));
}

function trackQuestion() {
    let progressData = JSON.parse(localStorage.getItem('quickmathsProgress')) || {
        totalPoints: 0,
        totalQuestions: 0,
        correctAnswers: 0,
        sessions: 0,
        topicPoints: {}
    };
    
    progressData.totalQuestions += 1;
    
    localStorage.setItem('quickmathsProgress', JSON.stringify(progressData));
}

function trackSession() {
    let progressData = JSON.parse(localStorage.getItem('quickmathsProgress')) || {
        totalPoints: 0,
        totalQuestions: 0,
        correctAnswers: 0,
        sessions: 0,
        topicPoints: {}
    };
    
    progressData.sessions += 1;
    
    localStorage.setItem('quickmathsProgress', JSON.stringify(progressData));
}

function resetPractice() {
    stopTimer();
    document.querySelector('.practice-controls').style.display = 'block';
    document.getElementById('practiceInterface').style.display = 'none';
    document.getElementById('resultsScreen').style.display = 'none';
}

function updateProgressBar() {
    const progress = (questionCount / totalQuestions) * 100;
    document.getElementById('progressFill').style.width = progress + '%';
}

function startTimer() {
    stopTimer();
    updateTimerDisplay(formatTime(timeLeft));
    timerInterval = setInterval(() => {
        timeLeft -= 1;
        updateTimerDisplay(formatTime(timeLeft));
        if (timeLeft <= 0) {
            stopTimer();
            document.getElementById('feedback').textContent = '⏱️ Time’s up!';
            document.getElementById('feedback').className = 'feedback incorrect';
            endPractice();
        }
    }, 1000);
}

function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

function updateTimerDisplay(text) {
    const timerEl = document.getElementById('timer');
    if (timerEl) timerEl.textContent = text;
}

function formatTime(seconds) {
    const s = Math.max(seconds, 0);
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${r.toString().padStart(2, '0')}`;
}
