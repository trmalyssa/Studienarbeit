// ==========================================================
// SIMULATIONSMODELL (reine Rechenfunktionen, keine Anzeige)
// ==========================================================
// Kosten, aktive Wirkungen, Eintrag, Belastungen, Richtwerte, Einnahmen.
//
// Grundidee des Modells
// - Strandmüll ist ein BESTAND. Er sinkt durch natürlichen Abtrag, durch
//   Aufräumen und durch maschinelle Reinigung und steigt jede Runde durch neuen
//   EINTRAG aus drei Quellen.
//   Bestand (neu) = Bestand − Reinigung − natürlicher Abtrag + Eintrag
// - Jede Kennzahl strebt auf einen RICHTWERT zu, der sich aus dem Zustand der
//   Region ergibt (z. B. Meeresgesundheit = 100 − Summe der Belastungen).
//   Pro Runde bewegt sie sich höchstens MAX_AENDERUNG Punkte. Dadurch wirken
//   Maßnahmen verzögert, aber nachvollziehbar.
// - Pro Runde trifft der Spieler DREI Entscheidungen, je eine pro Säule der
//   Nachhaltigkeit: Ökologie, Ökonomie und Soziales. In jeder Säule kann er auch
//   „Nichts tun“ wählen. Die ökologischen Maßnahmen wechseln mit der Region im Fokus
//   (Strand → Meer → Land).
// - GELD IST KNAPP: Das Budget reicht nicht für alle Maßnahmen. Wer alles
//   kaufen will, scheitert; wer nichts tut, auch. Jede Runde heißt deshalb:
//   Was ist jetzt am wichtigsten, und was kann warten?
// - VIELE WEGE: Für jedes Problem gibt es mindestens zwei Lösungen mit
//   unterschiedlichen Nebenwirkungen (hart gegen sanft, Vorbeugen gegen
//   Aufräumen, Wachstum gegen grüne Wirtschaft). Es gibt keine Pflicht-Maßnahme.
// - GEGENSPIELER: Zu viele Gäste kosten Akzeptanz, mehr Gäste bringen mehr Müll,
//   Schutz kostet oft Wirtschaft, Wachstum belastet oft das Meer. Der Flughafen
//   bringt Gäste, aber auch Fluglärm und Klimabelastung (nur mit FLUGHAFEN_AKTIV).
// - Wissen: Infopunkte auf der Karte (Runde 1 Pflicht, danach freiwillig),
//   Quiz am Rundenende und ein Abschlussquiz ergeben den Wissensscore.
// - Endergebnis = 80 % Nachhaltigkeitsscore + 20 % Wissensscore.

import { FOERDERPROGRAMME } from "../daten/foerderprogramme.js";
import { istUmgesetzt, MASSNAHMEN, WIRKUNG_TEXTE } from "../daten/massnahmen.js";
import {
  DRUCK_START, EINKOMMEN_FAKTOR, FLUGHAFEN_AKTIV, EINTRAG_GRUND, EINTRAG_START, GRUNDEINKOMMEN, KLIMA_TREND, KOSTEN_FAKTOR, LEVEL,
  MUELL_ABTRAG, MUELL_DRUCK, MUELL_SCHWELLE, MUELL_START, RUNDEN, TOURISMUS_BEZUG, TOURISMUS_GRENZE, UEBERLAUFEN,
  WACHSTUM_DRUCK, WACHSTUM_GRENZE
} from "../daten/regeln.js";
import { begrenzen, runden1, vorzeichen } from "../werkzeuge.js";

// Aktuelle Kosten: Basispreis plus Aufschlag für jede frühere Umsetzung (wiederholbare
// Maßnahmen), mal Preisniveau (KOSTEN_FAKTOR) und Level-Faktor, auf 50 € gerundet
export function kostenBerechnen(z, m) {
  const bisher = z.umgesetzt[m.id] ? z.umgesetzt[m.id].length : 0;
  const basis = m.kosten + (m.kostenAnstieg || 0) * bisher;
  const level = aktuellesLevel(Math.min(z.runde, RUNDEN));
  return Math.round(basis * KOSTEN_FAKTOR * level.kostenFaktor / 50) * 50;
}

// Aufschlag für jede weitere Umsetzung einer wiederholbaren Maßnahme, mit Preisniveau und Level-Faktor
export function aufschlagBerechnen(z, m) {
  const level = aktuellesLevel(Math.min(z.runde, RUNDEN));
  return Math.round((m.kostenAnstieg || 0) * KOSTEN_FAKTOR * level.kostenFaktor / 50) * 50;
}

