
/* =========================================================
   FILE: js/lessons.js
   Lesson browser and lesson detail
========================================================= */

"use strict";



/* ---------------- LESSON BROWSER ---------------- */

function getLessonBrowserStatus(lesson) {

    if (window.isLessonCompleted(lesson.id)) {
        return "COMPLETED";
    }

    const learnedWords = window.appProgress?.learnedWords || [];

    const hasLearnedWords = (lesson.vocabulary || []).some(
        word => learnedWords.includes(word.id)
    );

    const recentlyOpened =
        window.appProgress?.recentLesson === lesson.id;

    if (hasLearnedWords || recentlyOpened) {
        return "IN_PROGRESS";
    }

    return "NOT_STARTED";
}


/* ---------------- LESSON STATUS FILTER ---------------- */

function setLessonStatusFilter(status) {

    window.lessonStatusFilter = status;

    renderLessonList();
}



/* ---------------- JUMP TO LESSON LEVEL ---------------- */

function showLessonLevel(level) {

    // Validate the requested level.
    const validLevels = ["A1", "A2", "B1", "B2", "C1", "C2"];

    if (!validLevels.includes(level)) return;

    // Reset the level filter so the selected level can be displayed.
    const levelFilter = document.getElementById(
        "lesson-level-filter"
    );

    if (levelFilter) {
        levelFilter.value = level;
    }

    // Clear search so all lessons in the selected level are visible.
    const searchInput = document.getElementById("lesson-search");

    if (searchInput) {
        searchInput.value = "";
    }

    // Reset completion-status filter.
    window.lessonStatusFilter = "ALL";

    // Re-render the lesson browser.
    renderLessonList();

    // Find the newly rendered level section.
    const section = document.getElementById(
        `lesson-level-${level}`
    );

    if (!section) return;

    // Expand the selected level.
    section.open = true;

    // Scroll to the selected level.
    section.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}



/* ---------------- LESSON VIEW SWITCHER ---------------- */

function setLessonViewMode(mode) {

    window.lessonViewMode =
        mode === "COMPACT" ? "COMPACT" : "CARD";

    renderLessonList();
}


/* ---------------- MAIN LESSON BROWSER ---------------- */

