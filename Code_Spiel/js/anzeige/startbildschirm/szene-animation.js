// ==========================================================
// STARTBILDSCHIRM: bewegte Szene (Meer, Brandung, Vögel, Strandhafer, Windsack)
// ==========================================================

import { el } from "../../werkzeuge.js";
import { DUENE_RECHTS, START_VOEGEL, UFER, VOGEL_PFAD, WINDSACK_BOX } from "./kuestenszene.js";
import { start } from "./startbildschirm.js";

// ---------- Bewegte Szene: Meer (Glitzern, Brandung, Vögel) und Strandhafer ----------
// Zwei Canvas: "startMeer" liegt unter dem Windsack, "startHalme" davor.
// Gezeichnet wird mit etwa 30 Bildern pro Sekunde, nur solange der Startbildschirm sichtbar ist.
const HALM_BOE = 4.2;                                    // s, Strandhafer einmal hin und zurück
const WELLE_DAUER = 7;                                   // s, eine Welle läuft hoch und wieder ab
const WELLEN_VERSATZ = [0, 3.5];                         // s, zwei Wellen im Wechsel
const GLITZER_DAUER = 12.6;                              // s, Reflexe einmal hell und wieder schwach
const szeneAnim = {
  glitzer: [], halme: [], meer: null, gras: null,
  k: 1, dx: 0, dy: 0, dpr: 1, schleife: 0, zuletzt: 0,
  ufer: null, vogel: null
};

// Umrechnung Szene (1600 × 900, wie "xMidYMid slice") → Bildschirmpixel
function szenenMassstab() {
  const b = window.innerWidth;
  const h = window.innerHeight;
  const k = Math.max(b / 1600, h / 900);
  return { b: b, h: h, k: k, dx: (b - 1600 * k) / 2, dy: (h - 900 * k) / 2 };
}

export function szeneVorbereiten(szene) {
  szeneAnim.glitzer = szene.glitzer;
  szeneAnim.halme = szene.halme;
  szeneAnim.ufer = new Path2D(UFER);
  szeneAnim.vogel = new Path2D(VOGEL_PFAD);
}

function szeneGroesseAnpassen() {
  const m = szenenMassstab();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  szeneAnim.k = m.k;
  szeneAnim.dx = m.dx;
  szeneAnim.dy = m.dy;
  szeneAnim.dpr = dpr;
  [["startMeer", "meer"], ["startHalme", "gras"]].forEach(function (paar) {
    const leinwand = el(paar[0]);
    leinwand.width = Math.round(m.b * dpr);
    leinwand.height = Math.round(m.h * dpr);
    szeneAnim[paar[1]] = leinwand.getContext("2d");
  });
  szeneZeichnen(performance.now());
}

// Leert ein Canvas und stellt es auf Szenenkoordinaten um
function leinwandVorbereiten(c) {
  const d = szeneAnim.dpr;
  const k = szeneAnim.k * d;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, c.canvas.width, c.canvas.height);
  c.setTransform(k, 0, 0, k, szeneAnim.dx * d, szeneAnim.dy * d);
  c.lineCap = "round";
}

// weicher Übergang 0 … 1
function weich(t) {
  return t * t * (3 - 2 * t);
}

// Lage und Deckkraft einer Welle im Verlauf p (0 … 1):
// läuft bis 42 % den Strand hinauf, dann langsamer zurück und löst sich dabei auf
function welleZustand(p) {
  const verschiebung = p < 0.42 ? -12 + 28 * weich(p / 0.42) : 16 - 28 * weich((p - 0.42) / 0.58);
  let deckkraft;
  if (p < 0.12) deckkraft = p / 0.12;
  else if (p < 0.42) deckkraft = 1;
  else if (p < 0.8) deckkraft = 1 - 0.5 * (p - 0.42) / 0.38;
  else deckkraft = 0.5 * (1 - (p - 0.8) / 0.2);
  // nasser Sand: wird dunkel, wenn die Welle oben ist, und trocknet langsam
  let nass = 0;
  if (p >= 0.3 && p < 0.45) nass = (p - 0.3) / 0.15;
  else if (p >= 0.45) nass = Math.pow(1 - (p - 0.45) / 0.55, 1.6);
  return { dy: verschiebung, deckkraft: deckkraft, nass: nass };
}

function uferStrich(c, dy, farbe, deckkraft, breite) {
  c.save();
  c.translate(0, dy);
  c.globalAlpha = deckkraft;
  c.strokeStyle = farbe;
  c.lineWidth = breite;
  c.stroke(szeneAnim.ufer);
  c.restore();
}

