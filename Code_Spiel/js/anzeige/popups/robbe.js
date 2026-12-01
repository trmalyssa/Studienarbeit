// ==========================================================
// POP-UP: Kegelrobbe mit Zwischenstand
// ==========================================================

import { KENNZAHL_NAMEN, ROBBE_RUNDEN, SAEULEN } from "../../daten/regeln.js";
import { kennzahlPunkte, kursGrad, kursSoll } from "../../modell/bewertung.js";
import { zustand } from "../../modell/zustand.js";
import { el, zahl } from "../../werkzeuge.js";
import { markerAnzeigen } from "../marker.js";
import { namenListe } from "../massnahmen.js";
import { popupOeffnen, popupSchliessen } from "./popup.js";

// ---------- Kegelrobbe: kurzer Zwischenstand in Runde 3, 6 und 9 ----------
export function robbeDa(z) {
  return !z.beendet && ROBBE_RUNDEN.indexOf(z.runde) >= 0;
}

// Kegelrobbe im Stil der Karte: flache Farben, dunkle Kontur, schaut seitlich aus dem Wasser (Kopf rechts, zur Karte hin).
// Typische Merkmale: lange Schnauze ohne Stirnabsatz (daher der „kegelförmige“ Kopf), graues Fell mit dunklen
// Flecken, keine Ohrmuscheln, Schnurrhaare. Damit sie freundlich wirkt: großer runder Kopf, große Augen mit
// Lichtpunkten, rosa Wangen, ein Lächeln und eine winkende Vorderflosse.
export function robbeSvg() {
  const tinte = "#12304A";
  const fell = "#8C99A2";
  const dunkel = "#66737C";
  const hell = "#D3DADE";
  return '<svg class="robbe-figur" viewBox="0 0 34 28" aria-hidden="true" focusable="false">' +
    // Kopf und Körper in einem Umriss: Rücken, Hinterkopf, Stirn, Schnauze, Kinn, Kehle
    '<path d="M6.5 26 C6.2 21 7 15.5 9.4 11.8 C11 8.2 13.6 4.6 18 4 C21.8 3.5 24.8 5.4 26.4 7.8 ' +
    'C27.6 9.2 29 10 29.6 11.2 C30.2 12.5 29.3 13.8 27.8 14 C25.8 14.3 23.8 14.3 22.2 14.6 ' +
    'C21.2 17.4 21 21.4 21.4 26 Z" fill="' + fell + '" stroke="' + tinte + '" stroke-width="1.4" stroke-linejoin="round"/>' +
    // Schatten am Rücken, helle Kehle und helle Schnauze
    '<path d="M9.8 12 C7.6 15.6 6.9 21 7.1 26 H9.2 C9 21 9.6 16.4 11.6 12.8 Z" fill="' + dunkel + '" opacity="0.45"/>' +
    '<path d="M21.8 15 C20.4 18 20 22 20.2 26 H17.2 C17.2 21.4 18.2 17.4 20.4 14.8 Z" fill="' + hell + '"/>' +
    '<ellipse cx="26.6" cy="11.8" rx="2.9" ry="1.9" fill="' + hell + '"/>' +
    // weiche Flecken im Fell
    '<g fill="' + dunkel + '" opacity="0.55">' +
    '<ellipse cx="11.2" cy="14.4" rx="1.2" ry="0.8"/><ellipse cx="9.6" cy="19" rx="1" ry="1.3"/>' +
    '<ellipse cx="13.6" cy="21" rx="1.3" ry="0.9"/><ellipse cx="15.2" cy="8.6" rx="0.9" ry="0.6"/></g>' +
    // großes Auge mit zwei Lichtpunkten, rosa Wange
    '<circle cx="21.2" cy="8.6" r="1.8" fill="' + tinte + '"/>' +
    '<circle cx="20.6" cy="7.9" r="0.65" fill="#FFFFFF"/><circle cx="21.9" cy="9.4" r="0.3" fill="#FFFFFF"/>' +
    '<ellipse cx="23.4" cy="11.6" rx="1.3" ry="0.8" fill="#F2A39B" opacity="0.75"/>' +
    // Nase, Lächeln, Schnurrhaare
    '<ellipse cx="28.9" cy="11" rx="0.95" ry="0.7" fill="' + tinte + '"/>' +
    '<path d="M25.4 13 Q26.6 14 27.9 13" fill="none" stroke="' + tinte + '" stroke-width="0.55" stroke-linecap="round"/>' +
    '<g fill="' + tinte + '" opacity="0.6"><circle cx="26" cy="11.4" r="0.22"/><circle cx="26.9" cy="11.9" r="0.22"/>' +
    '<circle cx="26.1" cy="12.3" r="0.22"/></g>' +
    '<path d="M27.6 12.1 L31.6 11.3 M27.8 12.7 L31.4 13.4" stroke="' + tinte + '" stroke-width="0.35" stroke-linecap="round" opacity="0.6"/>' +
    // winkende Vorderflosse
    '<path d="M20.4 21.6 C21.4 19.2 23 17.2 24.6 16.8 C25.6 16.8 25.4 18.6 23.8 20.4 C22.8 21.6 21.6 22.2 20.4 21.6 Z" fill="' +
    dunkel + '" stroke="' + tinte + '" stroke-width="0.9" stroke-linejoin="round"/>' +
    // Wasserlinie
    '<path d="M1 24.5 Q5 22.5 9 24.5 T17 24.5 T25 24.5 T33 24.5 V28 H1 Z" fill="#FFFFFF" fill-opacity="0.35"/>' +
    '<path d="M1 24.5 Q5 22.5 9 24.5 T17 24.5 T25 24.5 T33 24.5" fill="none" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round"/>' +
    "</svg>";
}

