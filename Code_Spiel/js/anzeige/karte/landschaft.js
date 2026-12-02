// ==========================================================
// SEEKARTE: Landschaft (Wiesen, Bäume, Strandhafer, Glitzern)
// ==========================================================

import { flughafenFlaeche } from "./flughafen.js";
import { flussBreite, flussGrund, richtung } from "./fluss.js";
import { ortFlaechen } from "./ort.js";
import { imRechteck, KARTE_B, KARTE_H, kuestenlinie, STRAND_BREITE, zufallBei, zufallsfolge } from "./sicht.js";

// Lichtreflexe auf dem Meer wie im Titelbild: kurze, helle Striche, nach unten seltener
export function meerGlitzerSvg(sicht) {
  let d = "";
  for (let i = Math.floor(sicht.x / 50); i <= (sicht.x + sicht.b) / 50; i++) {
    for (let j = 0; j * 24 < sicht.y + sicht.h; j++) {
      const x = i * 50 + zufallBei(i, j, 1) * 50;
      const y = kuestenlinie(x) + STRAND_BREITE + 14 + j * 24 + zufallBei(i, j, 2) * 24;
      if (y > sicht.y + sicht.h - 4 || zufallBei(i, j, 3) > 0.5 * Math.exp(-j / 9)) continue;
      d += "M" + x.toFixed(1) + "," + y.toFixed(1) + " h" + (6 + zufallBei(i, j, 4) * 18).toFixed(1) + " ";
    }
  }
  return '<path d="' + d + '" stroke="#FFFFFF" stroke-opacity="0.22" stroke-width="1.2" stroke-linecap="round"/>';
}

// Wiese: weiche, etwas dunklere Grasflecken und kleine grüne Grasbüschel im Binnenland
// (hinter der Dünenkante). Hotels, Fabrik, Flughafen und Fluss bleiben frei.
export function wiesenSvg() {
  const r = zufallsfolge(83);
  let s = '<g filter="url(#kaWeich)" fill="#A9BC7C">';
  [[60, 40, 38, 14], [300, 30, 46, 12], [250, 76, 40, 10], [380, 60, 30, 10], [600, 18, 34, 9], [770, 60, 26, 12]].forEach(function (f) {
    s += '<ellipse cx="' + f[0] + '" cy="' + f[1] + '" rx="' + f[2] + '" ry="' + f[3] + '" opacity="0.45"/>';
  });
  s += "</g>";
  const farben = ["#7E9A4E", "#91AB5B", "#6B8743", "#A3B868"];
  s += '<g fill="none" stroke-linecap="round" stroke-width="0.8" opacity="0.8">';
  for (let i = 0; i < 90; i++) {
    const x = 6 + r() * (KARTE_B - 12);
    const y = 6 + r() * (kuestenlinie(x) - 26);
    if (x > 118 && x < 218) continue;                              // Fluss
    if (x > 385 && x < 760 && y > 14) continue;                    // Ort und Fabrik
    if (imRechteck(x, y, [flughafenFlaeche()])) continue;
    let d = "";
    for (let j = 0; j < 3; j++) {
      const neigung = (j - 1) * 1.6 + (r() - 0.5);
      const hoehe = 3 + r() * 2.5;
      d += "M" + (x + j * 0.8).toFixed(1) + "," + y.toFixed(1) + " l" + neigung.toFixed(1) + "," + (-hoehe).toFixed(1) + " ";
    }
    s += '<path d="' + d + '" stroke="' + farben[Math.floor(r() * farben.length)] + '"/>';
  }
  return s + "</g>";
}

// Bäume auf den freien Landflächen: runde Laubbäume und schlanke Kiefern, flach gezeichnet
// mit Licht von oben links (wie die Sonne im Titelbild) und weichem Schatten nach rechts unten.
// Die Plätze halten Abstand zu Infopunkten, Personen, Gebäuden, Fluss und den Müll-Schwerpunkten.
export const BAEUME = [
  // x, y (Fuß), Größe, Art
  [22, 44, 1.25, "laub"], [52, 27, 1.05, "kiefer"], [80, 66, 1.35, "laub"], [104, 36, 1, "laub"], [38, 88, 0.95, "kiefer"],
  [224, 26, 1.05, "kiefer"], [294, 78, 1.25, "laub"], [340, 30, 1, "laub"], [792, 96, 0.95, "laub"]
];

