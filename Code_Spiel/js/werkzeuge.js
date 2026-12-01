// ==========================================================
// WERKZEUGE: allgemeine Hilfsfunktionen
// ==========================================================
// DOM-Zugriff, Zahlen- und Textformat, HTML-Schutz, Zufall. Ohne Bezug zum Spielinhalt.

export function el(id) {
  return document.getElementById(id);
}

export function elementBauen(tag, klasse, text) {
  const e = document.createElement(tag);
  if (klasse) e.className = klasse;
  if (text !== undefined) {
    e.textContent = text;   // textContent: Namen können keinen Code einschleusen
  }
  return e;
}

export function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}

// Link auf eine Quelle { name, url } für Pop-ups
export function quelleLink(q) {
  return '<a href="' + escapeHtml(q.url) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(q.name) + "</a>";
}

export function euro(betrag) {
  const b = Math.round(betrag);
  return (b < 0 ? "−" : "") + Math.abs(b).toLocaleString("de-DE") + " €";
}

export function zahl(wert, stellen) {
  return Number(wert).toLocaleString("de-DE", { maximumFractionDigits: stellen || 0 });
}

export function vorzeichen(wert) {
  if (wert > 0) return "+" + zahl(wert, 1);
  if (wert < 0) return "−" + zahl(Math.abs(wert), 1);
  return "±0";
}

export function begrenzen(wert, min, max) {
  return Math.min(max, Math.max(min, wert));
}

export function runden1(wert) {
  return Math.round(wert * 10) / 10;
}

export function mischen(liste, zufall) {
  for (let i = liste.length - 1; i > 0; i--) {
    const j = Math.floor(zufall() * (i + 1));
    const tmp = liste[i];
    liste[i] = liste[j];
    liste[j] = tmp;
  }
}
