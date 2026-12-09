// ==========================================================
// POP-UP: Rundenbericht
// ==========================================================

import { massnahmeFinden } from "../../daten/massnahmen.js";
import {
  FLUGHAFEN_AKTIV, KENNZAHLEN, KLIMA_TREND, MUELL_SCHWELLE, RUNDEN
} from "../../daten/regeln.js";
import { hinterDemKurs, zielFenster, zielZwischenstand } from "../../modell/bewertung.js";
import { muellZielVerloren, vorausrechnen } from "../../modell/runde.js";
import { zustand } from "../../modell/zustand.js";
import { begrenzen, el, euro, vorzeichen, zahl } from "../../werkzeuge.js";
import { namenListe } from "../massnahmen.js";
import { muellProzent, zielwert, ZIELWERTE } from "../zielwerte.js";
import { popupOeffnen } from "./popup.js";

// ---------- Rundenbericht: erklärt NACH der Entscheidung ----------
export function berichtZeigen(bericht) {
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

  html += wirkungenHtml(bericht);

  // Veränderungen: Balken wie im Spiel, die von „vorher“ nach „jetzt“ wandern
  const zielStand = zielStandHtml();
  html += '<section class="bericht-block"><h3>Was sich verändert hat</h3>' +
    (zielStand || zielVorschauHtml(bericht)) + rundenwertungHtml(bericht.nachher) +
    veraenderungHtml(bericht) +
    '<p class="vb-legende"><span><span class="ziel-strich" aria-hidden="true"></span>Mindestwert</span>' +
    (bericht.runde < RUNDEN
      ? '<span><span class="vb-richtwert-zeichen" aria-hidden="true"></span>Richtwert: dorthin bewegt sich der Wert</span>' : "") +
    '<span><span class="vb-vorher-zeichen" aria-hidden="true"></span>Stand vorher</span></p></section>';

  // Geld dieser Runde: Ausgaben, Einnahmen, Förderungen, laufende Kosten
  html += geldHtml(bericht);

  el("berichtTitel").textContent = "Bericht zu Runde " + bericht.runde;
  el("berichtInhalt").innerHTML = html;
  el("berichtWeiter").textContent = zustand.beendet
    ? "Zum Abschlussquiz"
    : "Weiter zu Runde " + zustand.runde;
  popupOeffnen("popupBericht");
  // erst nach dem Öffnen nach oben scrollen: Im verborgenen Pop-up bliebe die Position der Vorrunde stehen
  el("berichtInhalt").scrollTop = 0;
  berichtAnimieren(el("berichtInhalt"));
}

// Wirkungen, die in dieser Runde begonnen oder geendet haben: die Ursachen der Veränderungen
function wirkungenHtml(bericht) {
  let html = "";
  // Sofortwirkungen der Beschlüsse dieser Runde (Akzeptanz, Reinigung), damit jeder Sprung eine Ursache hat
  const sofort = bericht.entscheidungen.filter(function (e) {
    return e.massnahme && (e.akzeptanz || e.massnahme.reinigung);
  });
  // Klimatrend: einmal ansagen, in der Runde, in der er beginnt (sonst sinkt der Richtwert ohne sichtbare Ursache)
  const klima = bericht.runde === KLIMA_TREND.ab;
  if (bericht.neuWirksam.length || bericht.ausgelaufen.length || sofort.length || klima) {
    html += '<section class="bericht-block"><h3>Wirkungen</h3><ul class="liste-kompakt">';
    if (klima) {
      html += "<li><strong>Ab jetzt: " + (FLUGHAFEN_AKTIV ? "Das Meer erwärmt sich, und der Flugverkehr wächst." : "Das Meer erwärmt sich.") +
        "</strong> Der Richtwert der Meeresgesundheit sinkt jede Runde um " + zahl(KLIMA_TREND.proRunde, 1) + " Punkte." +
        (FLUGHAFEN_AKTIV ? " Biokraftstoff kann den Anteil des Flugverkehrs senken." : "") + "</li>";
    }
    sofort.forEach(function (e) {
      const m = e.massnahme;
      html += "<li><strong>Sofort: " + m.name + ".</strong> " + [
        e.akzeptanz ? "Akzeptanz " + vorzeichen(e.akzeptanz) : "",
        m.reinigung ? Math.round(m.reinigung * 100) + " % des Strandmülls eingesammelt" : ""
      ].filter(Boolean).join(", ") + ".</li>";
    });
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
    html += "</ul></section>";
  }
  return html;
}

