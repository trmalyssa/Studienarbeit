// ==========================================================
// SEEKARTE: Fluss und Hilfsfunktionen für Pfade
// ==========================================================

import { begrenzen } from "../../werkzeuge.js";
import { animStil, KARTE_H, kuestenlinie, STRAND_BREITE, zufallsfolge } from "./sicht.js";

// ---------- Hilfsfunktionen für die Kartengrafiken ----------

// Verlauf des Flusses als zwei Bézier-Abschnitte [Start, Kontrolle 1, Kontrolle 2, Ende].
// Lage s im Fluss: 0 = Quelle (oben), 1 = Ende des ersten Abschnitts, 2 = Mündung.
const FLUSS_ABSCHNITTE = [
  [[146, -4], [118, 26], [206, 44], [176, 70]],
  [[176, 70], [146, 96], [196, kuestenlinie(196) + STRAND_BREITE - 18], [196, kuestenlinie(196) + STRAND_BREITE + 4]]
];

// Mit „Flussaue renaturieren“ (aue = true) schlängelt sich der Fluss: Die Mitte schwingt quer zur
// Flussrichtung, zur Mündung hin läuft die Schwingung aus, damit die Mündung an ihrem Platz bleibt.
const MAEANDER = { weite: 11, wellen: 1.75 };

// Grundverlauf (ohne Mäander) an der Stelle t als [x, y]
export function flussGrund(t) {
  const a = FLUSS_ABSCHNITTE[Math.min(1, Math.floor(t))];
  const u = t - Math.min(1, Math.floor(t));
  const v = 1 - u;
  return [0, 1].map(function (k) {
    return v * v * v * a[0][k] + 3 * v * v * u * a[1][k] + 3 * v * u * u * a[2][k] + u * u * u * a[3][k];
  });
}

// Normierte Richtung zwischen zwei Punkten
export function richtung(p1, p2) {
  const l = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) || 1;
  return [(p2[0] - p1[0]) / l, (p2[1] - p1[1]) / l];
}

// Punkt auf der Flussmitte an der Stelle s, mit normierter Flussrichtung (rx, ry)
export function flussPunkt(s, aue) {
  const h = 0.01;
  const lage = function (t) {
    const b = flussGrund(t);
    if (!aue) return b;
    const d = richtung(flussGrund(Math.max(0, t - h)), flussGrund(Math.min(2, t + h)));
    const aus = MAEANDER.weite * Math.sin(t * Math.PI * 2 * MAEANDER.wellen) * Math.min(1, (2 - t) / 0.45);
    return [b[0] - d[1] * aus, b[1] + d[0] * aus];
  };
  const p = lage(s);
  const d = richtung(lage(Math.max(0, s - h)), lage(Math.min(2, s + h)));
  return { x: p[0], y: p[1], rx: d[0], ry: d[1], s: s };
}

// Breite des Flusses an der Stelle s (0 = Quelle oben, 2 = Mündung): zum Meer hin breiter,
// an der Mündung öffnet er sich trichterförmig
export function flussBreite(s) {
  return 9 + 2.6 * s + 11 * Math.pow(Math.max(0, (s - 1.55) / 0.45), 2);
}

// Punkte entlang der Flussmitte, schritte pro Abschnitt (fein genug für weiche Ufer)
export function flussMitte(schritte, aue) {
  const punkte = [];
  for (let k = 0; k <= 2 * schritte; k++) punkte.push(flussPunkt(k / schritte, aue));
  return punkte;
}

// Umriss des Flusses als geschlossene Punktliste: halbe Breite × faktor + zusatz zu beiden Seiten.
// Das Ufer schwingt leicht, damit es natürlich wirkt.
export function flussUmriss(faktor, zusatz, aue) {
  const links = [];
  const rechts = [];
  flussMitte(aue ? 30 : 14, aue).forEach(function (p) {
    const halb = flussBreite(p.s) / 2 * faktor + zusatz;
    const welle = 0.5 * Math.sin(p.s * 23) * faktor;
    links.push([p.x - p.ry * (halb + welle), p.y + p.rx * (halb + welle)]);
    rechts.push([p.x + p.ry * (halb - welle), p.y - p.rx * (halb - welle)]);
  });
  return links.concat(rechts.reverse());
}

// Offene Linie parallel zu einem Ufer (seite 1 = links, -1 = rechts), abstand vom Ufer nach außen (+) oder innen (-)
export function flussUferLinie(seite, abstand, aue) {
  return "M" + flussMitte(aue ? 30 : 14, aue).map(function (p) {
    const halb = (flussBreite(p.s) / 2 + abstand) * seite;
    return (p.x - p.ry * halb).toFixed(1) + "," + (p.y + p.rx * halb).toFixed(1);
  }).join(" L");
}

