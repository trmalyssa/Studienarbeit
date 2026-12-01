// ==========================================================
// OCEAN BALANCE – Management-Planspiel zum Meeresschutz
// ==========================================================
// Einstiegspunkt: verbindet die Knöpfe mit ihren Aktionen und startet das Spiel.
// 
// Aufbau des Codes (Ordner js/). Die Abhängigkeiten zeigen nur in eine Richtung:
// daten → modell → anzeige → ablauf → main. Daten und Modell kennen die Anzeige nicht.
// 
//   werkzeuge.js        allgemeine Hilfsfunktionen (DOM, Zahlen, Text, Zufall)
//   daten/              reine Daten und Spielregeln, keine Anzeige
//     regeln.js           alle Stellschrauben für das Balancing
//     massnahmen.js       Maßnahmen der drei Säulen
//     foerderprogramme.js Förderprogramme
//     personen.js         Anhörung: Personen und ihre Anliegen
//     wissen.js           Infopunkte und Quizfragen
//     startbildschirm.js  Meeresfakten, Hintergrundbilder, Sprachen
//   modell/             Simulation: reine Rechenfunktionen, ohne DOM (auch mit Node.js testbar)
//     zustand.js          Spielzustand
//     simulation.js       Kosten, Wirkungen, Müllbilanz, Richtwerte, Einnahmen
//     bewertung.js        Sollkurs, Säulenindizes, Scores, Ziel
//     runde.js            Angebot, Anliegen, Status der Maßnahmen, Rundenabschluss
//     quiz.js             Quizfragen auswählen und werten
//   anzeige/            alles, was auf dem Bildschirm erscheint
//     anzeige.js          Kopfleiste, Strandmüll, Zustand der Region
//     massnahmen.js       Maßnahmen-Fenster: Anzeige und Bedienung
//     marker.js           Infopunkte und Personen auf der Karte
//     karte/              Seekarte (SVG): Sicht, Fluss, Landschaft, Tiere, Gebäude, Müll …
//     popups/             alle Pop-ups (Einführung, Quiz, Bericht, Auswertung …)
//     startbildschirm/    Startbildschirm, Sprachwahl, Ladebildschirm, gezeichnete Szene
//   ablauf/spielablauf.js  Spielablauf: Rundenende, neues Spiel, Namenseingabe
//   dienste/leaderboard.js Leaderboard (lokal oder Supabase)

import { berichtWeiter, nameBestaetigen, namePopupOeffnen, rundeBeenden, zumStartbildschirm } from "./ablauf/spielablauf.js";
import { alleAnzeigen, kennzahlenErstellen, muellPopupZeigen, zustandFensterSetzen } from "./anzeige/anzeige.js";
import { seekarteAnzeigen } from "./anzeige/karte/seekarte.js";
import { markerAnzeigen } from "./anzeige/marker.js";
import { massnahmenFenster, massnahmenFensterSetzen } from "./anzeige/massnahmen.js";
import { anliegenSchliessen } from "./anzeige/popups/anliegen.js";
import { berichtGelesenPruefen } from "./anzeige/popups/bericht.js";
import { budgetZeigen } from "./anzeige/popups/budget.js";
import { einfuehrungSchritt, einfuehrungWeiter, einfuehrungZeigen } from "./anzeige/popups/einfuehrung.js";
import { popupFertig, popupOeffnen, popupSchliessen } from "./anzeige/popups/popup.js";
import { quellenZeigen } from "./anzeige/popups/quellen.js";
import { quizWeiter } from "./anzeige/popups/quiz.js";
import { robbeSchliessen } from "./anzeige/popups/robbe.js";
import { spielinfoZeigen } from "./anzeige/popups/spielinfo.js";
import { startbildschirmVorbereiten, startbildschirmZeigen, vollbildUmschalten } from "./anzeige/startbildschirm/startbildschirm.js";
import { leaderboardOeffnen } from "./dienste/leaderboard.js";
import { neuerZustand, zustandSetzen } from "./modell/zustand.js";
import { el } from "./werkzeuge.js";

let kartenGroesseTimer = null;
function kartenGroesseAnpassen() {
  clearTimeout(kartenGroesseTimer);
  kartenGroesseTimer = setTimeout(function () {
    seekarteAnzeigen();
    markerAnzeigen();
  }, 150);
}

