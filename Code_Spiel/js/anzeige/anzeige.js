// ==========================================================
// ANZEIGE: Kopfleiste, Strandmüll und Zustand der Region
// ==========================================================

import {
  AKZEPTANZ_MINDEST, AKZEPTANZ_SPERRE, KENNZAHLEN, MUELL_ABTRAG, MUELL_SCHWELLE, QUELLEN, RUNDEN
} from "../daten/regeln.js";
import { zielFenster, zielZwischenstand } from "../modell/bewertung.js";
import { muellZielVerloren } from "../modell/runde.js";
import { aktuellesLevel, muellGleichgewicht } from "../modell/simulation.js";
import { zustand } from "../modell/zustand.js";
import { begrenzen, el, euro, zahl } from "../werkzeuge.js";
import { seekarteAnzeigen } from "./karte/seekarte.js";
import { markerAnzeigen, markerFreistellen } from "./marker.js";
import { massnahmenAnzeigen, rundenKnopfAnzeigen } from "./massnahmen.js";
import { popupOeffnen } from "./popups/popup.js";
import { ampelFarbe, muellProzent, zielwert } from "./zielwerte.js";

function trendHtml(diff, hoeherIstBesser) {
  if (!diff) return "";
  const gut = hoeherIstBesser ? diff > 0 : diff < 0;
  return '<span class="trend ' + (gut ? "trend-gut" : "trend-schlecht") + '">' +
    (diff > 0 ? "▲" : "▼") + " " + zahl(Math.abs(diff), 1) + "</span>";
}

export function alleAnzeigen() {
  kopfleisteAnzeigen();
  kennzahlenAnzeigen();     // vor der Karte: Deren Ausschnitt richtet sich nach der Höhe von „Zustand der Region“
  seekarteAnzeigen();
  markerAnzeigen();
  muellAnzeigen();
  massnahmenAnzeigen();
  rundenKnopfAnzeigen();
}

function kopfleisteAnzeigen() {
  const z = zustand;
  const runde = Math.min(z.runde, RUNDEN);
  el("anzeigeRunde").textContent = runde;
  el("anzeigeLevel").textContent = z.beendet
    ? "Spiel beendet"
    : "Level " + aktuellesLevel(runde).nr + ": " + aktuellesLevel(runde).name +
      (aktuellesLevel(runde).kostenFaktor < 1 ? " · Preise −" + Math.round((1 - aktuellesLevel(runde).kostenFaktor) * 100) + " %" : "");

  const leiste = el("rundenLeiste");
  leiste.innerHTML = "";
  for (let r = 1; r <= RUNDEN; r++) {
    const feld = document.createElement("span");
    feld.className = "runden-feld level-" + aktuellesLevel(r).nr;
    if (r < z.runde) {
      feld.classList.add("fertig");
    } else if (r === z.runde) {
      feld.classList.add("aktuell");
    }
    leiste.appendChild(feld);
  }

  const budget = el("anzeigeBudget");
  budget.textContent = euro(z.budget);
  budget.classList.toggle("im-minus", z.budget < 0);

  el("anzeigeAkzeptanz").textContent = z.akzeptanz + " %";
  const balken = el("akzeptanzBalken");
  balken.style.width = z.akzeptanz + "%";
  balken.style.backgroundColor = zielwert("akzeptanz").farbe(z.akzeptanz);
  el("akzeptanzMarke").style.left = AKZEPTANZ_MINDEST + "%";   // Zielwert wie in Einführung und Rundenbericht
  el("akzeptanzMarke").parentNode.title = "Ziel: mind. " + AKZEPTANZ_MINDEST + " %. Unter " + AKZEPTANZ_SPERRE +
    " % sind einschränkende Maßnahmen gesperrt.";
}

// Strandmüll in der Kopfleiste: Zahl und Balken mit Markierung beim EU-Schwellenwert.
// Ein offenes Strandmüll-Pop-up rechnet nach jeder Runde neu.
function muellAnzeigen() {
  const z = zustand;
  el("anzeigeMuell").textContent = zahl(z.strandmuell);
  const fuellung = el("muellFuellung");
  fuellung.style.width = muellProzent(z.strandmuell) + "%";
  fuellung.classList.toggle("unter-schwelle", z.strandmuell < MUELL_SCHWELLE);
  el("muellSchwelle").style.left = muellProzent(MUELL_SCHWELLE) + "%";
  if (!el("popupMuell").classList.contains("versteckt")) el("muellInhalt").innerHTML = muellPopupHtml();
}

