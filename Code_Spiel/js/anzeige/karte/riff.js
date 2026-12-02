// ==========================================================
// SEEKARTE: Austernriff – wächst mit der Artenvielfalt
// ==========================================================
// Vorbild: Die Europäische Auster bildete früher Riffe in der Deutschen Bucht und gilt dort seit Mitte des
// 20. Jahrhunderts als ausgestorben. Seit 2020 wachsen im Schutzgebiet Borkum Riffgrund wieder junge Austern auf
// Pilot-Riffen (Projekt RESTORE von AWI und BfN). Auf solchem Hartgrund siedelt sich unter anderem die Tote
// Mannshand an, eine heimische Weichkoralle (orange oder weiß, mit fingerförmigen Lappen).
// Das Riff hängt nur von der Artenvielfalt ab:
//   ab RIFF_STUFEN.kahl     kahles Riff: Steine und Austernschalen
//   ab RIFF_STUFEN.farbig   erste Tote Mannshand, die Farben werden kräftiger
//   ab RIFF_STUFEN.lebendig dicht besiedelt und farbenfroh, Fische schwimmen am Riff; ab 85 % volle Farbe

import { begrenzen } from "../../werkzeuge.js";
import { mischfarbe, zufallsfolge } from "./sicht.js";
import { FISCH_ARTEN, fischSvg } from "./tiere.js";

export const RIFF_STUFEN = { kahl: 60, farbig: 70, lebendig: 80 };

// Mitte und Halbachsen im Kartenmaß: im tieferen Meer, frei von Infopunkten, Windpark, Hafen und Abwasserfahne
const RIFF = { x: 505, y: 262, rx: 76, ry: 24 };

// Fester Platz im Riff (gleiche Zufallsfolge = nichts springt); a, b in [0, 1)
function imRiff(a, b, rand) {
  const winkel = a * Math.PI * 2;
  const r = Math.sqrt(b) * (rand || 1);
  return { x: RIFF.x + Math.cos(winkel) * RIFF.rx * r, y: RIFF.y + Math.sin(winkel) * RIFF.ry * r };
}

function steinSvg(x, y, g) {
  return '<ellipse cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" rx="' + (5 * g).toFixed(1) + '" ry="' + (3 * g).toFixed(1) +
    '" fill="#848D86"/>' +
    '<ellipse cx="' + (x - g).toFixed(1) + '" cy="' + (y - g).toFixed(1) + '" rx="' + (3.2 * g).toFixed(1) + '" ry="' + (1.6 * g).toFixed(1) +
    '" fill="#A1A89F"/>';
}

// Auster: flache, rundliche Schale mit Anwachsringen
function austerSvg(x, y, winkel, g) {
  return '<g transform="translate(' + x.toFixed(1) + "," + y.toFixed(1) + ") rotate(" + Math.round(winkel) + ") scale(" + g.toFixed(2) + ')">' +
    '<path d="M-4,0.4 C-4.2,-2.4 -1.4,-3.4 0.8,-3 C3.4,-2.6 4.6,-0.6 4,1.4 C3.2,3.2 -2.2,3.4 -3.6,2 Z" fill="#CFC7B3" stroke="#8C836F" stroke-width="0.4"/>' +
    '<path d="M-2.6,0.6 C-2.4,-1.4 1.6,-1.8 2.6,0.4 M-1.2,0.9 C-0.8,-0.2 1,-0.3 1.4,0.8" fill="none" stroke="#A39A85" stroke-width="0.35"/>' +
    "</g>";
}

// Tote Mannshand: Kolonie mit drei bis fünf fingerförmigen Lappen; Fuß bei (x, y)
function toteMannshandSvg(x, y, finger, g, farbe, licht, polypen, r) {
  let s = "";
  for (let k = 0; k < finger; k++) {
    const winkel = (-38 + 76 * k / Math.max(1, finger - 1) + (r() - 0.5) * 14) * Math.PI / 180;
    const laenge = (6.5 + r() * 3.5) * g;
    const tx = x + Math.sin(winkel) * laenge;
    const ty = y - Math.cos(winkel) * laenge;
    const linie = 'x1="' + x.toFixed(1) + '" y1="' + y.toFixed(1) + '" x2="' + tx.toFixed(1) + '" y2="' + ty.toFixed(1) + '"';
    s += "<line " + linie + ' stroke="' + farbe + '" stroke-width="' + (3.4 * g).toFixed(1) + '" stroke-linecap="round"/>' +
      '<line x1="' + (x - 0.6 * g).toFixed(1) + '" y1="' + (y - 1.5 * g).toFixed(1) + '" x2="' + (tx - 0.6 * g).toFixed(1) + '" y2="' + ty.toFixed(1) +
      '" stroke="' + licht + '" stroke-width="' + (1.1 * g).toFixed(1) + '" stroke-linecap="round" opacity="0.7"/>';
    if (polypen) {
      for (let p = 0.45; p < 1; p += 0.25) {
        s += '<circle cx="' + (x + (tx - x) * p + 0.8 * g).toFixed(1) + '" cy="' + (y + (ty - y) * p).toFixed(1) + '" r="' + (0.45 * g).toFixed(2) +
          '" fill="#FFFFFF" opacity="0.85"/>';
      }
    }
  }
  return s;
}

