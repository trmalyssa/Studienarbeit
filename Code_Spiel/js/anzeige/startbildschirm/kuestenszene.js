// ==========================================================
// STARTBILDSCHIRM: gezeichnete Küstenszene
// ==========================================================

import { zufallsfolge } from "../karte/sicht.js";

// ---------- Gezeichnete Küstenszene (Ersatz, solange keine Fotos vorhanden sind) ----------
// Position der Sonne in der Szene (Koordinaten der viewBox 1600 × 900)
const SONNE = { x: 150, y: 92 };

// Sonne mit Wolke davor. Liegt ÜBER der Abdunklung, damit sie hell leuchtet;
// die Lichtstrahlen bleiben in der Szene darunter und wirken dadurch dezent.
export function sonneSvg() {
  const sx = SONNE.x;
  const sy = SONNE.y;
  let s = '<svg viewBox="0 0 1600 900" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" focusable="false">';
  s += "<defs>" +
    '<radialGradient id="soGlanz" cx="' + sx + '" cy="' + sy + '" r="300" gradientUnits="userSpaceOnUse">' +
    '<stop offset="0" stop-color="#FFFDF4"/><stop offset="0.14" stop-color="#FFF6D6" stop-opacity="0.9"/>' +
    '<stop offset="0.4" stop-color="#FFE8AE" stop-opacity="0.28"/><stop offset="1" stop-color="#FFE8AE" stop-opacity="0"/></radialGradient>' +
    '<filter id="soWeich" x="-40%" y="-120%" width="180%" height="340%"><feGaussianBlur stdDeviation="18"/></filter>' +
    '<filter id="soKante" x="-40%" y="-120%" width="180%" height="340%"><feGaussianBlur stdDeviation="9"/></filter>' +
    "</defs>";
  s += '<circle cx="' + sx + '" cy="' + sy + '" r="300" fill="url(#soGlanz)"/>';
  s += '<circle cx="' + sx + '" cy="' + sy + '" r="34" fill="#FFFFFF"/>';
  // Wolke verdeckt die untere Hälfte der Sonne: dunklerer Körper, oben vom Licht gesäumt
  const wolke = [[-70, 46, 115, 32], [55, 40, 130, 36], [180, 58, 115, 30], [-175, 64, 95, 26], [20, 72, 165, 30]];
  s += '<g filter="url(#soWeich)" fill="#C9D8E6" opacity="0.95">';
  wolke.forEach(function (e) {
    s += '<ellipse cx="' + (sx + e[0]) + '" cy="' + (sy + e[1] + 8) + '" rx="' + e[2] + '" ry="' + e[3] + '"/>';
  });
  s += "</g>";
  s += '<g filter="url(#soKante)" fill="#FFF8E6" opacity="0.85">' +
    '<ellipse cx="' + (sx + 10) + '" cy="' + (sy + 22) + '" rx="105" ry="13"/>' +
    '<ellipse cx="' + (sx + 135) + '" cy="' + (sy + 34) + '" rx="70" ry="10"/>' +
    '<ellipse cx="' + (sx - 120) + '" cy="' + (sy + 44) + '" rx="55" ry="9"/></g>';
  s += "</svg>";
  return s;
}

// Himmel, Nordsee, Strand und Dünen mit Strandhafer, angelehnt an einen Blick von der Düne aufs Meer.
// Die Szene besteht aus mehreren Ebenen, damit nur das neu gezeichnet wird, was sich bewegt:
//   basis    = stehender Hintergrund (Himmel, Lichtstrahlen, Meer, Strand, Dünen), SVG mit Weichzeichner
//   wolken   = Wolkenband, zieht als Ganzes von links nach rechts (CSS-Transform, kaum Rechenlast)
//   meer     = Glitzern, Brandung und Möwen (Canvas)
//   windsack = kleines SVG, flattert per CSS
//   halme    = Strandhafer im Wind (Canvas)
export const UFER = "M0,700 C320,646 720,604 1110,584 C1310,574 1480,569 1600,567";

