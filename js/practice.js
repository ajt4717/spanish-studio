
/* =========================================================
   FILE: js/practice.js
   Flashcards, quizzes and practice
========================================================= */

"use strict";


/* =========================================================
   FLASHCARDS
========================================================= */

let flashcardWords = [];
let flashcardIndex = 0;
let flashcardFlipped = false;


/* ---------------- START FLASHCARDS ---------------- */

function startFlashcards() {

    const level =
        document.getElementById("flashcard-level")?.value || "ALL";

    const allWords = getAllVocabulary();

    flashcardWords = allWords.filter(word => {

        return level === "ALL" || word.level === level;

    });

    flashcardIndex = 0;
    flashcardFlipped = false;

    renderFlashcard();
}


/* ---------------- RENDER FLASHCARD ---------------- */



function renderFlashcard() {

    const card = document.getElementById("flashcard");

    if (!card) return;

    if (!flashcardWords.length) {

        setFlashcardText("flashcard-spanish", "No words yet");
        setFlashcardText("flashcard-pronunciation", "");
        setFlashcardText("flashcard-english", "");
        setFlashcardText("flashcard-example", "");
        setFlashcardText("flashcard-example-translation", "");
        setFlashcardText("flashcard-counter", "0 / 0");

        card.classList.remove("flipped");
        return;
    }

    const word = flashcardWords[flashcardIndex];

    // FRONT: Spanish word and pronunciation
    setFlashcardText("flashcard-spanish", word.spanish);
    setFlashcardText("flashcard-pronunciation", word.pronunciation);

    // BACK: English meaning and examples
    setFlashcardText("flashcard-english", word.english);
    setFlashcardText("flashcard-example", word.exampleEs);
    setFlashcardText(
        "flashcard-example-translation",
        word.exampleEn
    );

    setFlashcardText(
        "flashcard-counter",
        `${flashcardIndex + 1} / ${flashcardWords.length}`
    );

    flashcardFlipped = false;
    card.classList.remove("flipped");
}




function setFlashcardText(id, value) {

    const element = document.getElementById(id);

    if (element) {
        element.textContent = value || "";
    }
}


/* ---------------- FLIP FLASHCARD ---------------- */

function flipFlashcard() {

    if (!flashcardWords.length) return;

    flashcardFlipped = !flashcardFlipped;

    const card = document.getElementById("flashcard");

    if (card) {
        card.classList.toggle("flipped", flashcardFlipped);
    }
}


/* ---------------- NEXT / PREVIOUS ---------------- */

function nextFlashcard() {

    if (!flashcardWords.length) return;

    flashcardIndex =
        (flashcardIndex + 1) % flashcardWords.length;

    renderFlashcard();
}


function previousFlashcard() {

    if (!flashcardWords.length) return;

    flashcardIndex =
        (flashcardIndex - 1 + flashcardWords.length)
        % flashcardWords.length;

    renderFlashcard();
}


/* ---------------- SPEAK CURRENT FLASHCARD ---------------- */

function speakCurrentFlashcard() {

    if (!flashcardWords.length) return;

    const word = flashcardWords[flashcardIndex];

    speakSpanish(word.spanish);
}


/* =========================================================
   QUIZ SYSTEM
========================================================= */

let currentQuiz = [];
let currentQuizIndex = 0;
let currentQuizScore = 0;
let currentQuizType = "mixed";
let quizAnswered = false;


/* ---------------- START QUIZ ---------------- */

function startQuiz(type = "mixed") {

    currentQuizType = type;

    const questions = buildQuizQuestions(type);

    if (!questions.length) {

        const container = document.getElementById("quiz-container");

        if (container) {
            container.innerHTML = `
                <div class="no-results">
                    There is not enough lesson data to create this quiz yet.
                    Add lesson vocabulary and exercises first.
                </div>
            `;
        }

        return;
    }

    currentQuiz = shuffleArray(questions).slice(0, 10);

    currentQuizIndex = 0;
    currentQuizScore = 0;
    quizAnswered = false;

    renderQuizQuestion();
}


/* ---------------- BUILD QUIZ QUESTIONS ---------------- */

function buildQuizQuestions(type) {

    const questions = [];

    const words = getAllVocabulary();

    if (type === "vocabulary" || type === "mixed") {

        words.forEach(word => {

            const distractors = shuffleArray(
                words.filter(item => item.id !== word.id)
            ).slice(0, 3);

            if (distractors.length < 3) return;

            const options = shuffleArray([
                word.english,
                ...distractors.map(item => item.english)
            ]);

            questions.push({
                type: "vocabulary",
                question: `What does "${word.spanish}" mean?`,
                options,
                answer: options.indexOf(word.english),
                explanation:
                    `${word.spanish} means ${word.english}.`
            });

            const reverseOptions = shuffleArray([
                word.spanish,
                ...distractors.map(item => item.spanish)
            ]);

            questions.push({
                type: "vocabulary",
                question: `Which Spanish word means "${word.english}"?`,
                options: reverseOptions,
                answer: reverseOptions.indexOf(word.spanish),
                explanation:
                    `${word.english} in Spanish is ${word.spanish}.`
            });

        });
    }

    if (type === "grammar" || type === "mixed") {

        window.lessons.forEach(lesson => {

            (lesson.exercises || []).forEach(exercise => {

                questions.push({
                    type: "grammar",
                    question: exercise.question,
                    options: [...exercise.options],
                    answer: exercise.answer,
                    explanation: exercise.explanation || "",
                    level: lesson.level
                });

            });

        });
    }

    return questions;
}