function renderLessonList() {

    const container = document.getElementById("lesson-list");

    if (!container) return;

    const allLessons = Array.isArray(window.lessons)
    ? [...window.lessons]
    : [];

    const search = (
        document.getElementById("lesson-search")?.value || ""
    ).toLowerCase().trim();

    const selectedLevel = (
        document.getElementById("lesson-level-filter")?.value || "ALL"
    );

    const selectedStatus = window.lessonStatusFilter || "ALL";
    const viewMode = window.lessonViewMode || "CARD";

    const levels = [
        ["A1", "Beginner"],
        ["A2", "Elementary"],
        ["B1", "Intermediate"],
        ["B2", "Upper Intermediate"],
        ["C1", "Advanced"],
        ["C2", "Mastery"]
    ];

    /* Make sure the outer container is not treated
       as the old flat lesson grid. */

    container.classList.add("lesson-browser");

    /* Calculate progress for every level. */

    const levelSummary = levels.map(([level, description]) => {

        const levelLessons = allLessons.filter(
            lesson => lesson.level === level
        );

        const completedCount = levelLessons.filter(
            lesson => window.isLessonCompleted(lesson.id)
        ).length;

        const total = levelLessons.length;

        const percentage = total
            ? Math.round((completedCount / total) * 100)
            : 0;

        return {
            level,
            description,
            total,
            completedCount,
            percentage
        };
    });

    /* Apply search, level and status filters. */

    const filtered = allLessons.filter(lesson => {

        const matchesLevel =
            selectedLevel === "ALL" ||
            lesson.level === selectedLevel;

        const matchesSearch =
            !search ||
            lesson.title.toLowerCase().includes(search) ||
            (lesson.description || "").toLowerCase().includes(search) ||
            lesson.id.toLowerCase().includes(search);

        const status = getLessonBrowserStatus(lesson);

        const matchesStatus =
            selectedStatus === "ALL" ||
            selectedStatus === status;

        return matchesLevel && matchesSearch && matchesStatus;
    });

    /* Build level summary cards. */

    const summaryHTML = `
        <div class="lesson-level-overview">

            ${levelSummary.map(item => {

                return `
                    <button
                        type="button"
                        class="lesson-level-overview-card level-${item.level.toLowerCase()}"
                        onclick="showLessonLevel('${item.level}')">

                        <div class="level-overview-top">
                            <strong>${item.level}</strong>
                            <span>${item.completedCount}/${item.total}</span>
                        </div>

                        <span class="level-overview-description">
                            ${item.description}
                        </span>

                        <div class="level-overview-progress">
                            <span style="width:${item.percentage}%"></span>
                        </div>

                        <small>
                            ${item.percentage}% completed
                        </small>

                    </button>
                `;

            }).join("")}

        </div>
    `;

    /* Status filter. */

        const filterHTML = `
        <div class="lesson-status-filter">

            <div>
                <strong>Browse Lessons</strong>
                <p>
                    ${filtered.length} of ${allLessons.length} lessons
                </p>
            </div>

            <select
                aria-label="Filter lessons by completion status"
                onchange="setLessonStatusFilter(this.value)">

                <option value="ALL"
                    ${selectedStatus === "ALL" ? "selected" : ""}>
                    All Lessons
                </option>

                <option value="COMPLETED"
                    ${selectedStatus === "COMPLETED" ? "selected" : ""}>
                    Completed
                </option>

                <option value="IN_PROGRESS"
                    ${selectedStatus === "IN_PROGRESS" ? "selected" : ""}>
                    In Progress
                </option>

                <option value="NOT_STARTED"
                    ${selectedStatus === "NOT_STARTED" ? "selected" : ""}>
                    Not Started
                </option>

            </select>

            <div class="lesson-view-switch">

                <button
                    type="button"
                    class="${viewMode === "CARD" ? "active" : ""}"
                    aria-pressed="${viewMode === "CARD"}"
                    onclick="setLessonViewMode('CARD')">

                    ▦ Card View

                </button>

                <button
                    type="button"
                    class="${viewMode === "COMPACT" ? "active" : ""}"
                    aria-pressed="${viewMode === "COMPACT"}"
                    onclick="setLessonViewMode('COMPACT')">

                    ☷ Compact View

                </button>

            </div>

        </div>
    `;

    /* Group matching lessons by level. */

    const sectionsHTML = levels.map(([level, description]) => {

        const levelLessons = filtered
        .filter(lesson => lesson.level === level)
        .sort((a, b) => {
    
            const numberA = Number(
                a.number || a.id.split("-")[1]
            );
    
            const numberB = Number(
                b.number || b.id.split("-")[1]
            );
    
            return numberA - numberB;
        });

        if (!levelLessons.length) return "";

        const summary = levelSummary.find(
            item => item.level === level
        );

        const shouldOpen =
            level === "A1" ||
            selectedLevel === level ||
            search.length > 0 ||
            selectedStatus !== "ALL";

        return `
            <details
                class="lesson-level-section"
                id="lesson-level-${level}"
                ${shouldOpen ? "open" : ""}>

                <summary class="lesson-level-heading">

                    <div class="lesson-level-heading-left">

                        <span class="lesson-level-title level-${level.toLowerCase()}">
                            ${level}
                        </span>

                        <div>
                            <h3>${description}</h3>
                            <p>
                                ${levelLessons.length} lessons displayed
                                · ${summary.completedCount} completed
                            </p>
                        </div>

                    </div>

                    <span class="lesson-level-chevron">⌄</span>

                </summary>

                <div class="lesson-cards-grid ${viewMode === "COMPACT" ? "compact-view" : "card-view"}">

                    ${levelLessons.map(lesson => {

                        const status = getLessonBrowserStatus(lesson);

                        const statusLabels = {
                            COMPLETED: "Completed",
                            IN_PROGRESS: "In Progress",
                            NOT_STARTED: "Not Started"
                        };

                        const statusIcons = {
                            COMPLETED: "✓",
                            IN_PROGRESS: "◷",
                            NOT_STARTED: "○"
                        };

                        return `
                            <article class="lesson-card">

                                <div class="lesson-card-top">

                                    <span class="lesson-level-badge">
                                        ${window.escapeHTML(lesson.level)} · ${String(
                                            lesson.number || lesson.id.split("-")[1] || "00"
                                        ).padStart(2, "0")}
                                    </span>

                                    <span class="lesson-card-status ${status.toLowerCase().replace("_", "-")}">
                                        ${statusIcons[status]}
                                        ${statusLabels[status]}
                                    </span>

                                </div>

                                <h3>
                                    ${window.escapeHTML(lesson.title)}
                                </h3>

                                <p>
                                    ${window.escapeHTML(lesson.description || "")}
                                </p>

                                <div class="lesson-card-footer">

                                    <span>
                                        ${(lesson.vocabulary || []).length} words
                                    </span>

                                    <button
                                        type="button"
                                        onclick="openLesson('${window.escapeHTML(lesson.id)}')">
                                        Open Lesson →
                                    </button>

                                </div>

                            </article>
                        `;

                    }).join("")}

                </div>

            </details>
        `;

    }).join("");

    /* Display everything. */

    container.innerHTML = `
        ${summaryHTML}

        ${filterHTML}

        ${sectionsHTML || `
            <div class="no-results">
                No lessons found. Try another search or filter.
            </div>
        `}
    `;
}



