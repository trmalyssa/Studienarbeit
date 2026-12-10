// ==========================================================
// POP-UP: Levelwechsel
// ==========================================================

import { LEVEL, MUELL_SCHWELLE } from "../../daten/regeln.js";
import { zielFenster } from "../../modell/bewertung.js";
import { el } from "../../werkzeuge.js";
import { popupOeffnen } from "./popup.js";

// Was sich mit dem neuen Level ändert: Preise (Level-Faktor) und Gewicht der Runden im Score
export function levelZeigen(level) {
  const vorher = LEVEL[level.nr - 2];
  const preis = Math.round((level.kostenFaktor / vorher.kostenFaktor - 1) * 100);
  const punkte = [];
  if (preis > 0) {
    punkte.push("<strong>Normale Preise:</strong> Der Einarbeitungs-Rabatt von " +
      Math.round((1 - vorher.kostenFaktor) * 100) + " % entfällt.");
  }
  punkte.push("<strong>Wertung:</strong> Jede Runde zählt jetzt " +
    (level.gewicht === 1 ? "voll" : level.gewicht === 1.5 ? "eineinhalbfach" : level.gewicht + "-fach") + ".");
  if (level.von === zielFenster().von) {
    punkte.push("<strong>Ziel:</strong> Ab jetzt zählt es. Fünf Werte bleiben mindestens auf ihrer Marke, Strandmüll im Schnitt unter " + MUELL_SCHWELLE + " Teilen.");
  }
  el("levelTitel").textContent = "Level " + level.nr + ": " + level.name + " (Runde " + level.von + " bis " + level.bis + ")";
  el("levelInhalt").innerHTML = '<ul class="liste-kompakt level-liste">' +
    punkte.map(function (t) { return "<li>" + t + "</li>"; }).join("") + "</ul>";
  popupOeffnen("popupLevel");
}
