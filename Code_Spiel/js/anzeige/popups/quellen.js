// ==========================================================
// POP-UP: Quellen
// ==========================================================

import { QUELLEN_FLUGVERKEHR, QUELLEN_MODELL } from "../../daten/massnahmen.js";
import { FLUGHAFEN_AKTIV } from "../../daten/regeln.js";
import { MEERESFAKTEN } from "../../daten/startbildschirm.js";
import { FRAGEN, INFOPUNKTE } from "../../daten/wissen.js";
import { quizFuerRunde } from "../../modell/quiz.js";
import { el, escapeHtml, quelleLink } from "../../werkzeuge.js";
import { FISCH_ARTEN } from "../karte/tiere.js";
import { start } from "../startbildschirm/startbildschirm.js";
import { popupOeffnen } from "./popup.js";

// ---------- Pop-up: Quellen ----------
export function quellenZeigen() {
  let html = "<h3>Einordnung der Müllzahlen</h3>" +
    '<ul class="liste-kompakt">' +
    "<li><strong>Rund 250 Teile pro 100 m</strong> (Startwert im Spiel): Median 2018 bis 2020 aller OSPAR-Strände im " +
    "Nordostatlantik (genau 252).</li>" +
    "<li><strong>205 Teile</strong>: Median 2018 bis 2020 für die Region Größere Nordsee.</li>" +
    "<li><strong>Rund 400 Teile</strong> (Ladebildschirm): älterer Mittelwert für deutsche Nordseestrände. Ein Mittelwert " +
    "liegt meist über dem Median, weil einzelne sehr vermüllte Zählungen ihn nach oben ziehen.</li>" +
    "<li><strong>Unter 20 Teile</strong>: EU-Schwellenwert für den guten Umweltzustand. Er entspricht dem 15. Perzentil " +
    "der EU-weiten Zählungen, also einem Wert, den heute nur die saubersten Strände erreichen.</li>" +
    "</ul>";

  html += "<h3>Modell und Spielregeln</h3><ul class=\"liste-kompakt\">" + QUELLEN_MODELL.map(function (q) {
    return "<li>" + escapeHtml(q.thema) + ": " + quelleLink(q) + "</li>";
  }).join("") + "</ul>" +
    '<p class="klein">Wie stark eine Maßnahme wirkt (zum Beispiel, dass ein Pfandsystem den Müll aus Hinterland und ' +
    "von Strandbesuchern halbiert) und wie die Kennzahlen zusammenhängen, sind vereinfachte Annahmen für das Spiel, " +
    "keine Messwerte. Sie sollen die Richtung der Zusammenhänge zeigen, nicht ihre genaue Größe.</p>";

  html += "<h3>Infopunkte auf der Karte</h3><ol class=\"quellen-liste\">";
  INFOPUNKTE.forEach(function (ip) {
    html += "<li><strong>" + escapeHtml(ip.titel) + "</strong> (Runde " + ip.runde + ")<br>" + quelleLink(ip.quelle) + "</li>";
  });
  html += "</ol>";

  html += "<h3>Quizfragen</h3><ol class=\"quellen-liste\">";
  // nur Fragen, die im Spiel auch gestellt werden
  FRAGEN.filter(function (f) { return f.quelle && quizFuerRunde(f.runde).indexOf(f) >= 0; }).forEach(function (f) {
    html += "<li><strong>" + escapeHtml(f.frage) + "</strong><br>" + quelleLink(f.quelle) + "</li>";
  });
  html += "</ol>" +
    '<p class="klein">Fragen zum Abschlussquiz stützen sich auf die Quellen der Infopunkte. Fragen zur Spielmechanik ' +
    "und zum Wasserdruck (Physik: Druck = Dichte × Erdbeschleunigung × Tiefe) haben keine eigene Quelle.</p>";

  html += "<h3>Fakten im Ladebildschirm</h3><ol class=\"quellen-liste\">";
  MEERESFAKTEN.forEach(function (f) {
    html += "<li><strong>" + escapeHtml(f.titel) + "</strong><br>" +
      '<a href="' + escapeHtml(f.quelle.url) + '" target="_blank" rel="noopener noreferrer">' +
      escapeHtml(f.quelle.name) + "</a></li>";
  });
  html += "</ol>";

  const nachweise = start.bilder.filter(function (b) { return b.nachweis; });
  html += "<h3>Hintergrundbilder</h3>";
  if (nachweise.length) {
    html += '<ul class="liste-kompakt">' + nachweise.map(function (b) {
      return "<li>" + escapeHtml(b.nachweis) + "</li>";
    }).join("") + "</ul>";
  } else if (start.bilder.length) {
    html += "<p>Für die Hintergrundbilder ist noch kein Bildnachweis eingetragen (HINTERGRUNDBILDER in script.js).</p>";
  } else {
    html += "<p>Gezeichnete Küstenszene, Teil des Spiels.</p>";
  }
  html += "<h3>Fische auf der Karte</h3>" +
    "<p>Arten und Aussehen (" + escapeHtml(FISCH_ARTEN.map(function (a) { return a.name; }).join(", ")) + ") nach: " +
    '<a href="https://www.schutzstation-wattenmeer.de/wissen/tiere/fische/" target="_blank" rel="noopener noreferrer">' +
    "Schutzstation Wattenmeer, Fische der Nordsee</a></p>";
  if (FLUGHAFEN_AKTIV) {
    html += "<h3>Flughafen und Flugverkehr</h3><ul class=\"liste-kompakt\">" + QUELLEN_FLUGVERKEHR.map(function (q) {
      return '<li>' + escapeHtml(q.thema) + ': <a href="' + escapeHtml(q.url) + '" target="_blank" rel="noopener noreferrer">' +
        escapeHtml(q.name) + "</a></li>";
    }).join("") + "</ul>";
  }
  html += '<p class="klein">Die Fakten zeigen den Stand der jeweiligen Quelle. Zahlen zu Beständen ändern ' +
    "sich mit jeder neuen Zählung.</p>";
  el("quellenInhalt").innerHTML = html;
  popupOeffnen("popupQuellen");
  el("quellenInhalt").scrollTop = 0;     // erst wenn sichtbar: in verborgenen Elementen ignoriert der Browser scrollTop
}