export function aktuellesLevel(runde) {
  return LEVEL.find(function (l) { return runde >= l.von && runde <= l.bis; }) || LEVEL[LEVEL.length - 1];
}

// Summe aller Wirkungen, die in einer Runde aktiv sind
export function aktiveWirkung(z, runde) {
  const w = {
    eintragStrand: 1, eintragMeer: 1, eintragLand: 1,
    druckWasser: 0, druckFischerei: 0, druckKlima: 0, druckFlug: 0,
    tourismus: 0, wirtschaft: 0, artenvielfalt: 0, akzeptanz: 0,
    reinigung: 0, einnahmen: 0
  };
  z.effekte.forEach(function (e) {
    const aktiv = e.start <= runde && (e.ende === null || runde < e.ende);
    if (!aktiv) return;
    for (const schluessel in e.wirkung) {
      if (schluessel.indexOf("eintrag") === 0) {
        w[schluessel] *= e.wirkung[schluessel];   // Faktoren werden multipliziert
      } else {
        w[schluessel] += e.wirkung[schluessel];   // Punkte werden addiert
      }
    }
  });
  return w;
}

// Neuer Müll pro Runde aus den drei Quellen
export function eintragBerechnen(z, w) {
  const gaeste = 0.3 + 0.7 * z.kennzahlen.tourismus / TOURISMUS_BEZUG;   // mehr Gäste = mehr Müll
  const e = {
    strand: runden1(EINTRAG_GRUND.strand * gaeste * w.eintragStrand),
    meer:   runden1(EINTRAG_GRUND.meer * w.eintragMeer),
    land:   runden1(EINTRAG_GRUND.land * w.eintragLand)
  };
  e.gesamt = runden1(e.strand + e.meer + e.land);
  return e;
}

// 0 = so vermüllt wie zu Beginn, 1 = EU-Schwellenwert erreicht
function sauberkeit(muell) {
  return begrenzen((MUELL_START - muell) / (MUELL_START - MUELL_SCHWELLE), 0, 1);
}

// Klimawandel: Die Erwärmung nimmt ab Runde KLIMA_TREND.ab jede Runde um KLIMA_TREND.proRunde Punkte zu.
// Mit Flughafen stammt die Hälfte davon aus dem wachsenden Flugverkehr (Summe gleich); Biokraftstoff senkt diesen Teil.
function belastungenBerechnen(w, muell, eintrag, k, runde) {
  const erwaermung = KLIMA_TREND.proRunde * Math.max(0, (runde || 0) - KLIMA_TREND.ab + 1);
  const flugAnteil = FLUGHAFEN_AKTIV ? 0.5 : 0;
  const wachstum = WACHSTUM_DRUCK.tourismus * Math.max(0, k.tourismus - WACHSTUM_GRENZE.tourismus) +
                   WACHSTUM_DRUCK.wirtschaft * Math.max(0, k.wirtschaft - WACHSTUM_GRENZE.wirtschaft);
  return {
    muell: Math.round(MUELL_DRUCK.eintrag * Math.min(1, eintrag / EINTRAG_START) +
                      MUELL_DRUCK.bestand * Math.min(1, muell / MUELL_START)),
    wasser:    Math.max(0, Math.round(DRUCK_START.wasser + w.druckWasser + wachstum)),
    fischerei: Math.max(0, DRUCK_START.fischerei + w.druckFischerei),
    klima:     Math.max(0, Math.round(DRUCK_START.klima + w.druckKlima + erwaermung * (1 - flugAnteil))),
    flug:      Math.max(0, DRUCK_START.flug + w.druckFlug + erwaermung * flugAnteil)
  };
}

// Richtwerte: dorthin bewegen sich die Kennzahlen
export function richtwerteBerechnen(z, w, muellNeu, eintrag) {
  const k = z.kennzahlen;
  const b = belastungenBerechnen(w, muellNeu, eintrag, k, z.runde);
  const s = sauberkeit(muellNeu);
  const summe = b.muell + b.wasser + b.fischerei + b.klima + b.flug;
  // Überlaufener Ort: Ab TOURISMUS_GRENZE sinkt die Akzeptanz mit jedem Punkt mehr Gäste
  const ueberlaufen = UEBERLAUFEN * Math.max(0, k.tourismus - TOURISMUS_GRENZE);
  return {
    belastungen: b,
    // 100 minus alle Belastungen
    meeresgesundheit: begrenzen(Math.round(100 - summe), 0, 100),
    // folgt der Meeresgesundheit der Vorrunde (Verzögerung), Fischerei belastet zusätzlich
    artenvielfalt: begrenzen(Math.round(k.meeresgesundheit - 0.5 * b.fischerei + w.artenvielfalt), 0, 100),
    // Gäste mögen saubere Strände und klares Wasser
    tourismus: begrenzen(Math.round(48 + 15 * s + 0.3 * (k.meeresgesundheit - 45) + w.tourismus), 0, 100),
    // hängt am Tourismus und an Auflagen für die Betriebe
    wirtschaft: begrenzen(Math.round(48 + 0.35 * (k.tourismus - 50) + w.wirtschaft), 0, 100),
    // steigt mit Arbeitsplätzen und sichtbaren Erfolgen, sinkt bei Überlaufen
    akzeptanz: begrenzen(Math.round(44 + 0.4 * (k.wirtschaft - 50) + 10 * s + w.akzeptanz - ueberlaufen), 0, 100)
  };
}

