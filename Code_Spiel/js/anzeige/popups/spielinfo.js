// ==========================================================
// POP-UP: Spielinfo mit Bewertung
// ==========================================================

import {
  KENNZAHL_NAMEN, KURS_TOLERANZ, MUELL_SCHWELLE, ROBBE_RUNDEN, SAEULEN, SAEULEN_KENNZAHLEN,
  SAEULEN_SCHWAECHSTE, WISSEN_ANTEIL, ZIELE
} from "../../daten/regeln.js";
import { zielFenster } from "../../modell/bewertung.js";
import { el } from "../../werkzeuge.js";
import { namenListe } from "../massnahmen.js";
import { popupOeffnen } from "./popup.js";

// ---------- Bewertung: Ziel und Score ----------
// Inhalt der Bewertung im Pop-up „Spielinfo“ auf dem Startbildschirm
function bewertungHtml() {
  const fenster = zielFenster();
  let html = "<h3>Nachhaltigkeitsziel</h3>" +
    "<p>Das Spiel gilt als gewonnen, wenn in den Runden " + fenster.von + " bis " + fenster.bis +
    " alle Mindestbedingungen gleichzeitig erfüllt sind:</p>" +
    '<ul class="liste-kompakt">' + ZIELE.map(function (ziel) { return "<li>" + ziel.text + "</li>"; }).join("") + "</ul>" +
    '<p class="klein">Warum nicht „guter Umweltzustand“? So heißt in der EU-Meeresstrategie-Rahmenrichtlinie nur der ' +
    "ökologische Zustand der Meere. Vom Strandmüll-Schwellenwert abgesehen umfasst das Ziel des Spiels mehr: auch " +
    "Wirtschaft, Tourismus und Akzeptanz.</p>";

  html += "<h3>Endergebnis</h3>" +
    '<table class="info-tabelle"><tbody>' +
    "<tr><td>Nachhaltigkeitsscore</td><td>" + Math.round((1 - WISSEN_ANTEIL) * 100) + " %</td></tr>" +
    "<tr><td>Wissensscore</td><td>" + Math.round(WISSEN_ANTEIL * 100) + " %</td></tr>" +
    "</tbody></table>";

  html += "<h3>Nachhaltigkeitsscore: den Kurs halten</h3>" +
    "<p>Jede Kennzahl hat in jeder Runde einen <strong>Sollwert</strong>. Wie weit du davon entfernt bist, zeigen " +
    "der Rundenbericht und die Kegelrobbe in den Runden " + namenListe(ROBBE_RUNDEN.map(String)) + ". " +
    "Bei Meer, Arten und Strandmüll steigt der Sollkurs anfangs flach, weil Maßnahmen verzögert wirken, und endet bei " +
    "den Mindestwerten des Nachhaltigkeitsziels. Bei Tourismus und Akzeptanz liegt er von Anfang an etwas darüber: " +
    "Eine Region, die nur knapp an der Grenze wirtschaftet oder ihre Bevölkerung verliert, ist nicht auf Kurs. " +
    "Wer auf oder über dem Sollwert liegt, bekommt die volle Punktzahl. Liegt eine Kennzahl darunter, " +
    "sinkt ihre Punktzahl bis auf null, sobald sie " + KURS_TOLERANZ + " Punkte (beim Strandmüll: Müllpunkte) hinter dem " +
    "Soll liegt. Mehr als nötig bringt keine Extrapunkte: Ein Meer, das schon gesund ist, gleicht keine Armut aus.</p>" +
    '<table class="info-tabelle"><tbody>';
  SAEULEN.forEach(function (sa) {
    const anteile = SAEULEN_KENNZAHLEN[sa.id];
    html += "<tr><td>" + sa.name + "</td><td>" + Object.keys(anteile).map(function (id) {
      return KENNZAHL_NAMEN[id] + (Object.keys(anteile).length > 1 ? " " + Math.round(anteile[id] * 100) + " %" : "");
    }).join(", ") + "</td></tr>";
  });
  html += "</tbody></table>" +
    "<p>Aus den drei Säulen wird der <strong>Rundenscore</strong>: " + Math.round((1 - SAEULEN_SCHWAECHSTE) * 100) +
    " % Mittelwert der drei Säulen plus " + Math.round(SAEULEN_SCHWAECHSTE * 100) + " % die schwächste Säule. " +
    "Ein Defizit in einer Säule lässt sich so durch die anderen nur teilweise ausgleichen: Für alle drei Säulen gelten " +
    "Mindeststandards. Das ist noch keine <strong>starke Nachhaltigkeit</strong> im fachlichen Sinn. Dort gilt " +
    "Naturkapital als nicht ersetzbar, und die Ökologie ist eine feste Grenze, innerhalb derer sich Wirtschaft und " +
    "Gesellschaft bewegen. Das Spiel behandelt die drei Säulen dagegen gleich.</p>" +
    "<p>Der Nachhaltigkeitsscore ist der gewichtete Durchschnitt aller Rundenscores: Die Runden der " +
    "Einarbeitung zählen halb, die der Bewährung voll und die der Stabilisierung eineinhalbfach. " +
    "100 Punkte sind möglich, wenn du in jeder Runde auf oder über dem Sollkurs liegst. " +
    "Der Strandmüll zählt logarithmisch: Jede Halbierung bringt gleich viele Punkte, 100 gibt es unter " +
    MUELL_SCHWELLE + " Teilen.</p>" +
    '<p class="klein">Geld zählt nicht in den Score, entscheidet aber, was du dir leisten kannst.</p>';

  html += "<h3>Wissensscore</h3>" +
    "<p>Anteil deiner richtigen Antworten im Quiz am Ende der Runden und im Abschlussquiz zu den Infopunkten. " +
    "Bonusfragen, die man nur raten kann („Rate ruhig“), zählen nicht. Der Wissensscore beeinflusst den Zustand " +
    "der Region nicht.</p>";

  html += "<h3>Rangfolge im Leaderboard</h3>" +
    "<p>Spiele, die das Nachhaltigkeitsziel erreicht haben, stehen immer vor allen anderen. " +
    "Innerhalb dieser Gruppen entscheidet das Endergebnis.</p>";

  return html;
}

// Startbildschirm: Spielinfo mit der Bewertung darunter
export function spielinfoZeigen() {
  el("ueberBewertung").innerHTML = bewertungHtml();
  popupOeffnen("popupUeber");
  el("popupUeber").querySelector(".popup-inhalt").scrollTop = 0;     // erst wenn sichtbar: in verborgenen Elementen ignoriert der Browser scrollTop
}