// In den Zielrunden: Der Strandmüll zählt im Schnitt. Wie viel ist in den übrigen Runden noch erlaubt?
function muellZielHtml(z) {
  const f = zielFenster();
  const zw = zielZwischenstand(z);
  if (!zw.gespielt || !zw.rest) return "";
  if (muellZielVerloren(z)) {
    return '<p class="muell-prognose ziel-verfehlt">Der Schnitt unter ' + MUELL_SCHWELLE + " Teilen in Runde " +
      f.von + "–" + f.bis + " ist nicht mehr erreichbar.</p>";
  }
  return '<p class="muell-prognose">Für das Ziel (im Schnitt der Runden ' + f.von + "–" + f.bis + " unter " + MUELL_SCHWELLE +
    " Teilen) darf es " + (zw.rest === 1 ? "in Runde " + f.bis : "in Runde " + (f.bis - zw.rest + 1) + "–" + f.bis + " im Schnitt") +
    " höchstens <strong>" + zw.muellHoechstens + " Teile</strong> geben.</p>";
}

// Inhalt des Pop-ups „Strandmüll“: Bestand, neuer Müll pro Quelle, Bilanz der letzten Runde.
// Wird bei jedem Öffnen neu berechnet und passt sich so jeder Runde an.
function muellPopupHtml() {
  const z = zustand;
  const runde = Math.min(z.runde, RUNDEN);
  let html = '<div class="muell-stand">' +
    '<p class="muell-zahl"><strong>' + zahl(z.strandmuell) + "</strong><span>Teile pro 100 m Strand</span></p>" +
    // muellBilanz gibt es erst nach Runde 1; ein Trend von 0 heißt „unverändert“, nicht „Spielbeginn“
    '<p class="muell-trend">' + (!z.muellBilanz ? "Ausgangslage zu Spielbeginn"
      : z.trend.strandmuell ? trendHtml(z.trend.strandmuell, false) + " seit letzter Runde"
      : "unverändert seit letzter Runde") + "</p>" +
    '<div class="muell-skala" aria-hidden="true">' +
      '<span class="muell-fuellung' + (z.strandmuell < MUELL_SCHWELLE ? " unter-schwelle" : "") +
        '" style="width:' + muellProzent(z.strandmuell) + '%"></span>' +
      '<span class="muell-schwelle" style="left:' + muellProzent(MUELL_SCHWELLE) + '%"></span>' +
    "</div>" +
    '<p class="tafel-fuss"><span class="schwelle-zeichen" aria-hidden="true"></span>' +
    "EU-Schwellenwert für einen guten Umweltzustand (Meeresstrategie-Rahmenrichtlinie): unter " + MUELL_SCHWELLE + " Teilen</p>" +
    '<p class="muell-prognose">Mit allem, was bisher beschlossen ist, pendelt sich der Bestand bei etwa <strong>' +
    zahl(muellGleichgewicht(z)) + " Teilen</strong> ein.</p>" + muellZielHtml(z) + "</div>";

  html += '<section class="bericht-block"><h3>' + (z.beendet ? "Neuer Müll pro Runde zum Spielende" :
    "Neuer Müll in Runde " + runde) + "</h3>" +
    '<div class="eintrag-liste">' + QUELLEN.map(function (q) {
      const wert = z.eintrag[q.id];
      return '<div class="eintrag-zeile"><span class="eintrag-name">' + q.name + "</span>" +
        '<span class="eintrag-balken"><span style="width:' + begrenzen(wert / 40 * 100, 0, 100) + '%"></span></span>' +
        '<span class="eintrag-wert">' + zahl(wert, 1) + "</span></div>";
    }).join("") + "</div>" +
    '<p class="eintrag-summe">Zusammen <strong>' + zahl(z.eintrag.gesamt, 1) + "</strong> Teile pro 100 m</p>" +
    (z.beendet ? "" : '<p class="klein">Stand vor deinen Entscheidungen dieser Runde. Maßnahmen, die jetzt ' +
      "beschlossen werden, sind darin noch nicht enthalten.</p>") + "</section>";

  const b = z.muellBilanz;
  html += '<section class="bericht-block"><h3>' + (b ? "Bilanz von Runde " + b.runde : "Bilanz") + "</h3>";
  html += b ? bilanzHtml(b) : "<p>Nach der ersten Runde siehst du hier, wie sich der Bestand verändert hat.</p>";
  html += '<p class="tafel-fuss">Bestand der nächsten Runde = Bestand − Reinigung − zurück ins Meer gespült ' +
    "(" + Math.round(MUELL_ABTRAG * 100) + " % des Rests) + neuer Müll</p>" +
    '<p class="klein">Wellen und Gezeiten nehmen jede Runde einen Teil des Mülls vom Strand mit. Das ist kein Erfolg: ' +
    "Der Müll treibt im Meer weiter, zerfällt zu Mikroplastik und kann an anderer Stelle wieder angespült werden.</p></section>";
  return html;
}