/* ---------------- OPEN LESSON ---------------- */

function openLesson(lessonId) {

    const lesson = window.lessons.find(
        item => item.id === lessonId
    );

    if (!lesson) {
        alert("Lesson not found: " + lessonId);
        return;
    }

    window.currentLesson = lesson;

    window.appProgress.recentLesson = lessonId;
    saveProgress();

    navigateTo("lesson-detail");

    renderLessonDetail(lesson);
}


/* ---------------- LESSON DETAIL PAGE ---------------- */

function renderLessonDetail(lesson) {

    const container = document.getElementById(
        "lesson-detail-content"
    );

    if (!container) return;

    const completed = isLessonCompleted(lesson.id);

    container.innerHTML = `
        <div class="lesson-detail-header">

            <span class="lesson-level-badge">
                ${escapeHTML(lesson.id.toUpperCase())}
            </span>

            <h2>${escapeHTML(lesson.title)}</h2>

            <p>${escapeHTML(lesson.description || "")}</p>

            <p>
                ${(lesson.vocabulary || []).length} vocabulary words
                · ${(lesson.story || []).length} story sentences
            </p>

        </div>


        <div class="lesson-tabs">

            <button class="lesson-tab active"
                    onclick="switchLessonTab('vocabulary')">
                Vocabulary
            </button>

            <button class="lesson-tab"
                    onclick="switchLessonTab('story')">
                A Little Story
            </button>

            <button class="lesson-tab"
                    onclick="switchLessonTab('grammar')">
                Grammar
            </button>

            <button class="lesson-tab"
                    onclick="switchLessonTab('exercises')">
                Exercises
            </button>

        </div>


        <div class="lesson-tab-content active"
             id="lesson-tab-vocabulary">

            ${renderLessonVocabulary(lesson)}

        </div>


        <div class="lesson-tab-content"
             id="lesson-tab-story">

            ${renderLessonStory(lesson)}

        </div>


        <div class="lesson-tab-content"
             id="lesson-tab-grammar">

            ${renderLessonGrammar(lesson)}

        </div>


        <div class="lesson-tab-content"
             id="lesson-tab-exercises">

            ${renderLessonExercises(lesson)}

        </div>


        <div class="lesson-completion-area">

            <button class="primary-button"
                    onclick="completeLesson('${escapeHTML(lesson.id)}')"
                    ${completed ? "disabled" : ""}>

                ${completed ? "✓ Lesson Completed" : "Mark Lesson as Completed"}

            </button>

        </div>
    `;

    window.scrollTo({ top: 0, behavior: "smooth" });
}


