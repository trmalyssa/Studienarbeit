// ==========================================================
// BEWERTUNG: Sollkurs, Säulenindizes, Scores und Ziel
// ==========================================================

import { massnahmeFinden, sofortAkzeptanz } from "../daten/massnahmen.js";
import {
  KENNZAHL_NAMEN, KURS, KURS_TOLERANZ, MUELL_SCHWELLE, RUNDEN, SAEULEN, SAEULEN_KENNZAHLEN, SAEULEN_SCHWAECHSTE,
  WISSEN_ANTEIL, ZIEL_RUNDEN, ZIELE
} from "../daten/regeln.js";
import { begrenzen, runden1, vorzeichen } from "../werkzeuge.js";
import { aktuellesLevel, muellPunkte, wirkungBeschreiben } from "./simulation.js";

// ---------- Sollkurs, Säulenindizes und Rundenscore ----------
// Runden, in denen alle Mindestbedingungen gleichzeitig erfüllt sein müssen (z. B. 10 bis 12)
export function zielFenster() {
  return { von: RUNDEN - ZIEL_RUNDEN + 1, bis: RUNDEN };
}

// Sollwert einer Kennzahl in einer Runde: linear zwischen den Stützpunkten von KURS
export function kursSoll(id, runde) {
  const p = KURS[id];
  if (runde <= p[0][0]) return p[0][1];
  for (let i = 1; i < p.length; i++) {
    if (runde <= p[i][0]) {
      const a = p[i - 1];
      const b = p[i];
      return a[1] + (b[1] - a[1]) * (runde - a[0]) / (b[0] - a[0]);
    }
  }
  return p[p.length - 1][1];
}

// Alle Kennzahlen auf einer Skala von 0 bis 100 (beim Strandmüll: Müllpunkte)
export function kennzahlPunkte(id, wert) {
  return id === "strandmuell" ? muellPunkte(wert) : wert;
}

// Kursgrad: 1 = auf oder über dem Sollkurs, 0 = KURS_TOLERANZ Punkte darunter
export function kursGrad(id, wert, runde) {
  const luecke = kennzahlPunkte(id, kursSoll(id, runde)) - kennzahlPunkte(id, wert);
  return begrenzen(1 - luecke / KURS_TOLERANZ, 0, 1);
}

// Index jeder Säule (0 bis 100) in einer Momentaufnahme
function saeulenIndizes(s) {
  const index = {};
  Object.keys(SAEULEN_KENNZAHLEN).forEach(function (saeule) {
    const anteile = SAEULEN_KENNZAHLEN[saeule];
    index[saeule] = Object.keys(anteile).reduce(function (summe, id) {
      return summe + anteile[id] * 100 * kursGrad(id, s[id], s.runde);
    }, 0);
  });
  return index;
}

// Rundenscore: Mittelwert der drei Säulen, zu 60 % (SAEULEN_SCHWAECHSTE) aber durch die schwächste Säule bestimmt
function scoreBerechnen(s) {
  const index = saeulenIndizes(s);
  const werte = Object.keys(index).map(function (id) { return index[id]; });
  const mittel = werte.reduce(function (a, b) { return a + b; }, 0) / werte.length;
  const schwaechste = Math.min.apply(null, werte);
  return runden1((1 - SAEULEN_SCHWAECHSTE) * mittel + SAEULEN_SCHWAECHSTE * schwaechste);
}

export function momentaufnahme(z, runde) {
  const s = {
    runde: runde,
    meeresgesundheit: z.kennzahlen.meeresgesundheit,
    artenvielfalt: z.kennzahlen.artenvielfalt,
    wirtschaft: z.kennzahlen.wirtschaft,
    tourismus: z.kennzahlen.tourismus,
    akzeptanz: z.akzeptanz,
    strandmuell: z.strandmuell,
    eintrag: z.eintrag ? z.eintrag.gesamt : 0,
    budget: z.budget
  };
  const index = saeulenIndizes(s);
  s.saeulen = { oeko: runden1(index.oeko), oekonomie: runden1(index.oekonomie), sozial: runden1(index.sozial) };
  s.score = scoreBerechnen(s);
  return s;
}