// Möwe als Silhouette: kurzer linker Flügel, langer, nach oben geschwungener rechter Flügel (Mitte = Körper)
export const VOGEL_PFAD = "M-62,-4 C-44,-20 -20,-16 -2,6 C14,-14 40,-34 66,-38 C44,-26 24,-8 8,14 " +
  "C3,19 -4,19 -8,13 C-22,-2 -42,-12 -62,-4 Z";

// Vögel am Himmel, links und rechts neben dem Titel: x, y, Größe, Dauer des Auf und Ab in s, Verzögerung in s
export const START_VOEGEL = [
  [190, 335, 0.5, 5.2, 0],
  [292, 292, 0.36, 4.4, -1.8],
  [1420, 272, 0.44, 5.8, -3.1]
];

// Windsack: eigenes kleines SVG (Mast bei x = 0, Mastspitze bei y = 0, Fuß bei y = 252).
// Steht rechts auf der Düne, siehe windsackPlatzieren().
export const WINDSACK_BOX = { x: -8, y: -6, breite: 232, hoehe: 264, mast: 252 };

// Oberkante der rechten Düne (zwei Bézierkurven aus der Szene)
export const DUENE_RECHTS = [
  [[540, 900], [760, 800], [990, 700], [1240, 662]],
  [[1240, 662], [1400, 640], [1520, 644], [1600, 654]]
];

