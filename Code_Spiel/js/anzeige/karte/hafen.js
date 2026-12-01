// ==========================================================
// SEEKARTE: Hafen, Schiffe, Mülleimer und Windräder
// ==========================================================

import { animStil } from "./sicht.js";

// ---------- Hafen, Schiffe und Mülleimer ----------
// Flache Grafiken mit dünnem Tintenrand wie Hotels und Fabrik; Farben aus dem Spiel:
// Tinte, Rot (Rumpf unten), Blau (Rumpf), Creme (Aufbauten), Orange (Winde), Holz (Steg).
const HAFEN_FARBEN = {
  creme: "#FBF1DC",
  rumpf: "#2F5F86",
  rumpfHell: "#4C7FA8",
  unterwasser: "#C8382E",
  fenster: "#9CC7E0",
  mast: "#F1E2C4",
  takel: "#8E6E5A",
  holz: "#CDB68A",
  holzFuge: "#A68C5E",
  pfahl: "#8C7350",
  pfahlKopf: "#B39B6E",
  eimer: "#3E6E8C",
  eimerDeckel: "#2B526E"
};

// Fischkutter in Seitenansicht, Bug rechts. (x, y) = Mitte auf der Wasserlinie.
export function kutterSvg(x, y, groesse, spiegeln, tinte) {
  const f = HAFEN_FARBEN;
  let s = '<g transform="translate(' + x.toFixed(1) + "," + y.toFixed(1) + ") scale(" + (spiegeln ? -groesse : groesse) +
    "," + groesse + ')">';
  // Kielwasser
  s += '<path d="M-24,6.2 q3,-1.4 6,0 t6,0 M-30,8.4 q3,-1.4 6,0" fill="none" stroke="#FFFFFF" stroke-opacity="0.55" ' +
    'stroke-width="0.9" stroke-linecap="round"/>';
  // Takelage und Masten (hinter dem Rumpf)
  s += '<path d="M-11,-22 L-18,-3 M-11,-22 L-2,-12 M10,-20 L17,-7 M10,-20 L3,-7 M-11,-22 L10,-20" fill="none" ' +
    'stroke="' + f.takel + '" stroke-width="0.4"/>';
  s += '<path d="M-11,-12 V-22.5 M10,-6 V-20.5" stroke="' + tinte + '" stroke-width="1.9" stroke-linecap="round"/>' +
    '<path d="M-11,-12 V-22.5 M10,-6 V-20.5" stroke="' + f.mast + '" stroke-width="1" stroke-linecap="round"/>';
  // Ruderhaus mit Bullaugen und rotem Dach, Kiste am Heck
  s += '<rect x="-17.5" y="-7" width="4.6" height="4.2" fill="' + f.creme + '" stroke="' + tinte + '" stroke-width="0.7"/>';
  s += '<rect x="-13.5" y="-12.2" width="11.5" height="9.4" fill="' + f.creme + '" stroke="' + tinte + '" stroke-width="0.8"/>' +
    '<rect x="-14.4" y="-13.8" width="13.3" height="1.9" rx="0.5" fill="' + f.unterwasser + '" stroke="' + tinte + '" stroke-width="0.6"/>';
  [-10.6, -7.7, -4.8].forEach(function (bx) {
    s += '<circle cx="' + bx + '" cy="-8.6" r="1.05" fill="' + f.fenster + '" stroke="' + tinte + '" stroke-width="0.45"/>';
  });
  // Netzwinde
  s += '<circle cx="3.6" cy="-5.4" r="2.3" fill="#E8662A" stroke="' + tinte + '" stroke-width="0.6"/>' +
    '<circle cx="3.6" cy="-5.4" r="0.8" fill="' + tinte + '"/>';
  // Rumpf: oben blau mit hellem Streifen, unten rot, Bug hochgezogen
  const rumpf = "M-18.5,-3 H7.5 Q11.5,-3 13.5,-7.2 H18.5 Q17.6,0.4 13.2,5 H-14.2 Q-17.4,2.2 -18.5,-3 Z";
  s += '<path d="' + rumpf + '" fill="' + f.rumpf + '"/>';
  s += '<path d="M-18.3,-2 H7.8 Q12,-2 14.1,-6.1 H18.3" fill="none" stroke="' + f.rumpfHell + '" stroke-width="1.2"/>';
  s += '<path d="M-16.7,1.6 H16 Q15,3.8 13.2,5 H-14.2 Q-15.9,3.6 -16.7,1.6 Z" fill="' + f.unterwasser + '"/>';
  s += '<path d="' + rumpf + '" fill="none" stroke="' + tinte + '" stroke-width="0.9" stroke-linejoin="round"/>';
  return s + "</g>";
}