// Geschlossene, weiche Umrisslinie durch alle Punkte (Catmull-Rom als Bézier-Pfad)
export function glatterPfad(punkte) {
  const n = punkte.length;
  let d = "M" + punkte[0][0].toFixed(1) + "," + punkte[0][1].toFixed(1);
  for (let i = 0; i < n; i++) {
    const p0 = punkte[(i - 1 + n) % n];
    const p1 = punkte[i];
    const p2 = punkte[(i + 1) % n];
    const p3 = punkte[(i + 2) % n];
    d += " C" + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + "," + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) +
      " " + (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + "," + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) +
      " " + p2[0].toFixed(1) + "," + p2[1].toFixed(1);
  }
  return d + " Z";
}

// Abwasserfahne: beginnt schmal am Rohr, wird weiter draußen breiter und
// franst unregelmäßig aus. groesse = Belastung durch Abwasser (Punkte).
export function abwasserFahneSvg(ox, oy, groesse) {
  const laenge = Math.min(2 * (26 + groesse * 3.2), (KARTE_H - 8 - oy) * 1.07);   // doppelte Größe, endet vor dem Kartenrand
  const breite = 2 * (8 + groesse * 1.5);         // halbe Breite an der breitesten Stelle
  const ax = -0.38;                                // Fahne treibt leicht nach links
  const ay = 1;
  const al = Math.hypot(ax, ay);
  const dx = ax / al;
  const dy = ay / al;
  const nx = -dy;
  const ny = dx;

  const umriss = function (faktor, phase) {
    const links = [];
    const rechts = [];
    const schritte = 9;
    for (let i = 0; i <= schritte; i++) {
      const s = i / schritte;
      // schmaler Hals am Rohr, fächert auf, rundes Ende; Wellen im Rand wirken natürlich
      const profil = s < 0.7
        ? 0.1 + 0.9 * Math.pow(Math.sin(s / 0.7 * Math.PI / 2), 1.4)
        : 1 - 0.6 * Math.pow((s - 0.7) / 0.3, 2);
      const w = breite * faktor * profil *
        (1 + 0.15 * Math.sin(s * 9 + phase) + 0.07 * Math.sin(s * 17 + 2 * phase));
      const mx = ox + dx * laenge * faktor * s + 4 * Math.sin(s * 4 + phase) * s;
      const my = oy + dy * laenge * faktor * s;
      links.push([mx + nx * Math.max(w, 1.2), my + ny * Math.max(w, 1.2)]);
      rechts.push([mx - nx * Math.max(w, 1.2) * 0.85, my - ny * Math.max(w, 1.2) * 0.85]);
    }
    return glatterPfad(links.concat(rechts.reverse()));
  };

  const deckkraft = begrenzen(0.18 + groesse / 70, 0.2, 0.5);
  // Die Fahne „atmet“ langsam vom Rohr aus (Drehpunkt = Rohrmündung), der dunkle Kern pulsiert
  let s = '<g class="ka-abwasser" style="transform-origin:' + ox + "px " + oy + "px;" + animStil(9) + '">';
  s += '<path d="' + umriss(1, 0.4) + '" fill="#8A6A3B" opacity="' + deckkraft.toFixed(2) + '" filter="url(#kaWeich)"/>';
  s += '<path d="' + umriss(1, 0.4) + '" fill="none" stroke="#8A6A3B" stroke-opacity="0.4" stroke-width="0.8" stroke-dasharray="3 3"/>';
  s += '<path class="ka-abwasser-kern" style="' + animStil(6) + '" d="' + umriss(0.62, 1.7) + '" fill="#6E5230" fill-opacity="' +
    (deckkraft * 0.9).toFixed(2) + '" filter="url(#kaWeich)"/>';
  s += "</g>";
  // Wirbel an der Rohrmündung: kleine Ringe, die sich ausbreiten und verblassen
  for (let i = 0; i < 2; i++) {
    s += '<ellipse class="ka-wirbel" style="' + animStil(3.2, i * 1.6) + '" cx="' + ox + '" cy="' + (oy - 2) +
      '" rx="5" ry="2.6" fill="none" stroke="#E9DCC0" stroke-width="0.9"/>';
  }
  // Schwebstoffe: treiben von der Mündung die Fahne entlang hinaus und lösen sich auf
  const r = zufallsfolge(91);
  const teilchen = Math.round(4 + groesse / 3);
  for (let i = 0; i < teilchen; i++) {
    const s1 = 0.55 + r() * 0.4;
    const q = (r() - 0.5) * breite * 0.9 * s1;
    const zx = dx * laenge * s1 + nx * q;
    const zy = dy * laenge * s1 + ny * q;
    const dauer = 6 + r() * 3;
    s += '<circle class="ka-teilchen" cx="' + ox + '" cy="' + oy + '" r="' + (0.9 + r() * 0.8).toFixed(1) + '" fill="#5B4428" ' +
      'style="--zx:' + zx.toFixed(1) + "px;--zy:" + zy.toFixed(1) + "px;" + animStil(dauer, i * dauer / teilchen) + '"/>';
  }
  return s;
}
