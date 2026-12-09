// ==========================================================
// POP-UP: Kegelrobbe mit Zwischenstand
// ==========================================================

import { KENNZAHL_NAMEN, MUELL_SCHWELLE, ROBBE_RUNDEN, SAEULEN } from "../../daten/regeln.js";
import { kennzahlPunkte, kursGrad, kursSoll, zielFenster } from "../../modell/bewertung.js";
import { vorausrechnen } from "../../modell/runde.js";
import { zustand } from "../../modell/zustand.js";
import { el, zahl } from "../../werkzeuge.js";
import { wertVon, ZIELWERTE } from "../zielwerte.js";
import { markerAnzeigen } from "../marker.js";
import { namenListe } from "../massnahmen.js";
import { popupOeffnen, popupSchliessen } from "./popup.js";

// ---------- Kegelrobbe: kurzer Zwischenstand in Runde 3, 6 und 9 ----------
export function robbeDa(z) {
  return !z.beendet && ROBBE_RUNDEN.indexOf(z.runde) >= 0;
}

// Kegelrobbe im Stil der Karte: weiche Formen, dunkle Kontur, liegt im flachen Wasser und hebt den Kopf (Kopf rechts,
// zur Karte hin). Typische Merkmale: lange gerade Schnauze (daher der „kegelförmige“ Kopf), graues Fell mit dunklen
// Flecken, keine Ohrmuscheln, Schnurrhaare. Damit sie freundlich wirkt: großer runder Kopf, großes Auge mit
// Lichtpunkten, rosa Wange, ein Lächeln und eine winkende Vorderflosse. Die Größe steht in style.css (.robbe-figur).
export function robbeSvg() {
  const tinte = "#12304A";
  const dunkel = "#5F6E78";
  const hell = "#E4E9EC";
  const kontur = ' stroke="' + tinte + '" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"';
  return '<svg class="robbe-figur" viewBox="0 0 120 96" aria-hidden="true" focusable="false">' +
    "<defs>" +
    '<linearGradient id="robbeFell" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="#A3AFB7"/><stop offset="1" stop-color="#7E8C96"/></linearGradient>' +
    '<linearGradient id="robbeWasser" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="#E6F4FA" stop-opacity="0.75"/><stop offset="1" stop-color="#E6F4FA" stop-opacity="0"/></linearGradient>' +
    '<radialGradient id="robbeGlanz" cx="0.35" cy="0.3" r="0.6">' +
    '<stop offset="0" stop-color="#FFFFFF" stop-opacity="0.45"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient>' +
    "</defs>" +
    // weicher Schatten im Wasser
    '<ellipse cx="58" cy="76" rx="50" ry="7" fill="#0B2238" opacity="0.18"/>' +
    // Hinterflossen, leicht angehoben
    '<path d="M31 63 C24 61 16 57 11 51 C9 48 11.5 45.5 15 47.5 L20 50.5 C18 46.5 17.5 42.5 19 39.5 C20.5 37 23.5 37.5 25 40.5 ' +
    'C28 46.5 32 53 36 58 Z" fill="' + dunkel + '"' + kontur + "/>" +
    // Körper und Kopf in einem Umriss: Rücken, Nacken, Hinterkopf, Stirn, lange Schnauze, Kinn, Kehle
    '<path d="M24 74 C20 60 30 51 46 48 C58 46 64 40 68 32 C72 20 82 12 94 12 C104 12 110 18 112 25 ' +
    'C113 29 117 31 117 35 C117 39 113 41 107 41 C101 41 97 43 95 48 C92 55 92 64 94 74 Z" fill="url(#robbeFell)"' + kontur + "/>" +
    // helle Kehle und helle Schnauze, Glanz auf dem Kopf
    '<path d="M95 48 C91.5 55 91 64 93 74 H87 C86 64 89 55 95 48 Z" fill="' + hell + '"/>' +
    '<ellipse cx="108.5" cy="35.5" rx="7.5" ry="5" fill="' + hell + '"/>' +
    '<ellipse cx="88" cy="24" rx="16" ry="12" fill="url(#robbeGlanz)"/>' +
    // weiche Flecken im Fell
    '<g fill="' + dunkel + '" opacity="0.5">' +
    '<ellipse cx="44" cy="56" rx="3.4" ry="2.2"/><ellipse cx="56" cy="51" rx="2.6" ry="1.8"/>' +
    '<ellipse cx="36" cy="64" rx="2.4" ry="3"/><ellipse cx="66" cy="44" rx="2" ry="1.4"/>' +
    '<ellipse cx="78" cy="20" rx="2.2" ry="1.5"/><ellipse cx="52" cy="62" rx="2" ry="1.4"/></g>' +
    // Vorderflosse winkt
    '<path d="M82 62 C85 53 92 46 99 45 C104 45 103 51 98 56 C94 60 88 64 82 62 Z" fill="' + dunkel + '"' + kontur + "/>" +
    '<path d="M93 50 L96 47.5 M95.5 53 L99 50.5" stroke="' + tinte + '" stroke-width="1.2" stroke-linecap="round" opacity="0.5"/>' +
    // Auge mit zwei Lichtpunkten, rosa Wange
    '<circle cx="96" cy="25" r="5.4" fill="' + tinte + '"/>' +
    '<circle cx="94.2" cy="23" r="2" fill="#FFFFFF"/><circle cx="98" cy="27.6" r="0.9" fill="#FFFFFF"/>' +
    '<ellipse cx="100.5" cy="33.5" rx="3.4" ry="2" fill="#F2A39B" opacity="0.8"/>' +
    // Nase, Lächeln, Schnurrhaare
    '<ellipse cx="114" cy="33" rx="2.6" ry="2" fill="' + tinte + '"/>' +
    '<path d="M104 38.6 Q107.6 41.4 111.2 38.4" fill="none" stroke="' + tinte + '" stroke-width="1.5" stroke-linecap="round"/>' +
    '<g fill="' + tinte + '" opacity="0.55"><circle cx="106" cy="34.6" r="0.6"/><circle cx="108.4" cy="35.8" r="0.6"/>' +
    '<circle cx="106.4" cy="37" r="0.6"/></g>' +
    '<path d="M110 35.6 L119 33.6 M110.4 37.4 L119 39" stroke="' + tinte + '" stroke-width="0.9" stroke-linecap="round" opacity="0.55"/>' +
    // Wasser vor dem Körper: Wellenlinie mit Schaum
    '<path d="M4 72 Q11 68 18 72 T32 72 T46 72 T60 72 T74 72 T88 72 T102 72 T116 72 C119 82 100 92 60 92 C20 92 1 82 4 72 Z" ' +
    'fill="url(#robbeWasser)"/>' +
    '<path d="M4 72 Q11 68 18 72 T32 72 T46 72 T60 72 T74 72 T88 72 T102 72 T116 72" fill="none" stroke="#FFFFFF" ' +
    'stroke-width="2.6" stroke-linecap="round"/>' +
    '<path d="M18 82 Q24 79.5 30 82 M72 84 Q78 81.5 84 84" fill="none" stroke="#FFFFFF" stroke-opacity="0.7" stroke-width="1.6" stroke-linecap="round"/>' +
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
      soll: muell ? "bis " + zahl(Math.floor(soll)) + " Teile" : "ab " + Math.ceil(soll) + " %",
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
  // Der Strandmüll sinkt anfangs von selbst. Ob das Beschlossene für das Ziel reicht, zeigt erst das Gleichgewicht.
  // Prognosen per Vorausrechnung der Zielrunden: ohne weitere Beschlüsse und mit einer Aufräumaktion in jeder
  // Zielrunde (sie zählt im Schnitt mit). Klimatrend, auslaufende Wirkungen und Tourismus sind so berücksichtigt.
  const f = zielFenster();
  const zielrunden = function (k) { return k.verlauf.filter(function (x) { return x.runde >= f.von; }); };
  const muellSchnitt = function (liste) {
    return liste.reduce(function (a, x) { return a + x.strandmuell; }, 0) / liste.length;
  };
  const ohne = zielrunden(vorausrechnen(zustand));
  const ohneMuell = muellSchnitt(ohne);
  const mitAktion = muellSchnitt(zielrunden(vorausrechnen(zustand, function (k) {
    return k.runde >= f.von ? { sozial: "aufraeumen" } : {};
  })));
  const muellReicht = Math.min(ohneMuell, mitAktion) < MUELL_SCHWELLE;
  let titel;
  let satz;
  if (!hinten.length && muellReicht) {
    titel = "Alles auf Kurs";
    satz = "Alle sechs Kennzahlen bringen gerade volle Punkte. Halte die Richtung.";
  } else if (!hinten.length) {
    titel = "Auf Kurs, aber nicht beim Müll";
    satz = "Alle Kennzahlen bringen gerade volle Punkte. Beim Strandmüll reicht das Beschlossene aber nicht.";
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
      return "<li><strong>" + k.name + "</strong> " + k.wert + '<span class="robbe-soll">volle Punkte ' + k.soll + "</span></li>";
    }).join("") + "</ul>";
    if (imPlan.length) {
      html += '<p class="klein">Im Plan: ' + namenListe(imPlan.map(function (k) { return k.name; })) + ".</p>";
    }
  }
  // Letzte Meldung vor den Zielrunden: Was fehlt noch zum Ziel? (Kurs und Mindestwert sind nicht dasselbe)
  if (zustand.runde === zielFenster().von - 1) {
    // Strandmüll zählt im Schnitt der Zielrunden: Ob das Beschlossene dafür reicht, sagt allein die Prognose unten
    const fehlt = ZIELWERTE.filter(function (k) { return k.id !== "strandmuell" && !k.erfuellt(wertVon(zustand, k.id)); });
    // „steigt von selbst“: ohne weitere Beschlüsse in allen Zielrunden im Ziel (Vorausrechnung)
    const vonSelbst = function (k) { return ohne.every(function (x) { return k.erfuellt(x[k.id]); }); };
    html += '<p class="robbe-ziel"><strong>Ab Runde ' + zielFenster().von + " zählt das Ziel.</strong> " + (fehlt.length
      ? "Noch nicht im Ziel: " + namenListe(fehlt.map(function (k) {
          return k.name + " " + wertVon(zustand, k.id) + k.einheit + " (" + k.zielText + (vonSelbst(k) ? ", steigt von selbst" : "") + ")";
        })) + "." + (fehlt.every(vonSelbst) ? "" : " Viele Maßnahmen wirken erst nach ein bis drei Runden: jetzt handeln.")
      : "Alle Werte außer dem Strandmüll liegen im Ziel. Halte sie dort.") + "</p>";
  }
  html += '<p class="robbe-prognose">Prognose Strandmüll: Mit allem, was du bisher beschlossen hast, läge er in Runde ' +
    f.von + " bis " + f.bis + " im Schnitt bei etwa <strong>" + zahl(ohneMuell) + " Teilen</strong>" +
    (ohneMuell < MUELL_SCHWELLE ? ". Das reicht für das Ziel."
      : muellReicht ? ", mit einer Aufräumaktion in jeder dieser Runden bei etwa " + zahl(mitAktion) + ". Das reicht für das Ziel."
      : ". Auch mit Aufräumaktionen reicht das nicht: Der Eintrag muss weiter sinken.") + "</p>";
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
