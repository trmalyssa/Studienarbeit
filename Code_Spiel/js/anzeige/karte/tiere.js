// ==========================================================
// SEEKARTE: Fische und Landtiere
// ==========================================================

import { istUmgesetzt } from "../../daten/massnahmen.js";
import { begrenzen } from "../../werkzeuge.js";
import { flughafenFlaeche } from "./flughafen.js";
import { flussMitte } from "./fluss.js";
import { baeume, randBaeume } from "./landschaft.js";
import { abstandZumFluss, muellSperrflaechen } from "./muell.js";
import { animStil, imRechteck, kuestenlinie, robbeFlaeche, STRAND_BREITE, zufallBei, zufallsfolge } from "./sicht.js";

// ---------- Fische ----------
// Arten und Merkmale nach der Fischseite der Schutzstation Wattenmeer
// (schutzstation-wattenmeer.de/wissen/tiere/fische). Zu Beginn (Artenvielfalt um 50) schwimmen nur
// die zwei häufigsten Arten: Hering (in Schwärmen) und Sandgrundel („auffallend häufig“). Erholt sich
// die Artenvielfalt, kommen mehr Tiere und weitere Arten dazu: die Jungfische der „Kinderstube“
// (Scholle, Wittling, Hornhecht), dann Standfische (Seeskorpion, Steinpicker) und zuletzt Katzenhai und
// Nagelrochen, die an der Wattenmeerküste heute selten bzw. ausgerottet sind.
// ab = ab dieser Artenvielfalt zu sehen; anteil = wie häufig die Art im Meer ist (relativ);
// schwarm = Fische pro Tier; boden = lebt am Grund (bewegt sich kürzer und ruhiger)
export const FISCH_ARTEN = [
  { id: "hering",      name: "Hering",      ab: 0,  anteil: 3,   schwarm: 3 },
  { id: "grundel",     name: "Sandgrundel", ab: 0,  anteil: 3,   boden: true },
  { id: "scholle",     name: "Scholle",     ab: 57, anteil: 1.6, boden: true },
  { id: "wittling",    name: "Wittling",    ab: 62, anteil: 1.6 },
  { id: "hornhecht",   name: "Hornhecht",   ab: 67, anteil: 1,   schwarm: 2 },
  { id: "seeskorpion", name: "Seeskorpion", ab: 72, anteil: 1,   boden: true },
  { id: "steinpicker", name: "Steinpicker", ab: 77, anteil: 1,   boden: true },
  { id: "katzenhai",   name: "Katzenhai",   ab: 84, anteil: 0.8, groesse: 1.1 },
  { id: "rochen",      name: "Nagelrochen", ab: 91, anteil: 0.7, boden: true, groesse: 1.15 }
];

// So viele Tiere einer Art sind bei dieser Artenvielfalt zu sehen (Landtiere im Grünland am Fluss)
function tierAnzahl(art, artenvielfalt) {
  let anzahl = 0;
  art.anzahl.forEach(function (stufe) { if (artenvielfalt >= stufe[0]) anzahl = stufe[1]; });
  return anzahl;
}

// Kleines Auge mit Lichtpunkt (Fische und Landtiere)
function auge(x, y, r) {
  return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#1E3445"/>' +
    '<circle cx="' + (x - r * 0.35).toFixed(2) + '" cy="' + (y - r * 0.35).toFixed(2) + '" r="' + (r * 0.35).toFixed(2) + '" fill="#FFFFFF" opacity="0.8"/>';
}

// Fische in Seitenansicht (Rochen und Scholle von oben), Kopf links, um (0,0), etwa 16 Einheiten lang.
// Ohne Umrisslinie wie im Titelbild: dunklerer Rücken, hellerer Bauch, kleines Auge mit Lichtpunkt.
// Die Schwanzflosse steht in einer eigenen Gruppe, damit sie schlagen kann.
function fischSchwanz(inhalt) {
  return '<g class="ka-fisch-schwanz">' + inhalt + "</g>";
}

