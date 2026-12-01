// ==========================================================
// POP-UPS: Öffnen und Schließen
// ==========================================================

import { el } from "../../werkzeuge.js";

// nachher (optional) läuft genau einmal, wenn das Pop-up mit popupFertig geschlossen wird.
// So folgen Quiz → Bericht → Levelwechsel aufeinander.
export const nachSchliessen = {};

export function popupOeffnen(id, nachher) {
  const overlay = el(id);
  overlay.classList.remove("versteckt");
  ebenenAktualisieren();
  nachSchliessen[id] = nachher || null;
  const fokus = overlay.querySelector("[data-fokus]") || overlay.querySelector("button, input");
  if (fokus) fokus.focus();
}

export function popupSchliessen(id) {
  el(id).classList.add("versteckt");
  ebenenAktualisieren();
}

export function popupFertig(id) {
  popupSchliessen(id);
  const nachher = nachSchliessen[id];
  nachSchliessen[id] = null;
  if (nachher) nachher();
}

// ---------- Nur die oberste Ebene ist bedienbar ----------
// Ebenen von unten nach oben: Spiel (Kopfleiste und Karte), Startbildschirm, Ladebildschirm, Pop-ups.
// Sichtbare Ebenen unter der obersten werden „inert“: nicht mit Tab, Maus oder Screenreader erreichbar.
// Sonst ließe sich z. B. hinter dem Quiz mit Tab und Enter „Runde beenden“ auslösen; das Quiz begann dann
// von vorn und zählte schon beantwortete Fragen doppelt. Verborgene Ebenen bleiben bedienbar, damit ein
// Pop-up beim Öffnen sofort den Fokus annehmen kann.
function ebenenAktualisieren() {
  const sichtbar = function (e) { return !e.classList.contains("versteckt"); };
  const spiel = [el("kopfleiste"), el("layout")];
  const start = el("startbildschirm");
  const lade = el("ladebildschirm");
  const overlays = Array.prototype.slice.call(document.querySelectorAll(".overlay"));
  // oberstes Pop-up: höchster z-index, bei Gleichstand das spätere im HTML
  let oben = null;
  overlays.filter(sichtbar).forEach(function (o) {
    if (!oben || Number(getComputedStyle(o).zIndex) >= Number(getComputedStyle(oben).zIndex)) oben = o;
  });
  if (!oben && sichtbar(lade)) oben = lade;
  if (!oben && sichtbar(start)) oben = start;
  spiel.forEach(function (e) { e.inert = oben !== null; });
  [start, lade].concat(overlays).forEach(function (e) { e.inert = sichtbar(e) && e !== oben; });
}

// Start- und Ladebildschirm werden an anderer Stelle ein- und ausgeblendet: Änderungen beobachten
export function ebenenUeberwachen() {
  const beobachter = new MutationObserver(ebenenAktualisieren);
  ["startbildschirm", "ladebildschirm"].forEach(function (id) {
    beobachter.observe(el(id), { attributes: true, attributeFilter: ["class"] });
  });
  ebenenAktualisieren();
}