export function kuestenSzene() {
  const r = zufallsfolge(23);
  const zahl1 = function (x) { return x.toFixed(1); };
  const svgKopf = function (breite, verhaeltnis) {
    return '<svg viewBox="0 0 ' + breite + ' 900" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="' +
      verhaeltnis + '" focusable="false">';
  };

  // ===== Ebene 1: stehender Hintergrund =====
  let s = svgKopf(1600, "xMidYMid slice");
  s += "<defs>" +
    '<linearGradient id="szHimmel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2F6EA8"/>' +
    '<stop offset="0.6" stop-color="#86B5D8"/><stop offset="1" stop-color="#D9E8EF"/></linearGradient>' +
    '<linearGradient id="szMeer" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1F4A6E"/>' +
    '<stop offset="1" stop-color="#3B7CA3"/></linearGradient>' +
    '<linearGradient id="szSand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E8DABA"/>' +
    '<stop offset="1" stop-color="#D6C296"/></linearGradient>' +
    '<linearGradient id="szDuene" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B8A477"/>' +
    '<stop offset="1" stop-color="#7F6F4E"/></linearGradient>' +
    "</defs>";

  // Himmel
  s += '<rect width="1600" height="522" fill="url(#szHimmel)"/>';

  // Sonne oben links, halb hinter einer Wolke, mit Lichtstrahlen nach rechts unten.
  // Die Strahlen liegen unterhalb des Winkels zum Titel, damit er gut lesbar bleibt.
  const sx = SONNE.x;
  const sy = SONNE.y;
  s += '<radialGradient id="szStrahl" cx="' + sx + '" cy="' + sy + '" r="1250" gradientUnits="userSpaceOnUse">' +
    '<stop offset="0" stop-color="#FFF8E4" stop-opacity="0.6"/><stop offset="0.4" stop-color="#FFF8E4" stop-opacity="0.18"/>' +
    '<stop offset="1" stop-color="#FFF8E4" stop-opacity="0"/></radialGradient>' +
    '<filter id="szStrahlWeich" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="7"/></filter>';
  s += '<g filter="url(#szStrahlWeich)" fill="url(#szStrahl)">';
  [[36, 2.2], [41, 4.5], [47, 1.6], [52, 3.6], [58, 2.6], [64, 5], [70, 2], [76, 3.4], [82, 1.8]].forEach(function (st) {
    const w1 = (st[0] - st[1] / 2) * Math.PI / 180;
    const w2 = (st[0] + st[1] / 2) * Math.PI / 180;
    const laenge = 1100 + r() * 400;
    s += '<path d="M' + sx + "," + sy + " L" + zahl1(sx + Math.cos(w1) * laenge) + "," + zahl1(sy + Math.sin(w1) * laenge) +
      " L" + zahl1(sx + Math.cos(w2) * laenge) + "," + zahl1(sy + Math.sin(w2) * laenge) + ' Z"/>';
  });
  s += "</g>";

  // Meer, Strand, ferner Brandungssaum und Dünen
  s += '<rect y="520" width="1600" height="380" fill="url(#szMeer)"/>';
  s += '<path d="' + UFER + ' L1600,900 L0,900 Z" fill="url(#szSand)"/>';
  s += '<path d="M0,684 C320,632 720,592 1110,574 C1310,565 1480,561 1600,559" fill="none" stroke="#FFFFFF" stroke-opacity="0.22" stroke-width="3"/>';
  s += '<path d="M540,900 C760,800 990,700 1240,662 C1400,640 1520,644 1600,654 L1600,900 Z" fill="url(#szDuene)"/>';
  s += '<path d="M0,830 C120,800 250,808 370,846 C430,866 470,884 490,900 L0,900 Z" fill="url(#szDuene)"/>';
  s += "</svg>";
  const basis = s;

  // ===== Ebene 2: Wolkenband =====
  // Das Band ist doppelt so breit wie der Bildschirm und enthält dieselben Wolken zweimal.
  // Es wandert um eine Bildschirmbreite nach rechts und springt dann unsichtbar zurück.
  // Die Wolken liegen über und unter dem Titel, damit er lesbar bleibt.
  const rw = zufallsfolge(41);
  const wolken = [
    // x, y, Größe, Deckkraft
    [250, 62, 0.62, 0.55], [1020, 48, 0.5, 0.5],
    [620, 405, 0.8, 0.78], [1340, 382, 0.9, 0.8], [130, 452, 0.55, 0.7], [960, 462, 0.62, 0.68]
  ].map(function (w) {
    const teile = [];
    for (let i = 0; i < 5; i++) {
      teile.push([(rw() - 0.5) * 240 * w[2], (rw() - 0.5) * 34 * w[2], (80 + rw() * 90) * w[2], (22 + rw() * 18) * w[2]]);
    }
    return { x: w[0], y: w[1], deckkraft: w[3], teile: teile };
  });
  let sw = svgKopf(3200, "none");
  sw += '<defs><filter id="szWolkeWeich" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="20"/></filter></defs>';
  [0, 1600].forEach(function (versatz) {
    wolken.forEach(function (w) {
      sw += '<g filter="url(#szWolkeWeich)" fill="#FFFFFF" opacity="' + w.deckkraft + '">';
      w.teile.forEach(function (t) {
        sw += '<ellipse cx="' + zahl1(versatz + w.x + t[0]) + '" cy="' + zahl1(w.y + t[1]) +
          '" rx="' + zahl1(t[2]) + '" ry="' + zahl1(t[3]) + '"/>';
      });
      sw += "</g>";
    });
  });
  sw += "</svg>";

  // ===== Ebene 3: bewegte Teile (werden auf zwei Canvas gezeichnet, siehe szeneZeichnen) =====
  // Viele bewegte SVG-Teile auf voller Bildschirmgröße wären zu langsam, weil das ganze SVG
  // bei jeder Bewegung neu gerastert wird. Hier werden nur die Daten vorbereitet.

  // Lichtreflexe auf dem Meer: drei Gruppen, die abwechselnd aufleuchten und leicht treiben
  const glitzer = [[], [], []];
  for (let i = 0; i < 46; i++) {
    const y = 528 + Math.pow(r(), 1.5) * 130;
    const x = r() * 1600;
    const l = 20 + r() * 90;
    glitzer[i % 3].push({ x: x, y: y, l: l, deckkraft: 0.08 + r() * 0.14 });
  }

  // Strandhafer: viele Halme, hinten kleiner, vorne größer.
  // Gespeichert werden Fußpunkt, Kontroll- und Endpunkt relativ zum Fuß, Farbe, Breite und Windverhalten.
  const rh = zufallsfolge(57);
  const kammRechts = function (x) {
    return x >= 1240 ? 662 : 662 + 238 * Math.pow((1240 - x) / 700, 1.6);
  };
  const kammLinks = function (x) {
    return 800 + 100 * Math.pow(Math.abs(x - 190) / 300, 1.8);
  };
  const halme = [];
  for (let i = 0; i < 520; i++) {
    const links = i < 90;
    const x = links ? r() * 480 : 600 + r() * 1000;
    const kamm = links ? kammLinks(x) : kammRechts(x);
    if (kamm >= 895) continue;
    const y = kamm + 4 + Math.pow(r(), 1.4) * (900 - kamm);
    halme.push({ x: x, y: y });
  }
  halme.sort(function (a, b) { return a.y - b.y; });
  const farben = ["#A8A05E", "#8D8A4B", "#C3B67C", "#6E7442", "#B4A86A"];
  const halmDaten = halme.map(function (h) {
    const tiefe = (h.y - 640) / 260;                     // 0 = hinten, 1 = vorne
    const hoehe = (40 + r() * 80) * (0.6 + tiefe * 1.1);
    const neigung = (r() - 0.35) * hoehe * 0.55;
    return {
      x: h.x, y: h.y,
      qx: neigung * 0.25, qy: -hoehe * 0.6,              // Kontrollpunkt relativ zum Fuß
      ex: neigung, ey: -hoehe,                           // Spitze relativ zum Fuß
      farbe: farben[Math.floor(r() * farben.length)],
      breite: 1.4 + tiefe * 2.2,
      versatz: (h.x / 1600) * 1.6 + rh() * 0.7,          // s; die Böe erreicht rechte Halme später
      ausschlag: 2.5 + rh() * 3                          // Grad nach rechts
    };
  });

  const windsack = '<svg viewBox="' + WINDSACK_BOX.x + " " + WINDSACK_BOX.y + " " + WINDSACK_BOX.breite + " " +
    WINDSACK_BOX.hoehe + '" xmlns="http://www.w3.org/2000/svg" focusable="false">' +
    windsackSvg(0, WINDSACK_BOX.mast, 0) + "</svg>";

  return { basis: basis, wolken: sw, windsack: windsack, glitzer: glitzer, halme: halmDaten };
}

