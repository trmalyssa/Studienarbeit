// ==========================================================
// POP-UP: Rundenbericht
// ==========================================================

import { massnahmeFinden } from "../../daten/massnahmen.js";
import {
  AKZEPTANZ_MAX_AENDERUNG, AKZEPTANZ_SPERRE, AMPEL, ANHOERUNG_STRAFE, KENNZAHLEN, MAX_AENDERUNG,
  MINDEST_LESEZEIT, MUELL_SCHWELLE
} from "../../daten/regeln.js";
import { zustand } from "../../modell/zustand.js";
import { begrenzen, el, euro, vorzeichen, zahl } from "../../werkzeuge.js";
import { akzeptanzFarbe, ampelFarbe, muellProzent } from "../anzeige.js";
import { namenListe } from "../massnahmen.js";
import { popupOeffnen } from "./popup.js";

// ---------- Rundenbericht: erklärt NACH der Entscheidung ----------
export let aktuellerBericht = null;

export function berichtZeigen(bericht) {
  aktuellerBericht = bericht;
  let html = "";

  // Entscheidungen der drei Säulen: zuerst nur die Überschriften, die Erklärung klappt per ▼ auf
  html += '<section class="bericht-block"><h3>Deine Entscheidungen</h3>';
  bericht.entscheidungen.forEach(function (e) {
    const kopf = '<span class="bericht-saeule">' + e.saeule.name + "</span>" +
      '<span class="bericht-massnahme' + (e.massnahme ? "" : " gedaempft") + '">' +
      (e.massnahme ? e.massnahme.name + ' <span class="bericht-kosten">' + euro(e.kosten) + "</span>" : "Nichts tun") + "</span>";
    html += e.massnahme
      ? '<details class="bericht-entscheidung"><summary>' + kopf +
        '<span class="bericht-pfeil" aria-hidden="true">▼</span></summary>' +
        '<p class="bericht-erklaerung">' + e.erklaerung + "</p></details>"
      : '<div class="bericht-entscheidung">' + kopf + "</div>";
  });
  html += "</section>";

  // Anhörung: überflogene Anliegen kosten Akzeptanz (offengelegt, damit der Abzug nachvollziehbar ist)
  const an = bericht.anhoerung;
  if (an && an.gesamt) {
    html += '<section class="bericht-block"><h3>Anhörung</h3>' + (an.ueberflogen.length
      ? '<p class="bericht-anhoerung schlecht"><strong>Akzeptanz −' + an.abzug + ":</strong> Das Anliegen von " +
        namenListe(an.ueberflogen) + " hast du in weniger als " + MINDEST_LESEZEIT + " Sekunden weggeklickt. " +
        (an.ueberflogen.length > 1
          ? "Sie fühlen sich übergangen (je " + ANHOERUNG_STRAFE + " Punkte)."
          : an.ueberflogen[0] + " fühlt sich übergangen.") + "</p>"
      : '<p class="bericht-anhoerung gut">Du hast alle Anliegen dieser Runde in Ruhe gelesen. Die Akzeptanz bleibt davon unberührt.</p>') +
      "</section>";
  }

  // Veränderungen: Balken wie im Spiel, die von „vorher“ nach „jetzt“ wandern
  html += '<section class="bericht-block"><h3>Was sich verändert hat</h3>' + veraenderungHtml(bericht) +
    '<p class="vb-legende"><span><span class="ziel-strich" aria-hidden="true"></span>Mindestwert</span>' +
    '<span><span class="vb-richtwert-zeichen" aria-hidden="true"></span>Richtwert, auf den die Kennzahl zustrebt</span>' +
    '<span><span class="vb-vorher-zeichen" aria-hidden="true"></span>Stand vorher</span></p>' +
    '<p class="klein">Meeresgesundheit, Artenvielfalt, Wirtschaft und Tourismus bewegen sich pro Runde höchstens ' +
    MAX_AENDERUNG + " Punkte auf ihren Richtwert zu, die Akzeptanz höchstens " + AKZEPTANZ_MAX_AENDERUNG +
    " Punkte. Der Richtwert ergibt sich aus dem Zustand der Region. Dazu kommen Sofortwirkungen: Manche Maßnahmen " +
    "(zum Beispiel der Bürgerdialog) und überflogene Anliegen ändern die Akzeptanz direkt. Deshalb kann sie in " +
    "einer Runde auch stärker springen.</p></section>";

  // Geld dieser Runde: Ausgaben, Einnahmen, Förderungen, laufende Kosten
  html += geldHtml(bericht);

  // Neu wirksam / befristete Wirkungen vorbei / Förderaufrufe
  if (bericht.neuWirksam.length || bericht.ausgelaufen.length || bericht.foerderungen.length) {
    html += '<section class="bericht-block"><h3>Wirkungen</h3><ul class="liste-kompakt">';
    bericht.neuWirksam.forEach(function (e) {
      html += "<li><strong>Wirkt ab jetzt: " + e.titel + "</strong> (beschlossen in Runde " + e.beschlossen + "). " +
        e.text + ".</li>";
    });
    bericht.ausgelaufen.forEach(function (e) {
      const m = massnahmeFinden(e.massnahme);
      const bleibt = m && m.wirkungen.some(function (x) { return !x.dauer; });
      html += "<li><strong>Befristete Wirkung vorbei: " + e.titel + ".</strong> Diese Wirkung gilt ab jetzt nicht mehr: " +
        e.text + "." + (bleibt ? " Die dauerhaften Wirkungen der Maßnahme bleiben." : "") + "</li>";
    });
    bericht.foerderungen.forEach(function (t) {
      html += "<li>" + t + "</li>";
    });
    html += "</ul></section>";
  }

  el("berichtTitel").textContent = "Bericht zu Runde " + bericht.runde;
  el("berichtInhalt").innerHTML = html;
  el("berichtWeiter").textContent = zustand.beendet
    ? "Zum Abschlussquiz"
    : "Weiter zu Runde " + zustand.runde;
  el("berichtWeiter").disabled = true;
  el("berichtScrollHinweis").hidden = false;
  popupOeffnen("popupBericht");
  // erst nach dem Öffnen nach oben scrollen: Im verborgenen Pop-up bliebe die Position der Vorrunde stehen
  el("berichtInhalt").scrollTop = 0;
  berichtGelesenPruefen();
  // Solange „Weiter“ gesperrt ist, liegt der Fokus auf dem Bericht: Pfeiltasten und Bild-ab scrollen ihn
  if (el("berichtWeiter").disabled) el("berichtInhalt").focus();
  berichtAnimieren(el("berichtInhalt"));
}