// Rundenwertung: Punkte der Runde und welche Kennzahl hinter dem Sollkurs lag (der Kurs steigt bis Runde 10
// auf die Mindestwerte des Ziels)
function rundenwertungHtml(s) {
  const hinten = hinterDemKurs(s);
  return '<p class="rundenwertung">Rundenwertung <strong>' + zahl(s.score, 1) + " von 100</strong>" + (hinten.length
    ? " · Abzug bei: " + hinten.map(function (k) {
        return k.name + " " + zahl(k.wert) + k.einheit + " (volle Punkte " + (k.hoeher ? "ab " : "bis ") + zahl(k.soll) + k.einheit + ")";
      }).join(", ")
    : " · volle Punkte") + "</p>";
}

// In den Zielrunden: Ist das Ziel schon verfehlt? Die Rundenwertung allein sagt das nicht
// (volle Punkte gibt es auch, wenn eine frühere Zielrunde eine Bedingung verfehlt hat).
function zielStandHtml() {
  const zw = zielZwischenstand(zustand);
  if (!zw.gespielt) return "";
  const gruende = zw.verfehlt.map(function (v) {
    return v.ziel.text + ": in Runde " + v.runde + " nur " + v.wert;
  });
  if (muellZielVerloren(zustand)) {
    gruende.push(zw.rest
      ? "Strandmüll im Schnitt der Runden " + zielFenster().von + "–" + zielFenster().bis + " unter " + MUELL_SCHWELLE +
        " Teilen ist nicht mehr erreichbar, auch nicht mit einer Aufräumaktion"
      : "Strandmüll im Schnitt " + zahl(zw.muellSchnitt, 1) + " Teile (nötig: unter " + MUELL_SCHWELLE + ")");
  }
  return gruende.length ? '<p class="ziel-verfehlt">Ziel verfehlt. ' + gruende.join("; ") + ".</p>" : "";
}

// Vor den noch offenen Zielrunden: Welcher Wert läge ohne weitere Beschlüsse unter seiner Marke? (Vorausrechnung
// mit allem Beschlossenen, Klimatrend und auslaufenden Wirkungen; der Strandmüll steht im Müll-Fenster.)
function zielVorschauHtml(bericht) {
  const f = zielFenster();
  if (bericht.runde < f.von - 1 || bericht.runde >= f.bis) return "";
  const ohne = vorausrechnen(zustand).verlauf.filter(function (x) { return x.runde >= f.von && x.runde > bericht.runde; });
  const risiken = ZIELWERTE.filter(function (k) { return k.id !== "strandmuell"; }).map(function (k) {
    const s = ohne.find(function (x) { return !k.erfuellt(x[k.id]); });
    return s ? k.name + " in Runde " + s.runde + " bei " + s[k.id] + k.einheit + " (" + k.zielText + ")" : null;
  }).filter(Boolean);
  return risiken.length
    ? '<p class="ziel-warnung">Achtung: Ohne weitere Beschlüsse ' + (risiken.length > 1 ? "lägen " : "läge ") +
      namenListe(risiken) + ".</p>" : "";
}