function baumSvg(x, y, g, art) {
  const t = function (wert) { return wert.toFixed(1); };
  let s = '<ellipse cx="' + t(x + 4 * g) + '" cy="' + t(y) + '" rx="' + t(8 * g) + '" ry="' + t(2.6 * g) + '" fill="#0B2238" opacity="0.16"/>';
  if (art === "kiefer") {
    s += '<rect x="' + t(x - 0.9 * g) + '" y="' + t(y - 5 * g) + '" width="' + t(1.8 * g) + '" height="' + t(5 * g) + '" fill="#6E5236"/>';
    [[0, 9, 6.5], [-5.5, 8, 5.2], [-10.5, 6.5, 4]].forEach(function (ebene, i) {
      const unten = y - 4 * g + ebene[0] * g;
      const oben = unten - ebene[1] * g;
      const b = ebene[2] * g;
      s += '<path d="M' + t(x - b) + "," + t(unten) + " L" + t(x) + "," + t(oben) + " L" + t(x + b) + "," + t(unten) + ' Z" fill="' +
        (i === 2 ? "#4F7444" : "#456A3C") + '"/>' +
        '<path d="M' + t(x - b) + "," + t(unten) + " L" + t(x) + "," + t(oben) + " L" + t(x - b * 0.15) + "," + t(unten) + ' Z" fill="#6C9157"/>';
    });
    return s;
  }
  s += '<rect x="' + t(x - 1 * g) + '" y="' + t(y - 7 * g) + '" width="' + t(2 * g) + '" height="' + t(7 * g) + '" rx="' + t(0.6 * g) + '" fill="#7A5A3A"/>';
  s += '<g fill="#5F8243">' +
    '<circle cx="' + t(x - 4 * g) + '" cy="' + t(y - 10 * g) + '" r="' + t(5 * g) + '"/>' +
    '<circle cx="' + t(x + 4.2 * g) + '" cy="' + t(y - 10.5 * g) + '" r="' + t(5 * g) + '"/>' +
    '<circle cx="' + t(x) + '" cy="' + t(y - 15 * g) + '" r="' + t(6 * g) + '"/></g>';
  s += '<g fill="#7FA157">' +
    '<circle cx="' + t(x - 5 * g) + '" cy="' + t(y - 11.5 * g) + '" r="' + t(3.2 * g) + '"/>' +
    '<circle cx="' + t(x - 1.6 * g) + '" cy="' + t(y - 16.8 * g) + '" r="' + t(3.8 * g) + '"/></g>';
  s += '<circle cx="' + t(x - 2.8 * g) + '" cy="' + t(y - 18 * g) + '" r="' + t(1.6 * g) + '" fill="#A3BE73"/>';
  return s;
}

// Land außerhalb des Kerns (oben und an den Seiten): Grasbüschel und vereinzelte Bäume nach Raster.
// Neben dem Oberlauf des Flusses bleibt ein Streifen frei, ebenso der Flughafen.
// Ergebnis: Plätze { x, y, i, j, baum } im Kartenmaß; baum = [x, y, Größe, Art] oder null (dann Grasbüschel)
function randPlaetze(sicht) {
  const plaetze = [];
  for (let i = Math.floor(sicht.x / 34); i <= (sicht.x + sicht.b) / 34; i++) {
    for (let j = Math.floor(sicht.y / 30); j * 30 < KARTE_H; j++) {
      const x = i * 34 + zufallBei(i, j, 5) * 34;
      const y = j * 30 + zufallBei(i, j, 6) * 30;
      const imKern = x > 0 && x < KARTE_B && y > 0;
      if (imKern || y > kuestenlinie(x) - 12 || y < sicht.y + 4) continue;
      if (y < 0 && Math.abs(x - 150) < 26) continue;                 // Oberlauf des Flusses
      if (imRechteck(x, y, [flughafenFlaeche()])) continue;
      const baum = zufallBei(i, j, 7) < 0.16 ? [x, y, 0.9 + zufallBei(i, j, 8) * 0.45, zufallBei(i, j, 9) < 0.45 ? "kiefer" : "laub"] : null;
      plaetze.push({ x: x, y: y, i: i, j: j, baum: baum });
    }
  }
  return plaetze;
}

// Bäume außerhalb des Kerns (für die Tiere, die ihnen ausweichen)
export function randBaeume(sicht) {
  return randPlaetze(sicht).filter(function (p) { return p.baum; }).map(function (p) { return p.baum; });
}