// Kreuzfahrtschiff in Seitenansicht, Bug rechts. (x, y) = Mitte auf der Wasserlinie.
export function kreuzfahrtschiffSvg(x, y, groesse, tinte) {
  const f = HAFEN_FARBEN;
  let s = '<g transform="translate(' + x.toFixed(1) + "," + y.toFixed(1) + ") scale(" + groesse + ')">';
  const linie = ' stroke="' + tinte + '" stroke-width="0.9" stroke-linejoin="round"';
  // Schornsteine
  s += '<rect x="-12" y="-24.5" width="2.6" height="7" rx="0.6" fill="' + tinte + '"/>' +
    '<rect x="-7.8" y="-23" width="2.6" height="5.5" rx="0.6" fill="' + tinte + '"/>';
  // Oberdeck (weiß) und Panoramadeck (hellblau) mit Fensterreihe
  s += '<path d="M-18,-18 H6 Q8.4,-18 9.6,-15.6 L11,-12.6 H-18 Z" fill="#FFFFFF"' + linie + "/>";
  s += '<path d="M-24.5,-13 H14.5 L19,-6 H-24.5 Z" fill="#BFE6F4"' + linie + "/>";
  for (let i = 0; i < 8; i++) {
    s += '<rect x="' + (-22 + i * 4.6).toFixed(1) + '" y="-10.6" width="2.6" height="1.8" rx="0.3" fill="' + tinte + '"/>';
  }
  // Rumpf: weißes Band, darunter rot; Bug steigt an
  s += '<path d="M-27.5,-6 H21.5 L29,-9 L27.6,-1.6 H-27.5 Z" fill="#FFFFFF"' + linie + "/>";
  s += '<rect x="19.5" y="-5" width="1.8" height="1.6" fill="' + tinte + '"/><rect x="23" y="-5.6" width="1.8" height="1.6" fill="' + tinte + '"/>';
  s += '<path d="M-27.5,-1.6 H27.6 Q26,5 21.6,8 H-23 Q-26.4,5.4 -27.5,-1.6 Z" fill="' + f.unterwasser + '"' + linie + "/>";
  // Wellen an der Wasserlinie
  s += '<path d="M-30,9.2 q3.5,-1.8 7,0 t7,0 t7,0 t7,0 t7,0 t7,0 t7,0 t7,0 t7,0" fill="none" stroke="#FFFFFF" ' +
    'stroke-opacity="0.6" stroke-width="0.9" stroke-linecap="round"/>';
  return s + "</g>";
}

// Steg von oben: Holzplanken, Pfähle an beiden Rändern. Mit Kreuzfahrtanleger als T.
export function stegSvg(yOben, tStueck, tinte) {
  const f = HAFEN_FARBEN;
  const links = 734;
  const rechts = 748;
  const yEnde = yOben + (tStueck ? 78 : 70);
  const tLinks = 682;
  const tRechts = 798;
  const tBreite = 12;
  let umriss = "M" + links + "," + yOben + " H" + rechts + " V" + yEnde;
  umriss += tStueck
    ? " H" + tRechts + " V" + (yEnde + tBreite) + " H" + tLinks + " V" + yEnde + " H" + links + " Z"
    : " H" + links + " Z";
  let s = '<path d="' + umriss + '" fill="' + f.holz + '"/>';
  // Planken: quer im Steg, im T-Stück längs zum Steg
  let fugen = "";
  for (let y = yOben + 4; y < yEnde - 1; y += 4) fugen += "M" + (links + 0.6) + "," + y + " H" + (rechts - 0.6) + " ";
  if (tStueck) {
    for (let x = tLinks + 4; x < tRechts - 1; x += 4) fugen += "M" + x + "," + (yEnde + 0.6) + " V" + (yEnde + tBreite - 0.6) + " ";
  }
  s += '<path d="' + fugen + '" stroke="' + f.holzFuge + '" stroke-width="0.6"/>';
  s += '<path d="' + umriss + '" fill="none" stroke="' + tinte + '" stroke-width="1" stroke-linejoin="round"/>';
  // Pfähle als kleine runde Köpfe an den Rändern
  const pfahl = function (px, py) {
    return '<circle cx="' + px + '" cy="' + py.toFixed(1) + '" r="1.7" fill="' + f.pfahl + '" stroke="' + tinte + '" stroke-width="0.55"/>' +
      '<circle cx="' + (px - 0.4) + '" cy="' + (py - 0.4).toFixed(1) + '" r="0.7" fill="' + f.pfahlKopf + '"/>';
  };
  for (let y = yOben + 10; y <= yEnde - (tStueck ? 6 : 4); y += 12) {
    s += pfahl(links - 0.4, y) + pfahl(rechts + 0.4, y);
  }
  if (tStueck) {
    for (let x = tLinks + 4; x <= tRechts - 3; x += 14) {
      if (x > links - 4 && x < rechts + 4) continue;                    // Stegansatz frei lassen
      s += pfahl(x, yEnde - 0.4);
    }
    for (let x = tLinks + 4; x <= tRechts - 3; x += 14) s += pfahl(x, yEnde + tBreite + 0.4);
  }
  return { svg: s, yEnde: yEnde, tUnten: yEnde + tBreite };
}