export function muellPopupZeigen() {
  el("muellInhalt").innerHTML = muellPopupHtml();
  popupOeffnen("popupMuell");
  el("muellInhalt").scrollTop = 0;     // erst wenn sichtbar: in verborgenen Elementen ignoriert der Browser scrollTop
}

// Zustand der Region: vier Kennzahlen mit Mindestwert (Akzeptanz und Strandmüll stehen in der Kopfleiste)
export function kennzahlenErstellen() {
  const liste = el("kennzahlenListe");
  liste.innerHTML = "";
  KENNZAHLEN.forEach(function (k) {
    const zeile = document.createElement("div");
    zeile.className = "kennzahl";
    zeile.innerHTML =
      '<div class="kennzahl-kopf">' +
        '<span class="kennzahl-name">' + k.name + "</span>" +
        '<span class="kennzahl-wert" id="wert-' + k.id + '"></span>' +
      "</div>" +
      '<div class="balken">' +
        '<div class="balken-fuellung" id="balken-' + k.id + '"></div>' +
        '<div class="balken-ziel" style="left:' + k.mindest + '%" title="Mindestwert ' + k.mindest + ' %"></div>' +
      "</div>";
    liste.appendChild(zeile);
  });
}

function kennzahlenAnzeigen() {
  const z = zustand;
  KENNZAHLEN.forEach(function (k) {
    const wert = z.kennzahlen[k.id];
    const balken = el("balken-" + k.id);
    balken.style.width = wert + "%";
    balken.style.backgroundColor = ampelFarbe(wert, k.mindest);
    el("wert-" + k.id).innerHTML = trendHtml(z.trend[k.id], true) + "<strong>" + wert + " %</strong>";
  });
  // eingeklappt: Kurzname, Ampelpunkt und Wert
  el("kennzahlenKurz").innerHTML = KENNZAHLEN.map(function (k) {
    const wert = z.kennzahlen[k.id];
    return '<span class="kurzwert" title="' + k.name + '"><span class="ampel-punkt" style="background:' + ampelFarbe(wert, k.mindest) +
      '"></span>' + k.kurz + " <strong>" + wert + " %</strong></span>";
  }).join("");
}

// ---------- Fenster über der Karte: Zustand der Region ----------
// Zustand der Region (links oben) klappt auf die Kurzwerte zusammen
export function zustandFensterSetzen(offen) {
  el("zustandInhalt").hidden = !offen;
  el("kennzahlenKurz").hidden = offen;
  el("zustandKlappe").setAttribute("aria-expanded", offen ? "true" : "false");
  el("kennzahlen").classList.toggle("zu", !offen);
  markerFreistellen();
}

function bilanzFeld(titel, wert, art) {
  return '<div class="bilanz-feld ' + art + '"><span class="bilanz-wert">' + wert +
    '</span><span class="bilanz-titel">' + titel + "</span></div>";
}

// Müllbilanz einer Runde: vorher − Reinigung − Abtrag + Eintrag = danach
function bilanzHtml(b) {
  return '<div class="bilanz">' +
    bilanzFeld("Bestand vorher", zahl(b.bestand), "") +
    bilanzFeld("Reinigung", b.entfernt ? "−" + zahl(b.entfernt) : "0", "gut") +
    bilanzFeld("zurück ins Meer gespült", "−" + zahl(b.abtrag), "neutral") +
    bilanzFeld("neuer Eintrag", "+" + zahl(b.eintrag.gesamt, 1), "schlecht") +
    bilanzFeld("Bestand danach", zahl(b.neu), "summe") + "</div>";
}
