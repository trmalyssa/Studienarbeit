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
  nachSchliessen[id] = nachher || null;
  const fokus = overlay.querySelector("[data-fokus]") || overlay.querySelector("button, input");
  if (fokus) fokus.focus();
}

export function popupSchliessen(id) {
  el(id).classList.add("versteckt");
}

export function popupFertig(id) {
  popupSchliessen(id);
  const nachher = nachSchliessen[id];
  nachSchliessen[id] = null;
  if (nachher) nachher();
}
