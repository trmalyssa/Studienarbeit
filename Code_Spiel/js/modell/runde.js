// ==========================================================
// RUNDE: Angebot, Anliegen, Infopunkte, Status der Maßnahmen, Rundenabschluss
// ==========================================================

import { istUmgesetzt, massnahmeFinden, sofortAkzeptanz } from "../daten/massnahmen.js";
import { AUSSAGEN } from "../daten/personen.js";
import {
  AKZEPTANZ_ANNAEHERUNG, AKZEPTANZ_MAX_AENDERUNG, AKZEPTANZ_SPERRE, ANGEBOT_PLAN,
  ANNAEHERUNG, BEREICHE, KENNZAHLEN, MAX_AENDERUNG, MUELL_ABTRAG, MUELL_SCHWELLE, REGIONEN_FOLGE, RUNDEN, SAEULEN,
  ZURUECKSTELLEN
} from "../daten/regeln.js";
import { INFOPUNKT_PFLICHT_RUNDE, INFOPUNKTE } from "../daten/wissen.js";
import { begrenzen } from "../werkzeuge.js";
import { momentaufnahme, zielZwischenstand } from "./bewertung.js";
import {
  aktiveWirkung, aufschlagBerechnen, einnahmenBerechnen, eintragBerechnen, kostenBerechnen, richtwerteBerechnen,
  schritt, wirkungBeschreiben
} from "./simulation.js";

export function leereAuswahl() {
  return { oeko: null, oekonomie: null, sozial: null };
}

// Region, der eine Runde gewidmet ist (Strand → Meer → Land → Strand …)
export function regionDerRunde(runde) {
  return REGIONEN_FOLGE[(runde - 1) % REGIONEN_FOLGE.length];
}

export function bereichName(id) {
  return BEREICHE.find(function (b) { return b.id === id; }).name;
}

// Maßnahmen, die laut ANGEBOT_PLAN in einer Runde für eine Säule vorgesehen sind (ohne Prüfung auf „umgesetzt“).
// Eine Maßnahme, bei der auch nur eine Wirkung erst nach der letzten Runde einsetzen würde, steht nicht zur Wahl:
// Man bezahlte für etwas, das im Spiel nicht mehr ankommt. In Runde 12 bleiben so nur Maßnahmen mit Sofortwirkung.
export function planDerRunde(saeule, runde) {
  const zeile = ANGEBOT_PLAN[runde - 1];
  return zeile ? zeile[saeule].map(massnahmeFinden).filter(function (m) {
    return m && m.wirkungen.every(function (w) { return runde + w.ab <= RUNDEN; });
  }) : [];
}

// Angebot einer Säule in einer Runde: der feste Plan ohne bereits umgesetzte Maßnahmen
// (wiederholbare bleiben im Angebot)
export function angebot(z, saeule, runde) {
  return planDerRunde(saeule, runde).filter(function (m) {
    return m.wiederholbar || !istUmgesetzt(z, m.id);
  });
}

// In welcher späteren Runde steht eine Maßnahme wieder zur Wahl? Weil der Plan fest ist, hängt die
// Antwort nicht von den eigenen Entscheidungen ab. Ergebnis: Rundennummer oder null (danach nicht mehr)
export function naechstesAngebot(z, m) {
  for (let r = z.runde + 1; r <= RUNDEN; r++) {
    if (planDerRunde(m.saeule, r).indexOf(m) >= 0) return r;
  }
  return null;
}

function istAngeboten(z, m) {
  return angebot(z, m.saeule, z.runde).indexOf(m) >= 0;
}

// Summe der geplanten Kosten, ohne die angegebene Säule
export function geplanteKosten(z, ausserSaeule) {
  let summe = 0;
  SAEULEN.forEach(function (s) {
    const id = z.auswahl[s.id];
    if (s.id === ausserSaeule || !id || id === ZURUECKSTELLEN) return;
    const m = massnahmeFinden(id);
    if (m) summe += kostenBerechnen(z, m);
  });
  return summe;
}

export function entscheidungenOffen(z) {
  return SAEULEN.filter(function (s) { return !z.auswahl[s.id]; });
}

// Wählt für jede Region dieser Runde das wichtigste Anliegen.
// Runde 1: alle drei Regionen, danach nur die Region der Runde und nur, wenn die Person etwas Neues sagt.
export function anliegenErstellen(z) {
  const regionen = z.runde === 1 ? REGIONEN_FOLGE.slice() : [regionDerRunde(z.runde)];
  const w = aktiveWirkung(z, z.runde);
  return regionen.map(function (region) {
    const passend = AUSSAGEN[region].filter(function (a) {
      return a.wenn(z, w) && (!a.wunsch || wunschImAngebot(z, a.wunsch));
    });
    const neu = passend.filter(function (a) { return z.gesagt.indexOf(region + ":" + a.id) < 0; });
    if (!neu.length) return null;
    const auswahl = neu.slice().sort(function (a, b) { return b.prio - a.prio; })[0];
    z.gesagt.push(region + ":" + auswahl.id);
    const wunsch = auswahl.wunsch || (auswahl.passt && wunschImAngebot(z, auswahl.passt) ? auswahl.passt : null);
    return { region: region, text: auswahl.text, wunsch: wunsch, gelesen: false };
  }).filter(Boolean);
}

