
/* =========================================================
   FILE: js/vocabulary.js
   Vocabulary library and search
========================================================= */

"use strict";


/* ---------------- GET ALL VOCABULARY ---------------- */

function getAllVocabulary() {

    const allWords = [];

    window.lessons.forEach(lesson => {

        (lesson.vocabulary || []).forEach(word => {

            allWords.push({
                ...word,
                lessonId: lesson.id,
                lessonTitle: lesson.title,
                level: lesson.level
            });

        });

    });

    return allWords;
}



/* ---------------- VOCABULARY LIBRARY ---------------- */

function renderVocabularyLibrary() {

    const container = document.getElementById("vocabulary-list");

    if (!container) return;

    const search = (
        document.getElementById("vocabulary-search")?.value || ""
    ).toLowerCase().trim();

    const level = (
        document.getElementById("vocabulary-level-filter")?.value || "ALL"
    );

    const tier = (
        document.getElementById("vocabulary-tier-filter")?.value || "ALL"
    );

    const allWords = getAllVocabulary();

    const filtered = allWords.filter(word => {

        const matchesLevel =
            level === "ALL" || word.level === level;

        const matchesTier =
            tier === "ALL" || word.tier === tier;

        const matchesSearch =
            !search ||
            word.spanish.toLowerCase().includes(search) ||
            word.english.toLowerCase().includes(search) ||
            (word.pronunciation || "").toLowerCase().includes(search);

        return matchesLevel && matchesTier && matchesSearch;
    });

    if (!filtered.length) {

        container.innerHTML = `
            <div class="no-results">
                No vocabulary found. Try a different search.
            </div>
        `;

        return;
    }

    container.innerHTML = filtered.map(word => {

        const learned = isWordLearned(word.id);

        return `
            <article class="vocabulary-item">

                <div class="vocabulary-word">

                    <span
                        class="clickable-spanish"
                        onclick="speakSpanish(${escapeHTML(JSON.stringify(word.spanish))})"
                        title="Click to hear pronunciation"
                    >
                        ${escapeHTML(word.spanish)}
                    </span>

                    <small>
                        ${escapeHTML(word.pronunciation || "")}
                    </small>

                    <span class="vocab-tier-badge ${escapeHTML(word.tier)}">
                        ${escapeHTML(word.tier)}
                    </span>

                </div>

                <div>
                    <div class="vocabulary-meaning">
                        ${escapeHTML(word.english)}
                    </div>

                    <small class="muted-text">
                        ${escapeHTML(word.level)} ·
                        ${escapeHTML(word.lessonTitle)}
                    </small>
                </div>

                <div class="vocabulary-example">

                    <strong>
                        ${escapeHTML(word.exampleEs || "")}
                    </strong>

                    <div>
                        ${escapeHTML(word.exampleEn || "")}
                    </div>

                </div>

                <button
                    class="mark-learned-btn ${learned ? "learned" : ""}"
                    onclick="toggleWordLearned('${escapeHTML(word.id)}')">

                    ${learned ? "✓ Learned" : "✓ Mark Learned"}
                </button>

            </article>
        `;

    }).join("");
}



/* ---------------- MARK / UNMARK WORD ---------------- */

function toggleWordLearned(wordId) {

    const words = window.appProgress.learnedWords;

    const index = words.indexOf(wordId);

    if (index >= 0) {

        // Word is already learned: mark it as unlearned.
        words.splice(index, 1);

    } else {

        // Word is not learned: mark it as learned.
        markWordLearned(wordId);

    }

    // Save updated progress.
    saveProgress();

    // Update dashboard and vocabulary library.
    updateDashboard();
    renderVocabularyLibrary();

    // Refresh the current lesson if it is open.
    if (
        window.currentLesson &&
        document.getElementById("page-lesson-detail")?.classList.contains("active")
    ) {
    
        // Remember the current scroll position.
        const scrollPosition = window.scrollY;
    
        // Refresh the lesson.
        renderLessonDetail(window.currentLesson);
    
        // Restore the previous scroll position after rendering.
        requestAnimationFrame(() => {
            window.scrollTo(0, scrollPosition);
        });
    }
}


/* ---------------- VOCABULARY STATISTICS ---------------- */

function getVocabularyStatistics() {

    const allWords = getAllVocabulary();

    const learned = allWords.filter(
        word => isWordLearned(word.id)
    ).length;

    const most = allWords.filter(
        word => word.tier === "MOST"
    ).length;

    const moderate = allWords.filter(
        word => word.tier === "MODERATE"
    ).length;

    const less = allWords.filter(
        word => word.tier === "LESS"
    ).length;

    return {
        total: allWords.length,
        learned,
        remaining: allWords.length - learned,
        most,
        moderate,
        less
    };
}


/* ---------------- EXPOSE FUNCTIONS ---------------- */

Object.assign(window, {
    getAllVocabulary,
    renderVocabularyLibrary,
    toggleWordLearned,
    getVocabularyStatistics
});