// Rot-weißer Windsack an einem Mast. Der Wind weht von links, der Sack zeigt nach rechts.
// Er besteht aus drei ineinander gesteckten Teilen, die leicht versetzt flattern.
function windsackSvg(mastX, boden, oben) {
  const zahl1 = function (x) { return x.toFixed(1); };
  const holz = "#4E3B3B";
  const oeffnungX = mastX + 34;                          // Mitte des Rings
  const oeffnungY = oben + 34;
  const laenge = 176;
  const h0 = 31;                                         // halbe Höhe an der Öffnung
  const mitte = function (t) { return oeffnungY + 12 * t * t; };            // Mittellinie hängt zur Spitze leicht durch
  const halb = function (t) { return h0 * (1 - 0.52 * t); };
  const xBei = function (t) { return oeffnungX + laenge * t; };
  const grenzen = [0, 0.2, 0.4, 0.6, 0.8, 1];
  const farben = ["#E0504D", "#FBE3E1", "#E0504D", "#FBE3E1", "#E0504D"];

  const segment = function (i) {
    const t1 = grenzen[i];
    const t2 = grenzen[i + 1] + (i < 4 ? 0.006 : 0);      // minimal überlappen, damit keine Fugen entstehen
    const tm = (t1 + t2) / 2;
    const ausbeulung = 2.5;
    let p = '<path d="M' + zahl1(xBei(t1)) + "," + zahl1(mitte(t1) - halb(t1)) +
      " Q" + zahl1(xBei(tm)) + "," + zahl1(mitte(tm) - halb(tm) - ausbeulung) + " " + zahl1(xBei(t2)) + "," + zahl1(mitte(t2) - halb(t2)) +
      " L" + zahl1(xBei(t2)) + "," + zahl1(mitte(t2) + halb(t2)) +
      " Q" + zahl1(xBei(tm)) + "," + zahl1(mitte(tm) + halb(tm) + ausbeulung) + " " + zahl1(xBei(t1)) + "," + zahl1(mitte(t1) + halb(t1)) +
      ' Z" fill="' + farben[i] + '"/>';
    // Schatten an der Unterseite
    p += '<path d="M' + zahl1(xBei(t1)) + "," + zahl1(mitte(t1) + halb(t1) * 0.35) +
      " L" + zahl1(xBei(t2)) + "," + zahl1(mitte(t2) + halb(t2) * 0.35) +
      " L" + zahl1(xBei(t2)) + "," + zahl1(mitte(t2) + halb(t2)) +
      " Q" + zahl1(xBei(tm)) + "," + zahl1(mitte(tm) + halb(tm) + ausbeulung) + " " + zahl1(xBei(t1)) + "," + zahl1(mitte(t1) + halb(t1)) +
      ' Z" fill="#6B1E1C" fill-opacity="0.16"/>';
    // Glanzlicht auf den hinteren Segmenten
    if (i >= 2) {
      const a = t1 + (t2 - t1) * 0.25;
      const b = t1 + (t2 - t1) * 0.7;
      p += '<path d="M' + zahl1(xBei(a)) + "," + zahl1(mitte(a) + halb(a) * 0.12) + " L" + zahl1(xBei(b)) + "," +
        zahl1(mitte(b) + halb(b) * 0.02) + '" stroke="#FFFFFF" stroke-opacity="' + (i % 2 ? 0.9 : 0.4) +
        '" stroke-width="3" stroke-linecap="round"/>';
    }
    return p;
  };

  // Ein flatterndes Teil dreht sich um seinen Anfangspunkt
  const teilAuf = function (t, verzoegerung, von, bis) {
    return '<g class="windsack-teil" style="transform-origin:' + zahl1(xBei(t)) + "px " + zahl1(mitte(t)) + "px;animation-delay:" +
      verzoegerung + "s;--von:" + von + "deg;--bis:" + bis + 'deg">';
  };

  let s = '<g class="windsack">';
  // Mast
  s += '<line x1="' + mastX + '" y1="' + boden + '" x2="' + mastX + '" y2="' + (oben + 4) +
    '" stroke="' + holz + '" stroke-width="7" stroke-linecap="round"/>';
  // Drei Streben vom Mast zum Ring
  s += '<path d="M' + mastX + "," + oeffnungY + " L" + (oeffnungX + 2) + "," + (oeffnungY - h0 + 1) +
    " M" + mastX + "," + oeffnungY + " L" + (oeffnungX + 6) + "," + oeffnungY +
    " M" + mastX + "," + oeffnungY + " L" + (oeffnungX + 2) + "," + (oeffnungY + h0 - 1) +
    '" fill="none" stroke="' + holz + '" stroke-width="3.5" stroke-linecap="round"/>';
  // Sack: Öffnung mit zwei Segmenten, darin die Mitte, darin die Spitze
  s += teilAuf(0, 0, -3, 2.5);
  s += segment(0) + segment(1);
  s += teilAuf(0.4, -0.25, -3.5, 4);
  s += segment(2);
  s += teilAuf(0.6, -0.5, -5, 6);
  s += segment(3) + segment(4);
  s += "</g></g>";
  // Ring an der Öffnung
  s += '<ellipse cx="' + oeffnungX + '" cy="' + oeffnungY + '" rx="6.5" ry="' + h0 + '" fill="#A93A37"/>';
  s += "</g></g>";
  return s;
}