// Steht die gewünschte Maßnahme in dieser Runde zur Wahl (und ist noch nicht umgesetzt)?
function wunschImAngebot(z, id) {
  const m = massnahmeFinden(id);
  return Boolean(m) && angebot(z, m.saeule, z.runde).indexOf(m) >= 0;
}

export function offeneAnliegen(z) {
  return z.anliegen.filter(function (a) { return !a.gelesen; });
}

export function infopunktGelesen(z, id) {
  return z.infopunkteGelesen.indexOf(id) >= 0;
}

// Infopunkte der aktuellen Runde (nur in ihrer Runde sichtbar)
export function sichtbareInfopunkte(z) {
  if (z.beendet) return [];
  return INFOPUNKTE.filter(function (p) { return p.runde === z.runde; });
}

// Pflicht-Infopunkte (Runde 1), die noch nicht gelesen sind
export function pflichtInfosOffen(z) {
  if (z.runde !== INFOPUNKT_PFLICHT_RUNDE) return [];
  return sichtbareInfopunkte(z).filter(function (p) { return !infopunktGelesen(z, p.id); });
}

export function rundeBereit(z) {
  return !z.beendet && pflichtInfosOffen(z).length === 0 && offeneAnliegen(z).length === 0 &&
    entscheidungenOffen(z).length === 0;
}

// Kann die Maßnahme gerade gewählt werden? Das Budget berücksichtigt die
// in den anderen Säulen geplanten Maßnahmen.
export function massnahmeStatus(z, m) {
  if (!istAngeboten(z, m)) {
    return { moeglich: false, art: "nicht-angeboten", grund: "In dieser Runde nicht im Angebot" };
  }
  if (!m.wiederholbar && istUmgesetzt(z, m.id)) {
    return { moeglich: false, art: "fertig", grund: "Umgesetzt in Runde " + z.umgesetzt[m.id][0] };
  }
  if (m.einschraenkend && z.akzeptanz < AKZEPTANZ_SPERRE) {
    return { moeglich: false, art: "gesperrt", grund: "Gesperrt: Akzeptanz unter " + AKZEPTANZ_SPERRE + " %" };
  }
  if (z.budget - geplanteKosten(z, m.saeule) < kostenBerechnen(z, m)) {
    return { moeglich: false, art: "budget", grund: "Budget reicht nicht" };
  }
  return { moeglich: true, art: "", grund: "" };
}

// Prüfung beim Verbuchen (Akzeptanz vom Rundenbeginn, damit Anzeige und Rechnung übereinstimmen)
function buchbar(z, m, akzeptanzStart) {
  return istAngeboten(z, m) &&
    (m.wiederholbar || !istUmgesetzt(z, m.id)) &&
    !(m.einschraenkend && akzeptanzStart < AKZEPTANZ_SPERRE) &&
    z.budget >= kostenBerechnen(z, m);
}

