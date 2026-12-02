// ==========================================================
// POP-UP: Anliegen einer Person
// ==========================================================

import { massnahmeFinden } from "../../daten/massnahmen.js";
import { PERSONEN } from "../../daten/personen.js";
import { MINDEST_LESEZEIT, SAEULEN } from "../../daten/regeln.js";
import { bereichName } from "../../modell/runde.js";
import { zustand } from "../../modell/zustand.js";
import { el } from "../../werkzeuge.js";
import { figurSvg, markerAnzeigen } from "../marker.js";
import { rundenKnopfAnzeigen } from "../massnahmen.js";
import { popupOeffnen, popupSchliessen } from "./popup.js";

// ---------- Anliegen (Sprechblase) ----------
// Lesezeit: „Verstanden“ ist MINDEST_LESEZEIT Sekunden lang gesperrt (grau) und zählt im Knopf herunter,
// danach wird er wieder blau und schließt das Anliegen.
let anliegenIndex = -1;
let anliegenStart = 0;
let anliegenTimer = null;

function countdownZeigen(rest) {
  const knopf = el("anliegenOk");
  knopf.disabled = rest > 0;
  knopf.textContent = rest > 0 ? "Verstanden (" + rest + ")" : "Verstanden";
  knopf.setAttribute("aria-label", rest > 0 ? "Verstanden, in " + rest + " Sekunden möglich" : "Verstanden");
}

// Passende Maßnahme zum Wunsch der Person (nur wenn sie in dieser Runde im Angebot steht)
function anliegenPassendHtml(a) {
  if (!a.wunsch) return "";
  const m = massnahmeFinden(a.wunsch);
  const saeule = SAEULEN.find(function (s) { return s.id === m.saeule; });
  return "Passt zu einer Maßnahme dieser Runde: <strong>" + m.name + "</strong> (" + saeule.name + ")";
}

// Öffnet das Anliegen. Es lässt sich nur einmal öffnen.
export function anliegenOeffnen(index) {
  const a = zustand.anliegen[index];
  if (!a || a.gelesen) return;
  const p = PERSONEN[a.region];
  anliegenIndex = index;
  anliegenStart = Date.now();
  el("anliegenFigur").innerHTML = figurSvg(p);
  el("anliegenName").textContent = p.name;
  el("anliegenRolle").textContent = p.rolle + ", Region " + bereichName(a.region);
  el("anliegenText").textContent = "„" + a.text + "“";
  el("anliegenPassend").innerHTML = anliegenPassendHtml(a);
  clearInterval(anliegenTimer);
  countdownZeigen(MINDEST_LESEZEIT);
  popupOeffnen("popupAnliegen");
  // Fokus auf das Pop-up selbst, solange der Knopf gesperrt ist (gesperrte Knöpfe nehmen keinen Fokus an)
  el("popupAnliegen").querySelector(".popup").focus();
  anliegenTimer = setInterval(function () {
    const rest = Math.max(0, MINDEST_LESEZEIT - Math.floor((Date.now() - anliegenStart) / 1000));
    countdownZeigen(rest);
    if (rest === 0) {
      clearInterval(anliegenTimer);
      el("anliegenOk").focus();
    }
  }, 200);
}

// Schließen (erst nach der Lesezeit möglich)
export function anliegenSchliessen() {
  const a = zustand.anliegen[anliegenIndex];
  if (el("anliegenOk").disabled) return;
  clearInterval(anliegenTimer);
  popupSchliessen("popupAnliegen");
  if (!a) return;
  const sekunden = (Date.now() - anliegenStart) / 1000;
  a.gelesen = true;
  a.zuSchnell = sekunden < MINDEST_LESEZEIT;
  anliegenIndex = -1;
  markerAnzeigen();
  rundenKnopfAnzeigen();
}
