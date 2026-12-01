// ==========================================================
// STARTBILDSCHIRM: Sprachwahl
// ==========================================================

import { SPRACH_SCHLUESSEL, SPRACHEN } from "../../daten/startbildschirm.js";
import { el } from "../../werkzeuge.js";

// ---------- Sprachwahl ----------
// Kästchen rechts oben im Startbildschirm: oben „Sprache“ + Flagge der aktuellen Sprache.
// Ein Klick klappt es nach unten auf (kein Pop-up) und zeigt darunter die andere Sprache mit Flagge.
// Ein Klick darauf stellt um und klappt wieder zu. Klick daneben oder Escape klappt ebenfalls zu.
let sprache = "de";
let flaggenNummer = 0;    // eindeutige IDs für den clipPath der britischen Flagge

function flaggeSvg(code) {
  if (code === "de") {
    return '<svg viewBox="0 0 5 3" preserveAspectRatio="none" focusable="false">' +
      '<rect width="5" height="1" y="0" fill="#000"/><rect width="5" height="1" y="1" fill="#DD0000"/>' +
      '<rect width="5" height="1" y="2" fill="#FFCE00"/></svg>';
  }
  const id = "ukSchnitt" + (++flaggenNummer);
  return '<svg viewBox="0 0 60 30" preserveAspectRatio="xMidYMid slice" focusable="false">' +
    '<clipPath id="' + id + '"><path d="M30,15h30v15zv15h-30zh-30v-15zv-15h30z"/></clipPath>' +
    '<rect width="60" height="30" fill="#012169"/>' +
    '<path d="M0,0L60,30M60,0L0,30" stroke="#fff" stroke-width="6"/>' +
    '<path d="M0,0L60,30M60,0L0,30" clip-path="url(#' + id + ')" stroke="#C8102E" stroke-width="4"/>' +
    '<path d="M30,0v30M0,15h60" stroke="#fff" stroke-width="10"/>' +
    '<path d="M30,0v30M0,15h60" stroke="#C8102E" stroke-width="6"/></svg>';
}

function andereSprache() { return sprache === "de" ? "en" : "de"; }

export function sprachwahlVorbereiten() {
  try {
    const gemerkt = localStorage.getItem(SPRACH_SCHLUESSEL);
    if (SPRACHEN[gemerkt]) sprache = gemerkt;
  } catch (fehler) {
    // kein Zugriff auf den Speicher (z. B. privater Modus): Deutsch bleibt
  }
  spracheAnwenden();

  el("sprachKnopf").addEventListener("click", function () {
    sprachwahlSetzen(!el("sprachWahl").classList.contains("offen"));
  });
  el("sprachOption").addEventListener("click", function () {
    spracheWechseln(andereSprache());
    sprachwahlSetzen(false);
    el("sprachKnopf").focus();
  });
  document.addEventListener("click", function (ereignis) {
    if (!el("sprachWahl").contains(ereignis.target)) sprachwahlSetzen(false);
  });
  el("sprachWahl").addEventListener("keydown", function (ereignis) {
    if (ereignis.key !== "Escape" || !el("sprachWahl").classList.contains("offen")) return;
    sprachwahlSetzen(false);
    el("sprachKnopf").focus();
  });
}

function sprachwahlSetzen(offen) {
  el("sprachWahl").classList.toggle("offen", offen);
  el("sprachKnopf").setAttribute("aria-expanded", offen ? "true" : "false");
}

function spracheWechseln(code) {
  if (!SPRACHEN[code] || code === sprache) return;
  sprache = code;
  try {
    localStorage.setItem(SPRACH_SCHLUESSEL, code);
  } catch (fehler) {
    // Merken nicht möglich: die Wahl gilt dann nur bis zum Neuladen
  }
  spracheAnwenden();
  splashSetzen();
}

// Setzt alle übersetzten Texte des Startbildschirms und die beiden Flaggen im Kästchen
function spracheAnwenden() {
  const t = SPRACHEN[sprache];
  const andere = SPRACHEN[andereSprache()];
  el("startbildschirm").lang = sprache;     // nur der Startbildschirm ist übersetzt, das Spiel bleibt deutsch

  el("sprachLabel").textContent = t.label;
  el("sprachFlagge").innerHTML = flaggeSvg(sprache);
  el("sprachKnopf").setAttribute("aria-label", t.label + ": " + t.name);
  el("sprachOptionName").textContent = andere.name;
  el("sprachOptionFlagge").innerHTML = flaggeSvg(andereSprache());
  el("sprachOption").lang = andereSprache();

  el("startUntertitel").textContent = t.untertitel;
  el("startMenue").setAttribute("aria-label", t.menue);
  el("startNeuesSpiel").textContent = t.neuesSpiel;
  el("startLeaderboard").textContent = t.leaderboard;
  el("startUeber").textContent = t.spielinfo;
  vollbildBeschriften();
  el("startQuellen").textContent = t.quellen;
}

// Beschriftung des Vollbild-Knopfs in der gewählten Sprache, passend zum aktuellen Zustand
export function vollbildBeschriften() {
  const t = SPRACHEN[sprache];
  const text = document.fullscreenElement ? t.vollbildBeenden : t.vollbild;
  el("startVollbild").setAttribute("aria-label", text);
  el("startVollbild").title = text;
}

export function splashSetzen() {
  const liste = SPRACHEN[sprache].splash;
  el("startSplash").textContent = liste[Math.floor(Math.random() * liste.length)];
}