// Rechnet eine komplette Runde durch und liefert einen Bericht.
// Ablauf: Maßnahmen der drei Säulen verbuchen → aktive Wirkungen →
//         Müllbilanz → Kennzahlen → Einnahmen → Verlauf →
//         nächste Runde vorbereiten
export function rundeAbschliessen(z, auswahl) {
  auswahl = auswahl || {};
  const r = z.runde;
  const vorher = momentaufnahme(z, r);
  const akzeptanzStart = z.akzeptanz;
  const bericht = {
    runde: r, entscheidungen: [], ausgaben: 0,
    neuWirksam: [], ausgelaufen: []
  };

  // 1. Maßnahmen der drei Säulen verbuchen
  let aktion = 0;   // Anteil des Strandmülls, den eine Aufräumaktion in dieser Runde entfernt
  SAEULEN.forEach(function (s) {
    const id = auswahl[s.id];
    const m = id && id !== ZURUECKSTELLEN ? massnahmeFinden(id) : null;
    if (!m || m.saeule !== s.id || !buchbar(z, m, akzeptanzStart)) {
      bericht.entscheidungen.push({ saeule: s, massnahme: null, erklaerung: "" });
      return;
    }
    const kosten = kostenBerechnen(z, m);
    z.budget -= kosten;
    bericht.ausgaben += kosten;
    const akzeptanz = sofortAkzeptanz(z, m, r);
    z.akzeptanz = begrenzen(z.akzeptanz + akzeptanz, 0, 100);
    aktion = Math.max(aktion, m.reinigung || 0);
    m.wirkungen.forEach(function (e) {
      const start = r + e.ab;
      z.effekte.push({
        quelle: m.name, massnahme: m.id, beschlossen: r,
        start: start, ende: e.dauer ? start + e.dauer : null,
        wirkung: e.wirkung, gemeldet: false
      });
    });
    if (!z.umgesetzt[m.id]) z.umgesetzt[m.id] = [];
    z.umgesetzt[m.id].push(r);
    bericht.entscheidungen.push({ saeule: s, massnahme: m, kosten: kosten, akzeptanz: akzeptanz,
      erklaerung: m.erklaerung(r, aufschlagBerechnen(z, m)) });
  });

  // 2. Wirkungen dieser Runde (inklusive der eben verbuchten). Mehrere Wirkungen derselben Maßnahme
  //    erscheinen im Bericht als ein Eintrag.
  const w = aktiveWirkung(z, r);
  const sammeln = function (liste, e) {
    const vorhanden = liste.find(function (x) { return x.titel === e.quelle && x.beschlossen === e.beschlossen; });
    if (vorhanden) {
      vorhanden.text += ", " + wirkungBeschreiben(e.wirkung);
    } else {
      liste.push({ titel: e.quelle, massnahme: e.massnahme, beschlossen: e.beschlossen, text: wirkungBeschreiben(e.wirkung) });
    }
  };
  z.effekte.forEach(function (e) {
    if (e.start === r && !e.gemeldet) {
      e.gemeldet = true;
      sammeln(bericht.neuWirksam, e);
    }
    if (e.ende === r) sammeln(bericht.ausgelaufen, e);
  });

  // 3. Müllbilanz: Bestand − Reinigung − Abtrag + Eintrag
  //    Reinigung = Aufräumaktion und Strandreinigungsmaschine; beide wirken nacheinander
  const eintrag = eintragBerechnen(z, w);
  const bestand = z.strandmuell;
  const maschine = begrenzen(w.reinigung, 0, 0.9);
  const entfernt = Math.round(bestand * (1 - (1 - aktion) * (1 - maschine)));
  const abtrag = Math.round((bestand - entfernt) * MUELL_ABTRAG);
  const neu = Math.max(0, Math.round(bestand - entfernt - abtrag + eintrag.gesamt));
  bericht.muell = { runde: r, bestand: bestand, entfernt: entfernt, abtrag: abtrag, eintrag: eintrag, neu: neu };
  z.muellBilanz = bericht.muell;
  z.strandmuell = neu;

  // 4. Kennzahlen bewegen sich auf ihre Richtwerte zu
  const ziel = richtwerteBerechnen(z, w, neu, eintrag.gesamt);
  KENNZAHLEN.forEach(function (kz) {
    z.kennzahlen[kz.id] = schritt(z.kennzahlen[kz.id], ziel[kz.id], ANNAEHERUNG, MAX_AENDERUNG);
  });
  z.akzeptanz = schritt(z.akzeptanz, ziel.akzeptanz, AKZEPTANZ_ANNAEHERUNG, AKZEPTANZ_MAX_AENDERUNG);
  bericht.richtwerte = ziel;

  // 5. Einnahmen und Förderungen
  const einnahmen = einnahmenBerechnen(z);
  z.budget += einnahmen.summe;
  bericht.einnahmen = einnahmen;

  // 6. Verlauf und Trend
  z.eintrag = eintrag;
  const nachher = momentaufnahme(z, r);
  z.verlauf.push(nachher);
  ["meeresgesundheit", "artenvielfalt", "wirtschaft", "tourismus", "akzeptanz", "strandmuell"]
    .forEach(function (id) { z.trend[id] = nachher[id] - vorher[id]; });
  bericht.vorher = vorher;
  bericht.nachher = nachher;

  // 7. Nächste Runde vorbereiten
  z.runde = r + 1;
  z.auswahl = leereAuswahl();
  z.zuletzt = null;
  if (z.runde > RUNDEN) {
    z.beendet = true;
  } else {
    z.eintrag = eintragBerechnen(z, aktiveWirkung(z, z.runde));
  }
  z.anliegen = z.beendet ? [] : anliegenErstellen(z);
  return bericht;
}

// Vorausrechnung auf einer Kopie: spielt die restlichen Runden mit wahl(k) durch (ohne wahl: nichts tun).
// Für Prognosen (Kegelrobbe, Ziel-Warnung im Bericht); der Spielzustand bleibt unverändert.
export function vorausrechnen(z, wahl) {
  const k = structuredClone(z);
  while (!k.beendet) rundeAbschliessen(k, wahl ? wahl(k) : {});
  return k;
}

// Ist der Strandmüll-Schnitt der Zielrunden nicht mehr zu schaffen? Rechnerisch (Summe schon zu hoch) oder vor
// der letzten Zielrunde auch nicht mit einer Aufräumaktion (Vorausrechnung; andere Maßnahmen wirken dann zu spät).
export function muellZielVerloren(z) {
  const zw = zielZwischenstand(z);
  if (!zw.gespielt) return false;
  if (!zw.rest) return zw.muellSchnitt >= MUELL_SCHWELLE;
  if (zw.muellHoechstens < 0) return true;
  if (zw.rest > 1) return false;
  const k = vorausrechnen(z, function () { return { sozial: "aufraeumen" }; });
  return zielZwischenstand(k).muellSchnitt >= MUELL_SCHWELLE;
}