// Geld einer Runde: Was ging raus, was kam rein?
function geldHtml(bericht) {
  const ein = bericht.einnahmen;
  const zeile = function (text, betrag, klasse) {
    return '<tr' + (klasse ? ' class="' + klasse + '"' : "") + "><td>" + text + "</td><td>" + betrag + "</td></tr>";
  };
  let rows = zeile("Maßnahmen dieser Runde", bericht.ausgaben ? "−" + euro(bericht.ausgaben) : euro(0));
  rows += zeile("Grundeinkommen der Region", "+" + euro(ein.grund));
  rows += zeile("Steuern und Abgaben aus Tourismus und Wirtschaft", "+" + euro(ein.anteil));
  if (ein.zusatz) rows += zeile("Zusätzliche Einnahmen (Kurtaxe, Liegegebühren)", "+" + euro(ein.zusatz));
  ein.programme.forEach(function (f) { rows += zeile("Förderung: " + f.name, "+" + euro(f.betrag)); });
  if (ein.laufend.summe) rows += zeile("Laufende Kosten (" + ein.laufend.liste.map(function (l) { return l.name; }).join(", ") + ")",
    "−" + euro(ein.laufend.summe));
  const saldo = ein.summe - bericht.ausgaben;
  rows += zeile("Veränderung des Budgets", (saldo >= 0 ? "+" : "−") + euro(Math.abs(saldo)), "summe-zeile");
  // Kopfzeile: Budget vorher → nachher; die Aufschlüsselung klappt per ▼ auf
  return '<details class="bericht-block aufklapp-block bericht-geld"><summary><h3>Budget</h3>' +
    '<span class="bericht-geld-saldo"><span class="vb-alt">' + euro(bericht.vorher.budget) + "</span> → " +
    euro(bericht.nachher.budget) + ' <span class="' + (saldo >= 0 ? "trend-gut" : "trend-schlecht") + '">' +
    (saldo >= 0 ? "+" : "−") + euro(Math.abs(saldo)) + "</span></span>" +
    '<span class="bericht-pfeil" aria-hidden="true">▼</span></summary>' +
    '<table class="info-tabelle"><tbody>' + rows + "</tbody></table></details>";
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
        // Richtwert mit Richtungspfeil: steigt, fällt oder bleibt der Wert in der nächsten Runde?
        (o.strebt !== undefined ? '<span class="vb-strebt" title="Richtwert: dorthin bewegt sich der Wert">' +
          (o.strebt > letzter.v ? "↗ " : o.strebt < letzter.v ? "↘ " : "→ ") + o.strebt + "</span>" : "") +
      "</span>" +
    "</div>" +
    '<div class="balken vb-balken">' +
      '<div class="vb-vorher" style="width:' + erster.w + '%"></div>' +
      '<div class="balken-fuellung vb-fuellung" style="width:' + erster.w + "%;background-color:" + erster.f + '"></div>' +
      '<div class="vb-vorher-strich" style="left:' + erster.w + '%"></div>' +
      o.marken +
    "</div>" +
    "</div>";
}

function veraenderungHtml(bericht) {
  const v = bericht.vorher;
  const n = bericht.nachher;
  const rw = bericht.richtwerte;
  const mb = bericht.muell;
  let html = '<div class="vb-liste">';

  // Kennzahlen und Akzeptanz: Ampelfarbe wie im Fenster „Zustand der Region“ und in der Kopfleiste
  const reihen = KENNZAHLEN.map(function (k) { return k.id; }).concat(["akzeptanz"]).map(function (id) {
    const k = zielwert(id);
    return { id: id, name: k.name, marke: k.marke, markeTitel: "Ziel: " + k.zielText, farbe: k.farbe };
  });
  // Nach der letzten Runde gibt es keinen Richtwert mehr, auf den sich die Werte zubewegen
  const mitRichtwert = bericht.runde < RUNDEN;
  reihen.forEach(function (k) {
    const richtwert = begrenzen(rw[k.id], 0, 100);
    html += vbZeileHtml({
      name: k.name, einheit: " %", besser: true,
      schritte: [v[k.id], n[k.id]].map(function (x) { return { v: x, w: begrenzen(x, 0, 100), f: k.farbe(x) }; }),
      marken: '<div class="balken-ziel" style="left:' + k.marke + '%" title="' + k.markeTitel + '"></div>' +
        (mitRichtwert ? '<div class="vb-richtwert" style="left:' + richtwert + '%" title="Richtwert ' + rw[k.id] + ' %"></div>' : ""),
      strebt: mitRichtwert ? rw[k.id] : undefined
    });
  });

  // Strandmüll: Der Balken läuft die Müllbilanz Posten für Posten ab
  const muellSchritt = function (x) {
    return { v: x, w: muellProzent(x), f: zielwert("strandmuell").farbe(x) };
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
      '%" title="EU-Schwellenwert: unter ' + MUELL_SCHWELLE + ' Teilen pro 100 m"></div>',
  });
  // Müllbilanz: einmal, direkt am Strandmüll-Balken; der aktive Posten leuchtet während der Animation auf
  html += '<div class="vb-muellbilanz">' + posten.map(function (p, i) {
    const text = p.wert > 0 ? "+" + zahl(p.wert) : p.wert < 0 ? "−" + zahl(-p.wert) : "0";
    return '<span class="vb-posten ' + p.art + '" data-posten="' + i + '"><strong>' + text + "</strong>" +
      p.titel + "</span>";
  }).join("") + "</div>";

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