// Nachhaltigkeitsscore: gewichteter Durchschnitt der Rundenscores (Gewicht je Level, siehe LEVEL)
function rundenGewicht(runde) {
  return aktuellesLevel(runde).gewicht;
}

export function gesamtScore(z) {
  const gespielt = z.verlauf.filter(function (s) { return s.runde >= 1; });
  if (gespielt.length === 0) return null;
  const summe = gespielt.reduce(function (a, s) { return a + rundenGewicht(s.runde) * s.score; }, 0);
  const gewicht = gespielt.reduce(function (a, s) { return a + rundenGewicht(s.runde); }, 0);
  return runden1(summe / gewicht);
}

// Alle Kennzahlen, die in einer Momentaufnahme hinter dem Sollkurs liegen (für die Rundenwertung im Bericht)
export function hinterDemKurs(s) {
  return SAEULEN.reduce(function (liste, sa) { return liste.concat(rueckstaende(s, sa.id)); }, []);
}

// Kennzahlen einer Säule, die in einer Momentaufnahme hinter dem Sollkurs liegen
function rueckstaende(s, saeuleId) {
  return Object.keys(SAEULEN_KENNZAHLEN[saeuleId]).filter(function (id) {
    return kursGrad(id, s[id], s.runde) < 1;
  }).map(function (id) {
    // Volle Punkte gibt es ab dem (gebrochenen) Sollwert: aufrunden bzw. beim Strandmüll abrunden, sonst stünde
    // z. B. „Wirtschaft 55 % (volle Punkte ab 55 %)“ als Abzug da, obwohl der Sollwert 55,3 ist.
    const soll = id === "strandmuell" ? Math.floor(kursSoll(id, s.runde)) : Math.ceil(kursSoll(id, s.runde));
    return { id: id, name: KENNZAHL_NAMEN[id], wert: s[id], soll: soll,
      einheit: id === "strandmuell" ? " Teile" : " %", hoeher: id !== "strandmuell" };
  });
}

// Welche Wirkungen schaden einer Säule? (Schlüssel und Wert aus „wirkung“ einer Maßnahme)
const SAEULE_SCHADEN = {
  oeko: function (k, v) {
    return (k.indexOf("eintrag") === 0 && v > 1) || (k.indexOf("druck") === 0 && v > 0) || (k === "artenvielfalt" && v < 0);
  },
  oekonomie: function (k, v) { return (k === "wirtschaft" || k === "tourismus") && v < 0; },
  sozial: function (k, v) { return k === "akzeptanz" && v < 0; }
};

// Welche Wirkungen eine Kennzahl treffen (für die Ursachen eines Rückstands)
const BETRIFFT = {
  strandmuell: function (k) { return k.indexOf("eintrag") === 0; },
  meeresgesundheit: function (k) { return k.indexOf("druck") === 0 || k.indexOf("eintrag") === 0; },
  artenvielfalt: function (k) { return k === "artenvielfalt" || k.indexOf("druck") === 0; },
  wirtschaft: function (k) { return k === "wirtschaft"; },
  tourismus: function (k) { return k === "tourismus"; },
  akzeptanz: function (k) { return k === "akzeptanz"; }
};

// Ursachen eines Einbruchs: Wirkungen früherer und aktueller Maßnahmen, die in dieser Runde gegen die Säule
// arbeiten, und zwar gegen die Kennzahlen, die hinter dem Kurs liegen (ids; leer = alle der Säule).
// Weil Maßnahmen verzögert wirken, zählt nicht, was in der Runde beschlossen wurde, sondern was in ihr
// wirkte (auch Beschlüsse aus früheren Runden). Dazu Sofortwirkungen auf die Akzeptanz.
function ursachen(z, runde, saeuleId, ids) {
  const liste = [];
  const schadet = function (k, v) {
    return SAEULE_SCHADEN[saeuleId](k, v) &&
      (!ids.length || ids.some(function (id) { return BETRIFFT[id](k); }));
  };
  z.effekte.forEach(function (e) {
    if (e.start > runde || (e.ende !== null && runde >= e.ende)) return;
    const teile = {};
    Object.keys(e.wirkung).forEach(function (k) { if (schadet(k, e.wirkung[k])) teile[k] = e.wirkung[k]; });
    if (!Object.keys(teile).length) return;
    const vorhanden = liste.find(function (u) { return u.massnahme === e.massnahme && u.beschlossen === e.beschlossen; });
    if (vorhanden) {
      vorhanden.text += ", " + wirkungBeschreiben(teile);
    } else {
      liste.push({ massnahme: e.massnahme, name: e.quelle, beschlossen: e.beschlossen, text: wirkungBeschreiben(teile) });
    }
  });
  if (saeuleId === "sozial") {
    massnahmenInRunde(z, runde).forEach(function (m) {
      const akzeptanz = sofortAkzeptanz(z, m, runde);
      if (akzeptanz >= 0) return;
      const text = "Akzeptanz sofort " + vorzeichen(akzeptanz);
      const vorhanden = liste.find(function (u) { return u.massnahme === m.id && u.beschlossen === runde; });
      if (vorhanden) {
        vorhanden.text = text + ", " + vorhanden.text;
      } else {
        liste.push({ massnahme: m.id, name: m.name, beschlossen: runde, text: text });
      }
    });
  }
  // Jüngste Beschlüsse zuerst
  return liste.sort(function (a, b) { return b.beschlossen - a.beschlossen; });
}