const FISCH_FORMEN = {
  // Hering: schlank, silbern, blaugrüner Rücken, gegabelte Schwanzflosse
  hering: function () {
    return fischSchwanz('<path d="M6,0 L11,-3.6 L9.3,0 L11,3.6 Z" fill="#7FA2B8"/>') +
      '<path d="M-0.6,-2.9 L1.4,-4.4 L2.6,-2.6 Z" fill="#4E7E9C"/>' +
      '<path d="M-8,0 C-6.4,-2.7 0.5,-3.3 6.4,-1 L6.4,1 C0.5,3.1 -6.4,2.7 -8,0 Z" fill="#DCE7EC"/>' +
      '<path d="M-8,0 C-6.4,-2.7 0.5,-3.3 6.4,-1 L6.4,-0.2 C1,-1.3 -4.5,-1.1 -8,0 Z" fill="#4E7E9C"/>' +
      '<path d="M-6,0.9 C-2,1.9 2,1.7 5.5,0.7" fill="none" stroke="#FFFFFF" stroke-opacity="0.6" stroke-width="0.5"/>' +
      auge(-5.6, -0.5, 0.75);
  },
  // Sandgrundel: klein, keulenförmig, sandfarben mit dunklen Tupfen, zwei Rückenflossen, Augen oben
  grundel: function () {
    return fischSchwanz('<path d="M5.8,0.15 L9.2,-2.1 Q10.2,0.15 9.2,2.4 Z" fill="#B9A27A"/>') +
      '<path d="M-2.6,-2.6 L-1.4,-4 L0,-2.3 Z M1.2,-1.8 L2.2,-3.2 L4,-1.2 Z" fill="#B9A27A"/>' +
      '<path d="M-6.5,0.3 C-6.5,-2.6 -2.5,-3 0.5,-1.9 C3,-1 5,-0.7 6.2,-0.5 L6.2,0.8 C4.5,1.1 2,1.9 -1,2.3 C-4.5,2.6 -6.5,2.1 -6.5,0.3 Z" fill="#D4C098"/>' +
      '<path d="M-6.5,0.3 C-6.5,-2.6 -2.5,-3 0.5,-1.9 C3,-1 5,-0.7 6.2,-0.5 L6.2,0 C3,-0.2 -1,-0.6 -6.5,0.3 Z" fill="#A68D63"/>' +
      '<g fill="#7F6A48" opacity="0.7"><circle cx="-2" cy="-0.6" r="0.5"/><circle cx="1" cy="-0.4" r="0.45"/><circle cx="3.6" cy="-0.2" r="0.4"/></g>' +
      auge(-4.6, -1.9, 0.75);
  },
  // Scholle: Plattfisch von oben, rundlich mit Flossensaum, bräunlich mit orangen Flecken, Augen auf einer Seite
  scholle: function () {
    return fischSchwanz('<path d="M7.6,0 L11.2,-2.6 Q12,0 11.2,2.6 Z" fill="#B9A47E"/>') +
      '<ellipse cx="0" cy="0" rx="8.6" ry="5.6" fill="#B9A47E" opacity="0.85"/>' +
      '<ellipse cx="0" cy="0" rx="7" ry="4.4" fill="#9A8463"/>' +
      '<ellipse cx="-1" cy="-1" rx="4.5" ry="2.2" fill="#B49E78" opacity="0.6"/>' +
      '<path d="M-5,0.3 Q0,-0.6 7,0" fill="none" stroke="#7E6A4C" stroke-opacity="0.5" stroke-width="0.35"/>' +
      '<g fill="#E07B39"><circle cx="-2" cy="-1.8" r="0.75"/><circle cx="1.8" cy="1.4" r="0.75"/><circle cx="3.8" cy="-1.5" r="0.7"/>' +
      '<circle cx="-0.6" cy="2.2" r="0.7"/><circle cx="-4" cy="1.3" r="0.6"/></g>' +
      auge(-5.4, -1.2, 0.6) + auge(-4.4, -2.5, 0.6);
  },
  // Wittling: „kleiner Bruder des Kabeljaus“, drei Rücken- und zwei Afterflossen, ohne Kinnfaden
  wittling: function () {
    return fischSchwanz('<path d="M6.6,0 L10.8,-3.2 L10.4,0 L10.8,3.2 Z" fill="#B7AA8A"/>') +
      '<path d="M-3.5,-2.8 L-2.6,-4.6 L-1,-3 Z M-0.4,-3 L0.8,-4.4 L2.6,-2.4 Z M3.2,-2.2 L4.3,-3.4 L5.8,-1.6 Z" fill="#A69777"/>' +
      '<path d="M-0.5,2.8 L0.8,4 L2.4,2.5 Z M3,2.2 L4.2,3.3 L5.8,1.7 Z" fill="#C9C0A6"/>' +
      '<path d="M-9,0 C-7,-2.9 0,-3.4 7,-1.1 L7,1.1 C0,3.4 -7,3 -9,0 Z" fill="#E3E1D6"/>' +
      '<path d="M-9,0 C-7,-2.9 0,-3.4 7,-1.1 L7,-0.2 C1,-1.2 -5,-1 -9,0 Z" fill="#A69777"/>' +
      '<path d="M-6.5,-0.6 Q0,-1.4 6.5,-0.4" fill="none" stroke="#8C7F62" stroke-width="0.35"/>' +
      '<circle cx="-4.6" cy="0.5" r="0.55" fill="#4A4232" opacity="0.7"/>' +
      auge(-6.6, -0.6, 0.75);
  },
  // Hornhecht: sehr schlank mit gezähntem „Schnabel“, blaugrüner Rücken
  hornhecht: function () {
    return fischSchwanz('<path d="M10.6,0 L14.4,-2.4 L13,0 L14.4,2.4 Z" fill="#4F8A90"/>') +
      '<path d="M6.5,-1.2 L8.5,-2.3 L9.6,-0.9 Z M6.5,1.2 L8.5,2.3 L9.6,0.9 Z" fill="#2F6F78"/>' +
      '<path d="M-5.6,-0.35 L-13.5,0 L-5.6,0.5 Z" fill="#2F6F78"/>' +
      '<path d="M-6,0 C-2,-1.5 6,-1.6 11,-0.6 L11,0.6 C6,1.6 -2,1.4 -6,0 Z" fill="#DCE6E3"/>' +
      '<path d="M-6,0 C-2,-1.5 6,-1.6 11,-0.6 L11,-0.05 C6,-0.5 -1,-0.5 -6,0 Z" fill="#2F6F78"/>' +
      auge(-4.4, -0.3, 0.6);
  },
  // Seeskorpion: großer Kopf mit weitem Maul, marmoriert, Flossen braun-weiß quergestreift
  seeskorpion: function () {
    return fischSchwanz('<path d="M6.2,0.1 L10.2,-2.8 Q11,0.1 10.2,3 Z" fill="#D9CBAE"/>' +
      '<path d="M8.2,-1.6 V1.8" stroke="#7A6143" stroke-width="0.5"/>') +
      '<path d="M-4.5,-3.5 L-3.6,-5.6 L-2.6,-3.6 L-1.6,-5.2 L-0.4,-3.1 L0.8,-4.4 L2,-2.6 Z" fill="#9A8160"/>' +
      '<path d="M-8.5,0.6 C-9,-3.2 -4.5,-4.4 -1,-3.4 C2,-2.5 5,-1.2 6.6,-0.6 L6.6,0.8 C4.5,1.5 1,3 -3.5,3.4 C-7,3.6 -8.4,2.4 -8.5,0.6 Z" fill="#7C6549"/>' +
      '<g fill="#C9B48C" opacity="0.8"><ellipse cx="-4" cy="-1.2" rx="1.4" ry="0.9"/><ellipse cx="0" cy="-0.6" rx="1.1" ry="1.4"/>' +
      '<ellipse cx="3.4" cy="-0.1" rx="0.9" ry="1.1"/></g>' +
      '<path d="M-3.2,0.4 C-0.5,0.6 1.6,2.8 1.4,5 C-0.8,4.4 -2.8,2.8 -3.2,0.4 Z" fill="#E9DFC9"/>' +
      '<path d="M-2.4,1.6 L0.6,2.8 M-2,3 L0.6,4.3" stroke="#7A6143" stroke-width="0.5"/>' +
      '<path d="M-8.6,0.4 Q-7,1.2 -5.6,0.5" fill="none" stroke="#3F3020" stroke-width="0.45"/>' +
      auge(-6, -1.6, 0.8);
  },
  // Steinpicker: eckige Knochenplatten, langer Schwanzstiel, graubraun gebändert, Kinnfäden
  steinpicker: function () {
    return fischSchwanz('<path d="M9.2,0 L12,-1.8 L12,1.8 Z" fill="#7C7568"/>') +
      '<path d="M-7.5,0.5 L-6,-2.1 L-2,-2.7 L3,-1.3 L9.5,-0.5 L9.5,0.6 L3,1.3 L-2,2.4 L-6,2.4 Z" fill="#9C9587"/>' +
      '<path d="M-7.5,0.5 L-6,-2.1 L-2,-2.7 L3,-1.3 L9.5,-0.5 L9.5,0 L3,-0.4 L-2,-0.8 Z" fill="#6E675B"/>' +
      '<path d="M-3.8,-2.4 L-4,2.3 M-0.4,-2.2 L-0.6,2 M2.8,-1.3 V1.3 M6,-0.9 V0.9" stroke="#565046" stroke-width="0.9" stroke-opacity="0.6"/>' +
      '<path d="M-6,0.6 L9,0.1" stroke="#C9C2B3" stroke-width="0.35"/>' +
      '<path d="M-4.5,0.6 C-3,0.2 -1,1.4 -1.6,3.8 C-3.4,3.8 -4.8,2.4 -4.5,0.6 Z" fill="#B5AD9C" opacity="0.9"/>' +
      '<path d="M-7.2,1.3 l-0.8,1.5 M-6.6,1.6 l-0.2,1.7 M-6,1.8 l0.3,1.5" stroke="#5E574C" stroke-width="0.35" stroke-linecap="round"/>' +
      '<path d="M-5.6,-2.1 L-5.2,-3.2 L-4.6,-2.3" fill="none" stroke="#6E675B" stroke-width="0.5"/>' +
      auge(-5.6, -1, 0.7);
  },
  // Kleingefleckter Katzenhai: langgestreckt, sandfarben mit dunklen Punkten, breite Brustflossen
  katzenhai: function () {
    let flecken = "";
    [[-8, -0.6], [-5.4, 0.8], [-3.6, -1.2], [-1, 0.4], [1.4, -1.3], [3.6, 0.6], [5.8, -0.7], [8, 0.2], [-6.6, -1.6], [0.6, 1.5]].forEach(function (f, i) {
      flecken += '<circle cx="' + f[0] + '" cy="' + f[1] + '" r="' + (0.35 + (i % 3) * 0.1).toFixed(2) + '"/>';
    });
    return fischSchwanz('<path d="M11.6,0 L17.6,-2.6 L16.4,-0.4 L14.6,1.2 Z" fill="#B59C70"/>') +
      '<path d="M-4,1.6 L-1,5 L0.2,1.8 Z M5,1.8 L6.6,3.2 L7.6,1.5 Z" fill="#B89E73"/>' +
      '<path d="M2,-2 L4,-4.2 L5.4,-1.8 Z M7.4,-1.2 L8.8,-2.8 L9.8,-1 Z" fill="#B59C70"/>' +
      '<path d="M-12,0.6 C-12,-1.8 -6,-2.6 0,-2.2 C6,-1.8 10,-1 12,-0.4 L12,0.8 C8,1.4 2,2.4 -4,2.6 C-9,2.7 -12,2.1 -12,0.6 Z" fill="#D7C29B"/>' +
      '<path d="M-12,0.6 C-12,-1.8 -6,-2.6 0,-2.2 C6,-1.8 10,-1 12,-0.4 L12,0.1 C6,-0.6 -4,-0.8 -12,0.6 Z" fill="#B59C70"/>' +
      '<g fill="#5F4E36" opacity="0.75">' + flecken + "</g>" +
      '<path d="M-7,-0.4 v1.5 M-6.2,-0.4 v1.5" stroke="#9C8460" stroke-width="0.3"/>' +
      auge(-9.2, -0.4, 0.6);
  },
  // Nagelrochen von oben: rautenförmig wie ein Kinderdrachen mit langem Schwanz, dunkelgrau mit
  // hellen, dunkel umrandeten Flecken und einer Dornenreihe bis zur Schwanzspitze
  rochen: function () {
    let dornen = "";
    for (let x = -3; x <= 14; x += 1.7) dornen += '<circle cx="' + x.toFixed(1) + '" cy="0" r="0.28"/>';
    return '<path d="M3.5,-0.5 L16,-0.3 L16,0.3 L3.5,0.5 Z" fill="#5E6468"/>' +
      '<g class="ka-rochen-fluegel">' +
      '<path d="M-9.5,0 Q-6,-2 -1,-8.6 Q3,-3 5,0 Q3,3 -1,8.6 Q-6,2 -9.5,0 Z" fill="#6E7478"/>' +
      '<path d="M-8,0 Q-4,-1.4 0,-3 Q3,-1 3.6,0 Q3,1 0,3 Q-4,1.4 -8,0 Z" fill="#868C8F" opacity="0.7"/>' +
      '<g fill="#D8D2C2" stroke="#2A2E31" stroke-width="0.3"><circle cx="-2" cy="-4.4" r="0.7"/><circle cx="-2" cy="4.4" r="0.7"/>' +
      '<circle cx="1" cy="-2.2" r="0.6"/><circle cx="1" cy="2.2" r="0.6"/></g></g>' +
      '<g fill="#C9C1AE">' + dornen + "</g>" +
      auge(-5.5, -0.9, 0.45) + auge(-5.5, 0.9, 0.45);
  }
};

