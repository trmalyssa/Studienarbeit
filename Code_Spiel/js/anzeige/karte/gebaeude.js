// ==========================================================
// SEEKARTE: Gebäude in Schrägansicht
// ==========================================================

import { animStil } from "./sicht.js";

// ---------- Gebäude in Schrägansicht ----------
// Die Karte wird von Süden (vom Meer aus) schräg von oben betrachtet. Deshalb sieht man bei jedem
// Gebäude die Vorderseite, das Dach von oben und die rechte Seitenwand; die Tiefe läuft nach oben
// und etwas nach rechts. Die Sonne steht links oben wie im Titelbild: Dachflächen hell,
// Vorderseite mittel, rechte Seite im Schatten. Statt schwarzer Umrisse nur weiche, dunklere Kanten.
const SCHRAEG = { x: 0.3, y: -0.52 };
const BAU_KANTE = ' stroke="#4E4538" stroke-opacity="0.4" stroke-width="0.6" stroke-linejoin="round"';

export function schraeg(t) {
  return { x: t * SCHRAEG.x, y: t * SCHRAEG.y };
}

export function vieleck(punkte) {
  return "M" + punkte.map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" L") + " Z";
}

// Quader: Vorderseite von x bis x + b und von oben bis oben + h, Tiefe t
export function quaderSvg(x, oben, b, h, t, farben) {
  const d = schraeg(t);
  const unten = oben + h;
  return '<path d="' + vieleck([[x + b, oben], [x + b + d.x, oben + d.y], [x + b + d.x, unten + d.y], [x + b, unten]]) +
    '" fill="' + farben.seite + '"' + BAU_KANTE + "/>" +
    '<path d="' + vieleck([[x, oben], [x + d.x, oben + d.y], [x + b + d.x, oben + d.y], [x + b, oben]]) +
    '" fill="' + farben.dach + '"' + BAU_KANTE + "/>" +
    '<rect x="' + x.toFixed(1) + '" y="' + oben.toFixed(1) + '" width="' + b + '" height="' + h + '" fill="' + farben.front + '"' + BAU_KANTE + "/>";
}

