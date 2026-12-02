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
const RIFF = { x: 505, y: 262, rx: 82, ry: 27 };

// Austernbänke (Lage relativ zur Mitte): Die ersten drei gibt es ab der ersten Stufe, die übrigen kommen nach und
// nach dazu (ab = Anteil des Wachstums, ab dem die Bank zu sehen ist). In jeder Bank liegt eine offene Schale mit
// perlmuttglänzender Innenseite – daran erkennt man die Austern.
const BAENKE = [
  { dx: -6, dy: 2, ab: 0 }, { dx: -40, dy: -4, ab: 0 }, { dx: 32, dy: -3, ab: 0 },
  { dx: -64, dy: 8, ab: 0.2 }, { dx: 62, dy: 9, ab: 0.35 }, { dx: -22, dy: 17, ab: 0.5 },
  { dx: 12, dy: -16, ab: 0.65 }, { dx: 40, dy: 19, ab: 0.8 }
];
// Austern einer Bank: Versatz, Drehung, Größe; die erste ist offen
const BANK_AUSTERN = [[-1, 2.5, 20, 1.3], [-8.5, -1, -35, 1.2], [7.5, -2, 60, 1.25], [3.5, 5, 150, 1.1]];

// Fester Platz im Riff (gleiche Zufallsfolge = nichts springt); a, b in [0, 1)
function imRiff(a, b, rand) {
  const winkel = a * Math.PI * 2;
  const r = Math.sqrt(b) * (rand || 1);
  return { x: RIFF.x + Math.cos(winkel) * RIFF.rx * r, y: RIFF.y + Math.sin(winkel) * RIFF.ry * r };
}

// Stein als Untergrund einer Bank
function steinSvg(x, y, g) {
  return '<ellipse cx="' + x.toFixed(1) + '" cy="' + (y + 1).toFixed(1) + '" rx="' + (11 * g).toFixed(1) + '" ry="' + (6 * g).toFixed(1) +
    '" fill="#56645C"/>' +
    '<ellipse cx="' + (x - 1.5 * g).toFixed(1) + '" cy="' + (y - 0.5).toFixed(1) + '" rx="' + (8 * g).toFixed(1) + '" ry="' + (3.8 * g).toFixed(1) +
    '" fill="#6E7D73"/>';
}

// Europäische Auster: flache, rundliche Schale aus Lagen (Anwachsringe zum Schloss hin, oben links).
// Offen: dunkler Rand und perlmuttglänzende Innenseite mit dem Abdruck des Schließmuskels.
const SCHALE = "M-5,1 C-5.6,-2.6 -2.4,-4.6 0.6,-4.2 C4,-3.8 5.8,-1.2 5.2,1.6 C4.4,4.2 -1.6,4.8 -4.2,3 Z";
function austerSvg(x, y, winkel, g, offen) {
  let s = '<g transform="translate(' + x.toFixed(1) + "," + y.toFixed(1) + ") rotate(" + Math.round(winkel) + ") scale(" + g.toFixed(2) + ')">' +
    '<path d="' + SCHALE + '" fill="' + (offen ? "#7A6E60" : "#9A8F7F") + '" stroke="#4F463C" stroke-width="0.5"/>';
  if (offen) {
    s += '<path d="' + SCHALE + '" transform="translate(0.3,0.2) scale(0.78)" fill="url(#kaPerlmutt)"/>' +
      '<ellipse cx="1.6" cy="0.9" rx="1.2" ry="0.9" fill="#7E6B8E" opacity="0.75"/>' +
      '<path d="M-3.2,-0.6 C-2.8,-2.4 -0.8,-3 0.8,-2.8" fill="none" stroke="#FFFFFF" stroke-width="0.6" stroke-linecap="round" opacity="0.9"/>';
  } else {
    [[-0.9, -0.7, 0.78, "#B2A796"], [-1.7, -1.4, 0.56, "#C8BEAC"], [-2.3, -1.9, 0.34, "#DDD5C4"]].forEach(function (r) {
      s += '<path d="' + SCHALE + '" transform="translate(' + r[0] + "," + r[1] + ") scale(" + r[2] + ')" fill="' + r[3] +
        '" stroke="#6E6456" stroke-width="' + (0.5 / r[2]).toFixed(2) + '" stroke-opacity="0.5"/>';
    });
  }
  return s + "</g>";
}

