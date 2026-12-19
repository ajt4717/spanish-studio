
/* =========================================================
   SPANISH LEARNING ACADEMY 3.4
   FILE: js/app.js
   Main application controller
========================================================= */

"use strict";

/* ---------------- GLOBAL APPLICATION DATA ---------------- */

window.lessons = window.lessons || [];

window.appProgress = window.appProgress || {
    completedLessons: [],
    learnedWords: [],
    quizResults: [],
    activity: [],
    dailyActivity: {},
    lastActiveDate: null,
    currentLevel: "A1",
    recentLesson: null
};

window.currentLesson = null;


/* ---------------- LESSON REGISTRATION ---------------- */

/*
Each individual lesson file will use:

registerLesson({
    id: "A1-01",
    level: "A1",
    title: "...",
    description: "...",
    vocabulary: [...],
    story: [...],
    storyEn: [...],
    storyQuestions: [...],
    grammar: {...},
    exercises: [...]
});
*/

window.registerLesson = function (lesson) {

    if (!lesson || !lesson.id) {
        console.error("Invalid lesson: every lesson needs an ID.");
        return;
    }

    const existingIndex = window.lessons.findIndex(
        item => item.id === lesson.id
    );

    if (existingIndex >= 0) {
        window.lessons[existingIndex] = lesson;
    } else {
        window.lessons.push(lesson);
    }
};


/* ---------------- STORAGE ---------------- */

const PROGRESS_STORAGE_KEY = "spanishAcademyProgress34";

function loadProgress() {

    try {
        const saved = localStorage.getItem(PROGRESS_STORAGE_KEY);

        if (saved) {
            const parsed = JSON.parse(saved);

            window.appProgress = {
                ...window.appProgress,
                ...parsed
            };
        }

    } catch (error) {
        console.error("Could not load saved progress:", error);
    }
}


function saveProgress() {

    try {
        localStorage.setItem(
            PROGRESS_STORAGE_KEY,
            JSON.stringify(window.appProgress)
        );

    } catch (error) {
        console.error("Could not save progress:", error);
    }
}


/* ---------------- DATE HELPERS ---------------- */

function getTodayKey() {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


function recordActivity(type, amount = 1) {

    const today = getTodayKey();

    if (!window.appProgress.dailyActivity[today]) {
        window.appProgress.dailyActivity[today] = {
            words: 0,
            lessons: 0,
            practice: 0
        };
    }

    const daily = window.appProgress.dailyActivity[today];

    if (Object.prototype.hasOwnProperty.call(daily, type)) {
        daily[type] += amount;
    }

    window.appProgress.lastActiveDate = today;

    window.appProgress.activity.unshift({
        type,
        amount,
        date: today,
        timestamp: Date.now()
    });

    window.appProgress.activity =
        window.appProgress.activity.slice(0, 30);

    saveProgress();
    updateDashboard();
}


/* ---------------- PROGRESS ACTIONS ---------------- */

function markLessonCompleted(lessonId) {

    if (!window.appProgress.completedLessons.includes(lessonId)) {

        window.appProgress.completedLessons.push(lessonId);

        recordActivity("lessons", 1);
    }

    saveProgress();
    updateDashboard();
}


function markWordLearned(wordId) {

    if (!window.appProgress.learnedWords.includes(wordId)) {

        window.appProgress.learnedWords.push(wordId);

        recordActivity("words", 1);
    }

    saveProgress();
    updateDashboard();

    // Refresh vocabulary library
    if (typeof renderVocabularyLibrary === "function") {
        renderVocabularyLibrary();
    }
}


function isWordLearned(wordId) {
    return window.appProgress.learnedWords.includes(wordId);
}


function isLessonCompleted(lessonId) {
    return window.appProgress.completedLessons.includes(lessonId);
}


/* ---------------- NAVIGATION ---------------- */

const pageTitles = {
    dashboard: [
        "Dashboard",
        "Welcome to your Spanish learning journey."
    ],

    lessons: [
        "All Lessons",
        "Explore Spanish lessons from A1 to C2."
    ],

    vocabulary: [
        "Vocabulary",
        "Build your Spanish vocabulary."
    ],

    flashcards: [
        "Flashcards",
        "Practise and remember Spanish words."
    ],

    practice: [
        "Practice & Quizzes",
        "Test your Spanish knowledge."
    ],

    grammar: [
        "Grammar",
        "Understand Spanish grammar step by step."
    ],

    progress: [
        "My Progress",
        "Review your learning achievements."
    ],

    "lesson-detail": [
        "Lesson Details",
        "Study vocabulary, stories and grammar."
    ]
};


function navigateTo(pageName) {

    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    const target = document.getElementById(`page-${pageName}`);

    if (!target) {
        console.warn("Page not found:", pageName);
        return;
    }

    target.classList.add("active");

    document.querySelectorAll(".nav-item").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.page === pageName
        );
    });

    const titleData = pageTitles[pageName] || ["Spanish Academy", ""];

    const titleElement = document.getElementById("page-title");
    const subtitleElement = document.getElementById("page-subtitle");

    if (titleElement) titleElement.textContent = titleData[0];
    if (subtitleElement) subtitleElement.textContent = titleData[1];

    if (pageName === "dashboard") {
        updateDashboard();
    }

    if (pageName === "lessons") {
        renderLessonList();
    }

    if (pageName === "vocabulary") {
        renderVocabularyLibrary();
    }

    if (pageName === "grammar") {
        renderGrammarLibrary();
    }

    if (pageName === "progress") {
        renderProgressPage();
    }

    const sidebar = document.getElementById("sidebar");

    if (sidebar) {
        sidebar.classList.remove("open");
    }

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


