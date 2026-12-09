// ==========================================================
// POP-UP: Budget
// ==========================================================

import { FOERDERPROGRAMME } from "../../daten/foerderprogramme.js";
import { EINKOMMEN_FAKTOR, GRUNDEINKOMMEN, LEVEL } from "../../daten/regeln.js";
import { einnahmenBerechnen } from "../../modell/simulation.js";
import { zustand } from "../../modell/zustand.js";
import { el, euro } from "../../werkzeuge.js";
import { popupOeffnen } from "./popup.js";

// ---------- Budget: wie es sich zusammensetzt ----------
export function budgetZeigen() {
  const z = zustand;
  const k = z.kennzahlen;
  const ein = einnahmenBerechnen(z);
  const faktor = String(EINKOMMEN_FAKTOR).replace(".", ",");
  let html = "<h3>Einnahmen pro Runde</h3>" +
    '<table class="info-tabelle"><tbody>' +
    "<tr><td>Grundeinkommen der Region</td><td>" + euro(GRUNDEINKOMMEN) + "</td></tr>" +
    "<tr><td>Steuern und Abgaben aus Tourismus und Wirtschaft<br>" +
    '<span class="klein">' + faktor + " × Tourismus × Wirtschaft = " + faktor + " × " + k.tourismus + " × " +
    k.wirtschaft + "</span></td><td>" + euro(ein.anteil) + "</td></tr>";
  if (ein.zusatz) {
    html += "<tr><td>Zusätzliche Abgaben<br>" +
      '<span class="klein">Kurtaxe und Liegegebühren: fester Betrag pro Runde</span></td><td>' + euro(ein.zusatz) + "</td></tr>";
  }
  FOERDERPROGRAMME.forEach(function (f) {
    const erfuellt = f.pruefen(z);
    html += "<tr><td>" + f.name + '<br><span class="klein">Bedingung: ' + f.bedingung + " " +
      (erfuellt ? "Erfüllt." : "Noch nicht erfüllt.") + "</span></td><td>" +
      (erfuellt ? euro(f.betrag) : '<span class="gedaempft">0 €</span>') + "</td></tr>";
  });
  ein.laufend.liste.forEach(function (l) {
    html += "<tr><td>Laufende Kosten: " + l.name + "</td><td>−" + euro(l.betrag) + "</td></tr>";
  });
  html += '<tr class="summe-zeile"><td>Einnahmen beim aktuellen Stand</td><td>' + euro(ein.summe) + "</td></tr>" +
    "</tbody></table>" +
    '<p class="klein">Gezahlt wird am Ende jeder Runde, berechnet mit den Werten nach der Runde. Steigen ' +
    "Tourismus und Wirtschaft, steigen auch deine Einnahmen.</p>";

  html += "<h3>Ausgaben</h3>" +
    '<ul class="liste-kompakt">' +
    "<li><strong>Einmalige Kosten</strong> zahlst du in der Runde, in der du eine Maßnahme umsetzt. " +
    "Pro Runde kannst du bis zu drei Maßnahmen umsetzen, eine je Säule.</li>" +
    "<li><strong>Laufende Kosten</strong> einiger Maßnahmen werden jede Runde von den Einnahmen abgezogen.</li>" +
    "<li><strong>Wiederholbare Maßnahmen</strong> werden mit jeder Umsetzung teurer.</li>" +
    "<li><strong>Preisniveau:</strong> In Level 1 (Runde " + LEVEL[0].von + " bis " + LEVEL[0].bis + ") kosten alle " +
    "Maßnahmen " + Math.round((1 - LEVEL[0].kostenFaktor) * 100) + " % weniger. Ab Runde " + LEVEL[1].von +
    " gilt der volle Preis.</li>" +
    "<li><strong>Restgeld</strong> am Spielende bringt keine Punkte.</li>" +
    "</ul>";

  el("budgetInhalt").innerHTML = html;
  popupOeffnen("popupBudget");
}