function oberflaecheVerbinden() {
  window.addEventListener("resize", kartenGroesseAnpassen);
  // Rundenbericht: „Weiter“ erst am Ende des Berichts. Auch nach Größenänderung oder Zuklappen einer
  // Erklärung prüfen, denn dann passt der Bericht vielleicht ganz ins Fenster (toggle steigt nicht auf: capture).
  el("berichtInhalt").addEventListener("scroll", berichtGelesenPruefen);
  el("berichtInhalt").addEventListener("toggle", berichtGelesenPruefen, true);
  window.addEventListener("resize", berichtGelesenPruefen);
  // Knopf → Aktion
  const aktionen = {
    startNeuesSpiel: namePopupOeffnen,
    startLeaderboard: leaderboardOeffnen,
    nameOk: nameBestaetigen,
    einfuehrungWeiter: einfuehrungWeiter,
    einfuehrungZurueck: function () { einfuehrungZeigen(einfuehrungSchritt - 1); },
    naechsteRunde: rundeBeenden,
    massnahmenKlappe: function () { massnahmenFensterSetzen(!massnahmenFenster.offen); },
    zustandKlappe: function () { zustandFensterSetzen(el("zustandInhalt").hidden); },
    berichtWeiter: berichtWeiter,
    infoOk: function () { popupFertig("popupInfo"); },
    quizWeiter: quizWeiter,
    infoKnopf: budgetZeigen,
    muellInfoKnopf: muellPopupZeigen,
    anliegenOk: anliegenSchliessen,
    ereignisOk: function () { popupFertig("popupEreignis"); },   // Ereignis und Levelwechsel können aufeinander folgen
    robbeOk: robbeSchliessen,
    beendenKnopf: function () { popupOeffnen("popupBeenden"); },   // unvollständige Spiele kommen nicht ins Leaderboard
    beendenOk: zumStartbildschirm,
    auswertungLeaderboard: leaderboardOeffnen,
    auswertungNeu: function () { zumStartbildschirm(); namePopupOeffnen(); },
    auswertungStart: zumStartbildschirm,
    startUeber: spielinfoZeigen,
    startQuellen: quellenZeigen,
    startVollbild: vollbildUmschalten
  };
  // Knopf → Pop-up, das er nur schließt
  const schliessen = {
    nameAbbrechen: "popupName", muellSchliessen: "popupMuell",
    budgetSchliessen: "popupBudget",
    beendenAbbrechen: "popupBeenden", leaderboardSchliessen: "popupLeaderboard",
    ueberSchliessen: "popupUeber", quellenSchliessen: "popupQuellen"
  };
  Object.keys(schliessen).forEach(function (id) {
    aktionen[id] = function () { popupSchliessen(schliessen[id]); };
  });
  Object.keys(aktionen).forEach(function (id) { el(id).addEventListener("click", aktionen[id]); });

  // Enter bestätigt den Namen. preventDefault verhindert, dass derselbe Tastendruck danach
  // auch den Knopf „Weiter“ der Einführung auslöst (sonst startet sie auf Seite 2).
  el("nameEingabe").addEventListener("keydown", function (ereignis) {
    if (ereignis.key !== "Enter") return;
    ereignis.preventDefault();
    if (!ereignis.repeat) nameBestaetigen();
  });

  // Ladebildschirm: Die Listener fürs Überspringen meldet ladebildschirmStarten() selbst an
  // und ladeAufraeumen() nach Ablauf der 8 s wieder ab (siehe ladeListenerAnmelden).
}

// Prüft, ob index.html und style.css zur Version dieses Skripts passen.
// Passt etwas nicht (z. B. alte Datei oder Browser-Cache), erscheint ein Hinweis statt einer kaputten Seite.
const BENOETIGTE_ELEMENTE = ["zustandKlappe", "zustandInhalt", "kennzahlenKurz",
  "auswahlUebersicht", "massnahmenKlappe", "massnahmenInhalt", "massnahmenStand", "saeulenReiter", "popupInfo", "infoOk", "popupQuiz",
  "quizWeiter", "massnahmenListe", "personen", "muellInfoKnopf",
  "popupMuell", "muellInhalt", "muellSchliessen", "entscheidungen", "startSzene", "startBilder", "ladebildschirm",
  "ladeKarte", "ladeFuellung", "ladeBalken", "ladeMarken", "ladeWeiter", "startVollbild", "popupQuellen", "popupUeber", "bildNachweis", "ueberBewertung", "startSonne", "startWolken", "startMeer", "startWindsack", "startHalme",
  "popupRobbe", "robbeOk", "robbeInhalt", "berichtScrollHinweis",
  "sprachWahl", "sprachKnopf", "sprachLabel", "sprachFlagge", "sprachListe", "sprachOption",
  "sprachOptionName", "sprachOptionFlagge", "startUntertitel", "startMenue",
  "rundenHinweisZeile", "anliegenHinweis", "anliegenLeseFuellung", "anliegenPassend", "ereignisMarke", "ereignisInhalt"];

function versionPruefen() {
  const fehlend = BENOETIGTE_ELEMENTE.filter(function (id) { return !document.getElementById(id); });
  const cssNeu = getComputedStyle(document.documentElement).getPropertyValue("--layout-version").trim() === "17";
  if (!fehlend.length && cssNeu) return true;
  const hinweis = document.createElement("div");
  hinweis.setAttribute("role", "alert");
  hinweis.style.cssText = "position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;" +
    "padding:24px;background:#F3F7F9;font:16px/1.5 system-ui,sans-serif;color:#12304A";
  hinweis.innerHTML = '<div style="max-width:560px;padding:24px;background:#fff;border-left:6px solid #C8382E;border-radius:8px">' +
    '<h2 style="margin:0 0 8px">Dateien passen nicht zusammen</h2>' +
    "<p>script.js ist die neue Version, aber " +
    (fehlend.length ? "<strong>index.html</strong>" : "") + (fehlend.length && !cssNeu ? " und " : "") +
    (!cssNeu ? "<strong>style.css</strong>" : "") + " noch nicht. Ersetze alle drei Dateien " +
    "(index.html, style.css, script.js) und lade die Seite neu, notfalls mit Strg + F5.</p></div>";
  document.body.appendChild(hinweis);
  return false;
}

if (typeof document !== "undefined" && versionPruefen()) {
  zustandSetzen(neuerZustand());
  kennzahlenErstellen();
  oberflaecheVerbinden();
  alleAnzeigen();
  startbildschirmVorbereiten();
  startbildschirmZeigen();
}