function toggleSidebar() {

    const sidebar = document.getElementById("sidebar");

    if (sidebar) {
        sidebar.classList.toggle("open");
    }
}


/* ---------------- LEVEL FILTER ---------------- */

function filterLessonsByLevel(level) {

    navigateTo("lessons");

    const filter = document.getElementById("lesson-level-filter");

    if (filter) {
        filter.value = level;
    }

    renderLessonList();
}


/* ---------------- DASHBOARD ---------------- */

function updateDashboard() {

    const totalLessons = window.lessons.length;

    const completed = window.appProgress.completedLessons.length;

    const learned = window.appProgress.learnedWords.length;

    const totalWords = window.lessons.reduce(
        (sum, lesson) => sum + (lesson.vocabulary || []).length,
        0
    );

    setText("total-lessons", totalLessons || 55);
    setText("completed-lessons", completed);
    setText("learned-words", learned);

    setText(
        "learning-streak",
        calculateLearningStreak() + " days"
    );

    setText("vocabulary-total", totalWords);
    setText("vocabulary-learned", learned);
    setText(
        "vocabulary-remaining",
        Math.max(0, totalWords - learned)
    );

    const today = getTodayKey();

    const daily = window.appProgress.dailyActivity[today] || {
        words: 0,
        lessons: 0,
        practice: 0
    };

    setText("daily-words-count", `${daily.words} / 10`);
    setText("daily-lessons-count", `${daily.lessons} / 1`);
    setText("daily-practice-count", `${daily.practice} / 5`);

    setProgressWidth("daily-words-progress", daily.words, 10);
    setProgressWidth("daily-lessons-progress", daily.lessons, 1);
    setProgressWidth("daily-practice-progress", daily.practice, 5);

    renderRecentLesson();
}


function setText(id, value) {

    const element = document.getElementById(id);

    if (element) {
        element.textContent = value;
    }
}


function setProgressWidth(id, value, target) {

    const element = document.getElementById(id);

    if (element) {
        const percentage = Math.min(100, (value / target) * 100);
        element.style.width = percentage + "%";
    }
}


function calculateLearningStreak() {

    const activityDates = Object.keys(
        window.appProgress.dailyActivity
    ).sort().reverse();

    if (activityDates.length === 0) return 0;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    let expectedDate = activityDates.includes(getTodayKey())
        ? today
        : yesterday;

    let streak = 0;

    for (const dateString of activityDates) {

        const current = new Date(dateString + "T00:00:00");

        if (current.getTime() !== expectedDate.getTime()) {
            break;
        }

        streak++;

        expectedDate.setDate(expectedDate.getDate() - 1);
    }

    return streak;
}


