// ==========================================================
// SEEKARTE: Grundmaße, Sichtbereich, Farben und gemeinsame Hilfsfunktionen
// ==========================================================

import { ROBBE_RAND } from "../../daten/regeln.js";
import { begrenzen, el } from "../../werkzeuge.js";

// Die Karte zeigt den Zustand der Region: Wasserfarbe = Meeresgesundheit,
// Müll am Strand = Strandmüll, gleichmäßig über die ganze Länge, die Art nach dem nächsten Verursacher (Glas bei der
// Industrie, Essensreste bei den Hotels, Plastik an Flussmündung und Kiosk); Müll an Land gebündelt an den
// Verursachern, Müll im Fluss und schwimmender Plastikmüll im ganzen Meer = Eintrag;
// Fische und Landtiere = Artenvielfalt.
// Beschriftet sind nur Fabrik, große Hotels, Kiosk und Flughafen.
export const KARTE_B = 800;
export const KARTE_H = 320;
export const STRAND_BREITE = 22;

export function kuestenlinie(x) {
  return 104 + 9 * Math.sin(x / 95) + 5 * Math.sin(x / 41 + 1);
}

// ---------- Sichtbereich ----------
// Im Kern der Karte (0 bis 800 × 0 bis 320) liegen alle Spielinhalte; er ist das Koordinatensystem für alles.
// Der Fokus (Fluss bis Hafen, vom Land knapp über den Hotels bis ins Meer) ist immer ganz zu sehen: Er liegt so groß
// wie möglich im freien Platz zwischen den Fenstern, also nie unter „Zustand der Region“ (links oben) oder dem
// Maßnahmen-Fenster (rechts). Dafür gibt es zwei Lagen, genommen wird die mit dem größeren Maßstab:
//   rechts neben „Zustand der Region“ (volle Höhe) oder darunter (volle Breite bis vor das Maßnahmen-Fenster).
// Die Karte springt beim Auf- und Zuklappen nicht: Das Maßnahmen-Fenster behält seine linke Kante, und für
// „Zustand der Region“ zählt immer die aufgeklappte Höhe. Der Rest des Bildschirms zeigt mehr Land und Meer.
export const KARTEN_KERN = { x: 0, y: 0, b: KARTE_B, h: KARTE_H };
export const KARTEN_FOKUS = { x: 92, y: -55, b: 734, h: 480 };
const FENSTER_LUFT = 12;          // Abstand des Fokus zu den Fenstern in Bildschirmpunkten
export let kartenSicht = KARTEN_KERN;
let zustandHoehe = 0;             // zuletzt gemessene Höhe von „Zustand der Region“ im aufgeklappten Zustand

// seekarteAnzeigen setzt den Ausschnitt nach jeder Größenänderung neu
export function kartenSichtSetzen(sicht) {
  kartenSicht = sicht;
}

export function sichtBerechnen() {
  const karte = el("seekarte");
  const breite = karte.clientWidth;
  const hoehe = karte.clientHeight;
  if (!breite || !hoehe) return KARTEN_KERN;
  const k = karte.getBoundingClientRect();
  // Auf schmalen Bildschirmen stehen die Fenster unter der Karte und verdecken nichts
  const ueberKarte = function (fenster) { return getComputedStyle(fenster).position === "absolute"; };
  const massnahmen = el("entscheidungen");
  const zustandFenster = el("kennzahlen");
  const rechts = ueberKarte(massnahmen) ? massnahmen.getBoundingClientRect().left - k.left - FENSTER_LUFT : breite;
  let zRechts = 0;
  let zUnten = 0;
  if (ueberKarte(zustandFenster)) {
    const z = zustandFenster.getBoundingClientRect();
    if (!el("zustandInhalt").hidden) zustandHoehe = z.height;
    zRechts = z.right - k.left + FENSTER_LUFT;
    zUnten = z.top - k.top + Math.max(z.height, zustandHoehe) + FENSTER_LUFT;
  }
  const F = KARTEN_FOKUS;
  const lagen = [
    { links: zRechts, oben: 0 },        // rechts neben „Zustand der Region“
    { links: 0, oben: zUnten }          // unter „Zustand der Region“
  ].map(function (l) {
    const b = rechts - l.links;
    const h = hoehe - l.oben;
    return { links: l.links, oben: l.oben, b: b, h: h, mass: Math.min(b / F.b, h / F.h) };
  });
  const lage = lagen[1].mass > lagen[0].mass ? lagen[1] : lagen[0];
  const mass = Math.max(lage.mass, 0.1);
  // Übriger Platz in der gewählten Lage: waagerecht und senkrecht je zur Hälfte auf beide Seiten des Fokus
  const x0 = lage.links + (lage.b - F.b * mass) / 2;
  const y0 = lage.oben + (lage.h - F.h * mass) / 2;
  return { x: F.x - x0 / mass, y: F.y - y0 / mass, b: breite / mass, h: hoehe / mass };
}