// Ein Tier (oder ein kleiner Schwarm) auf der Karte. Es schwimmt ein Stück geradeaus, wendet und
// schwimmt zurück; die Schwanzflosse schlägt dabei leicht. Bodenfische bewegen sich kürzer und langsamer.
export function fischSvg(art, x, y, richtung, nummer, sicht) {
  const r = zufallsfolge(200 + nummer * 13);
  const weg = art.boden ? 10 + r() * 14 : 26 + r() * 30;
  // nicht über den Rand der sichtbaren Karte hinausschwimmen
  const sx = richtung === 1 ? Math.max(x, sicht.x + 18 + weg) : Math.min(x, sicht.x + sicht.b - 18 - weg);
  const dauer = art.boden ? 22 + r() * 12 : 14 + r() * 10;
  const g = (art.groesse || 1) * 1.5;
  let inhalt = "";
  if (art.schwarm) {
    [[0, 0], [8, -5], [10, 4.5]].slice(0, art.schwarm).forEach(function (v) {
      inhalt += '<g transform="translate(' + v[0] + "," + v[1] + ') scale(0.8)">' + FISCH_FORMEN[art.id]() + "</g>";
    });
  } else {
    inhalt = FISCH_FORMEN[art.id]();
  }
  return '<g transform="translate(' + sx.toFixed(1) + "," + y.toFixed(1) + ") scale(" + (richtung * g).toFixed(2) + "," + g + ')">' +
    '<g class="ka-fisch" style="--weg:-' + weg.toFixed(1) + "px;" + animStil(dauer, r() * dauer) + '" opacity="0.92">' +
    inhalt + "</g></g>";
}