// Schild „Austernriff“ wie die Namen der Infopunkte: weißes Feld mit dunkler Schrift
function riffSchildSvg() {
  const y = RIFF.y + RIFF.ry + 10;
  return '<rect x="' + (RIFF.x - 25) + '" y="' + (y - 6.4) + '" width="50" height="10" rx="2.5" fill="#FFFFFF" opacity="0.92"/>' +
    '<text x="' + RIFF.x + '" y="' + (y + 0.9) + '" text-anchor="middle" font-size="6.6" font-weight="700" fill="#12304A">Austernriff</text>';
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

  // Hartgrund: dunkler, unregelmäßiger Fleck aus Schill (Schalenbruch) und Steinen, wird mit dem Riff größer
  s += '<g opacity="0.55" filter="url(#kaWeich)" fill="#4E6058">' +
    '<ellipse cx="' + RIFF.x + '" cy="' + RIFF.y + '" rx="' + (RIFF.rx * (0.75 + 0.25 * wachstum)).toFixed(1) + '" ry="' + RIFF.ry + '"/>' +
    '<ellipse cx="' + (RIFF.x - 46) + '" cy="' + (RIFF.y + 6) + '" rx="36" ry="16"/>' +
    '<ellipse cx="' + (RIFF.x + 44) + '" cy="' + (RIFF.y - 2) + '" rx="32" ry="15"/></g>';
  const rs = zufallsfolge(911);
  let schill = "";
  for (let i = 0; i < 40; i++) {
    const p = imRiff(rs(), rs(), 0.95);
    schill += '<ellipse cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" rx="' + (0.9 + rs() * 0.9).toFixed(1) + '" ry="0.7" ' +
      'transform="rotate(' + Math.round(rs() * 180) + " " + p.x.toFixed(1) + " " + p.y.toFixed(1) + ')"/>';
  }
  s += '<g fill="#C9C0AE" opacity="0.7">' + schill + "</g>";

  // Austernbänke: Stein mit drei bis vier Austern, je eine davon offen
  BAENKE.filter(function (b) { return wachstum >= b.ab; }).sort(function (a, b) { return a.dy - b.dy; }).forEach(function (b, i) {
    const x = RIFF.x + b.dx;
    const y = RIFF.y + b.dy;
    s += steinSvg(x, y, 1);
    BANK_AUSTERN.slice(0, i % 2 ? 4 : 3).sort(function (a, c) { return a[1] - c[1]; }).forEach(function (a) {
      s += austerSvg(x + a[0], y + a[1], a[2] + b.dx * 3, a[3], a === BANK_AUSTERN[0]);
    });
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
    '" opacity="0.1" filter="url(#kaWeich)"/>';

  // Ab RIFF_STUFEN.lebendig: kleine Fischschwärme am Riff
  const hering = FISCH_ARTEN.find(function (a) { return a.id === "hering"; });
  const steinpicker = FISCH_ARTEN.find(function (a) { return a.id === "steinpicker"; });
  [[RIFF_STUFEN.lebendig, hering, -36, -16, 1], [RIFF_STUFEN.lebendig + 4, steinpicker, 30, 6, -1],
    [RIFF_STUFEN.lebendig + 8, hering, 44, -20, -1]].forEach(function (f, i) {
    if (artenvielfalt >= f[0]) s += fischSvg(f[1], RIFF.x + f[2], RIFF.y + f[3], f[4], 900 + i, sicht);
  });
  return s + riffSchildSvg() + "</g>";
}
