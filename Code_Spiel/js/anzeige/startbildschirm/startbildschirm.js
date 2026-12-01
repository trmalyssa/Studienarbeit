// ==========================================================
// STARTBILDSCHIRM: Hintergrund, Splash, Hintergrundbilder, Vollbild
// ==========================================================

import { HINTERGRUNDBILDER, START_BILD_DAUER, START_VERSION } from "../../daten/startbildschirm.js";
import { el, elementBauen } from "../../werkzeuge.js";
import { kuestenSzene, sonneSvg } from "./kuestenszene.js";
import { splashSetzen, sprachwahlVorbereiten } from "./sprachwahl.js";
import { startGroesseAnpassen, szeneAnhalten, szeneStarten, szeneVorbereiten } from "./szene-animation.js";

// ---------- Startbildschirm: Hintergrund, Splash ----------
// Aufbau wie ein Spiele-Hauptmenü: Titel oben, Knöpfe in der Mitte.
// Die Meeresfakten erscheinen im Ladebildschirm (siehe unten).
export const start = {
  aktiv: false,
  bilder: [], bildIndex: -1, bildTimer: null
};

export function startbildschirmVorbereiten() {
  const szene = kuestenSzene();
  el("startSzene").innerHTML = szene.basis;
  el("startWolken").innerHTML = szene.wolken;
  el("startWindsack").innerHTML = szene.windsack;
  szeneVorbereiten(szene);
  window.addEventListener("resize", startGroesseAnpassen);
  el("startSonne").innerHTML = sonneSvg();
  el("startVersion").textContent = "Ocean Balance · " + START_VERSION;
  sprachwahlVorbereiten();

  if (!document.fullscreenEnabled) el("startVollbild").classList.add("versteckt");
  document.addEventListener("fullscreenchange", vollbildKnopfAktualisieren);
  vollbildKnopfAktualisieren();

  bilderLaden();
}

export function startbildschirmZeigen() {
  el("startbildschirm").classList.remove("versteckt");
  start.aktiv = true;
  splashSetzen();
  bildTimerStarten();
  startGroesseAnpassen();
  szeneStarten();
}

// Beim Spielstart: Startbildschirm ausblenden und alle Wechsel anhalten
export function startbildschirmVerbergen() {
  el("startbildschirm").classList.add("versteckt");
  start.aktiv = false;
  clearTimeout(start.bildTimer);
  szeneAnhalten();
}

// ---------- Hintergrundbilder ----------
// Lädt die Bilder aus HINTERGRUNDBILDER. Nur Bilder, die tatsächlich vorhanden sind,
// kommen in den Wechsel. Darunter liegt immer die gezeichnete Küstenszene.
function bilderLaden() {
  HINTERGRUNDBILDER.forEach(function (b) {
    const bild = new Image();
    bild.onload = function () {
      const ebene = elementBauen("div", "start-bild");
      ebene.style.backgroundImage = 'url("' + b.datei + '")';
      el("startBilder").appendChild(ebene);
      el("startbildschirm").classList.add("mit-fotos");     // gezeichnete Sonne ausblenden
      start.bilder.push({ ebene: ebene, nachweis: b.nachweis || "" });
      if (start.bilder.length === 1) bildZeigen(0);
      if (start.bilder.length === 2) bildTimerStarten();
    };
    bild.src = b.datei;
  });
}

function bildZeigen(index) {
  if (!start.bilder.length) return;
  const vorher = start.bilder[start.bildIndex];
  start.bildIndex = index % start.bilder.length;
  const neu = start.bilder[start.bildIndex];
  if (vorher && vorher !== neu) {
    vorher.ebene.classList.remove("aktiv");
    vorher.ebene.classList.add("vorher");             // Zoom läuft beim Ausblenden weiter
    setTimeout(function () { vorher.ebene.classList.remove("vorher"); }, 3000);
  }
  neu.ebene.classList.remove("vorher");
  neu.ebene.classList.add("aktiv");
  el("bildNachweis").textContent = neu.nachweis ? "Foto: " + neu.nachweis : "";
}

function bildTimerStarten() {
  clearTimeout(start.bildTimer);
  if (!start.aktiv || start.bilder.length < 2) return;
  start.bildTimer = setTimeout(function () {
    bildZeigen(start.bildIndex + 1);
    bildTimerStarten();
  }, START_BILD_DAUER);
}

// ---------- Vollbild ----------
export function vollbildUmschalten() {
  if (document.fullscreenElement) {
    document.exitFullscreen().catch(function () {});
  } else if (document.documentElement.requestFullscreen) {
    document.documentElement.requestFullscreen().catch(function () {});
  }
}

function vollbildKnopfAktualisieren() {
  const an = Boolean(document.fullscreenElement);
  const knopf = el("startVollbild");
  knopf.setAttribute("aria-label", an ? "Vollbild beenden" : "Vollbild");
  knopf.title = an ? "Vollbild beenden" : "Vollbild";
  knopf.classList.toggle("ist-vollbild", an);
}
