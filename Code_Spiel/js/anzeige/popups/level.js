// ==========================================================
// POP-UP: Levelwechsel
// ==========================================================

import { LEVEL } from "../../daten/regeln.js";
import { zielFenster } from "../../modell/bewertung.js";
import { el } from "../../werkzeuge.js";
import { popupOeffnen } from "./popup.js";

// ---------- Ereignis ----------
export function ereignisZeigen(ereignis, nachher) {
  el("ereignisMarke").textContent = "Ereignis";
  el("ereignisTitel").textContent = ereignis.titel;
  el("ereignisInhalt").innerHTML = '<p id="ereignisText"></p>';
  el("ereignisText").textContent = ereignis.text;
  popupOeffnen("popupEreignis", nachher);
}

// ---------- Levelwechsel ----------
// Was sich mit dem neuen Level ändert: Preise (Level-Faktor) und Gewicht der Runden im Score
export function levelZeigen(level) {
  const vorher = LEVEL[level.nr - 2];
  const preis = Math.round((level.kostenFaktor / vorher.kostenFaktor - 1) * 100);
  const punkte = [];
  if (preis > 0) {
    punkte.push("<strong>Preise +" + preis + " %:</strong> Der Einarbeitungs-Rabatt von " +
      Math.round((1 - vorher.kostenFaktor) * 100) + " % entfällt. Alle Maßnahmen kosten ab jetzt den vollen Preis.");
  }
  punkte.push("<strong>Gewicht im Score:</strong> Jede Runde zählt jetzt " +
    (level.gewicht === 1 ? "voll" : level.gewicht === 1.5 ? "eineinhalbfach" : level.gewicht + "-fach") +
    " (vorher " + (vorher.gewicht === 0.5 ? "halb" : vorher.gewicht === 1 ? "voll" : vorher.gewicht + "-fach") + ").");
  if (level.von === zielFenster().von) {
    punkte.push("<strong>Ziel:</strong> In den Runden " + zielFenster().von + " bis " + zielFenster().bis +
      " müssen alle Mindestwerte des Nachhaltigkeitsziels gleichzeitig erfüllt sein.");
  }
  el("ereignisMarke").textContent = "Neues Level";
  el("ereignisTitel").textContent = "Level " + level.nr + ": " + level.name + " (Runde " + level.von + " bis " + level.bis + ")";
  el("ereignisInhalt").innerHTML = '<ul class="liste-kompakt level-liste">' +
    punkte.map(function (t) { return "<li>" + t + "</li>"; }).join("") + "</ul>";
  popupOeffnen("popupEreignis");
}