// Fenster auf der Vorderseite: Glas mit Lichtkante oben links und Sims
function fensterSvg(x, y, b, h) {
  return '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + b + '" height="' + h + '" fill="url(#kaGlas)" stroke="#6F8796" stroke-opacity="0.6" stroke-width="0.4"/>' +
    '<path d="M' + (x + 0.6).toFixed(1) + "," + (y + h - 0.7).toFixed(1) + " V" + (y + 0.6).toFixed(1) + " H" + (x + b * 0.55).toFixed(1) +
    '" fill="none" stroke="#FFFFFF" stroke-opacity="0.7" stroke-width="0.5"/>' +
    '<path d="M' + (x - 0.4).toFixed(1) + "," + (y + h + 0.3).toFixed(1) + " H" + (x + b + 0.4).toFixed(1) + '" stroke="#B9AB8F" stroke-width="0.6"/>';
}

// Fenster auf der rechten Seitenwand (Parallelogramm in Tiefenrichtung)
function seitenFensterSvg(xWand, y, t0, t1, h) {
  const a = schraeg(t0);
  const e = schraeg(t1);
  return '<path d="' + vieleck([[xWand + a.x, y + a.y], [xWand + e.x, y + e.y], [xWand + e.x, y + e.y + h], [xWand + a.x, y + a.y + h]]) +
    '" fill="#8FAFC2" opacity="0.85"/>';
}

// Maße einer Fabrik. x, y, b, h beschreiben die Grundfläche wie früher (Unterkante y + h bleibt),
// damit Müll, Personen und Mülleimer weiter frei stehen.
function fabrikMasse(x, y, b, h) {
  const hv = Math.round(h * 0.72);                 // sichtbare Höhe der Vorderseite
  const oben = y + h - hv;
  const t = Math.round(h * 0.75);
  const d = schraeg(t);
  const kr = Math.max(2.6, b * 0.055);             // Radius des Schornsteins
  const kx = x + b * 0.8 + d.x * 0.55;             // steht hinten rechts auf dem Dach
  const kFuss = oben + d.y * 0.55 - 3;
  return { hv: hv, oben: oben, t: t, d: d, kr: kr, kx: kx, kFuss: kFuss, kSpitze: kFuss - (h + 2) };
}

// Oberkante des Schornsteins einer Fabrik (für den Rauch)
export function schornsteinSpitze(x, y, b, h) {
  const m = fabrikMasse(x, y, b, h);
  return { x: m.kx, y: m.kSpitze };
}

// Rauchwolken: steigen aus dem Schornstein, treiben mit dem Wind nach rechts, wachsen und verblassen
export function rauchSvg(spitze, groesse, versatz) {
  const wolken = 5;
  const dauer = 6.5;
  let s = '<g filter="url(#kaRauchWeich)">';
  for (let i = 0; i < wolken; i++) {
    const zx = (30 + i * 3) * groesse;               // Wind von links: Rauch zieht flach nach rechts
    const zy = -(9 + (i % 2) * 3) * groesse;
    s += '<circle class="ka-rauch" cx="' + spitze.x.toFixed(1) + '" cy="' + (spitze.y + 1).toFixed(1) + '" r="' + (5.2 * groesse).toFixed(1) +
      '" fill="' + (i % 2 ? "#8F9BA4" : "#7A8791") + '" style="--zx:' + zx.toFixed(1) + "px;--zy:" + zy.toFixed(1) + "px;" +
      animStil(dauer, versatz + i * dauer / wolken) + '"/>';
  }
  return s + "</g>";
}

// Großes Hotel: Flachdach mit Dachaufbau und Fahne, Schild „Hotel“, drei Fensterreihen mit Balkonen,
// Eingang mit Vordach. x = linke Kante der Vorderseite, unten = Unterkante (Boden).
const HOTEL_MASSE = { b: 46, h: 32, t: 18 };

export function hotelGrossSvg(x, unten) {
  const b = HOTEL_MASSE.b;
  const h = HOTEL_MASSE.h;
  const t = HOTEL_MASSE.t;
  const oben = unten - h;
  let s = quaderSvg(x, oben, b, h, t, { front: "url(#kaWandHell)", seite: "#D8CCB3", dach: "#EEE9DE" });
  // Dachfläche mit Attika (heller Rand)
  const dachPunkt = function (k, dx) {
    const p = schraeg(t * k);
    return [x + dx + p.x, oben + p.y];
  };
  s += '<path d="' + vieleck([dachPunkt(0.12, 1.6), dachPunkt(0.88, 1.6), dachPunkt(0.88, b - 1.6), dachPunkt(0.12, b - 1.6)]) + '" fill="#DAD3C4"/>';
  // Dachaufbau
  const aufbau = schraeg(t * 0.3);
  s += quaderSvg(x + 6 + aufbau.x, oben + aufbau.y - 4, 11, 4, t * 0.4, { front: "#E6DDCB", seite: "#C9BC9F", dach: "#F4F0E7" });
  // Fahne hinten rechts auf dem Dach
  const f = schraeg(t * 0.7);
  const fx = x + b - 5 + f.x;
  const fy = oben + f.y;
  s += '<line x1="' + fx.toFixed(1) + '" y1="' + fy.toFixed(1) + '" x2="' + fx.toFixed(1) + '" y2="' + (fy - 12).toFixed(1) +
    '" stroke="#5E5A52" stroke-width="0.9"/>' +
    '<path d="M' + fx.toFixed(1) + "," + (fy - 12).toFixed(1) + " q3.6,-0.7 7.2,1.7 q-3.6,1 -7.2,2.2 Z\" fill=\"#E2A92B\"/>";
  // Schild
  s += '<rect x="' + (x + 6) + '" y="' + (oben + 2.4) + '" width="' + (b - 12) + '" height="8" rx="1.2" fill="#1D4F8C"/>' +
    '<text x="' + (x + b / 2) + '" y="' + (oben + 8.6) + '" text-anchor="middle" font-size="7" font-weight="700" ' +
    'letter-spacing="0.5" fill="#ffffff">Hotel</text>';
  // Fenster: drei Reihen à fünf mit Balkonbrüstung, dazu Fenster auf der Seitenwand
  for (let reihe = 0; reihe < 3; reihe++) {
    const fy2 = oben + 13 + reihe * 5.6;
    for (let spalte = 0; spalte < 5; spalte++) s += fensterSvg(x + 3.6 + spalte * 8.3, fy2, 5, 3.4);
    s += '<rect x="' + (x + 2.4) + '" y="' + (fy2 + 3.2).toFixed(1) + '" width="' + (b - 4.8) + '" height="1" fill="#FFFFFF" opacity="0.75"/>';
    s += seitenFensterSvg(x + b, fy2, t * 0.16, t * 0.4, 3.2) + seitenFensterSvg(x + b, fy2, t * 0.58, t * 0.82, 3.2);
  }
  // Eingang mit Vordach
  s += '<rect x="' + (x + b / 2 - 3.2) + '" y="' + (unten - 5) + '" width="6.4" height="5" fill="#3D4F5E"/>' +
    '<path d="' + vieleck([[x + b / 2 - 6, unten - 5.8], [x + b / 2 + 6, unten - 5.8], [x + b / 2 + 6.8, unten - 7.4], [x + b / 2 - 5.2, unten - 7.4]]) +
    '" fill="#2F64A0"/>' +
    '<rect x="' + (x + b / 2 - 6) + '" y="' + (unten - 5.8) + '" width="12" height="1" fill="#1D4F8C"/>';
  return s;
}

// Strandkiosk: kleine Holzbude mit Pultdach, Schild „KIOSK“ auf dem Dach, rot-weiß gestreifte Markise
// über der Verkaufsklappe, Tresen mit Getränken, Eis-Aufsteller davor.
// x = linke Kante der Vorderseite, unten = Unterkante (Boden).
const KIOSK_MASSE = { b: 22, h: 12, t: 10 };

export function kioskSvg(x, unten) {
  const b = KIOSK_MASSE.b;
  const h = KIOSK_MASSE.h;
  const t = KIOSK_MASSE.t;
  const oben = unten - h;
  const d = schraeg(t);
  let s = quaderSvg(x, oben, b, h, t, { front: "url(#kaHolz)", seite: "#A9805A", dach: "#5E7F8F" });
  // senkrechte Bretterfugen
  let fugen = "";
  for (let fx = x + 3; fx < x + b; fx += 3) fugen += "M" + fx + "," + (oben + 0.4) + " V" + (unten - 0.4) + " ";
  s += '<path d="' + fugen + '" stroke="#8A6440" stroke-opacity="0.35" stroke-width="0.4"/>';
  // Verkaufsklappe mit Tresen und Getränken
  s += '<rect x="' + (x + 3) + '" y="' + (oben + 3.4) + '" width="' + (b - 6) + '" height="5" fill="#4A3A2C"/>' +
    '<rect x="' + (x + 2.4) + '" y="' + (oben + 8.2) + '" width="' + (b - 4.8) + '" height="1.3" fill="#E9D7B4"/>';
  [[4.4, "#E8662A"], [6.4, "#6FA8CB"], [8.4, "#2E8B57"], [13.6, "#E2A92B"], [15.6, "#C8382E"]].forEach(function (g) {
    s += '<rect x="' + (x + g[0]) + '" y="' + (oben + 6.4) + '" width="1.2" height="1.8" rx="0.3" fill="' + g[1] + '"/>';
  });
  // Markise: rot-weiß gestreift, steht schräg nach vorne heraus
  const markise = [[x - 1, oben + 4.6], [x + b + 1, oben + 4.6], [x + b, oben + 0.6], [x, oben + 0.6]];
  s += '<path d="' + vieleck(markise) + '" fill="#FFFFFF"' + BAU_KANTE + "/>";
  let streifen = "";
  for (let i = 0; i < 6; i++) {
    const a = (b + 2) / 6;
    if (i % 2) continue;
    streifen += vieleck([[x - 1 + i * a, oben + 4.6], [x - 1 + (i + 1) * a, oben + 4.6],
      [x + (i + 1) * b / 6, oben + 0.6], [x + i * b / 6, oben + 0.6]]) + " ";
  }
  s += '<path d="' + streifen + '" fill="#D9473C"/>';
  let zacken = "M" + (x - 1) + "," + (oben + 4.6);
  for (let i = 0; i < 6; i++) {
    const a = (b + 2) / 6;
    zacken += " q" + (a / 2).toFixed(2) + ",2 " + a.toFixed(2) + ",0";
  }
  s += '<path d="' + zacken + '" fill="#D9473C" stroke="#9E2E26" stroke-opacity="0.5" stroke-width="0.4"/>';
  // Schild „KIOSK“ auf dem Dach (steht in der Mitte der Dachfläche)
  const m = schraeg(t * 0.45);
  const sx = x + 1.5 + m.x;
  const sy = oben + m.y - 7.6;
  s += '<path d="M' + (sx + 3) + "," + (sy + 7.6) + " V" + (sy + 6) + " M" + (sx + b - 6) + "," + (sy + 7.6) + " V" + (sy + 6) +
    '" stroke="#5E5A52" stroke-width="0.8"/>';
  s += '<rect x="' + sx.toFixed(1) + '" y="' + sy.toFixed(1) + '" width="' + (b - 3) + '" height="6.4" rx="1.2" fill="#E2A92B" stroke="#9A6E14" stroke-opacity="0.6" stroke-width="0.5"/>' +
    '<text x="' + (sx + (b - 3) / 2).toFixed(1) + '" y="' + (sy + 5).toFixed(1) + '" text-anchor="middle" font-size="5.2" font-weight="700" ' +
    'letter-spacing="0.5" fill="#12304A">KIOSK</text>';
  // Eis-Aufsteller rechts vor der Bude
  const ax = x + b + d.x * 0.2 + 3;
  s += '<path d="M' + (ax - 2) + "," + unten + " L" + ax + "," + (unten - 6.4) + " L" + (ax + 2) + "," + unten + '" fill="none" stroke="#5E5A52" stroke-width="0.6"/>' +
    '<rect x="' + (ax - 2.2) + '" y="' + (unten - 7.4) + '" width="4.4" height="4.6" rx="0.6" fill="#FFFFFF" stroke="#6C7880" stroke-opacity="0.6" stroke-width="0.4"/>' +
    '<path d="M' + (ax - 0.9) + "," + (unten - 5.4) + " L" + ax + "," + (unten - 3.2) + " L" + (ax + 0.9) + "," + (unten - 5.4) + ' Z" fill="#D9A55A"/>' +
    '<circle cx="' + ax + '" cy="' + (unten - 5.9) + '" r="1" fill="#F2A7B8"/>';
  return s;
}

// Kleines Gästehaus: Satteldach (First parallel zur Vorderseite), Giebel an der rechten Seite,
// zwei Fenster und Tür. x, y = linke obere Ecke der früheren Vorderansicht (18 × 13), Unterkante bleibt.
export function hotelKleinSvg(x, y) {
  const b = 18;
  const h = 10;
  const t = 12;
  const giebel = 6.5;
  const oben = y + 13 - h;
  const unten = oben + h;
  const d = schraeg(t);
  const m = schraeg(t / 2);
  // rechte Seitenwand mit Giebeldreieck
  let s = '<path d="' + vieleck([[x + b, unten], [x + b, oben], [x + b + m.x, oben + m.y - giebel], [x + b + d.x, oben + d.y],
    [x + b + d.x, unten + d.y]]) + '" fill="#D8CCB3"' + BAU_KANTE + "/>";
  s += seitenFensterSvg(x + b, oben + 2.2, t * 0.32, t * 0.62, 3);
  // Vorderseite
  s += '<rect x="' + x + '" y="' + oben + '" width="' + b + '" height="' + h + '" fill="url(#kaWandHell)"' + BAU_KANTE + "/>";
  s += fensterSvg(x + 2.4, oben + 2.2, 3.8, 3.4) + fensterSvg(x + 11.8, oben + 2.2, 3.8, 3.4);
  s += '<rect x="' + (x + 7.4) + '" y="' + (unten - 5.2) + '" width="3.2" height="5.2" fill="#7A5A3A"/>';
  // Dachfläche zum Betrachter, steht an den Seiten etwas über; Ziegelreihen und heller First
  const traufe = [[x - 1.4, oben + 0.6], [x + b + 1.4, oben + 0.6]];
  const first = [[x - 1.4 + m.x, oben + m.y - giebel], [x + b + 1.4 + m.x, oben + m.y - giebel]];
  s += '<path d="' + vieleck([traufe[0], first[0], first[1], traufe[1]]) + '" fill="url(#kaZiegel)"' + BAU_KANTE + "/>";
  let reihen = "";
  for (let k = 1; k < 4; k++) {
    const a = k / 4;
    const ya = traufe[0][1] + (first[0][1] - traufe[0][1]) * a;
    const xa = traufe[0][0] + (first[0][0] - traufe[0][0]) * a;
    reihen += "M" + xa.toFixed(1) + "," + ya.toFixed(1) + " h" + (b + 2.8) + " ";
  }
  s += '<path d="' + reihen + '" stroke="#7E3F27" stroke-opacity="0.28" stroke-width="0.5"/>';
  s += '<path d="M' + first[0][0].toFixed(1) + "," + first[0][1].toFixed(1) + " H" + first[1][0].toFixed(1) +
    '" stroke="#E6A386" stroke-width="0.8" stroke-linecap="round"/>';
  // kleiner Schornstein auf dem Dach
  s += quaderSvg(x + 12.5 + m.x * 0.6, oben + m.y * 0.6 - giebel * 0.75 - 2, 2.2, 3, 2, { front: "#B0634A", seite: "#8F4A35", dach: "#C77A60" });
  return s;
}

// Schild „Brutgebiet“: auf der Spitze stehendes Dreieck mit grünem Rand, Vogel auf dem Nest
export function brutSchildSvg(x, boden, tinte) {
  const spitze = boden - 6;
  const oben = spitze - 15;
  let s = '<line x1="' + x + '" y1="' + boden + '" x2="' + x + '" y2="' + spitze + '" stroke="' + tinte + '" stroke-width="1.5"/>';
  s += '<path d="M' + (x - 9.5) + "," + oben + " L" + (x + 9.5) + "," + oben + " L" + x + "," + spitze + ' Z" ' +
    'fill="#ffffff" stroke="#2E8B57" stroke-width="2.2" stroke-linejoin="round"/>';
  // Nest
  s += '<path d="M' + (x - 4) + "," + (oben + 6.3) + " Q" + x + "," + (oben + 9.4) + " " + (x + 4) + "," + (oben + 6.3) + ' Z" fill="' + tinte + '"/>';
  // Vogel: Körper, Hals, Kopf, Schnabel
  s += '<ellipse cx="' + (x - 0.6) + '" cy="' + (oben + 5) + '" rx="3" ry="1.7" fill="#ffffff" stroke="' + tinte + '" stroke-width="0.7"/>' +
    '<path d="M' + (x + 1.6) + "," + (oben + 4.2) + " L" + (x + 2.3) + "," + (oben + 1.6) + '" stroke="' + tinte + '" stroke-width="0.9"/>' +
    '<circle cx="' + (x + 2.6) + '" cy="' + (oben + 1.4) + '" r="1.1" fill="' + tinte + '"/>' +
    '<path d="M' + (x + 3.5) + "," + (oben + 1.3) + " l1.5,0.3 l-1.5,0.4 Z\" fill=\"#E2A92B\"/>";
  return s;
}

// Schild „Meeresschutzgebiet“ auf einem Pfahl im Wasser (Vorbild: Schild an deutschen Küsten): auf der Spitze stehendes
// Dreieck mit blauem Rand, oben die Schrift, darunter ein springender Schweinswal. boden = Wasserlinie am Pfahl.
const SCHWEINSWAL = "M100 22 C100 14 94 8 85 7 C76 6 67 8 60 11 L56 2 C54.5 6 53 10 51 14 C42 19 33 28 28 38 " +
  "C24 46 21 54 19 60 L9 62 C13 63 16 67 17 74 C19 69 21 66 25 63 C28 56 32 49 38 43 C47 36 57 33 67 33 L64 44 " +
  "C68 42 72 38 75 32 C85 31 94 28 100 24 Z";

export function meeresSchildSvg(x, boden, tinte) {
  const hw = 20, ht = 34, rand = 2.6;          // halbe Breite und Höhe des Dreiecks (Mitte des Rands), Randbreite
  const oben = boden - 9 - rand * 2 - ht;
  const d = "M" + (x - hw) + "," + oben + " L" + (x + hw) + "," + oben + " L" + x + "," + (oben + ht) + " Z";
  // Pfahl mit Wellenring
  let s = '<ellipse cx="' + x + '" cy="' + boden + '" rx="4" ry="1.3" fill="none" stroke="#FFFFFF" stroke-opacity="0.7" stroke-width="0.8"/>' +
    '<rect x="' + (x - 1.3) + '" y="' + (oben + ht - 4) + '" width="2.6" height="' + (boden - oben - ht + 4) +
    '" rx="0.6" fill="#6B5A44" stroke="' + tinte + '" stroke-width="0.5"/>';
  // Dreieck: grauer Außenrand, weißer Rand, blauer Rand, weiße Fläche
  [["#7D8A93", rand * 2 + 3], ["#FFFFFF", rand * 2 + 2.2], ["#1F7FC1", rand * 2]].forEach(function (r) {
    s += '<path d="' + d + '" fill="#FFFFFF" stroke="' + r[0] + '" stroke-width="' + r[1] + '" stroke-linejoin="round"/>';
  });
  s += '<text x="' + x + '" y="' + (oben + rand + 4.2) + '" text-anchor="middle" font-size="3.1" font-weight="700" ' +
    'font-family="Barlow Semi Condensed, Barlow, sans-serif" fill="#141414">Meeresschutzgebiet</text>' +
    '<path transform="translate(' + (x - 10.8) + "," + (oben + rand + 4.6) + ') scale(0.21)" fill="#141414" d="' + SCHWEINSWAL + '"/>';
  return s;
}

// Fabrik: Halle mit Sheddach (Zacken laufen von vorne nach hinten), Oberlichter, Schornstein hinten
// rechts auf dem Dach, Fensterband, Rolltor und Schild. x, y, b, h = Grundfläche wie früher,
// zacken = Zahl der Dachzacken, schrift = Schriftgröße des Schilds
export function fabrikSvg(x, y, b, h, zacken, schrift) {
  const m = fabrikMasse(x, y, b, h);
  const d = m.d;
  const oben = m.oben;
  const unten = y + h;
  // rechte Seitenwand
  let s = '<path d="' + vieleck([[x + b, oben], [x + b + d.x, oben + d.y], [x + b + d.x, unten + d.y], [x + b, unten]]) +
    '" fill="#8F999F"' + BAU_KANTE + "/>";
  // Sheddach: schräge Dachflächen, am First ein Streifen Oberlicht
  const zahn = b / zacken;
  const zh = 6;
  for (let i = 0; i < zacken; i++) {
    const x0 = x + i * zahn;
    const x1 = x0 + zahn;
    s += '<path d="' + vieleck([[x0, oben - zh], [x1, oben], [x1 + d.x, oben + d.y], [x0 + d.x, oben - zh + d.y]]) +
      '" fill="url(#kaShed)"' + BAU_KANTE + "/>";
    s += '<path d="M' + (x0 + 0.8).toFixed(1) + "," + (oben - zh + 0.9).toFixed(1) + " l" + d.x.toFixed(1) + "," + d.y.toFixed(1) +
      '" stroke="#D6E8F2" stroke-width="1.3" stroke-linecap="round"/>';
    s += '<path d="' + vieleck([[x0, oben], [x0, oben - zh], [x1, oben]]) + '" fill="#B9C1C6"' + BAU_KANTE + "/>";
  }
  // Vorderseite
  s += '<rect x="' + x + '" y="' + oben + '" width="' + b + '" height="' + m.hv + '" fill="url(#kaWandGrau)"' + BAU_KANTE + "/>";
  // Rolltor rechts, Schild und Fensterband links davon
  const tor = Math.round(m.hv * 0.45);
  const torX = x + b - tor - 4;
  const sh = schrift + 1.6;
  s += '<rect x="' + (x + 5) + '" y="' + (oben + 2.4) + '" width="' + (torX - x - 8) + '" height="' + sh.toFixed(1) + '" rx="1" fill="#FBFAF6" stroke="#6C7880" stroke-width="0.5"/>' +
    '<text x="' + (x + 5 + (torX - x - 8) / 2).toFixed(1) + '" y="' + (oben + 2.4 + sh * 0.78).toFixed(1) + '" text-anchor="middle" font-size="' + schrift +
    '" font-weight="700" letter-spacing="0.5" fill="#2E4352">FABRIK</text>';
  const fy = Math.max(oben + 2.4 + sh + 1.4, unten - 8.5);
  const fh = Math.min(4.6, unten - fy - 2);
  for (let fx = x + 4; fx + 5 <= torX - 2; fx += 7) s += fensterSvg(fx, fy, 5, fh);
  s += '<rect x="' + torX + '" y="' + (unten - tor) + '" width="' + tor + '" height="' + tor + '" fill="#7C878F"' + BAU_KANTE + "/>";
  let lamellen = "";
  for (let i = 1; i < 5; i++) lamellen += "M" + torX + "," + (unten - tor + i * tor / 5).toFixed(1) + " h" + tor + " ";
  s += '<path d="' + lamellen + '" stroke="#5F6A72" stroke-width="0.4"/>';
  // Schornstein: Zylinder mit Licht von links, zwei dunkle Ringe, Öffnung oben
  const kl = m.kx - m.kr;
  s += '<rect x="' + kl.toFixed(1) + '" y="' + m.kSpitze.toFixed(1) + '" width="' + (2 * m.kr).toFixed(1) + '" height="' + (m.kFuss - m.kSpitze).toFixed(1) +
    '" fill="url(#kaZylinder)"/>';
  [0.18, 0.34].forEach(function (a) {
    const ry = m.kSpitze + (m.kFuss - m.kSpitze) * a;
    s += '<rect x="' + kl.toFixed(1) + '" y="' + ry.toFixed(1) + '" width="' + (2 * m.kr).toFixed(1) + '" height="2.2" fill="#5C666E" opacity="0.8"/>';
  });
  s += '<ellipse cx="' + m.kx.toFixed(1) + '" cy="' + m.kFuss.toFixed(1) + '" rx="' + m.kr.toFixed(1) + '" ry="' + (m.kr * 0.45).toFixed(1) + '" fill="#8C979E"/>' +
    '<ellipse cx="' + m.kx.toFixed(1) + '" cy="' + m.kSpitze.toFixed(1) + '" rx="' + m.kr.toFixed(1) + '" ry="' + (m.kr * 0.45).toFixed(1) +
    '" fill="#3E474E" stroke="#9AA4AC" stroke-width="0.6"/>';
  return s;
}