// Fische im ganzen sichtbaren Meer: im tiefen Wasser dichter, an der Küste seltener. Die Plätze hängen an einem
// festen Raster auf der Karte (zufallBei). So springt beim Neuzeichnen und beim Ändern der Fenstergröße nichts,
// und mit steigender Artenvielfalt kommen Fische und Arten dazu, ohne dass vorhandene verschwinden.
const FISCH_RASTER = { b: 64, h: 34 };

// Anteil der Rasterfelder im tiefen Wasser, in denen ein Fisch schwimmt
function fischDichte(artenvielfalt) {
  return begrenzen(0.09 + (artenvielfalt - 52) * 0.0071, 0.04, 0.42);
}

// Art eines Felds: fest gewählt nach den Anteilen. Ist die Art bei dieser Artenvielfalt noch nicht da,
// schwimmt dort einer der beiden häufigen Fische (Hering oder Sandgrundel).
function fischArt(i, j, artenvielfalt) {
  const summe = FISCH_ARTEN.reduce(function (s, a) { return s + a.anteil; }, 0);
  let w = zufallBei(i, j, 22) * summe;
  const art = FISCH_ARTEN.find(function (a) { w -= a.anteil; return w < 0; }) || FISCH_ARTEN[0];
  if (artenvielfalt >= art.ab) return art;
  return FISCH_ARTEN[zufallBei(i, j, 23) < 0.5 ? 0 : 1];
}

