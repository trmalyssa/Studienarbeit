// ==========================================================
// POP-UP: Anliegen einer Person
// ==========================================================

import { massnahmeFinden } from "../../daten/massnahmen.js";
import { PERSONEN } from "../../daten/personen.js";
import { ANHOERUNG_STRAFE, MINDEST_LESEZEIT, SAEULEN } from "../../daten/regeln.js";
import { bereichName } from "../../modell/runde.js";
import { zustand } from "../../modell/zustand.js";
import { el } from "../../werkzeuge.js";
import { figurSvg, markerAnzeigen } from "../marker.js";
import { rundenKnopfAnzeigen } from "../massnahmen.js";
import { popupOeffnen, popupSchliessen } from "./popup.js";

// ---------- Anliegen (Sprechblase) ----------
// Die Lesezeit ist offengelegt: Ein Balken zeigt, wann MINDEST_LESEZEIT Sekunden vorbei sind. Wer vorher auf
// „Verstanden“ klickt, hat nur überflogen; das kostet am Rundenende ANHOERUNG_STRAFE Punkte Akzeptanz
// und steht im Rundenbericht.
let anliegenIndex = -1;
let anliegenStart = 0;
let anliegenTimer = null;

function anliegenHinweisSetzen(name, fertig) {
  el("anliegenHinweis").textContent = fertig
    ? "✓ In Ruhe gelesen. Jedes Anliegen lässt sich nur einmal öffnen."
    : "Lies in Ruhe: Klickst du in den ersten " + MINDEST_LESEZEIT + " Sekunden auf „Verstanden“, fühlt sich " + name +
      " übergangen, und die Akzeptanz sinkt am Rundenende um " + ANHOERUNG_STRAFE + " Punkte.";
  el("anliegenHinweis").parentNode.classList.toggle("fertig", fertig);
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
  anliegenHinweisSetzen(p.name, false);
  const fuellung = el("anliegenLeseFuellung");
  fuellung.style.transition = "none";
  fuellung.style.width = "0";
  popupOeffnen("popupAnliegen");
  // Lesebalken erst starten, wenn das Pop-up sichtbar ist (in einem verborgenen Element läuft kein Übergang):
  // ohne Übergang auf 0, dann in MINDEST_LESEZEIT Sekunden auf voll
  void fuellung.offsetWidth;
  fuellung.style.transition = "width " + MINDEST_LESEZEIT + "s linear";
  fuellung.style.width = "100%";
  clearTimeout(anliegenTimer);
  anliegenTimer = setTimeout(function () { anliegenHinweisSetzen(p.name, true); }, MINDEST_LESEZEIT * 1000);
}

// Schließen: zu kurz gelesen = übergangen
export function anliegenSchliessen() {
  const a = zustand.anliegen[anliegenIndex];
  clearTimeout(anliegenTimer);
  popupSchliessen("popupAnliegen");
  if (!a) return;
  const sekunden = (Date.now() - anliegenStart) / 1000;
  a.gelesen = true;
  a.zuSchnell = sekunden < MINDEST_LESEZEIT;
  anliegenIndex = -1;
  markerAnzeigen();
  rundenKnopfAnzeigen();
}
