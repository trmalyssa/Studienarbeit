// ==========================================================
// ANZEIGE: Marker auf der Seekarte (Infopunkte, Personen, Kegelrobbe)
// ==========================================================

import { PERSONEN } from "../daten/personen.js";
import { ROBBE_RUNDEN } from "../daten/regeln.js";
import { bereichName, infopunktGelesen, pflichtInfosOffen, sichtbareInfopunkte } from "../modell/runde.js";
import { zustand } from "../modell/zustand.js";
import { el, elementBauen } from "../werkzeuge.js";
import { kartenPosition, robbeOrt } from "./karte/sicht.js";
import { namenListe, personenHervorheben, robbeSprechblaseAktualisieren } from "./massnahmen.js";
import { anliegenOeffnen } from "./popups/anliegen.js";
import { infopunktOeffnen } from "./popups/infopunkt.js";
import { robbeDa, robbeOeffnen, robbeSvg } from "./popups/robbe.js";

// ---------- Marker auf der Seekarte: Infopunkte und Personen ----------
// Einfache Figur mit Kopf, Haaren, Armen und Beinen. Ein Erkennungsmerkmal pro Person:
// Merle (Kiosk) trägt eine Schürze, Jannik (Kutter) Südwester und Ölzeug, Ole (Gewerbegebiet)
// Schutzhelm und Warnstreifen. Licht von links oben wie im Titelbild: rechte Körperhälfte etwas dunkler.
const FIGUR_STIL = {
  kiosk:    { haut: "#F2D2B6", haare: "#8A4B2A", hose: "#3C5A78" },
  fischer:  { haut: "#EBC6A4", haare: "#6B4A2E", hose: "#E2A92B" },
  arbeiter: { haut: "#F0CDAE", haare: "#4A3524", hose: "#4A4F57" }
};