// Um die Kegelrobbe bleibt eine halbe Fischlänge Abstand.
export function fischeSvg(artenvielfalt, sicht) {
  const r0 = robbeFlaeche();
  const robbe = [[r0[0] - 14, r0[1] - 8, r0[2] + 28, r0[3] + 16]];
  const dichte = fischDichte(artenvielfalt);
  const tiere = [];
  const R = FISCH_RASTER;
  for (let i = Math.floor(sicht.x / R.b); i * R.b < sicht.x + sicht.b; i++) {
    for (let j = Math.floor(sicht.y / R.h); j * R.h < sicht.y + sicht.h; j++) {
      const x = (i + 0.15 + zufallBei(i, j, 20) * 0.7) * R.b;
      const y = (j + 0.15 + zufallBei(i, j, 21) * 0.7) * R.h;
      const tiefe = y - (kuestenlinie(x) + STRAND_BREITE);          // Abstand zur Wasserkante
      if (tiefe < 22 || y > sicht.y + sicht.h - 10 || imRechteck(x, y, robbe)) continue;
      // an der Küste seltener (30 %), ab etwa 110 Einheiten Abstand volle Dichte
      if (zufallBei(i, j, 24) >= dichte * begrenzen(0.3 + tiefe / 160, 0.3, 1)) continue;
      tiere.push({ art: fischArt(i, j, artenvielfalt), x: x, y: y, richtung: zufallBei(i, j, 25) < 0.5 ? 1 : -1,
        nummer: Math.abs(i * 31 + j * 17) });
    }
  }
  return tiere.sort(function (a, b) { return a.y - b.y; }).map(function (t) {
    return fischSvg(t.art, t.x, t.y, t.richtung, t.nummer, sicht);
  }).join("");
}

