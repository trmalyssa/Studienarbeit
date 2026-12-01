// ==========================================================
// SEEKARTE: sichtbare Maßnahmen (Hinweisschilder, Mülleimer, Müllauffangstation)
// ==========================================================

import { flussBreite, flussPunkt } from "./fluss.js";
import { quaderSvg, schraeg, vieleck } from "./gebaeude.js";
import { muellSymbolSvg } from "./muell-symbole.js";
import { kuestenlinie } from "./sicht.js";

// Hinweisschild „Müll in den Eimer“: gelbe Raute mit weißem Rand auf einem Pfosten, darauf eine Figur,
// die Abfall in einen Mülleimer wirft (wie das bekannte Piktogramm). (x, boden) = Fuß des Pfostens.
export function hinweisSchildSvg(x, boden) {
  const t = "#1F1F1F";
  return '<g transform="translate(' + x.toFixed(1) + "," + boden.toFixed(1) + ') scale(1.15)">' +
    '<ellipse cx="2" cy="0.2" rx="3.4" ry="0.9" fill="#0B2238" opacity="0.2"/>' +
    '<rect x="-0.6" y="-10" width="1.2" height="10" fill="#6B6258"/>' +
    '<path d="M0,-21.6 L7.4,-14.2 L0,-6.8 L-7.4,-14.2 Z" fill="#FFFFFF" stroke="#8C8478" stroke-opacity="0.5" stroke-width="0.3"/>' +
    '<path d="M0,-20.4 L6.2,-14.2 L0,-8 L-6.2,-14.2 Z" fill="#E9B92F"/>' +
    '<path d="M0,-19.4 L5.2,-14.2 L0,-9 L-5.2,-14.2 Z" fill="none" stroke="' + t + '" stroke-width="0.35"/>' +
    // Mülleimer mit Gitter
    '<path d="M-3.4,-13.6 H-0.6 L-0.9,-10.6 H-3.1 Z" fill="none" stroke="' + t + '" stroke-width="0.4"/>' +
    '<path d="M-3.2,-12.6 H-0.8 M-3,-11.6 H-1 M-2,-13.6 V-10.6" stroke="' + t + '" stroke-width="0.25"/>' +
    // Abfall im Flug und Figur
    '<rect x="-2.6" y="-15.4" width="1.2" height="0.9" transform="rotate(-20 -2 -15)" fill="' + t + '"/>' +
    '<circle cx="1.9" cy="-17" r="0.8" fill="' + t + '"/>' +
    '<path d="M1.7,-15.9 L2.2,-12.9 M2.2,-12.9 L1.3,-10.4 M2.2,-12.9 L2.9,-10.4 M1.8,-15.2 L-0.6,-15.4" fill="none" stroke="' + t + '" ' +
    'stroke-width="0.85" stroke-linecap="round"/>' +
    "</g>";
}

export function hinweisSchildOrte() {
  return [236, 345, 718].map(function (x) {
    return { x: x, y: kuestenlinie(x) + 15 };
  });
}

// Mülleimer: verteilt am Strand, einer am Hotel, einer an der Fabrik (y = Boden)
export function muelleimerOrte() {
  const strand = [40, 262, 395, 590, 700].map(function (x) {
    return { x: x, y: kuestenlinie(x) + 13 };
  });
  return strand.concat([{ x: 474, y: 100 }, { x: 628, y: 97 }]);
}

// Müllauffangstation im Fluss (nach dem Vorbild schwimmender Flussreiniger): Eine Schwimmbarriere aus
// Bojen liegt schräg im Fluss und leitet den Müll zum rechten Ufer. Dort hebt ein Förderband ihn aus dem
// Wasser in einen Container auf einem Ponton; ein Dach mit Solarmodul liefert den Strom.
export function muellfaengerLage(aue) {
  const p = flussPunkt(1.3, aue);
  const halb = flussBreite(1.3) / 2;
  // quer zur Flussrichtung: (-ry, rx) zeigt zum linken Ufer
  return {
    p: p,
    links: [p.x - p.ry * (halb + 2) - p.rx * 5, p.y + p.rx * (halb + 2) - p.ry * 5],
    rechts: [p.x + p.ry * (halb - 1) + p.rx * 2, p.y - p.rx * (halb - 1) + p.ry * 2]
  };
}