export function figurSvg(person) {
  const stil = FIGUR_STIL[person.kleidung] || FIGUR_STIL.kiosk;
  const farbe = person.farbe;
  const tinte = "#12304A";
  const linie = ' stroke="' + tinte + '" stroke-width="0.9" stroke-linejoin="round"';
  const arm = function (d) {
    return '<path d="' + d + '" fill="none" stroke="' + tinte + '" stroke-width="3.1" stroke-linecap="round"/>' +
      '<path d="' + d + '" fill="none" stroke="' + farbe + '" stroke-width="1.6" stroke-linecap="round"/>';
  };
  let s = '<svg class="person-figur" viewBox="0 0 20 30" aria-hidden="true" focusable="false">';
  // Schatten am Boden (Licht von links oben)
  s += '<ellipse cx="11" cy="29" rx="6.2" ry="1.1" fill="#0B2238" opacity="0.22"/>';
  // Beine und Schuhe
  s += '<path d="M6.8,20.5 L7,28.2 L9.6,28.2 L9.7,22.4 L10.3,22.4 L10.4,28.2 L13,28.2 L13.2,20.5 Z" fill="' + stil.hose + '"' + linie + "/>";
  s += '<path d="M6.6,28.6 H9.8 M10.2,28.6 H13.4" stroke="' + tinte + '" stroke-width="1.4" stroke-linecap="round"/>';
  // Arme hinter dem Körper, Hände
  s += arm("M5.6,13.6 Q3.9,17 4.5,20.6") + arm("M14.4,13.6 Q16.1,17 15.5,20.6");
  s += '<circle cx="4.5" cy="21.2" r="1.15" fill="' + stil.haut + '"' + linie.replace("0.9", "0.7") + "/>" +
    '<circle cx="15.5" cy="21.2" r="1.15" fill="' + stil.haut + '"' + linie.replace("0.9", "0.7") + "/>";
  // Oberkörper mit Schattenseite rechts
  s += '<path d="M5.2,21.6 L5.3,15 Q5.5,11.7 10,11.5 Q14.5,11.7 14.7,15 L14.8,21.6 Z" fill="' + farbe + '"' + linie + "/>";
  s += '<path d="M10.6,11.6 Q14.4,11.9 14.6,15 L14.7,21.2 L11.4,21.2 Q12.4,16 10.6,11.6 Z" fill="#0B2238" opacity="0.14"/>';
  if (person.kleidung === "kiosk") {
    // Schürze mit Träger und Tasche
    s += '<path d="M7.2,15.2 H12.8 L13.2,21.8 H6.8 Z" fill="#FBF8F1"' + linie.replace("0.9", "0.6") + "/>" +
      '<path d="M7.6,15.2 L8.6,12 M12.4,15.2 L11.4,12" stroke="#FBF8F1" stroke-width="0.8"/>' +
      '<path d="M8.6,18.4 H11.4 V20 H8.6 Z" fill="none" stroke="' + farbe + '" stroke-width="0.5"/>';
  } else if (person.kleidung === "fischer") {
    // Latzhose aus gelbem Ölzeug über dem blauen Pullover
    s += '<path d="M7,16 H13 L13.2,21.8 H6.8 Z" fill="' + stil.hose + '"' + linie.replace("0.9", "0.6") + "/>" +
      '<path d="M7.6,16 L7.4,12.4 M12.4,16 L12.6,12.4" stroke="' + stil.hose + '" stroke-width="0.9"/>';
  } else {
    // Warnstreifen auf der Arbeitsjacke
    s += '<path d="M5.4,17.2 H14.6 M5.4,19.4 H14.6" stroke="#F1E9A8" stroke-width="0.9"/>';
  }
  // Hals und Kopf
  s += '<rect x="9" y="9.6" width="2" height="2.4" fill="' + stil.haut + '"/>';
  s += '<circle cx="10" cy="6.6" r="4.2" fill="' + stil.haut + '"' + linie + "/>";
  s += '<circle cx="8.5" cy="6.9" r="0.45" fill="' + tinte + '"/><circle cx="11.5" cy="6.9" r="0.45" fill="' + tinte + '"/>' +
    '<path d="M8.9,8.6 Q10,9.3 11.1,8.6" fill="none" stroke="' + tinte + '" stroke-width="0.5" stroke-linecap="round"/>';
  if (person.kleidung === "kiosk") {
    // Haare mit Zopf
    s += '<path d="M14,4.6 Q16.8,6.2 15.6,10.2" fill="none" stroke="' + stil.haare + '" stroke-width="1.8" stroke-linecap="round"/>' +
      '<path d="M5.8,6.4 Q5.8,2 10,2.2 Q14.2,2 14.2,6.4 Q12.8,4 10,4.2 Q7.2,4 5.8,6.4 Z" fill="' + stil.haare + '"' + linie.replace("0.9", "0.6") + "/>";
  } else if (person.kleidung === "fischer") {
    // Bart und Südwester
    s += '<path d="M6.3,7.8 Q10,12.4 13.7,7.8 Q12.8,9.9 10,10 Q7.2,9.9 6.3,7.8 Z" fill="' + stil.haare + '"/>' +
      '<path d="M8.9,8.7 Q10,9.2 11.1,8.7" fill="none" stroke="' + stil.haut + '" stroke-width="0.6" stroke-linecap="round"/>';
    s += '<path d="M5.2,5.4 Q5.4,1 10,1.1 Q14.6,1 14.8,5.4 Q17.4,5.9 17.2,6.8 Q10,5.6 2.8,6.8 Q2.6,5.9 5.2,5.4 Z" fill="#E2A92B"' +
      linie.replace("0.9", "0.7") + "/>";
  } else {
    // Schutzhelm
    s += '<path d="M5.5,5.4 Q5.5,1 10,1 Q14.5,1 14.5,5.4 Z" fill="#E8662A"' + linie.replace("0.9", "0.7") + "/>" +
      '<path d="M4.2,5.6 H15.8" stroke="' + tinte + '" stroke-width="1.4" stroke-linecap="round"/>' +
      '<path d="M4.4,5.5 H15.6" stroke="#E8662A" stroke-width="0.6" stroke-linecap="round"/>' +
      '<path d="M8,2.6 Q9,1.8 10.4,1.8" fill="none" stroke="#FFFFFF" stroke-opacity="0.55" stroke-width="0.6" stroke-linecap="round"/>';
  }
  return s + "</svg>";
}

// Setzt ein Element über der Karte an einen Ort (ort.x/ort.y in Prozent des Kartenkerns, siehe kartenPosition)
function platzieren(element, ort) {
  const lage = kartenPosition(ort);
  element.style.left = lage.left;
  element.style.top = lage.top;
}

// Knopf über der Karte; ort.x/ort.y in Prozent des Kartenkerns (siehe kartenPosition)
function kartenKnopf(klasse, ort, label, html, aktion) {
  const knopf = elementBauen("button", klasse);
  knopf.type = "button";
  platzieren(knopf, ort);
  knopf.setAttribute("aria-label", label);
  knopf.innerHTML = html;
  knopf.addEventListener("click", aktion);
  return knopf;
}