// ---------- Landtiere ----------
// Typische Tiere im Grünland. Wie bei den Fischen kommen mit steigender Artenvielfalt mehr Tiere
// und weitere Arten dazu: Wildkaninchen und Feldhase sind von Anfang an da, später der Austernfischer, der auf
// Wiesen und am Strand brütet, und Rehe. Seitenansicht, Kopf links, Füße auf y = 0.
// anzahl = Stufen [ab Artenvielfalt, Tiere] im Grünland am Fluss; anteil = wie häufig die Art in den übrigen
// Gebieten ist (relativ); hoppelt = bewegt sich in kleinen Sprüngen; schatten = Breite des Schattens
// Zu Spielbeginn (Artenvielfalt 52 %) sind nur ein Kaninchen und ein Hase zu sehen; mit jeder Stufe kommt ein Tier dazu.
const LANDTIER_ARTEN = [
  { id: "kaninchen",      anzahl: [[0, 1], [60, 2], [70, 3], [80, 4]], anteil: 3,   hoppelt: true, schatten: 5 },
  { id: "hase",           anzahl: [[0, 1], [72, 2]],                   anteil: 2,   hoppelt: true, schatten: 6 },
  { id: "austernfischer", anzahl: [[62, 1], [76, 2], [86, 3]],         anteil: 1.2, schatten: 4 },
  { id: "reh",            anzahl: [[66, 1], [82, 2]],                  anteil: 1.6, schatten: 6.5 }
];

const LANDTIER_FORMEN = {
  // Wildkaninchen: graubraun, kurze Ohren, weiße „Blume“ am Schwanz
  kaninchen: function () {
    return '<path d="M-2,-0.3 C-3.6,-0.6 -4,-3.4 -2.4,-4.8 C-0.6,-6.2 3,-6 4.4,-4 C5.6,-2.4 5,-0.2 3.4,-0.2 Z" fill="#A08C72"/>' +
      '<path d="M-2.4,-4.8 C-0.6,-6.2 3,-6 4.4,-4 C3,-4.6 0,-4.9 -2.4,-4.8 Z" fill="#7E6B55"/>' +
      '<ellipse cx="2.6" cy="-0.7" rx="2.4" ry="0.8" fill="#8C7862"/>' +
      '<path d="M-3,-6.2 C-3.4,-8.8 -2.2,-9.6 -1.6,-8.8 C-1.4,-7.8 -2,-6.6 -2.4,-6 Z" fill="#8C7862"/>' +
      '<ellipse cx="-3.6" cy="-4.6" rx="2.3" ry="2" fill="#A08C72"/>' +
      '<path d="M-3.2,-2.8 L-3.4,-0.3" stroke="#8C7862" stroke-width="0.9" stroke-linecap="round"/>' +
      '<circle cx="4.8" cy="-3" r="1.1" fill="#FFFFFF"/>' +
      '<circle cx="-5.8" cy="-4.3" r="0.4" fill="#C98A86"/>' + auge(-4.2, -5, 0.45);
  },
  // Feldhase: größer und rötlicher, lange Ohren mit schwarzen Spitzen, kräftige Hinterläufe
  hase: function () {
    return '<path d="M3.2,-2.6 C5.8,-2.8 6.4,-0.6 5.6,0 L2,0 C2.6,-0.6 2.6,-1.6 3.2,-2.6 Z" fill="#94704C"/>' +
      '<path d="M-3,-2 C-4.4,-3.6 -3.8,-6.6 -1,-7.2 C2.4,-7.8 5.8,-6.2 6.2,-3.6 C6.4,-1.6 5,-0.8 3.6,-1 C1,-1.4 -1.6,-0.6 -3,-2 Z" fill="#A9805A"/>' +
      '<path d="M-1,-7.2 C2.4,-7.8 5.8,-6.2 6.2,-3.6 C4.6,-5.4 2,-6.4 -1,-7.2 Z" fill="#8A6642"/>' +
      '<path d="M-2.6,-2.6 L-3,0 M-1.4,-2.2 L-1.6,0" stroke="#94704C" stroke-width="0.9" stroke-linecap="round"/>' +
      '<path d="M-3.4,-8.2 C-3.4,-12 -2,-13 -1.4,-12.2 C-1.2,-10.8 -2,-9.2 -2.6,-8 Z" fill="#A9805A"/>' +
      '<path d="M-2.3,-12.3 C-1.9,-12.9 -1.4,-12.6 -1.4,-12 C-1.7,-11.6 -2.1,-11.7 -2.3,-12.3 Z" fill="#2B2B2B"/>' +
      '<ellipse cx="-4.2" cy="-6.6" rx="2.4" ry="1.9" fill="#A9805A"/>' +
      '<circle cx="6.2" cy="-4" r="0.8" fill="#F4EBDD"/>' +
      '<circle cx="-6.5" cy="-6.3" r="0.4" fill="#5B3A2A"/>' + auge(-4.7, -7, 0.45);
  },
  // Austernfischer: schwarz-weiß, langer orangeroter Schnabel, rote Augen, rosa Beine
  austernfischer: function () {
    return '<path d="M0.6,-3.2 L0.4,0 M2,-3.2 L2.4,0" stroke="#E79A9A" stroke-width="0.7" stroke-linecap="round"/>' +
      '<path d="M-2.6,-6.2 C-1,-7.2 4,-6.6 6.8,-4.6 L4.8,-4.2 C3,-2.6 0.6,-2.4 -1,-3.2 C-2.4,-4 -3,-5.2 -2.6,-6.2 Z" fill="#FFFFFF"/>' +
      '<path d="M-2.6,-6.2 C-1,-7.2 4,-6.6 6.8,-4.6 C4,-4.9 1,-5.3 -1.4,-4.6 C-2.2,-4.9 -2.6,-5.4 -2.6,-6.2 Z" fill="#1F2328"/>' +
      '<path d="M0.2,-5.2 L4.4,-4.8" stroke="#FFFFFF" stroke-width="0.5"/>' +
      '<circle cx="-3.2" cy="-7.2" r="1.7" fill="#1F2328"/>' +
      '<path d="M-4.6,-7.6 L-8.6,-6.9 L-4.6,-6.7 Z" fill="#E8662A"/>' +
      '<circle cx="-3.7" cy="-7.6" r="0.45" fill="#D9473C"/>';
  },
  // Reh: rotbraunes Sommerfell, schlanke Beine, große Ohren, weißer Fleck am Hinterteil
  reh: function () {
    return '<path d="M-3.4,-5 L-3.6,0 M-2,-5 L-1.8,0 M3.2,-5 L3,0 M4.6,-5 L5,0" stroke="#7E4A2A" stroke-width="0.9" stroke-linecap="round"/>' +
      '<ellipse cx="0.8" cy="-6.4" rx="5.6" ry="2.6" fill="#A8643A"/>' +
      '<path d="M-4,-5.6 C-1,-4 3,-4 6,-5.4 C5,-4.2 2,-3.8 0.8,-3.8 C-1.4,-3.8 -3.2,-4.4 -4,-5.6 Z" fill="#C98A5E"/>' +
      '<ellipse cx="5.9" cy="-6.6" rx="1.2" ry="1.5" fill="#F4EBDD"/>' +
      '<path d="M-3.6,-7.6 L-5.6,-11.8 L-3.8,-12.4 L-2,-8.2 Z" fill="#A8643A"/>' +
      '<path d="M-4,-12.8 C-5,-13.4 -7.2,-12.4 -7.8,-11.2 C-7,-10.8 -5.2,-11 -4,-11.4 Z" fill="#A8643A"/>' +
      '<path d="M-4.6,-12.8 L-4.2,-15 L-3.4,-12.8 Z M-3.8,-12.6 L-2.6,-14.6 L-2.8,-12.2 Z" fill="#94552F"/>' +
      '<circle cx="-7.6" cy="-11.3" r="0.45" fill="#1E1E1E"/>' + auge(-5.4, -12.2, 0.4);
  }
};