// Maßnahmen, die in einer Runde umgesetzt wurden
function massnahmenInRunde(z, runde) {
  const liste = [];
  Object.keys(z.umgesetzt).forEach(function (id) {
    if (z.umgesetzt[id].indexOf(runde) >= 0) liste.push(massnahmeFinden(id));
  });
  return liste;
}

// Die größten Konflikte des Spiels: Runden, in denen eine Säule deutlich nachgab,
// zusammen mit den Ursachen, die in dieser Runde wirkten (Anlass für die Reflexion)
export function konflikte(z, anzahl) {
  const liste = [];
  for (let i = 1; i < z.verlauf.length; i++) {
    const davor = z.verlauf[i - 1];
    const jetzt = z.verlauf[i];
    SAEULEN.forEach(function (sa) {
      const fall = davor.saeulen[sa.id] - jetzt.saeulen[sa.id];
      if (fall >= 8 && i > 1) {
        const grund = rueckstaende(jetzt, sa.id);
        liste.push({ runde: jetzt.runde, saeule: sa, von: davor.saeulen[sa.id], auf: jetzt.saeulen[sa.id],
          fall: fall, grund: grund, ursachen: ursachen(z, jetzt.runde, sa.id, grund.map(function (g) { return g.id; })) });
      }
    });
  }
  return liste.sort(function (a, b) { return b.fall - a.fall; }).slice(0, anzahl || 3);
}

// Kompetenzprofil (vereinfachte Stealth Assessment): Aus dem Spielverhalten wird abgeleitet,
// wie gut jemand Nachhaltigkeit anwendet. Jede Kompetenz hat eine Messgröße (Beleg) und einen Wert 0 bis 100.
export function kompetenzProfil(z) {
  const gespielt = z.verlauf.filter(function (s) { return s.runde >= 1; });
  const mittel = function (liste, f) {
    return liste.length ? liste.reduce(function (a, s) { return a + f(s); }, 0) / liste.length : 0;
  };
  const start = z.verlauf[0].eintrag;   // Müll-Eintrag zu Spielbeginn
  const ende = z.verlauf[z.verlauf.length - 1].eintrag;
  const senkung = begrenzen(1 - ende / start, 0, 1);
  const mitte = gespielt.filter(function (s) { return aktuellesLevel(s.runde).nr === 2; });
  const wissen = wissensScore(z);
  const liste = [
    { id: "ursachen", name: "Ursachen statt Symptome",
      wert: Math.round(100 * begrenzen(senkung / 0.7, 0, 1)),
      beleg: "Der Müll-Eintrag pro Runde sank um " + Math.round(senkung * 100) + " % (Ziel: 70 %)." },
    { id: "vorausschauen", name: "Vorausschauend handeln",
      wert: Math.round(mittel(mitte, function (s) { return s.saeulen.oeko; })),
      beleg: "Ökologie lag in den Runden 4 bis 9, in denen frühere Maßnahmen wirken, zu " +
        Math.round(mittel(mitte, function (s) { return s.saeulen.oeko; })) + " % auf Kurs." },
    { id: "abwaegen", name: "Säulen abwägen",
      wert: Math.round(mittel(gespielt, function (s) { return Math.min(s.saeulen.oeko, s.saeulen.oekonomie, s.saeulen.sozial); })),
      beleg: "Die schwächste Säule lag im Schnitt bei " +
        Math.round(mittel(gespielt, function (s) { return Math.min(s.saeulen.oeko, s.saeulen.oekonomie, s.saeulen.sozial); })) +
        " von 100." },
    { id: "beteiligen", name: "Menschen mitnehmen",
      wert: Math.round(mittel(gespielt, function (s) { return s.saeulen.sozial; })),
      beleg: "Soziales lag im Schnitt bei " + Math.round(mittel(gespielt, function (s) { return s.saeulen.sozial; })) + " von 100." },
    { id: "wissen", name: "Wissen anwenden",
      wert: wissen === null ? 0 : Math.round(wissen),
      beleg: wissen === null ? "Keine Quizfrage beantwortet." : z.quiz.richtig + " von " + z.quiz.gestellt + " Quizfragen richtig." }
  ];
  return liste;
}

