// ==========================================================
// POP-UP: Quiz
// ==========================================================

import { quizAntwortWerten } from "../../modell/quiz.js";
import { zustand } from "../../modell/zustand.js";
import { el, elementBauen, escapeHtml, mischen, quelleLink } from "../../werkzeuge.js";
import { popupFertig, popupOeffnen } from "./popup.js";

// ---------- Quiz ----------
const quiz = { fragen: [], index: 0, titel: "", beantwortet: false };

const QUIZ_HINWEISE = {
  infopunkt: "Aus den Infopunkten der Karte",
  vorab: "Bonusfrage: Rate ruhig, sie zählt nicht in deinen Wissensscore.",
  spiel: "Nachhaltigkeit"
};

export function quizStarten(fragen, titel, nachher) {
  quiz.fragen = fragen;
  quiz.index = 0;
  quiz.titel = titel;
  quizFrageZeigen();
  popupOeffnen("popupQuiz", nachher);
}

function quizFrageZeigen() {
  const f = quiz.fragen[quiz.index];
  quiz.beantwortet = false;
  el("quizTitel").textContent = quiz.titel;
  el("quizFortschritt").textContent = "Frage " + (quiz.index + 1) + " von " + quiz.fragen.length +
    (QUIZ_HINWEISE[f.art] ? " · " + QUIZ_HINWEISE[f.art] : "");
  el("quizFrage").textContent = f.frage;
  const liste = el("quizAntworten");
  liste.innerHTML = "";
  // Die Antworten stehen bei jeder Frage in neuer Reihenfolge, damit die richtige nicht immer an derselben Stelle steht
  const reihenfolge = f.antworten.map(function (_, i) { return i; });
  mischen(reihenfolge, Math.random);
  reihenfolge.forEach(function (i) {
    const knopf = elementBauen("button", "quiz-antwort", f.antworten[i]);
    knopf.type = "button";
    knopf.dataset.index = String(i);
    knopf.addEventListener("click", function () { quizAntwortWaehlen(i); });
    liste.appendChild(knopf);
  });
  const erkl = el("quizErklaerung");
  erkl.innerHTML = "";
  erkl.className = "quiz-erklaerung versteckt";
  const weiter = el("quizWeiter");
  weiter.disabled = true;
  weiter.textContent = quiz.index === quiz.fragen.length - 1 ? "Fertig" : "Nächste Frage";
  const erste = liste.querySelector("button");
  if (erste) erste.focus();
}

function quizAntwortWaehlen(index) {
  if (quiz.beantwortet) return;
  quiz.beantwortet = true;
  const f = quiz.fragen[quiz.index];
  const ok = quizAntwortWerten(zustand, f, index);
  el("quizAntworten").querySelectorAll("button").forEach(function (knopf) {
    const i = Number(knopf.dataset.index);
    knopf.disabled = true;
    if (i === f.richtig) {
      knopf.classList.add("richtig");
    } else if (i === index) {
      knopf.classList.add("falsch");
    }
  });
  const erkl = el("quizErklaerung");
  erkl.className = "quiz-erklaerung " + (ok ? "ist-richtig" : "ist-falsch");
  erkl.innerHTML = "<strong>" + (ok ? "Richtig." : "Nicht ganz. Richtig ist: " + escapeHtml(f.antworten[f.richtig]).replace(/\.$/, "") + ".") +
    "</strong> " + f.erklaerung +
    (f.quelle ? '<span class="quiz-quelle">Quelle: ' + quelleLink(f.quelle) + "</span>" : "");
  const weiter = el("quizWeiter");
  weiter.disabled = false;
  weiter.focus();
}

export function quizWeiter() {
  if (!quiz.beantwortet) return;
  if (quiz.index < quiz.fragen.length - 1) {
    quiz.index += 1;
    quizFrageZeigen();
    return;
  }
  popupFertig("popupQuiz");
}