/* ---------------- LESSON TABS ---------------- */

function switchLessonTab(tabName) {

    document.querySelectorAll(".lesson-tab").forEach(tab => {
        tab.classList.remove("active");
    });

    document.querySelectorAll(".lesson-tab-content").forEach(tab => {
        tab.classList.remove("active");
    });

    const content = document.getElementById(
        `lesson-tab-${tabName}`
    );

    if (content) {
        content.classList.add("active");
    }

    const buttons = document.querySelectorAll(".lesson-tab");

    const indexMap = {
        vocabulary: 0,
        story: 1,
        grammar: 2,
        exercises: 3
    };

    const button = buttons[indexMap[tabName]];

    if (button) {
        button.classList.add("active");
    }
}



/* ---------------- LESSON VOCABULARY ---------------- */


function renderLessonVocabulary(lesson) {

    const words = lesson.vocabulary || [];

    if (!words.length) {
        return `<p class="no-results">No vocabulary has been added yet.</p>`;
    }

    // Preserve selected filters.
    window.lessonVocabularyTierFilter =
        window.lessonVocabularyTierFilter || "ALL";

    window.lessonVocabularyStatusFilter =
        window.lessonVocabularyStatusFilter || "ALL";

    const selectedTier = window.lessonVocabularyTierFilter;
    const selectedStatus = window.lessonVocabularyStatusFilter;

    const tiers = [
        ["MOST", "Mostly Used"],
        ["MODERATE", "Moderately Used"],
        ["LESS", "Less Used"]
    ];

    // Apply both filters.
    const filteredWords = words.filter(word => {

        const matchesTier =
            selectedTier === "ALL" || word.tier === selectedTier;

        const learned = isWordLearned(word.id);

        const matchesStatus =
            selectedStatus === "ALL" ||
            (selectedStatus === "LEARNED" && learned) ||
            (selectedStatus === "NOT_LEARNED" && !learned);

        return matchesTier && matchesStatus;
    });

    // Filter controls.
    const filterHTML = `
        <div class="content-card lesson-vocabulary-filters">

            <div class="section-heading">
                <div>
                    <h2>Vocabulary Filters</h2>
                    <p>
                        ${filteredWords.length} of ${words.length} words displayed
                    </p>
                </div>
            </div>

            <div class="vocabulary-filter-controls">

                <div>
                    <label for="lesson-vocabulary-tier-filter">
                        Usage Frequency
                    </label>

                    <select
                        id="lesson-vocabulary-tier-filter"
                        onchange="setLessonVocabularyFilter('tier', this.value)">

                        <option value="ALL"
                            ${selectedTier === "ALL" ? "selected" : ""}>
                            All Usage Levels
                        </option>

                        <option value="MOST"
                            ${selectedTier === "MOST" ? "selected" : ""}>
                            Mostly Used
                        </option>

                        <option value="MODERATE"
                            ${selectedTier === "MODERATE" ? "selected" : ""}>
                            Moderately Used
                        </option>

                        <option value="LESS"
                            ${selectedTier === "LESS" ? "selected" : ""}>
                            Less Used
                        </option>

                    </select>
                </div>

                <div>
                    <label for="lesson-vocabulary-status-filter">
                        Learning Status
                    </label>

                    <select
                        id="lesson-vocabulary-status-filter"
                        onchange="setLessonVocabularyFilter('status', this.value)">

                        <option value="ALL"
                            ${selectedStatus === "ALL" ? "selected" : ""}>
                            All Words
                        </option>

                        <option value="LEARNED"
                            ${selectedStatus === "LEARNED" ? "selected" : ""}>
                            Learned
                        </option>

                        <option value="NOT_LEARNED"
                            ${selectedStatus === "NOT_LEARNED" ? "selected" : ""}>
                            Not Learned
                        </option>

                    </select>
                </div>

            </div>

        </div>
    `;

    // Display filtered vocabulary grouped by usage tier.
    const vocabularyHTML = tiers.map(([tier, title]) => {

        const tierWords = filteredWords.filter(
            word => word.tier === tier
        );

        // Hide empty groups.
        if (!tierWords.length) return "";

        return `
            <div class="content-card">

                <div class="section-heading">
                    <div>
                        <h2>${title}</h2>
                        <p>${tierWords.length} words</p>
                    </div>
                </div>

                ${tierWords.map(word => {

                    const learned = isWordLearned(word.id);

                    return `
                        <div class="vocabulary-item">

                            <div class="vocabulary-word">

                                <strong
                                    class="clickable-spanish"
                                    onclick="speakSpanish(${escapeHTML(JSON.stringify(word.spanish))})"
                                    title="Click to hear Spanish pronunciation"
                                >
                                    ${escapeHTML(word.spanish)}
                                </strong>

                                <small>
                                    ${escapeHTML(word.pronunciation || "")}
                                </small>

                                <span class="vocab-tier-badge ${tier}">
                                    ${title}
                                </span>

                            </div>

                            <div>
                                <div class="vocabulary-meaning">
                                    ${escapeHTML(word.english)}
                                </div>

                                <small class="muted-text">
                                    ${escapeHTML(word.exampleEn || "")}
                                </small>
                            </div>

                            <div class="vocabulary-example">
                                <strong
                                    class="clickable-spanish"
                                    onclick="speakSpanish(${escapeHTML(JSON.stringify(word.exampleEs || ""))})"
                                    title="Click to hear the complete Spanish sentence"
                                >
                                    ${escapeHTML(word.exampleEs || "")}
                                </strong>
                            </div>

                            <div class="vocabulary-actions">

                                <button
                                    class="mark-learned-btn ${learned ? "learned" : ""}"
                                    onclick="toggleWordLearned('${escapeHTML(word.id)}')">

                                    ${learned ? "✓ Learned" : "✓ Mark Learned"}

                                </button>

                            </div>

                        </div>
                    `;

                }).join("")}

            </div>
        `;

    }).join("");

    return `
        ${filterHTML}

        ${vocabularyHTML || `
            <div class="content-card no-results">
                No vocabulary matches your selected filters.
            </div>
        `}
    `;
}