export function markerAnzeigen() {
  const z = zustand;
  const ebene = el("personen");
  ebene.innerHTML = "";

  // Infopunkte der Runde (Runde 1: einer pro Gebiet, danach einer im Gebiet der Runde)
  sichtbareInfopunkte(z).forEach(function (p) {
    const gelesen = infopunktGelesen(z, p.id);
    const gebiet = bereichName(p.region);
    ebene.appendChild(kartenKnopf("marker " + (gelesen ? "gelesen" : "ungelesen"), p,
      "Infopunkt " + gebiet + (gelesen ? " (gelesen, erneut öffnen)" : " öffnen"),
      '<span class="marker-zeichen" aria-hidden="true">' + (gelesen ? "✓" : "i") + "</span>" +
      '<span class="marker-name" aria-hidden="true">' + gebiet + "</span>",
      function () { infopunktOeffnen(p.id); }));
  });

  // Kegelrobbe: in Runde 1 erklärt sie in einer Sprechblase, was als Nächstes zu tun ist;
  // in den ROBBE_RUNDEN meldet sie den Zwischenstand (freiwillig, auch vor den Infopunkten anklickbar)
  if (z.runde === 1 && !z.beendet) {
    const robbe = elementBauen("div", "person robbe erklaert");
    platzieren(robbe, robbeOrt());
    robbe.innerHTML = '<p id="robbeSprechblase" class="robbe-sprechblase" aria-live="polite"></p>' + robbeSvg() +
      '<span class="person-name" aria-hidden="true">Kegelrobbe</span>';
    ebene.appendChild(robbe);
    robbeSprechblaseAktualisieren();
  } else if (robbeDa(z)) {
    const gelesen = z.robbeGelesen.indexOf(z.runde) >= 0;
    ebene.appendChild(kartenKnopf("person robbe " + (gelesen ? "gelesen" : "ungelesen"), robbeOrt(),
      gelesen ? "Kegelrobbe: Zwischenstand noch einmal ansehen" : "Kegelrobbe: Zwischenstand ansehen",
      '<span class="person-blase" aria-hidden="true">' + (gelesen ? "✓" : "!") + "</span>" + robbeSvg() +
      '<span class="person-name" aria-hidden="true">Kegelrobbe</span>',
      robbeOeffnen));
  } else if (!z.beendet) {
    const robbe = elementBauen("div", "person robbe ruhig");
    platzieren(robbe, robbeOrt());
    robbe.title = "Die Kegelrobbe meldet sich in Runde " + namenListe(ROBBE_RUNDEN.map(String)) + " mit deinem Zwischenstand.";
    robbe.innerHTML = robbeSvg() + '<span class="person-name" aria-hidden="true">Kegelrobbe</span>';
    ebene.appendChild(robbe);
  }

  // Personen erst, wenn die Pflicht-Infopunkte gelesen sind
  if (pflichtInfosOffen(z).length) { markerFreistellen(); return; }
  z.anliegen.forEach(function (a, index) {
    const p = PERSONEN[a.region];
    const wer = p.name + " (" + bereichName(a.region) + ")";
    const knopf = kartenKnopf("person " + (a.gelesen ? "gelesen" : "ungelesen"), p,
      a.gelesen ? wer + ": Anliegen gehört" : "Anliegen von " + wer + " anhören",
      '<span class="person-blase" aria-hidden="true">' + (a.gelesen ? "✓" : "…") + "</span>" + figurSvg(p) +
      '<span class="person-name" aria-hidden="true">' + p.name + "</span>",
      function () { anliegenOeffnen(index); });
    knopf.disabled = a.gelesen;
    ebene.appendChild(knopf);
  });
  personenHervorheben();
  markerFreistellen();
}

// Liegt ein Infopunkt oder eine Person unter dem Fenster „Zustand der Region“, rückt sie rechts daneben.
// Läuft nach jedem Zeichnen der Marker und nach dem Auf- und Zuklappen des Fensters.
export function markerFreistellen() {
  const fenster = el("kennzahlen").getBoundingClientRect();
  el("personen").querySelectorAll(".marker, .person:not(.robbe)").forEach(function (m) {
    m.style.marginLeft = "";
    const r = m.getBoundingClientRect();
    const verdeckt = r.left < fenster.right + 6 && r.right > fenster.left && r.top < fenster.bottom && r.bottom > fenster.top;
    if (verdeckt) m.style.marginLeft = Math.ceil(fenster.right + 6 - r.left) + "px";
  });
}
