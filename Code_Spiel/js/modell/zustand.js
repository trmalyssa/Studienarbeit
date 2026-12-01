// ==========================================================
// SPIELZUSTAND
// ==========================================================
// Der Zustand wird bei jedem neuen Spiel neu erzeugt. Andere Module ändern ihn über zustandSetzen.

import { EREIGNISSE } from "../daten/ereignisse.js";
import { EREIGNIS_RUNDEN, EREIGNISSE_AKTIV, MUELL_START, STARTBUDGET, STARTWERTE } from "../daten/regeln.js";
import { mischen } from "../werkzeuge.js";
import { momentaufnahme } from "./bewertung.js";
import { anliegenErstellen, leereAuswahl } from "./runde.js";
import { aktiveWirkung, eintragBerechnen } from "./simulation.js";

export let zustand = null;          // wird bei jedem neuen Spiel neu erzeugt
export let spielerName = "";

// Andere Module ersetzen den Zustand (neues Spiel, zurück zum Start) nur über diese Funktion
export function zustandSetzen(neu) {
  zustand = neu;
}

export function spielerNameSetzen(name) {
  spielerName = name;
}

export function neuerZustand(zufall) {
  const z = {
    runde: 1,
    budget: STARTBUDGET,
    akzeptanz: STARTWERTE.akzeptanz,
    kennzahlen: {
      meeresgesundheit: STARTWERTE.meeresgesundheit,
      artenvielfalt:    STARTWERTE.artenvielfalt,
      wirtschaft:       STARTWERTE.wirtschaft,
      tourismus:        STARTWERTE.tourismus
    },
    strandmuell: MUELL_START,
    eintrag: null,             // erwarteter Eintrag in der aktuellen Runde
    umgesetzt: {},             // id der Maßnahme → Liste der Runden
    effekte: [],               // { quelle, massnahme, start, ende, wirkung, gemeldet }
    ereignisPlan: ereignisPlanErstellen(zufall || Math.random),
    ereignis: null,            // Ereignis der aktuellen Runde
    foerderaufruf: null,       // offener EU-Förderaufruf
    auswahl: leereAuswahl(),   // je Säule: null = offen, ZURUECKSTELLEN oder id der Maßnahme
    zuletzt: null,             // aufgeklappte Karte im Entscheidungsfenster (id der Maßnahme oder "zurueckstellen:<säule>")
    trend: {},                 // Änderung jeder Kennzahl in der letzten Runde
    verlauf: [],               // Momentaufnahmen: Index 0 = Start, dann je Runde
    anliegen: [],              // Anliegen der aktuellen Runde (Sprechblasen)
    anhoerung: { gesamt: 0, zuSchnell: 0, proRunde: {} },   // Zähler für die Auswertung (Zuhören); proRunde: Abzug je Runde
    gesagt: [],                // bereits geäußerte Aussagen, z. B. "meer:netze"
    infopunkteGelesen: [],     // ids der geöffneten Infopunkte
    robbeGelesen: [],          // Runden, in denen die Kegelrobbe angeklickt wurde
    muellBilanz: null,         // Müllbilanz der letzten Runde (für das Strandmüll-Pop-up)
    quiz: { richtig: 0, gestellt: 0, bonusRichtig: 0, bonusGestellt: 0, ergebnisse: [] },
    beendet: false
  };
  z.eintrag = eintragBerechnen(z, aktiveWirkung(z, 1));
  z.anliegen = anliegenErstellen(z);
  z.verlauf.push(momentaufnahme(z, 0));
  return z;
}

// Verteilt die Zufallsereignisse auf zufällige Runden (jedes Ereignis höchstens einmal)
function ereignisPlanErstellen(zufall) {
  if (!EREIGNISSE_AKTIV) return {};
  const runden = [];
  for (let r = EREIGNIS_RUNDEN.von; r <= EREIGNIS_RUNDEN.bis; r++) {
    runden.push(r);
  }
  const ids = EREIGNISSE.map(function (e) { return e.id; });
  mischen(runden, zufall);
  mischen(ids, zufall);
  const plan = {};
  for (let i = 0; i < EREIGNIS_RUNDEN.anzahl && i < ids.length; i++) {
    plan[runden[i]] = ids[i];
  }
  return plan;
}