function renderRecentLesson() {

    const container = document.getElementById("recent-lesson");

    if (!container) return;

    const recentId = window.appProgress.recentLesson;

    const lesson = window.lessons.find(
        item => item.id === recentId
    );

    if (!lesson) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📚</div>
                <h3>Your journey starts here!</h3>
                <p>Open your first lesson to begin learning Spanish.</p>
                <button class="primary-button"
                        onclick="navigateTo('lessons')">
                    Start Learning
                </button>
            </div>
        `;
        return;
    }

    container.innerHTML = `
        <div class="lesson-card">
            <div class="lesson-card-top">
                <span class="lesson-level-badge">
                    ${escapeHTML(lesson.level)}
                </span>
                <span class="lesson-status-badge">
                    Recent
                </span>
            </div>

            <h3>${escapeHTML(lesson.title)}</h3>

            <p>${escapeHTML(lesson.description || "")}</p>

            <div class="lesson-card-footer">
                <span>${lesson.vocabulary?.length || 0} words</span>

                <button onclick="openLesson('${escapeHTML(lesson.id)}')">
                    Continue →
                </button>
            </div>
        </div>
    `;
}


/* ---------------- PROGRESS PAGE ---------------- */

function renderProgressPage() {

    updateDashboard();

    setText(
        "progress-completed",
        window.appProgress.completedLessons.length
    );

    setText(
        "progress-words",
        window.appProgress.learnedWords.length
    );

    setText(
        "progress-quizzes",
        window.appProgress.quizResults.length
    );

    const results = window.appProgress.quizResults;

    const average = results.length
        ? Math.round(
            results.reduce((sum, item) => sum + item.percentage, 0)
            / results.length
        )
        : 0;

    setText("progress-average", average + "%");

    const levels = ["A1", "A2", "B1", "B2", "C1", "C2"];

    const container = document.getElementById("level-progress-list");

    if (container) {

        container.innerHTML = levels.map(level => {

            const levelLessons = window.lessons.filter(
                lesson => lesson.level === level
            );

            const completed = levelLessons.filter(
                lesson => isLessonCompleted(lesson.id)
            ).length;

            const percentage = levelLessons.length
                ? Math.round(completed / levelLessons.length * 100)
                : 0;

            return `
                <div class="level-progress-item">
                    <div class="level-progress-heading">
                        <span>${level}</span>
                        <span>${completed}/${levelLessons.length} lessons</span>
                    </div>

                    <div class="progress-track">
                        <div class="progress-fill"
                             style="width:${percentage}%"></div>
                    </div>
                </div>
            `;

        }).join("");
    }

    const activityContainer = document.getElementById("activity-list");

    if (activityContainer) {

        if (!window.appProgress.activity.length) {

            activityContainer.innerHTML = `
                <p class="muted-text">
                    Your activity will appear here.
                </p>
            `;

        } else {

            activityContainer.innerHTML =
                window.appProgress.activity.slice(0, 10).map(item => {

                    const labels = {
                        words: "Vocabulary words learned",
                        lessons: "Lessons completed",
                        practice: "Practice questions completed"
                    };

                    return `
                        <div class="activity-item">
                            <span>${escapeHTML(labels[item.type] || item.type)}</span>
                            <span>${item.amount} · ${escapeHTML(item.date)}</span>
                        </div>
                    `;

                }).join("");
        }
    }
}


/* ---------------- HTML ESCAPING ---------------- */

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}


/* ---------------- INITIALIZATION ---------------- */

function initializeApplication() {

    loadProgress();

    updateDashboard();

    renderLessonList();

    console.log(
        "Spanish Learning Academy loaded:",
        window.lessons.length,
        "lessons"
    );
}


/*
The DOMContentLoaded event fires after all deferred scripts
(including the lesson-data files) have executed.
*/

document.addEventListener(
    "DOMContentLoaded",
    initializeApplication
);


/* ---------------- MAKE FUNCTIONS AVAILABLE ---------------- */

Object.assign(window, {
    navigateTo,
    toggleSidebar,
    filterLessonsByLevel,
    updateDashboard,
    recordActivity,
    markLessonCompleted,
    markWordLearned,
    isWordLearned,
    isLessonCompleted,
    renderProgressPage,
    escapeHTML
});