/* ---------------- LESSON VOCABULARY FILTERS ---------------- */

function setLessonVocabularyFilter(filterType, value) {

    if (filterType === "tier") {

        window.lessonVocabularyTierFilter = value;

    } else if (filterType === "status") {

        window.lessonVocabularyStatusFilter = value;

    }

    // Refresh only the vocabulary tab content.
    // This avoids scrolling the entire lesson page to the top.

    const container = document.getElementById(
        "lesson-tab-vocabulary"
    );

    if (!container || !window.currentLesson) return;

    container.innerHTML = renderLessonVocabulary(
        window.currentLesson
    );
}




/* ---------------- LESSON STORY ---------------- */

function renderLessonStory(lesson) {

    const story = lesson.story || [];
    const translations = lesson.storyEn || [];

    if (story.length !== translations.length) {

        return `
            <div class="content-card">
                <h3>Translation data needs attention</h3>
                <p>
                    This story has ${story.length} Spanish sentences
                    and ${translations.length} English translations.
                    Every sentence must have its own translation.
                </p>
            </div>
        `;
    }

    if (!story.length) {
        return `<p class="no-results">No story has been added yet.</p>`;
    }

    const sentences = story.map((sentence, index) => {

        return `
            <div class="story-sentence">

                <div class="sentence-number">
                    Sentence ${index + 1} of ${story.length}
                </div>

                <div class="spanish-text clickable-spanish"
                    onclick="speakSpanish(${escapeHTML(JSON.stringify(sentence))})"
                    title="Click to hear Spanish pronunciation">

                    ${escapeHTML(sentence)}

                </div>

                <div class="english-text">
                    ${escapeHTML(translations[index])}
                </div>

            </div>
        `;

    }).join("");

    const questions = (lesson.storyQuestions || []).map(
        (question, index) => {

            return `
                <div class="story-question">

                    <h4>${index + 1}. ${escapeHTML(question.question)}</h4>

                    <div class="quiz-options">

                        ${question.options.map((option, optionIndex) => `
                            <button class="quiz-option"
                                    onclick="checkStoryAnswer(
                                        ${index},
                                        ${optionIndex},
                                        this
                                    )">
                                ${escapeHTML(option)}
                            </button>
                        `).join("")}

                    </div>

                    <div class="story-answer-feedback"
                         id="story-feedback-${index}">
                    </div>

                </div>
            `;
        }
    ).join("");

    return `
        <div class="content-card">

            <div class="section-heading">
                <div>
                    <h2>A Little Story</h2>
                    <p>
                        Read the Spanish sentence and compare its English meaning.
                    </p>
                </div>
            </div>

            <div class="story-list">
                ${sentences}
            </div>

            <button class="primary-button"
                    onclick="readEntireStory()">
                🔊 Read Entire Story
            </button>

        </div>

        <div class="content-card story-questions">

            <h2>Comprehension Questions</h2>

            <p class="muted-text">
                Answer the questions to check your understanding.
            </p>

            ${questions || "<p>No comprehension questions added yet.</p>"}

        </div>
    `;
}