// Geld einer Runde: Was ging raus, was kam rein? Erklärt die Budgetzeile im Bericht.
function geldHtml(bericht) {
  const ein = bericht.einnahmen;
  const zeile = function (text, betrag, klasse) {
    return '<tr' + (klasse ? ' class="' + klasse + '"' : "") + "><td>" + text + "</td><td>" + betrag + "</td></tr>";
  };
  let rows = zeile("Maßnahmen dieser Runde", bericht.ausgaben ? "−" + euro(bericht.ausgaben) : euro(0));
  rows += zeile("Grundeinkommen der Region", "+" + euro(ein.grund));
  rows += zeile("Steuern und Abgaben aus Tourismus und Wirtschaft", "+" + euro(ein.anteil));
  if (ein.zusatz) rows += zeile("Zusätzliche Abgaben (z. B. Kurtaxe)", "+" + euro(ein.zusatz));
  ein.programme.forEach(function (f) { rows += zeile("Förderung: " + f.name, "+" + euro(f.betrag)); });
  if (ein.laufend.summe) rows += zeile("Laufende Kosten (" + ein.laufend.liste.map(function (l) { return l.name; }).join(", ") + ")",
    "−" + euro(ein.laufend.summe));
  const saldo = ein.summe - bericht.ausgaben;
  rows += zeile("Veränderung des Budgets", (saldo >= 0 ? "+" : "−") + euro(Math.abs(saldo)), "summe-zeile");
  return '<section class="bericht-block"><h3>Geld dieser Runde</h3>' +
    '<table class="info-tabelle"><tbody>' + rows + "</tbody></table>" +
    '<p class="klein">Einnahmen werden am Rundenende mit den neuen Werten berechnet: Steigen Tourismus und Wirtschaft, ' +
    "steigen auch die Steuern.</p></section>";
}

// „Weiter“ im Rundenbericht wird erst frei, wenn bis zum Ende gescrollt wurde (passt der Bericht ganz ins
// Fenster, sofort). Einmal frei, bleibt der Knopf frei, auch wenn danach eine Erklärung aufgeklappt wird.
export function berichtGelesenPruefen() {
  const inhalt = el("berichtInhalt");
  const knopf = el("berichtWeiter");
  if (!knopf.disabled || el("popupBericht").classList.contains("versteckt")) return;
  if (inhalt.scrollTop + inhalt.clientHeight < inhalt.scrollHeight - 4) return;
  knopf.disabled = false;
  el("berichtScrollHinweis").hidden = true;
}

// ---------- Rundenbericht: animierte Balken ----------
// Jede Zeile beschreibt ihre Animation als Folge von Schritten { v: Wert, w: Breite in %, f: Farbe }.
// Kennzahlen haben zwei Schritte (vorher → jetzt), der Strandmüll einen Schritt je Posten der Müllbilanz.