/* ---------------- RENDER QUIZ QUESTION ---------------- */

function renderQuizQuestion() {

    const container = document.getElementById("quiz-container");

    if (!container) return;

    if (currentQuizIndex >= currentQuiz.length) {
        showQuizResult();
        return;
    }

    const question = currentQuiz[currentQuizIndex];

    quizAnswered = false;

    container.innerHTML = `

        <div class="quiz-progress">

            <div class="level-progress-heading">
                <span>
                    Question ${currentQuizIndex + 1}
                    of ${currentQuiz.length}
                </span>

                <span>
                    Score: ${currentQuizScore}
                </span>
            </div>

            <div class="progress-track">
                <div class="progress-fill"
                     style="width:${(currentQuizIndex / currentQuiz.length) * 100}%">
                </div>
            </div>

        </div>


        <div class="quiz-question">
            ${escapeHTML(question.question)}
        </div>


        <div class="quiz-options">

            ${question.options.map((option, index) => `

                <button class="quiz-option"
                        onclick="answerQuiz(${index}, this)">

                    ${escapeHTML(option)}

                </button>

            `).join("")}

        </div>


        <div id="quiz-feedback"></div>

        <div class="quiz-next-area"
             style="margin-top:18px;">

            <button class="primary-button"
                    id="quiz-next-button"
                    onclick="nextQuizQuestion()"
                    disabled>
                Next Question →
            </button>

        </div>

    `;
}


/* ---------------- ANSWER QUIZ ---------------- */

function answerQuiz(selectedIndex, button) {

    if (quizAnswered) return;

    const question = currentQuiz[currentQuizIndex];

    const correct = selectedIndex === question.answer;

    quizAnswered = true;

    if (correct) {
        currentQuizScore++;
    }

    document.querySelectorAll("#quiz-container .quiz-option")
        .forEach((option, index) => {

            option.disabled = true;

            if (index === question.answer) {
                option.classList.add("correct");
            } else if (index === selectedIndex && !correct) {
                option.classList.add("incorrect");
            }

        });

    const feedback = document.getElementById("quiz-feedback");

    if (feedback) {

        feedback.className = correct
            ? "quiz-feedback correct"
            : "quiz-feedback incorrect";

        feedback.textContent =
            (correct ? "Correct! " : "Incorrect. ") +
            (question.explanation || "");
    }

    const nextButton = document.getElementById("quiz-next-button");

    if (nextButton) {
        nextButton.disabled = false;
    }

    recordActivity("practice", 1);
}


/* ---------------- NEXT QUESTION ---------------- */

function nextQuizQuestion() {

    if (!quizAnswered) return;

    currentQuizIndex++;

    renderQuizQuestion();
}


/* ---------------- SHOW QUIZ RESULT ---------------- */

function showQuizResult() {

    const container = document.getElementById("quiz-container");

    if (!container) return;

    const percentage = Math.round(
        currentQuizScore / currentQuiz.length * 100
    );

    const result = {
        type: currentQuizType,
        score: currentQuizScore,
        total: currentQuiz.length,
        percentage,
        date: getTodayKey()
    };

    window.appProgress.quizResults.push(result);

    saveProgress();

    container.innerHTML = `

        <div class="empty-state">

            <div class="empty-icon">🏆</div>

            <h2>Quiz Completed!</h2>

            <p>You have completed the ${escapeHTML(currentQuizType)} quiz.</p>

            <h2 style="color:var(--primary); margin:18px 0;">
                ${percentage}%
            </h2>

            <p>
                Correct answers:
                <strong>${currentQuizScore} / ${currentQuiz.length}</strong>
            </p>

            <p>
                ${getQuizMessage(percentage)}
            </p>

            <button class="primary-button"
                    onclick="startQuiz('${escapeHTML(currentQuizType)}')">
                Try Again
            </button>

            <button class="secondary-button"
                    onclick="navigateTo('practice')">
                Back to Practice
            </button>

        </div>

    `;

    updateDashboard();
}


function getQuizMessage(percentage) {

    if (percentage >= 90) {
        return "¡Excelente! Excellent work!";
    }

    if (percentage >= 70) {
        return "¡Muy bien! Very good!";
    }

    if (percentage >= 50) {
        return "Good effort. Keep practising!";
    }

    return "Keep learning. You will improve with practice!";
}


/* ---------------- SHUFFLE ARRAY ---------------- */

function shuffleArray(array) {

    const result = [...array];

    for (let i = result.length - 1; i > 0; i--) {

        const j = Math.floor(Math.random() * (i + 1));

        [result[i], result[j]] = [result[j], result[i]];
    }

    return result;
}


/* ---------------- EXPOSE FUNCTIONS ---------------- */

Object.assign(window, {
    startFlashcards,
    renderFlashcard,
    flipFlashcard,
    nextFlashcard,
    previousFlashcard,
    speakCurrentFlashcard,
    startQuiz,
    buildQuizQuestions,
    answerQuiz,
    nextQuizQuestion,
    showQuizResult,
    shuffleArray
});