// Bewegt einen Wert schrittweise auf seinen Richtwert zu
export function schritt(wert, richtwert, anteil, max) {
  let d = (richtwert - wert) * anteil;
  d = begrenzen(d, -max, max);
  d = Math.sign(d) * Math.round(Math.abs(d));
  return begrenzen(wert + d, 0, 100);
}

function laufendeKostenBerechnen(z) {
  let summe = 0;
  const liste = [];
  MASSNAHMEN.forEach(function (m) {
    if (m.laufendeKosten && istUmgesetzt(z, m.id)) {
      summe += m.laufendeKosten;
      liste.push({ name: m.name, betrag: m.laufendeKosten });
    }
  });
  return { summe: summe, liste: liste };
}

// Einnahmen einer Runde = Grundeinkommen + Faktor × Tourismus × Wirtschaft
//                       + Zusatzeinnahmen (z. B. Kurtaxe) + Förderprogramme − laufende Kosten
export function einnahmenBerechnen(z) {
  const k = z.kennzahlen;
  const anteil = Math.round(EINKOMMEN_FAKTOR * k.tourismus * k.wirtschaft);
  const programme = FOERDERPROGRAMME.filter(function (f) { return f.pruefen(z); });
  const foerderung = programme.reduce(function (s, f) { return s + f.betrag; }, 0);
  const laufend = laufendeKostenBerechnen(z);
  const zusatz = aktiveWirkung(z, Math.min(z.runde, RUNDEN)).einnahmen;
  return {
    grund: GRUNDEINKOMMEN,
    anteil: anteil,
    zusatz: zusatz,
    programme: programme,
    foerderung: foerderung,
    laufend: laufend,
    summe: GRUNDEINKOMMEN + anteil + zusatz + foerderung - laufend.summe
  };
}

// Prognose: Bei welchem Bestand pendelt sich der Strandmüll ein, wenn alles bisher Beschlossene wirkt und
// nichts dazukommt? Im Gleichgewicht gilt B = B · (1 − Reinigung) · (1 − Abtrag) + Eintrag.
// aktion: Anteil, den eine Aufräumaktion zusätzlich jede Runde entfernt (weglassen = keine Aktion)
export function muellGleichgewicht(z, aktion) {
  const w = aktiveWirkung(z, RUNDEN);
  const rest = (1 - (aktion || 0)) * (1 - begrenzen(w.reinigung, 0, 0.9)) * (1 - MUELL_ABTRAG);
  return Math.round(eintragBerechnen(z, w).gesamt / (1 - rest));
}

// Müllpunkte auf logarithmischer Skala: Jede Halbierung des Bestands zählt
// gleich viel. Von 250 auf 125 Teile bringt so viel wie von 40 auf 20.
// 100 Punkte gibt es erst unter dem Schwellenwert, also ab MUELL_SCHWELLE − 1 Teilen.
export function muellPunkte(muell) {
  const bestwert = MUELL_SCHWELLE - 1;
  const anteil = (Math.log(MUELL_START) - Math.log(Math.max(muell, 1))) /
                 (Math.log(MUELL_START) - Math.log(bestwert));
  return begrenzen(anteil, 0, 1) * 100;
}

// Wirkung in Klartext, z. B. "Müll von Strandbesuchern −40 %"
export function wirkungBeschreiben(wirkung) {
  return Object.keys(wirkung).map(function (k) {
    const v = wirkung[k];
    if (k.indexOf("eintrag") === 0) {
      return WIRKUNG_TEXTE[k] + " " + vorzeichen(Math.round((v - 1) * 100)) + " %";
    }
    if (k === "reinigung") return WIRKUNG_TEXTE[k] + " " + Math.round(v * 100) + " %";
    if (k === "einnahmen") return WIRKUNG_TEXTE[k] + " " + vorzeichen(v) + " €";
    return WIRKUNG_TEXTE[k] + " " + vorzeichen(v);
  }).join(", ");
}