function vbZeileHtml(o) {
  const erster = o.schritte[0];
  const letzter = o.schritte[o.schritte.length - 1];
  const diff = letzter.v - erster.v;
  const klasse = diff === 0 ? "" : ((diff > 0) === o.besser ? "trend-gut" : "trend-schlecht");
  return '<div class="vb-zeile' + (o.zusatzKlasse ? " " + o.zusatzKlasse : "") + '" data-schritte=\'' +
      JSON.stringify(o.schritte) + "' data-einheit=\"" + o.einheit + '">' +
    '<div class="vb-kopf">' +
      '<span class="vb-name">' + o.name + "</span>" +
      '<span class="vb-werte">' +
        '<span class="vb-alt">' + zahl(erster.v) + o.einheit + "</span>" +
        '<span class="vb-pfeil" aria-hidden="true">→</span>' +
        '<strong class="vb-zahl" aria-hidden="true">' + zahl(erster.v) + o.einheit + "</strong>" +
        '<span class="sr-only">jetzt ' + zahl(letzter.v) + o.einheit + "</span>" +
        '<span class="vb-diff ' + klasse + '">' + vorzeichen(diff) + "</span>" +
      "</span>" +
    "</div>" +
    '<div class="balken vb-balken">' +
      '<div class="vb-vorher" style="width:' + erster.w + '%"></div>' +
      '<div class="balken-fuellung vb-fuellung" style="width:' + erster.w + "%;background-color:" + erster.f + '"></div>' +
      '<div class="vb-vorher-strich" style="left:' + erster.w + '%"></div>' +
      o.marken +
    "</div>" +
    (o.fuss ? '<p class="vb-fuss">' + o.fuss + "</p>" : "") +
    "</div>";
}

function veraenderungHtml(bericht) {
  const v = bericht.vorher;
  const n = bericht.nachher;
  const rw = bericht.richtwerte;
  const mb = bericht.muell;
  let html = '<div class="vb-liste">';

  // Kennzahlen und Akzeptanz: Ampelfarbe wie im Fenster „Zustand der Region“ und in der Kopfleiste
  const reihen = KENNZAHLEN.map(function (k) {
    return { id: k.id, name: k.name, marke: k.mindest, markeTitel: "Mindestwert " + k.mindest + " %",
      farbe: function (x) { return ampelFarbe(x, k.mindest); } };
  }).concat([{ id: "akzeptanz", name: "Akzeptanz", marke: AKZEPTANZ_SPERRE,
    markeTitel: "Unter " + AKZEPTANZ_SPERRE + " % sind einschränkende Maßnahmen gesperrt", farbe: akzeptanzFarbe }]);
  reihen.forEach(function (k) {
    const richtwert = begrenzen(rw[k.id], 0, 100);
    html += vbZeileHtml({
      name: k.name, einheit: " %", besser: true,
      schritte: [v[k.id], n[k.id]].map(function (x) { return { v: x, w: begrenzen(x, 0, 100), f: k.farbe(x) }; }),
      marken: '<div class="balken-ziel" style="left:' + k.marke + '%" title="' + k.markeTitel + '"></div>' +
        '<div class="vb-richtwert" style="left:' + richtwert + '%" title="Richtwert ' + rw[k.id] + ' %"></div>',
      fuss: "strebt zu " + rw[k.id] + " %"
    });
  });

  // Strandmüll: Der Balken läuft die Müllbilanz Posten für Posten ab
  const muellSchritt = function (x) {
    return { v: x, w: muellProzent(x), f: x < MUELL_SCHWELLE ? AMPEL.gruen : AMPEL.rot };
  };
  const posten = [
    { titel: "Reinigung", wert: -mb.entfernt, art: "gut" },
    { titel: "zurück ins Meer gespült", wert: -mb.abtrag, art: "neutral" },
    { titel: "neuer Eintrag", wert: mb.neu - (mb.bestand - mb.entfernt - mb.abtrag), art: "schlecht" }
  ];
  const schritte = [muellSchritt(mb.bestand)];
  let stand = mb.bestand;
  posten.forEach(function (p, i) {
    stand += p.wert;
    if (p.wert) {
      p.schritt = schritte.length;
      schritte.push(Object.assign(muellSchritt(stand), { posten: i }));
    }
  });
  html += vbZeileHtml({
    name: "Strandmüll", einheit: "", besser: false, zusatzKlasse: "vb-muell",
    schritte: schritte,
    marken: '<div class="vb-schwelle" style="left:' + muellProzent(MUELL_SCHWELLE) +
      '%" title="EU-Schwellenwert: unter ' + MUELL_SCHWELLE + ' Teile"></div>',
    fuss: "Teile pro 100 m Strand, Ziel unter " + MUELL_SCHWELLE
  });
  // Müllbilanz: einmal, direkt am Strandmüll-Balken; der aktive Posten leuchtet während der Animation auf
  html += '<div class="vb-muellbilanz">' + posten.map(function (p, i) {
    const text = p.wert > 0 ? "+" + zahl(p.wert) : p.wert < 0 ? "−" + zahl(-p.wert) : "0";
    return '<span class="vb-posten ' + p.art + '" data-posten="' + i + '"><strong>' + text + "</strong>" +
      p.titel + "</span>";
  }).join("") + "</div>" +
    '<p class="klein vb-eintrag">Eintrag: Strandbesucher ' + zahl(mb.eintrag.strand, 1) + ", Fischerei und Schifffahrt " +
    zahl(mb.eintrag.meer, 1) + ", Flüsse und Hinterland " + zahl(mb.eintrag.land, 1) + " Teile pro 100 m. " +
    "Was Wellen und Gezeiten vom Strand holen, ist nicht verschwunden: Es treibt zurück ins Meer und kann wieder " +
    "angespült werden. Nur Reinigung und weniger Eintrag holen Müll wirklich aus dem System.</p>";

  // Budget: ohne Balken
  const bDiff = n.budget - v.budget;
  html += '<div class="vb-zeile vb-budget"><div class="vb-kopf">' +
    '<span class="vb-name">Budget</span>' +
    '<span class="vb-werte"><span class="vb-alt">' + euro(v.budget) + "</span>" +
    '<span class="vb-pfeil" aria-hidden="true">→</span><strong>' + euro(n.budget) + "</strong>" +
    '<span class="vb-diff ' + (bDiff === 0 ? "" : bDiff > 0 ? "trend-gut" : "trend-schlecht") + '">' +
    (bDiff >= 0 ? "+" : "−") + euro(Math.abs(bDiff)) + "</span></span></div></div>";

  return html + "</div>";
}