/* ---------------- STORY ANSWER CHECK ---------------- */

function checkStoryAnswer(questionIndex, selectedIndex, button) {

    const lesson = window.currentLesson;

    const question = lesson?.storyQuestions?.[questionIndex];

    if (!question) return;

    const container = button.closest(".story-question");

    if (container.dataset.answered === "true") return;

    container.dataset.answered = "true";

    const correct = selectedIndex === question.answer;

    container.querySelectorAll(".quiz-option").forEach((option, index) => {

        option.disabled = true;

        if (index === question.answer) {
            option.classList.add("correct");
        } else if (index === selectedIndex && !correct) {
            option.classList.add("incorrect");
        }

    });

    const feedback = document.getElementById(
        `story-feedback-${questionIndex}`
    );

    if (feedback) {

        feedback.className = correct
            ? "quiz-feedback correct"
            : "quiz-feedback incorrect";

        feedback.textContent =
            (correct ? "Correct! " : "Not quite. ") +
            (question.explanation || "");
    }

    recordActivity("practice", 1);
}


/* ---------------- READ ENTIRE STORY ---------------- */

function readEntireStory() {

    const lesson = window.currentLesson;

    if (!lesson || !lesson.story?.length) return;

    speakSpanish(lesson.story.join(". "));
}



/* ---------------- LESSON GRAMMAR ---------------- */

function renderLessonGrammar(lesson) {

    const grammar = lesson.grammar;

    // console.log("Grammar Debug:", lesson.id);
    // console.log("Grammar data:", grammar);
    // console.log("Is Array:", Array.isArray(grammar));
    // console.log("Grammar length:", grammar?.length);

    if (!grammar) {
        return `<p class="no-results">No grammar notes have been added yet.</p>`;
    }

    return `
        <div class="content-card">

            <h2>${escapeHTML(grammar.title || "Grammar Notes")}</h2>

            <p>${escapeHTML(grammar.explanation || "")}</p>

        </div>

        ${(grammar.rules || []).map(rule => `

            <div class="grammar-card">

                <h3>${escapeHTML(rule.heading)}</h3>

                <p>${escapeHTML(rule.description || "")}</p>

                ${(rule.examples || []).map(example => `

                    <div class="grammar-rule">

                        <div class="grammar-example">

                            <strong
                                class="clickable-spanish"
                                onclick="speakSpanish(${escapeHTML(JSON.stringify(example.spanish))})"
                                title="Click to hear Spanish pronunciation"
                            >
                                ${escapeHTML(example.spanish)}
                            </strong>

                        </div>

                        <div class="grammar-example">
                            ${escapeHTML(example.english)}
                        </div>

                    </div>

                `).join("")}

            </div>

        `).join("")}
    `;
}



/* ---------------- LESSON EXERCISES ---------------- */