// Lage eines Orts (in Prozent des Kerns) auf dem Bildschirm, in Prozent der sichtbaren Karte
export function kartenPosition(ort) {
  return {
    left: ((ort.x / 100 * KARTE_B - kartenSicht.x) / kartenSicht.b * 100).toFixed(2) + "%",
    top: ((ort.y / 100 * KARTE_H - kartenSicht.y) / kartenSicht.h * 100).toFixed(2) + "%"
  };
}

// Fußpunkt der Kegelrobbe in Prozent des Kerns: links unten in der Ecke der sichtbaren Karte (dort liegt nur Meer;
// der Zustand der Region steht links oben, das Maßnahmen-Fenster rechts).
function robbeOrt() {
  const mass = el("seekarte").clientWidth / kartenSicht.b || 1;     // Bildschirmpunkte pro Karteneinheit
  return {
    x: (kartenSicht.x + ROBBE_RAND.links / mass) / KARTE_B * 100,
    y: (kartenSicht.y + kartenSicht.h - ROBBE_RAND.unten / mass) / KARTE_H * 100
  };
}

// Fläche der Kegelrobbe mit Name im Kartenmaß (x, y, Breite, Höhe): Fische und Treibgut bleiben dort frei
export function robbeFlaeche() {
  const mass = el("seekarte").clientWidth / kartenSicht.b || 1;
  const ort = robbeOrt();
  return [ort.x / 100 * KARTE_B - 80 / mass, ort.y / 100 * KARTE_H - 135 / mass, 160 / mass, 135 / mass];
}

// Feste Zufallszahl zu einer Stelle: Verzierungen am Rand bleiben beim Ändern der Fenstergröße liegen
export function zufallBei(i, j, k) {
  const w = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453;
  return w - Math.floor(w);
}

// Punkte entlang der Küstenlinie (mit Versatz) über die ganze Breite der Sicht
export function linienPunkte(versatz, sicht) {
  const v = sicht || KARTEN_KERN;
  const p = [];
  for (let x = Math.floor(v.x / 10) * 10 - 10; x <= v.x + v.b + 10; x += 10) {
    p.push(x + "," + (kuestenlinie(x) + versatz).toFixed(1));
  }
  return p.join(" ");
}

// Fläche von der Küstenlinie (mit Versatz) bis zum oberen Rand der Sicht
export function landFlaeche(versatz, sicht) {
  const punkte = linienPunkte(versatz, sicht).split(" ");
  const oben = (sicht.y - 2).toFixed(1);
  return punkte[0].split(",")[0] + "," + oben + " " + punkte.join(" ") + " " + punkte[punkte.length - 1].split(",")[0] + "," + oben;
}

// Gleiche Startzahl = gleiche Folge: Symbole springen nicht von Runde zu Runde
export function zufallsfolge(startwert) {
  let s = startwert;
  return function () {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

export function mischfarbe(a, b, t) {
  return "rgb(" + a.map(function (c, i) { return Math.round(c + (b[i] - c) * t); }).join(",") + ")";
}

// Wasserfarbe nach Meeresgesundheit: trübes Graugrün (schlecht) bis klares Blau wie im Titelbild (gut).
// flach = am Ufer, tief = offene See
export function meerFarben(meeresgesundheit) {
  const t = begrenzen((meeresgesundheit - 25) / 65, 0, 1);
  return {
    flach: mischfarbe([164, 180, 150], [98, 166, 206], t),
    tief: mischfarbe([104, 128, 112], [36, 92, 136], t)
  };
}

// ---------- Animationen: laufen nach dem Neuzeichnen nahtlos weiter ----------
// Die Bewegungen laufen als CSS-Animationen (style.css, Abschnitt „Seekarte: Bewegung“).
// Die Karte wird nach jeder Entscheidung neu gezeichnet. Damit dabei nichts springt, bekommt jede
// Animation eine negative Verzögerung aus der laufenden Uhr: Sie steht nach dem Neuzeichnen genau
// dort, wo sie ohne Neuzeichnen gerade wäre. Bei „Bewegung reduzieren“ steht alles still.
export function animStil(dauer, versatz) {
  const t = performance.now() / 1000 + (versatz || 0);
  return "animation-duration:" + dauer.toFixed(2) + "s;animation-delay:-" + (t % dauer).toFixed(2) + "s;";
}

export function imRechteck(x, y, flaechen) {
  return flaechen.some(function (f) {
    return x > f[0] && x < f[0] + f[2] && y > f[1] && y < f[1] + f[3];
  });
}
