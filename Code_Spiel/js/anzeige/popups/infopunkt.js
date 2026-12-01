// ==========================================================
// POP-UP: Infopunkt
// ==========================================================

import { INFOPUNKT_PFLICHT_RUNDE, INFOPUNKTE } from "../../daten/wissen.js";
import { bereichName, infopunktGelesen, pflichtInfosOffen } from "../../modell/runde.js";
import { zustand } from "../../modell/zustand.js";
import { el, quelleLink } from "../../werkzeuge.js";
import { seekarteAnzeigen } from "../karte/seekarte.js";
import { markerAnzeigen } from "../marker.js";
import { massnahmenFensterSetzen, rundenKnopfAnzeigen } from "../massnahmen.js";
import { popupOeffnen } from "./popup.js";

// ---------- Infopunkt (Pop-up mit einem Fakt) ----------

export function infopunktOeffnen(id) {
  const p = INFOPUNKTE.find(function (x) { return x.id === id; });
  const pflicht = p.runde === INFOPUNKT_PFLICHT_RUNDE;
  el("infoArt").textContent = "Infopunkt " + bereichName(p.region);
  el("infoTitel").textContent = p.titel;
  el("infoInhalt").innerHTML = '<p class="info-fakt">' + p.text + "</p>" +
    (p.quelle ? '<p class="fakt-quelle info-quelle"><span class="fakt-quelle-label">Quelle</span>' + quelleLink(p.quelle) + "</p>" : "");
  el("infoNotiz").textContent = pflicht
    ? "Dieser Fakt kommt im Quiz am Ende der Runde vor."
    : p.bonus ? "Bonuswissen: Dazu gibt es keine Quizfrage."
    : "Merk dir das: Dazu kommt eine Frage im Abschlussquiz.";
  popupOeffnen("popupInfo", function () {
    const z = zustand;
    const warOffen = pflichtInfosOffen(z).length > 0;
    if (!infopunktGelesen(z, id)) z.infopunkteGelesen.push(id);
    markerAnzeigen();
    rundenKnopfAnzeigen();
    seekarteAnzeigen();
    if (warOffen && pflichtInfosOffen(z).length === 0) massnahmenFensterSetzen(true);
  });
}
