// ==========================================================
// POP-UP: Anliegen einer Person
// ==========================================================

import { massnahmeFinden } from "../../daten/massnahmen.js";
import { PERSONEN } from "../../daten/personen.js";
import { SAEULEN } from "../../daten/regeln.js";
import { bereichName } from "../../modell/runde.js";
import { kostenBerechnen } from "../../modell/simulation.js";
import { zustand } from "../../modell/zustand.js";
import { el } from "../../werkzeuge.js";
import { figurSvg, markerAnzeigen } from "../marker.js";
import { rundenKnopfAnzeigen } from "../massnahmen.js";
import { popupOeffnen, popupSchliessen } from "./popup.js";

// ---------- Anliegen (Sprechblase) ----------
let anliegenIndex = -1;

// Passende Maßnahme zum Wunsch der Person (nur wenn sie in dieser Runde im Angebot steht)
function anliegenPassendHtml(a) {
  if (!a.wunsch) return "";
  const m = massnahmeFinden(a.wunsch);
  const saeule = SAEULEN.find(function (s) { return s.id === m.saeule; });
  const zuTeuer = kostenBerechnen(zustand, m) > zustand.budget;
  return "Passt zu einer Maßnahme dieser Runde: <strong>" + m.name + "</strong> (" + saeule.name + ")" +
    (zuTeuer ? ". Dafür reicht dein Budget gerade nicht." : "");
}

// Öffnet das Anliegen. Es lässt sich nur einmal öffnen.
export function anliegenOeffnen(index) {
  const a = zustand.anliegen[index];
  if (!a || a.gelesen) return;
  const p = PERSONEN[a.region];
  anliegenIndex = index;
  el("anliegenFigur").innerHTML = figurSvg(p);
  el("anliegenName").textContent = p.name;
  el("anliegenRolle").textContent = p.rolle + ", Region " + bereichName(a.region);
  el("anliegenText").textContent = "„" + a.text + "“";
  el("anliegenPassend").innerHTML = anliegenPassendHtml(a);
  popupOeffnen("popupAnliegen");
}

export function anliegenSchliessen() {
  const a = zustand.anliegen[anliegenIndex];
  popupSchliessen("popupAnliegen");
  if (!a) return;
  a.gelesen = true;
  anliegenIndex = -1;
  markerAnzeigen();
  rundenKnopfAnzeigen();
}