// Mülleimer mit Recycling-Zeichen, (x, y) = Mitte am Boden. Schräg von oben gesehen:
// leicht konische Tonne mit Licht von links, Deckel als Ellipse, Schatten nach rechts unten.
export function muelleimerSvg(x, y, tinte) {
  const f = HAFEN_FARBEN;
  const kante = ' stroke="' + tinte + '" stroke-opacity="0.55" stroke-width="0.45" stroke-linejoin="round"';
  return '<g transform="translate(' + x.toFixed(1) + "," + y.toFixed(1) + ') scale(1.2)">' +
    '<ellipse cx="1.4" cy="0.1" rx="3.8" ry="1" fill="#0B2238" opacity="0.2"/>' +
    '<path d="M-3,-6.6 L-2.5,-0.5 Q0,0.5 2.5,-0.5 L3,-6.6 Z" fill="' + f.eimer + '"' + kante + "/>" +
    '<path d="M0.9,-6.6 L3,-6.6 L2.5,-0.5 Q1.7,-0.1 0.8,0 Z" fill="#000000" opacity="0.18"/>' +
    '<path d="M-2.2,-5.8 L-1.9,-1.2" stroke="#FFFFFF" stroke-opacity="0.3" stroke-width="0.6" stroke-linecap="round"/>' +
    '<circle cx="0" cy="-3.6" r="1.45" fill="none" stroke="#FFFFFF" stroke-width="0.65" stroke-dasharray="2.4 0.65"/>' +
    '<ellipse cx="0" cy="-6.8" rx="3.5" ry="1.25" fill="' + f.eimerDeckel + '"' + kante + "/>" +
    '<ellipse cx="-0.6" cy="-7" rx="1.9" ry="0.55" fill="#FFFFFF" opacity="0.22"/>' +
    '<rect x="-1" y="-8.6" width="2" height="1.2" rx="0.4" fill="' + f.eimerDeckel + '"' + kante + "/>" +
    "</g>";
}

// Windrad auf See: Fundament im Wasser, weißer Turm mit Schattenseite, Gondel, Rotor dreht sich
// langsam (CSS). Gezeichnet um den Fußpunkt (0,0) und mit groesse skaliert. Ein unsichtbarer Kreis um
// die Nabe macht sie zur Mitte der Rotorgruppe, damit der Rotor sich genau um die Nabe dreht.
// nummer versetzt die Drehung, damit nicht alle gleich stehen.
export function windradSvg(x, y, nummer, groesse) {
  const n = -22.6;                                  // Höhe der Nabe
  let s = '<g transform="translate(' + x + "," + y + ") scale(" + (groesse || 1) + ')">';
  s += '<ellipse cx="0" cy="0.6" rx="4.6" ry="1.5" fill="none" stroke="#FFFFFF" stroke-opacity="0.45" stroke-width="0.6"/>' +
    '<ellipse cx="3" cy="0.8" rx="5" ry="1.2" fill="#0B2238" opacity="0.15"/>' +
    '<rect x="-1.7" y="-3.2" width="3.4" height="3.6" fill="#E2A92B"/>' +
    '<rect x="0.2" y="-3.2" width="1.5" height="3.6" fill="#B9861D"/>' +
    '<path d="M-1.1,-3.2 L-0.6,' + (n + 1) + " L0.6," + (n + 1) + ' L1.1,-3.2 Z" fill="#F4F6F7"/>' +
    '<path d="M0,-3.2 L0,' + (n + 1) + " L0.6," + (n + 1) + ' L1.1,-3.2 Z" fill="#C9D2D8"/>' +
    '<rect x="-1.4" y="' + (n - 1.2) + '" width="4.4" height="2.5" rx="0.9" fill="#E9EDEF" stroke="#8C9AA4" stroke-width="0.25"/>';
  let fluegel = '<circle cx="0" cy="' + n + '" r="11.4" fill="none"/>';
  [0, 120, 240].forEach(function (w) {
    fluegel += '<path transform="rotate(' + w + " 0 " + n + ')" d="M0,' + n + ' l-0.9,-1.2 l0.9,-10 l0.9,1.4 Z" ' +
      'fill="#FAFBFB" stroke="#9AA7B0" stroke-width="0.25" stroke-linejoin="round"/>';
  });
  s += '<g class="ka-rotor" style="' + animStil(5 + nummer * 0.4, nummer * 0.7) + '">' + fluegel + "</g>";
  return s + '<circle cx="0" cy="' + n + '" r="1.1" fill="#DDE3E6" stroke="#8C9AA4" stroke-width="0.25"/></g>';
}