// Ein Landtier mit Schatten. Es läuft oder hoppelt ein kurzes Stück, wendet und kommt zurück
// (gleiche Bewegung wie bei den Fischen, nur kürzer und langsamer).
function landtierSvg(art, x, y, richtung, nummer) {
  const r = zufallsfolge(600 + nummer * 13);
  const weg = 6 + r() * 10;
  const dauer = art.hoppelt ? 12 + r() * 8 : 18 + r() * 10;
  const g = 1.5;
  const form = LANDTIER_FORMEN[art.id]();
  return '<g transform="translate(' + x.toFixed(1) + "," + y.toFixed(1) + ") scale(" + (richtung * g).toFixed(2) + "," + g + ')">' +
    '<g class="ka-landtier" style="--weg:-' + weg.toFixed(1) + "px;" + animStil(dauer, r() * dauer) + '">' +
    '<ellipse cx="0.8" cy="0.2" rx="' + art.schatten + '" ry="0.9" fill="#0B2238" opacity="0.18"/>' +
    (art.hoppelt ? '<g class="ka-hoppeln" style="' + animStil(0.9, r()) + '">' + form + "</g>" : form) + "</g></g>";
}

// Bereich der Landtiere (Fußpunkte, Kartenmaß): im Landesinneren, weit weg von Strand, Dünen und Ort.
// rechts endet er deutlich vor den Hotels (auch vor dem zweiten Hotel mit „Gewerbegebiet erweitern“).
const LANDTIER_BEREICH = { links: 16, rechts: 320, oben: 16, unten: 52 };

// Weitere Gebiete außerhalb des Kerns, in denen vereinzelt Tiere stehen: rechts neben dem Flughafen (bis kurz
// vor die Dünen) und weit oberhalb von Hotels und Kiosk. Grenzen im Kartenmaß; fehlende Grenzen = Rand der Sicht.
const LANDTIER_GEBIETE = [
  { links: 910, dueneAbstand: 26 },
  { links: 330, rechts: 700, unten: -48 }
];
const LANDTIER_RASTER = { b: 46, h: 30 };