// Wissensscore: Anteil richtiger Antworten (Rundenquiz und Abschlussquiz)
export function wissensScore(z) {
  if (!z.quiz.gestellt) return null;
  return runden1(100 * z.quiz.richtig / z.quiz.gestellt);
}

// Endergebnis = (1 − WISSEN_ANTEIL) × Nachhaltigkeit + WISSEN_ANTEIL × Wissen
export function endScore(z) {
  const n = gesamtScore(z);
  const w = wissensScore(z);
  if (n === null) return null;
  if (w === null) return n;
  return runden1((1 - WISSEN_ANTEIL) * n + WISSEN_ANTEIL * w);
}

// Zwischenstand während der Zielrunden: Welche Bedingung ist in einer schon gespielten Zielrunde verfehlt?
// Der Strandmüll zählt im Schnitt; solange noch Zielrunden fehlen, ist er nur ein Zwischenwert.
export function zielZwischenstand(z) {
  const gespielt = z.verlauf.filter(function (s) { return s.runde > RUNDEN - ZIEL_RUNDEN; });
  const verfehlt = [];
  ZIELE.forEach(function (ziel) {
    if (ziel.pruefenGesamt) return;
    const s = gespielt.find(function (x) { return !ziel.pruefen(x); });
    if (s) verfehlt.push({ runde: s.runde, ziel: ziel, wert: ziel.wert(s) });
  });
  // Strandmüll zählt im Schnitt: Wie viele Teile dürfen es in den restlichen Zielrunden höchstens sein?
  const summe = gespielt.reduce(function (a, s) { return a + s.strandmuell; }, 0);
  const rest = ZIEL_RUNDEN - gespielt.length;
  const muellHoechstens = rest > 0 ? Math.ceil((MUELL_SCHWELLE * ZIEL_RUNDEN - summe) / rest) - 1 : null;
  const muellSchnitt = gespielt.length ? summe / gespielt.length : null;
  return { gespielt: gespielt.length, rest: rest, verfehlt: verfehlt, muellSchnitt: muellSchnitt, muellHoechstens: muellHoechstens };
}

// Prüft die Mindestbedingungen in den letzten ZIEL_RUNDEN Runden
export function zielAuswertung(z) {
  const pruefrunden = z.verlauf.filter(function (s) { return s.runde > RUNDEN - ZIEL_RUNDEN; });
  const details = ZIELE.map(function (ziel) {
    const verfehlt = pruefrunden.filter(function (s) { return !ziel.pruefen(s); });
    const ok = ziel.pruefenGesamt ? ziel.pruefenGesamt(pruefrunden) : !verfehlt.length;
    const schnitt = ziel.pruefenGesamt && pruefrunden.length
      ? pruefrunden.reduce(function (a, s) { return a + s[ziel.id]; }, 0) / pruefrunden.length : null;
    return {
      ziel: ziel,
      erfuellt: pruefrunden.length === ZIEL_RUNDEN && ok,
      schnitt: schnitt,
      verfehlt: verfehlt.map(function (s) { return { runde: s.runde, wert: ziel.wert(s) }; })
    };
  });
  return {
    erreicht: details.every(function (d) { return d.erfuellt; }),
    details: details
  };
}
