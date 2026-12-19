
/* =========================================================
   FILE: js/speech.js
   Spanish text-to-speech
========================================================= */

"use strict";


/* ---------------- SPEECH SETTINGS ---------------- */

const speechSettings = {
    language: "es-ES",
    rate: 0.75,
    pitch: 1,
    volume: 1
};


/* ---------------- FIND SPANISH VOICE ---------------- */

function getSpanishVoice() {

    if (!("speechSynthesis" in window)) {
        return null;
    }

    const voices = window.speechSynthesis.getVoices();

    // Prefer a Spain Spanish voice.
    let voice = voices.find(item =>
        item.lang.toLowerCase() === "es-es"
    );

    // Otherwise, use any available Spanish voice.
    if (!voice) {
        voice = voices.find(item =>
            item.lang.toLowerCase().startsWith("es")
        );
    }

    return voice || null;
}


/* ---------------- SPEAK SPANISH TEXT ---------------- */

function speakSpanish(text) {

    if (!("speechSynthesis" in window)) {

        alert(
            "Your browser does not support speech synthesis. " +
            "Please try an updated version of Chrome, Edge or Firefox."
        );

        return;
    }

    const cleanText = String(text || "").trim();

    if (!cleanText) return;

    // Stop any previous speech.
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(cleanText);

    utterance.lang = speechSettings.language;
    utterance.rate = speechSettings.rate;
    utterance.pitch = speechSettings.pitch;
    utterance.volume = speechSettings.volume;

    const voice = getSpanishVoice();

    if (voice) {
        utterance.voice = voice;
    }

    window.speechSynthesis.speak(utterance);
}


/* ---------------- STOP SPEECH ---------------- */

function stopSpanishSpeech() {

    if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
    }
}


/* ---------------- CHANGE SPEAKING SPEED ---------------- */

function setSpeechRate(rate) {

    const value = Number(rate);

    if (!Number.isFinite(value)) return;

    speechSettings.rate = Math.min(
        1.2,
        Math.max(0.5, value)
    );
}


/* ---------------- CHANGE SPANISH ACCENT ---------------- */

function setSpanishAccent(accent) {

    const supportedAccents = [
        "es-ES",
        "es-MX",
        "es-AR",
        "es-CO",
        "es-US"
    ];

    if (supportedAccents.includes(accent)) {
        speechSettings.language = accent;
    }
}


/* ---------------- GET AVAILABLE SPANISH VOICES ---------------- */

function getAvailableSpanishVoices() {

    if (!("speechSynthesis" in window)) {
        return [];
    }

    return window.speechSynthesis
        .getVoices()
        .filter(voice =>
            voice.lang.toLowerCase().startsWith("es")
        )
        .map(voice => ({
            name: voice.name,
            language: voice.lang,
            default: voice.default
        }));
}


/* ---------------- LOAD VOICES ---------------- */

if ("speechSynthesis" in window) {

    // Some browsers load voices asynchronously.
    window.speechSynthesis.onvoiceschanged = function () {
        getAvailableSpanishVoices();
    };

}


/* ---------------- EXPOSE FUNCTIONS ---------------- */

Object.assign(window, {
    speakSpanish,
    stopSpanishSpeech,
    setSpeechRate,
    setSpanishAccent,
    getAvailableSpanishVoices,
    speechSettings
});
