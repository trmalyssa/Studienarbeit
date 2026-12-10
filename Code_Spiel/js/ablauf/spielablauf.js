// ==========================================================
// SPIELABLAUF: Rundenende, Rundenbericht weiter, neues Spiel, Namenseingabe, zurück zum Start
// ==========================================================

import { alleAnzeigen } from "../anzeige/anzeige.js";
import { massnahmenFensterSetzen } from "../anzeige/massnahmen.js";
import { auswertungZeigen } from "../anzeige/popups/auswertung.js";
import { berichtZeigen } from "../anzeige/popups/bericht.js";
import { einfuehrungZeigen } from "../anzeige/popups/einfuehrung.js";
import { levelZeigen } from "../anzeige/popups/level.js";
import { nachSchliessen, popupOeffnen, popupSchliessen } from "../anzeige/popups/popup.js";
import { quizStarten } from "../anzeige/popups/quiz.js";
import { robbeAbschlussZeigen } from "../anzeige/popups/robbe.js";
import { ladebildschirmStarten } from "../anzeige/startbildschirm/ladebildschirm.js";
import { startbildschirmVerbergen, startbildschirmZeigen } from "../anzeige/startbildschirm/startbildschirm.js";
import { spielstandSpeichern } from "../dienste/leaderboard.js";
import { abschlussFragen, quizFuerRunde } from "../modell/quiz.js";
import { rundeAbschliessen, rundeBereit } from "../modell/runde.js";
import { aktuellesLevel } from "../modell/simulation.js";
import { neuerZustand, spielerNameSetzen, zustand, zustandSetzen } from "../modell/zustand.js";
import { el } from "../werkzeuge.js";

// Rundenende: Maßnahmen-Fenster zuklappen, dann das Quiz der Runde, dann der Bericht
export function rundeBeenden() {
  const z = zustand;
  // Nicht, während ein Pop-up offen ist (z. B. das Quiz dieser Runde): sonst begänne es von vorn
  if (!rundeBereit(z) || document.querySelector(".overlay:not(.versteckt)")) return;
  massnahmenFensterSetzen(false);
  const abschliessen = function () {
    const bericht = rundeAbschliessen(zustand, zustand.auswahl);
    alleAnzeigen();
    berichtZeigen(bericht);
  };
  const fragen = quizFuerRunde(z.runde);
  if (fragen.length) {
    quizStarten(fragen, "Quiz zu Runde " + z.runde, abschliessen);
  } else {
    abschliessen();
  }
}

export function berichtWeiter() {
  popupSchliessen("popupBericht");
  // Nach dem letzten Bericht kündigt die Kegelrobbe das Abschlussquiz an; ein Klick auf ihre Sprechblase startet es
  if (zustand.beendet) {
    robbeAbschlussZeigen(abschlussQuizStarten);
    return;
  }
  // Beginnt mit der neuen Runde ein neues Level, erklärt ein kurzes Fenster, was sich ändert
  const level = aktuellesLevel(zustand.runde);
  if (level.von === zustand.runde && zustand.runde > 1) levelZeigen(level);
}

function abschlussQuizStarten() {
  quizStarten(abschlussFragen(), "Abschlussquiz", spielAbschliessen);
}

function neuesSpielStarten(name) {
  spielerNameSetzen(name);
  zustandSetzen(neuerZustand());
  alleAnzeigen();
  startbildschirmVerbergen();
  einfuehrungZeigen(0);
}

// Nach dem Abschlussquiz: Spielstand speichern und Auswertung zeigen
function spielAbschliessen() {
  alleAnzeigen();
  spielstandSpeichern();
  auswertungZeigen();
}

export function zumStartbildschirm() {
  document.querySelectorAll(".overlay").forEach(function (o) {
    popupSchliessen(o.id);
    nachSchliessen[o.id] = null;
  });
  zustandSetzen(neuerZustand());
  alleAnzeigen();
  startbildschirmZeigen();
}

// ---------- Namenseingabe ----------

export function namePopupOeffnen() {
  el("nameEingabe").value = "";
  el("nameFehler").textContent = "";
  popupOeffnen("popupName");
}

export function nameBestaetigen() {
  const name = el("nameEingabe").value.trim();
  if (name === "") {
    el("nameFehler").textContent = "Bitte gib einen Namen ein.";
    return;
  }
  popupSchliessen("popupName");
  ladebildschirmStarten(function () { neuesSpielStarten(name); });
}