function meerZeichnen(t) {
  const c = szeneAnim.meer;
  if (!c) return;
  leinwandVorbereiten(c);

  // Lichtreflexe
  c.strokeStyle = "#FFFFFF";
  c.lineWidth = 2;
  szeneAnim.glitzer.forEach(function (gruppe, i) {
    const phase = 0.5 - 0.5 * Math.cos(2 * Math.PI * (t + i * 2.1) / GLITZER_DAUER);   // 0 … 1
    const hell = 1 - 0.7 * phase;
    const drift = 10 * phase;
    gruppe.forEach(function (g) {
      c.globalAlpha = g.deckkraft * hell;
      c.beginPath();
      c.moveTo(g.x + drift, g.y);
      c.lineTo(g.x + g.l + drift, g.y);
      c.stroke();
    });
  });

  // Brandung: nasser Sand, flaches Wasser, Schaumkante, Schaumspuren
  WELLEN_VERSATZ.forEach(function (versatz) {
    const p = (((t + versatz) % WELLE_DAUER) + WELLE_DAUER) % WELLE_DAUER / WELLE_DAUER;
    const w = welleZustand(p);
    if (w.nass > 0) uferStrich(c, 13, "#B59C6C", 0.55 * w.nass, 22);
    if (w.deckkraft <= 0) return;
    uferStrich(c, w.dy - 8, "#9CCDE6", 0.4 * w.deckkraft, 30);
    uferStrich(c, w.dy + 5, "#FFFFFF", 0.8 * w.deckkraft, 4.5);
    c.setLineDash([46, 20, 14, 28]);
    uferStrich(c, w.dy - 1, "#FFFFFF", 0.4 * w.deckkraft, 2);
    c.setLineDash([]);
  });

  // Möwen: gleiten auf und ab und kippen dabei leicht
  c.fillStyle = "#172A3A";
  c.globalAlpha = 0.85;
  START_VOEGEL.forEach(function (v) {
    const phase = 0.5 - 0.5 * Math.cos(2 * Math.PI * (t + v[4]) / v[3]);              // 0 … 1
    c.save();
    c.translate(v[0], v[1]);
    c.scale(v[2], v[2]);
    c.translate(0, -12 + 26 * phase);
    c.rotate((-3 + 6 * phase) * Math.PI / 180);
    c.fill(szeneAnim.vogel);
    c.restore();
  });
  c.globalAlpha = 1;
}

// Strandhafer: jeder Halm neigt sich um seinen Fußpunkt zwischen leicht links und deutlich rechts
function halmeZeichnen(t) {
  const c = szeneAnim.gras;
  if (!c) return;
  leinwandVorbereiten(c);
  c.globalAlpha = 0.9;
  const grad = Math.PI / 180;
  szeneAnim.halme.forEach(function (h) {
    const welle = 0.5 - 0.5 * Math.cos(2 * Math.PI * (t - h.versatz) / HALM_BOE);     // 0 … 1, weich
    const winkel = (-1.5 + (h.ausschlag + 1.5) * welle) * grad;
    const cos = Math.cos(winkel);
    const sin = Math.sin(winkel);
    c.beginPath();
    c.moveTo(h.x, h.y);
    c.quadraticCurveTo(h.x + h.qx * cos - h.qy * sin, h.y + h.qx * sin + h.qy * cos,
      h.x + h.ex * cos - h.ey * sin, h.y + h.ex * sin + h.ey * cos);
    c.strokeStyle = h.farbe;
    c.lineWidth = h.breite;
    c.stroke();
  });
}

function szeneZeichnen(zeit) {
  const t = zeit / 1000;
  meerZeichnen(t);
  halmeZeichnen(t);
}

function szeneSchleife(zeit) {
  szeneAnim.schleife = 0;
  if (!start.aktiv || el("startbildschirm").classList.contains("mit-fotos")) return;   // Fotos verdecken die Szene
  if (zeit - szeneAnim.zuletzt >= 32) {
    szeneAnim.zuletzt = zeit;
    szeneZeichnen(zeit);
  }
  szeneAnim.schleife = requestAnimationFrame(szeneSchleife);
}

export function szeneStarten() {
  szeneZeichnen(performance.now());
  const ruhig = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!ruhig && !szeneAnim.schleife) szeneAnim.schleife = requestAnimationFrame(szeneSchleife);
}

export function szeneAnhalten() {
  cancelAnimationFrame(szeneAnim.schleife);
  szeneAnim.schleife = 0;
}

export function startGroesseAnpassen() {
  if (!start.aktiv) return;
  szeneGroesseAnpassen();
  windsackPlatzieren();
}

// Höhe der Dünenkante an der Stelle x (Koordinaten der Szene 1600 × 900)
function duenenKante(x) {
  const kurve = x < 1240 ? DUENE_RECHTS[0] : DUENE_RECHTS[1];
  const punkt = function (t, i) {
    const u = 1 - t;
    return u * u * u * kurve[0][i] + 3 * u * u * t * kurve[1][i] + 3 * u * t * t * kurve[2][i] + t * t * t * kurve[3][i];
  };
  let a = 0;
  let b = 1;
  for (let i = 0; i < 30; i++) {                         // x(t) steigt stetig: Intervall halbieren
    const m = (a + b) / 2;
    if (punkt(m, 0) < x) a = m; else b = m;
  }
  return punkt((a + b) / 2, 1);
}

// Stellt den Windsack rechts auf die Düne, mit dem Fuß auf der Dünenkante.
// Die Szene wird mit "slice" skaliert, das Menü aber in Pixeln gesetzt. Deshalb wird die Lage
// bei jeder Größenänderung neu berechnet.
function windsackPlatzieren() {
  if (!start.aktiv) return;
  const ebene = el("startWindsack");
  const m = szenenMassstab();
  const b = m.b;
  const k = m.k;
  const dx = m.dx;
  const dy = m.dy;
  // Mast rechts auf der Düne; bei schmalem Fenster so weit nach links, dass der Sack ganz zu sehen ist
  const sackRechts = (WINDSACK_BOX.breite + WINDSACK_BOX.x) * k;
  const mastX = Math.min(dx + 1380 * k, b - sackRechts - 12);
  const fussY = dy + (duenenKante((mastX - dx) / k) + 6) * k;
  ebene.style.left = (mastX + WINDSACK_BOX.x * k).toFixed(1) + "px";
  ebene.style.top = (fussY - (WINDSACK_BOX.mast - WINDSACK_BOX.y) * k).toFixed(1) + "px";
  ebene.style.width = (WINDSACK_BOX.breite * k).toFixed(1) + "px";
  ebene.style.height = (WINDSACK_BOX.hoehe * k).toFixed(1) + "px";
}