// Zwischenstand aus der letzten Momentaufnahme: Welche Kennzahlen liegen hinter dem Kurs?
// Gleicher Maßstab wie die Wertung (kursGrad), aber nur in Worten und ohne Fachbegriffe.
function robbeStand(s) {
  const kennzahlen = Object.keys(KENNZAHL_NAMEN).map(function (id) {
    const soll = kursSoll(id, s.runde);
    const muell = id === "strandmuell";
    return { name: KENNZAHL_NAMEN[id], muell: muell,
      wert: muell ? zahl(Math.round(s[id])) + " Teile" : s[id] + " %",
      soll: muell ? "höchstens " + zahl(Math.round(soll)) + " Teile" : Math.round(soll) + " %",
      hinten: kursGrad(id, s[id], s.runde) < 1,
      luecke: kennzahlPunkte(id, soll) - kennzahlPunkte(id, s[id]) };
  });
  const hinten = kennzahlen.filter(function (k) { return k.hinten; })
    .sort(function (a, b) { return b.luecke - a.luecke; });
  const imPlan = kennzahlen.filter(function (k) { return !k.hinten; });

  // Urteil nach der Schwere, nicht nach der Anzahl: Maßgeblich ist die schwächste Säule (wie in der Wertung).
  // Eine einzige weit abgeschlagene Kennzahl wiegt schwerer als drei knapp verfehlte.
  const saeulen = SAEULEN.map(function (sa) { return { name: sa.name, wert: Math.round(s.saeulen[sa.id]) }; })
    .sort(function (a, b) { return a.wert - b.wert; });
  const schwaechste = saeulen[0];
  let titel;
  let satz;
  if (!hinten.length) {
    titel = "Alles auf Kurs";
    satz = "Alle sechs Kennzahlen liegen da, wo sie jetzt sein sollten. Halte die Richtung.";
  } else if (schwaechste.wert >= 75) {
    titel = "Fast auf Kurs";
    satz = "Das meiste läuft nach Plan. Knapp hinterher hängst du hier:";
  } else if (schwaechste.wert >= 40) {
    titel = "Kurskorrektur nötig";
    satz = "Die Säule " + schwaechste.name + " liegt nur noch bei " + schwaechste.wert + " von 100 und zieht deinen " +
      "Score nach unten. Hier hängst du hinterher:";
  } else {
    titel = "Achtung, weit vom Kurs";
    satz = "Die Säule " + schwaechste.name + " ist fast eingebrochen (" + schwaechste.wert + " von 100). Ohne " +
      "Gegensteuern wird das Ziel unerreichbar. Hier hängst du am weitesten hinterher:";
  }
  let html = '<p class="robbe-satz">' + satz + "</p>";
  if (hinten.length) {
    html += '<ul class="robbe-liste">' + hinten.slice(0, 3).map(function (k) {
      return "<li><strong>" + k.name + "</strong> " + k.wert + '<span class="robbe-soll">jetzt nötig: ' + k.soll + "</span></li>";
    }).join("") + "</ul>";
    if (imPlan.length) {
      html += '<p class="klein">Im Plan: ' + namenListe(imPlan.map(function (k) { return k.name; })) + ".</p>";
    }
  }
  html += '<p class="klein">Säulen auf Kurs: ' + saeulen.slice().reverse().map(function (sa) {
    return sa.name + " " + sa.wert + " von 100";
  }).join(", ") + ".</p>";
  return { titel: titel, html: html };
}

export function robbeOeffnen() {
  const z = zustand;
  if (!robbeDa(z)) return;
  const s = z.verlauf[z.verlauf.length - 1];
  const stand = robbeStand(s);
  el("robbeFigur").innerHTML = robbeSvg();
  el("robbeTitel").textContent = stand.titel;
  el("robbeUntertitel").textContent = "Die Kegelrobbe meldet deinen Stand nach Runde " + s.runde + ".";
  el("robbeInhalt").innerHTML = stand.html;
  if (z.robbeGelesen.indexOf(z.runde) < 0) z.robbeGelesen.push(z.runde);
  popupOeffnen("popupRobbe");
}

export function robbeSchliessen() {
  popupSchliessen("popupRobbe");
  markerAnzeigen();
}