// Startet die Balkenanimation im Rundenbericht. Ein neuer Aufruf bricht eine laufende Animation ab.
const VB_DAUER = 900;      // ms pro Schritt
const VB_VERSATZ = 160;    // ms Versatz zwischen den Zeilen
let vbLauf = 0;

function berichtAnimieren(container) {
  const lauf = ++vbLauf;
  const ruhig = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const zeilen = Array.prototype.slice.call(container.querySelectorAll(".vb-zeile[data-schritte]"));
  zeilen.forEach(function (zeile, i) {
    const schritte = JSON.parse(zeile.getAttribute("data-schritte"));
    const einheit = zeile.getAttribute("data-einheit");
    const fuellung = zeile.querySelector(".vb-fuellung");
    const zahlFeld = zeile.querySelector(".vb-zahl");
    const zeigen = function (wert) { zahlFeld.textContent = zahl(wert) + einheit; };
    const posten = function (s) {
      container.querySelectorAll(".vb-posten").forEach(function (p) {
        p.classList.toggle("aktiv", s.posten !== undefined && +p.getAttribute("data-posten") === s.posten);
      });
    };
    const ende = function () {
      const s = schritte[schritte.length - 1];
      fuellung.style.width = s.w + "%";
      fuellung.style.backgroundColor = s.f;
      zeigen(s.v);
      zeile.classList.add("fertig");
      if (zeile.classList.contains("vb-muell")) posten({});
    };
    if (ruhig || schritte.length < 2) { ende(); return; }

    const schritt = function (k) {
      if (lauf !== vbLauf) return;
      if (k >= schritte.length) { ende(); return; }
      const von = schritte[k - 1].v;
      const s = schritte[k];
      fuellung.style.transitionDuration = VB_DAUER + "ms";
      fuellung.style.width = s.w + "%";
      fuellung.style.backgroundColor = s.f;
      if (zeile.classList.contains("vb-muell")) posten(s);
      const t0 = performance.now();
      const zaehlen = function (t) {
        if (lauf !== vbLauf) return;
        const x = Math.min(1, (t - t0) / VB_DAUER);
        const weich = 1 - Math.pow(1 - x, 3);
        zeigen(Math.round(von + (s.v - von) * weich));
        if (x < 1) {
          requestAnimationFrame(zaehlen);
        } else {
          setTimeout(function () { schritt(k + 1); }, 150);
        }
      };
      requestAnimationFrame(zaehlen);
    };
    setTimeout(function () { schritt(1); }, 350 + i * VB_VERSATZ);
  });
}