// Anteil der Rasterfelder in diesen Gebieten, in denen ein Tier steht: zu Spielbeginn (52 %) keins,
// dann gleichmäßig mehr bis 20 % der Felder bei 90 % Artenvielfalt
function landtierDichte(artenvielfalt) {
  return 0.2 * begrenzen((artenvielfalt - 52) / 38, 0, 1);
}

// Art eines Felds: fest gewählt nach den Anteilen; ist sie noch nicht da, steht dort ein Kaninchen oder Hase
function landtierArt(i, j, artenvielfalt) {
  const summe = LANDTIER_ARTEN.reduce(function (s, a) { return s + a.anteil; }, 0);
  let w = zufallBei(i, j, 32) * summe;
  const art = LANDTIER_ARTEN.find(function (a) { w -= a.anteil; return w < 0; }) || LANDTIER_ARTEN[0];
  if (artenvielfalt >= art.anzahl[0][0]) return art;
  return LANDTIER_ARTEN[zufallBei(i, j, 33) < 0.6 ? 0 : 1];
}

function weitereLandtiere(z, sicht) {
  const dichte = landtierDichte(z.kennzahlen.artenvielfalt);
  const randBaumListe = randBaeume(sicht);
  const flughafen = [flughafenFlaeche()];
  const R = LANDTIER_RASTER;
  const tiere = [];
  for (let i = Math.floor(sicht.x / R.b); i * R.b < sicht.x + sicht.b; i++) {
    for (let j = Math.floor(sicht.y / R.h); j * R.h < sicht.y + sicht.h; j++) {
      const x = (i + 0.2 + zufallBei(i, j, 30) * 0.6) * R.b;
      const y = (j + 0.2 + zufallBei(i, j, 31) * 0.6) * R.h;
      const gebiet = LANDTIER_GEBIETE.find(function (g) {
        return x > g.links && x < (g.rechts === undefined ? Infinity : g.rechts) &&
          y < (g.unten === undefined ? kuestenlinie(x) - g.dueneAbstand : g.unten);
      });
      if (!gebiet || y < sicht.y + 14 || zufallBei(i, j, 34) >= dichte) continue;
      if (imRechteck(x, y, flughafen)) continue;
      // nicht vor oder hinter einem Baum (Krone reicht etwa 22 × Größe nach oben)
      if (randBaumListe.some(function (b) { return Math.abs(b[0] - x) < 15 * b[2] && y > b[1] - 24 * b[2] && y < b[1] + 8; })) continue;
      tiere.push({ art: landtierArt(i, j, z.kennzahlen.artenvielfalt), x: x, y: y,
        richtung: zufallBei(i, j, 35) < 0.5 ? 1 : -1, nummer: 100 + Math.abs(i * 31 + j * 17) });
    }
  }
  return tiere;
}

// Alle Landtiere zur aktuellen Artenvielfalt auf festen Plätzen (gleiche Zufallsfolge = nichts springt):
// im Grünland am Fluss eine feste Zahl je Art, dazu vereinzelte Tiere in den weiteren Gebieten.
// Fluss, Bäume, Infopunkte und Personen bleiben frei.
export function landtiereSvg(z, sicht) {
  const sperre = muellSperrflaechen(z);
  const baumListe = baeume(z);
  const fluss = flussMitte(20, istUmgesetzt(z, "aue"));
  const bereich = LANDTIER_BEREICH;
  const tiere = [];
  LANDTIER_ARTEN.forEach(function (art, artNummer) {
    const anzahl = tierAnzahl(art, z.kennzahlen.artenvielfalt);
    for (let n = 0; n < anzahl; n++) {
      const r = zufallsfolge(500 + artNummer * 37 + n * 11);
      for (let versuch = 0; versuch < 120; versuch++) {
        const x = bereich.links + r() * (bereich.rechts - bereich.links);
        const y = bereich.oben + r() * (bereich.unten - bereich.oben);
        const frei = !imRechteck(x, y, sperre) && abstandZumFluss(x, y, fluss) > 12 &&
          !baumListe.some(function (b) { return Math.abs(b[0] - x) < 16 && Math.abs(b[1] - y) < 12; }) &&
          !tiere.some(function (t) { return Math.abs(t.x - x) < 30 && Math.abs(t.y - y) < 12; });
        if (frei) {
          tiere.push({ art: art, x: x, y: y, richtung: r() > 0.5 ? 1 : -1, nummer: artNummer * 10 + n });
          break;
        }
      }
    }
  });
  return tiere.concat(weitereLandtiere(z, sicht)).sort(function (a, b) { return a.y - b.y; }).map(function (t) {
    return landtierSvg(t.art, t.x, t.y, t.richtung, t.nummer);
  }).join("");
}