export function randLandSvg(sicht) {
  const gras = ["#7E9A4E", "#91AB5B", "#6B8743", "#A3B868"];
  let halme = "";
  const baeume = [];
  randPlaetze(sicht).forEach(function (p) {
    if (p.baum) {
      baeume.push(p.baum);
      return;
    }
    let d = "";
    for (let k = 0; k < 3; k++) {
      d += "M" + (p.x + k * 0.8).toFixed(1) + "," + p.y.toFixed(1) + " l" + ((k - 1) * 1.6).toFixed(1) + "," +
        (-(3 + zufallBei(p.i, p.j, 10 + k) * 2.5)).toFixed(1) + " ";
    }
    halme += '<path d="' + d + '" stroke="' + gras[Math.floor(zufallBei(p.i, p.j, 13) * gras.length)] + '"/>';
  });
  return '<g fill="none" stroke-linecap="round" stroke-width="0.8" opacity="0.8">' + halme + "</g>" +
    baeume.sort(function (a, b) { return a[1] - b[1]; }).map(function (b) { return baumSvg(b[0], b[1], b[2], b[3]); }).join("");
}

// Oberlauf des Flusses oberhalb des Kerns: führt vom Kartenrand zur Quelle des gezeichneten Flusses
export function flussOberlaufSvg(sicht, flussFarbe) {
  if (sicht.y > -6) return "";
  const start = flussGrund(0);
  const d0 = richtung(flussGrund(0.02), start);                       // zeigt flussaufwärts
  const punkte = [];
  for (let t = 0; start[1] + d0[1] * t > sicht.y - 12; t += 6) {
    const quer = 5 * Math.sin(t / 26) * Math.min(1, t / 30);
    punkte.push((start[0] + d0[0] * t - d0[1] * quer).toFixed(1) + "," + (start[1] + d0[1] * t + d0[0] * quer).toFixed(1));
  }
  const linie = function (farbe, breite, zusatz) {
    return '<polyline points="' + punkte.join(" ") + '" fill="none" stroke="' + farbe + '" stroke-width="' + breite +
      '" stroke-linecap="round" stroke-linejoin="round"' + (zusatz || "") + "/>";
  };
  return linie("#B9A97C", flussBreite(0) + 8, ' opacity="0.6" filter="url(#kaWeich)"') +
    linie("#9E8D62", flussBreite(0) + 2.8, ' opacity="0.45"') + linie(flussFarbe, flussBreite(0));
}

// Bäume, die nicht hinter einem Gebäude stehen (mit „Gewerbegebiet erweitern“ wächst der Ort)
export function baeume(z) {
  const gebaeude = ortFlaechen(z, 4);
  return BAEUME.filter(function (b) {
    return !gebaeude.some(function (f) {
      return b[0] + 8 * b[2] > f[0] && b[0] - 8 * b[2] < f[0] + f[2] && b[1] > f[1] && b[1] - 22 * b[2] < f[1] + f[3];
    });
  });
}

export function baeumeSvg(z) {
  return baeume(z).sort(function (a, b) { return a[1] - b[1]; }).map(function (b) {
    return baumSvg(b[0], b[1], b[2], b[3]);
  }).join("");
}

// Strandhafer auf der Dünenkante: kleine Büschel aus drei bis fünf Halmen (Farben wie im Titelbild).
// Hotels, Fabrik, Flughafen und Fluss bleiben frei.
export function strandhaferSvg() {
  const r = zufallsfolge(47);
  const farben = ["#A8A05E", "#8D8A4B", "#B4A86A", "#6E7442"];
  const frei = function (x, y) {
    if (x > 120 && x < 230) return false;                        // Fluss und Mündung
    if (x > 385 && x < 770 && y < 104) return false;             // Ort, Fabrik, Steg
    if (imRechteck(x, y, [flughafenFlaeche()])) return false;
    return true;
  };
  let s = '<g fill="none" stroke-linecap="round" opacity="0.85">';
  for (let i = 0; i < 70; i++) {
    const x = 6 + r() * (KARTE_B - 12);
    const naheKueste = r() < 0.75;
    const y = naheKueste ? kuestenlinie(x) - 1 - r() * 12 : 10 + r() * (kuestenlinie(x) - 30);
    if (!frei(x, y)) continue;
    const farbe = farben[Math.floor(r() * farben.length)];
    const halme = 3 + Math.floor(r() * 3);
    let d = "";
    for (let j = 0; j < halme; j++) {
      const neigung = (j - (halme - 1) / 2) * 2.2 + (r() - 0.3) * 1.8;
      const hoehe = 5 + r() * 4;
      d += "M" + (x + j * 0.7).toFixed(1) + "," + y.toFixed(1) + " q" + (neigung * 0.3).toFixed(1) + "," + (-hoehe * 0.6).toFixed(1) +
        " " + neigung.toFixed(1) + "," + (-hoehe).toFixed(1) + " ";
    }
    s += '<path d="' + d + '" stroke="' + farbe + '" stroke-width="0.9"/>';
  }
  return s + "</g>";
}