export function riffSvg(artenvielfalt, wasserFarbe, sicht) {
  if (artenvielfalt < RIFF_STUFEN.kahl) return "";
  // Wie weit das Riff gewachsen ist (0 bis 1) und wie kräftig die Farben sind (0 bis 1)
  const wachstum = begrenzen((artenvielfalt - RIFF_STUFEN.kahl) / (RIFF_STUFEN.lebendig - RIFF_STUFEN.kahl), 0, 1);
  const farbe = begrenzen((artenvielfalt - RIFF_STUFEN.farbig) / 15, 0, 1);       // ab 85 % volle Farbe
  let s = '<g class="ka-riff"><title>Austernriff: wächst mit der Artenvielfalt</title>';

  // Hartgrund: weicher, unregelmäßiger Fleck aus mehreren Ellipsen
  s += '<g opacity="0.5" filter="url(#kaWeich)" fill="#6A7A6E">' +
    '<ellipse cx="' + RIFF.x + '" cy="' + RIFF.y + '" rx="' + (RIFF.rx * (0.8 + 0.2 * wachstum)).toFixed(1) + '" ry="' + RIFF.ry + '"/>' +
    '<ellipse cx="' + (RIFF.x - 42) + '" cy="' + (RIFF.y + 5) + '" rx="34" ry="15"/>' +
    '<ellipse cx="' + (RIFF.x + 40) + '" cy="' + (RIFF.y - 4) + '" rx="30" ry="14"/></g>';

  // Steine: von Anfang an
  const rs = zufallsfolge(911);
  for (let i = 0; i < 11; i++) {
    const p = imRiff(rs(), rs(), 0.9);
    s += steinSvg(p.x, p.y, 0.8 + rs() * 0.7);
  }

  // Austernschalen: 14 bei der ersten Stufe, bis 34 bei voller Größe (jede hat ihren eigenen Schwellenwert)
  const ra = zufallsfolge(733);
  const austern = [];
  for (let i = 0; i < 34; i++) {
    const p = imRiff(ra(), ra(), 0.95);
    const ab = i < 14 ? 0 : (i - 14) / 20;
    austern.push({ x: p.x, y: p.y, winkel: ra() * 360, g: 0.9 + ra() * 0.5, ab: ab });
  }
  austern.filter(function (a) { return wachstum >= a.ab; }).sort(function (a, b) { return a.y - b.y; }).forEach(function (a) {
    s += austerSvg(a.x, a.y, a.winkel, a.g);
  });

  // Tote Mannshand: erscheint ab RIFF_STUFEN.farbig nach und nach (jede Kolonie ab ihrem eigenen Wert),
  // erst blass, mit steigender Artenvielfalt kräftig orange oder weiß
  const rk = zufallsfolge(577);
  const kolonien = [];
  for (let i = 0; i < 16; i++) {
    const p = imRiff(rk(), rk(), 0.85);
    kolonien.push({ x: p.x, y: p.y, ab: RIFF_STUFEN.farbig + i * 0.95, orange: rk() < 0.62, finger: 3 + Math.floor(rk() * 3),
      g: 0.85 + rk() * 0.45, saat: 1000 + i * 17 });
  }
  kolonien.filter(function (k) { return artenvielfalt >= k.ab; }).sort(function (a, b) { return a.y - b.y; }).forEach(function (k) {
    const kraeftig = k.orange ? [232, 120, 52] : [246, 242, 232];
    const licht = k.orange ? [250, 178, 120] : [255, 255, 255];
    const blass = [196, 188, 172];
    s += toteMannshandSvg(k.x, k.y, k.finger, k.g, mischfarbe(blass, kraeftig, farbe), mischfarbe(blass, licht, farbe),
      artenvielfalt >= RIFF_STUFEN.lebendig + 5, zufallsfolge(k.saat));
  });

  // Das Riff liegt unter Wasser: ein Hauch Meeresfarbe darüber
  s += '<ellipse cx="' + RIFF.x + '" cy="' + RIFF.y + '" rx="' + (RIFF.rx + 14) + '" ry="' + (RIFF.ry + 10) + '" fill="' + wasserFarbe +
    '" opacity="0.18" filter="url(#kaWeich)"/>';

  // Ab RIFF_STUFEN.lebendig: kleine Fischschwärme am Riff
  const hering = FISCH_ARTEN.find(function (a) { return a.id === "hering"; });
  const steinpicker = FISCH_ARTEN.find(function (a) { return a.id === "steinpicker"; });
  [[RIFF_STUFEN.lebendig, hering, -36, -16, 1], [RIFF_STUFEN.lebendig + 4, steinpicker, 30, 6, -1],
    [RIFF_STUFEN.lebendig + 8, hering, 44, -20, -1]].forEach(function (f, i) {
    if (artenvielfalt >= f[0]) s += fischSvg(f[1], RIFF.x + f[2], RIFF.y + f[3], f[4], 900 + i, sicht);
  });
  return s + "</g>";
}