export function muellfaengerSvg(aue) {
  const m = muellfaengerLage(aue);
  const a = m.links;
  const e = m.rechts;
  const winkel = Math.atan2(e[1] - a[1], e[0] - a[0]) * 180 / Math.PI;
  // Schwimmbarriere: Seil mit abwechselnd gelben und orangen Schwimmkörpern
  let s = '<line x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) + '" x2="' + e[0].toFixed(1) + '" y2="' + e[1].toFixed(1) +
    '" stroke="#5E5A52" stroke-width="0.6"/>';
  for (let i = 0; i <= 6; i++) {
    const t = i / 6;
    s += '<ellipse cx="' + (a[0] + (e[0] - a[0]) * t).toFixed(1) + '" cy="' + (a[1] + (e[1] - a[1]) * t).toFixed(1) + '" rx="1.7" ry="1.1" ' +
      'transform="rotate(' + Math.round(winkel) + " " + (a[0] + (e[0] - a[0]) * t).toFixed(1) + " " + (a[1] + (e[1] - a[1]) * t).toFixed(1) + ')" ' +
      'fill="' + (i % 2 ? "#F2C14E" : "#E8662A") + '" stroke="#9A5A1E" stroke-opacity="0.6" stroke-width="0.3"/>';
  }
  // aufgestauter Müll vor der Barriere (flussaufwärts)
  [[0.4, "flasche"], [0.58, "tuete"], [0.74, "verpackung"], [0.88, "flasche"]].forEach(function (t, i) {
    s += muellSymbolSvg(t[1], a[0] + (e[0] - a[0]) * t[0] - m.p.rx * 3, a[1] + (e[1] - a[1]) * t[0] - m.p.ry * 3, winkel + i * 40, 0.42, true);
  });
  // Ponton am rechten Ufer, Vorderkante unten links bei (x, y)
  const x = e[0] + 1;
  const y = e[1] + 4;
  s += quaderSvg(x, y - 3.5, 20, 3.5, 9, { front: "#56636D", seite: "#434F57", dach: "#7F8D97" });
  // Förderband vom Wasser schräg hinauf zum Container, mit Querleisten
  s += '<path d="' + vieleck([[x - 5, y - 0.6], [x - 3, y - 2.4], [x + 8, y - 13], [x + 6, y - 11.2]]) + '" fill="#2F3A42"/>';
  let leisten = "";
  for (let k = 1; k < 6; k++) {
    const t = k / 6;
    leisten += "M" + (x - 5 + 11 * t).toFixed(1) + "," + (y - 0.6 - 10.6 * t).toFixed(1) + " l2,-1.8 ";
  }
  s += '<path d="' + leisten + '" stroke="#9AA7B0" stroke-width="0.5"/>';
  // Container (oben offen, Müll schaut heraus) mit Recycling-Kreis
  const cu = y - 4.5;
  s += quaderSvg(x + 7, cu - 8, 12, 8, 6, { front: "#3E8E5A", seite: "#2F6E45", dach: "#24392C" });
  [["#EEF5F8", 9.5], ["#6E9E4A", 12.5], ["#E8662A", 15.5]].forEach(function (b) {
    s += '<rect x="' + (x + b[1]).toFixed(1) + '" y="' + (cu - 10.2).toFixed(1) + '" width="2.2" height="1.5" rx="0.4" fill="' + b[0] + '"/>';
  });
  s += '<circle cx="' + (x + 13) + '" cy="' + (cu - 4) + '" r="2" fill="none" stroke="#FFFFFF" stroke-width="0.7" stroke-dasharray="2.8 0.8"/>';
  // Dach mit Solarmodul auf zwei Stützen
  const d = schraeg(6);
  s += '<path d="M' + (x + 7.6) + "," + (cu - 8) + " V" + (cu - 14) + " M" + (x + 18.4) + "," + (cu - 8) + " V" + (cu - 14) +
    '" stroke="#5E5A52" stroke-width="0.7"/>';
  s += '<path d="' + vieleck([[x + 6, cu - 14], [x + 20, cu - 14], [x + 20 + d.x, cu - 14 + d.y], [x + 6 + d.x, cu - 14 + d.y]]) +
    '" fill="#2B4C7E" stroke="#C9D6DE" stroke-width="0.4"/>' +
    '<path d="M' + (x + 10.7) + "," + (cu - 14) + " l" + d.x.toFixed(1) + "," + d.y.toFixed(1) + " M" + (x + 15.3) + "," + (cu - 14) +
    " l" + d.x.toFixed(1) + "," + d.y.toFixed(1) + '" stroke="#C9D6DE" stroke-width="0.35"/>';
  return s;
}