function renderLessonExercises(lesson) {

    const exercises = lesson.exercises || [];

    if (!exercises.length) {
        return `<p class="no-results">No exercises have been added yet.</p>`;
    }

    return `
        <div class="content-card">

            <h2>Lesson Exercises</h2>

            <p class="muted-text">
                Select an answer for each question.
            </p>

            ${exercises.map((exercise, index) => `

                <div class="story-question">

                    <h4>
                        ${index + 1}. ${escapeHTML(exercise.question)}
                    </h4>

                    <div class="quiz-options">

                        ${exercise.options.map((option, optionIndex) => `

                            <button class="quiz-option"
                                    onclick="checkLessonExercise(
                                        ${index},
                                        ${optionIndex},
                                        this
                                    )">
                                ${escapeHTML(option)}
                            </button>

                        `).join("")}

                    </div>

                    <div id="exercise-feedback-${index}"></div>

                </div>

            `).join("")}

        </div>
    `;
}


/* ---------------- CHECK EXERCISE ---------------- */

function checkLessonExercise(index, selectedIndex, button) {

    const lesson = window.currentLesson;

    const exercise = lesson?.exercises?.[index];

    if (!exercise) return;

    const container = button.closest(".story-question");

    if (container.dataset.answered === "true") return;

    container.dataset.answered = "true";

    const correct = selectedIndex === exercise.answer;

    container.querySelectorAll(".quiz-option").forEach((option, i) => {

        option.disabled = true;

        if (i === exercise.answer) {
            option.classList.add("correct");
        } else if (i === selectedIndex && !correct) {
            option.classList.add("incorrect");
        }

    });

    const feedback = document.getElementById(
        `exercise-feedback-${index}`
    );

    if (feedback) {

        feedback.className = correct
            ? "quiz-feedback correct"
            : "quiz-feedback incorrect";

        feedback.textContent =
            (correct ? "Correct! " : "Incorrect. ") +
            (exercise.explanation || "");
    }

    recordActivity("practice", 1);
}


/* ---------------- COMPLETE LESSON ---------------- */

function completeLesson(lessonId) {

    const lesson = window.lessons.find(
        item => item.id === lessonId
    );

    if (!lesson) return;

    if (isLessonCompleted(lessonId)) {
        alert("You have already completed this lesson.");
        return;
    }

    markLessonCompleted(lessonId);

    alert("¡Excelente! Lesson completed successfully.");

    renderLessonDetail(lesson);
}


/* ---------------- GRAMMAR LIBRARY ---------------- */

function renderGrammarLibrary() {

    const container = document.getElementById("grammar-list");

    if (!container) return;

    const selectedLevel =
        document.getElementById("grammar-level-filter")?.value || "ALL";

    const lessons = window.lessons.filter(lesson => {

        return (
            (selectedLevel === "ALL" || lesson.level === selectedLevel) &&
            lesson.grammar
        );

    });

    if (!lessons.length) {

        container.innerHTML = `
            <div class="no-results">
                No grammar lessons available for this level yet.
            </div>
        `;

        return;
    }

    container.innerHTML = lessons.map(lesson => `

        <div class="grammar-card">

            <span class="lesson-level-badge">
                ${escapeHTML(lesson.level)}
            </span>

            <h3>${escapeHTML(lesson.grammar.title || lesson.title)}</h3>

            <p>${escapeHTML(lesson.grammar.explanation || "")}</p>

            <button class="secondary-button"
                    onclick="openLesson('${escapeHTML(lesson.id)}'); setTimeout(() => switchLessonTab('grammar'), 0)">
                Study Grammar →
            </button>

        </div>

    `).join("");
}


/* ---------------- EXPOSE FUNCTIONS ---------------- */

Object.assign(window, {
    renderLessonList,
    setLessonStatusFilter,
    showLessonLevel,
    openLesson,
    renderLessonDetail,
    switchLessonTab,
    renderLessonVocabulary,
    setLessonVocabularyFilter,
    renderLessonStory,
    renderLessonGrammar,
    renderLessonExercises,
    checkStoryAnswer,
    checkLessonExercise,
    readEntireStory,
    completeLesson,
    renderGrammarLibrary,
    setLessonStatusFilter,
    showLessonLevel
});
