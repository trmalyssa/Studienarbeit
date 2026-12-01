// ==========================================================
// SPIELREGELN
// ==========================================================
// Alle Stellschrauben für das Balancing an einer Stelle.

import { euro } from "../werkzeuge.js";

export const RUNDEN = 12;              // Spieldauer
export const ZIEL_RUNDEN = 3;          // das Ziel muss in den letzten 3 Runden (10 bis 12) gleichzeitig erfüllt sein
                                // (alle Texte im Spiel leiten sich aus diesem Wert ab: siehe zielFenster())
export const STARTBUDGET = 8000;
export const GRUNDEINKOMMEN = 1200;    // fester Anteil pro Runde
export const EINKOMMEN_FAKTOR = 0.65;  // Anteil aus Tourismus × Wirtschaft (je in %); bewusst knapp, damit auch
                                // späte Runden Entscheidungen verlangen (vorher 0,9: bis zu 39.000 € blieben übrig)
export const KOSTEN_FAKTOR = 1.5;      // Preisniveau aller Maßnahmen (Knappheit des Budgets)

// Kennzahlen nähern sich ihrem Richtwert: pro Runde wird dieser Anteil der
// Lücke geschlossen, höchstens aber MAX_AENDERUNG Prozentpunkte.
export const ANNAEHERUNG = 0.6;
export const MAX_AENDERUNG = 5;
// Die Akzeptanz reagiert träger, Sofortwirkungen von Maßnahmen klingen langsam ab
export const AKZEPTANZ_ANNAEHERUNG = 0.3;
export const AKZEPTANZ_MAX_AENDERUNG = 4;
export const AKZEPTANZ_SPERRE = 40;    // einschränkende Maßnahmen erst ab dieser Akzeptanz
// Gegenspieler des Tourismus: Ab dieser Gästezahl fühlen sich Einheimische
// überrannt. Jeder Punkt darüber senkt den Richtwert der Akzeptanz um UEBERLAUFEN.
export const TOURISMUS_GRENZE = 72;
export const UEBERLAUFEN = 0.5;

// Müll in Teilen pro 100 m Strand
export const MUELL_START = 250;        // Ausgangslage, nahe am OSPAR-Median 2018–2020 (252)
export const MUELL_SCHWELLE = 20;      // EU-Schwellenwert: unter 20 Teile = guter Umweltzustand
export const MUELL_ABTRAG = 0.5;       // Anteil des Bestands, den Wellen, Wind und Gezeiten pro Runde vom Strand holen.
                                // Im Spiel neutral dargestellt: Der Müll ist nicht weg, sondern wieder im Meer.
// Neuer Müll pro Runde aus drei Quellen (ohne Maßnahmen). Der Strand-Anteil
// gilt bei Tourismus 60 %; zur Hälfte wächst er mit der Zahl der Gäste.
export const EINTRAG_GRUND = { strand: 15, meer: 12.5, land: 15.5 };
export const TOURISMUS_BEZUG = 60;

// Belastungen der Meeresgesundheit (Punkte, die vom Höchstwert 100 abgehen).
// Die Erwärmung hat zwei Anteile: klima (Industrie und Energie, der Windpark senkt ihn) und flug (der
// Regionalflughafen). Sie sind getrennt, weil ein Windpark keine Flugzeuge sauberer macht.
export const DRUCK_START = { wasser: 7, fischerei: 6, klima: 2, flug: 1 };
// Gegenspieler der Ökologie: Wachstum belastet das Meer. Für jeden Punkt über diesen Grenzen
// kommt Belastung durch Abwasser, Schiffsverkehr und Küstenbebauung dazu.
export const WACHSTUM_GRENZE = { tourismus: 60, wirtschaft: 58 };
export const WACHSTUM_DRUCK = { tourismus: 0.15, wirtschaft: 0.15 };
// Müll belastet das Meer vor allem über den laufenden Eintrag, weniger über
// den Bestand am Strand. Deshalb hilft Aufräumen dem Meer nur wenig.
export const MUELL_DRUCK = { eintrag: 22, bestand: 8 };
export const EINTRAG_START = EINTRAG_GRUND.strand + EINTRAG_GRUND.meer + EINTRAG_GRUND.land;

export const STARTWERTE = {
  meeresgesundheit: 52,
  artenvielfalt: 52,
  wirtschaft: 50,
  tourismus: 60,
  akzeptanz: 70
};

// Sonderereignisse (Sturmflut, Algenblüte …) sind vorerst ausgeschaltet, damit
// sich das Grundkonzept ungestört prüfen lässt. Zum Einschalten auf true setzen.
// Bewusst behalten, solange sie aus sind: EREIGNISSE (Abschnitt 3), ereignisPlanErstellen,
// ereignisAusloesen, ereignisZeigen, Pop-up „Ereignis“ (index.html) und der EU-Förderaufruf
// (foerderaufruf, foerderHinweis, Etikett „gefördert“), den nur ein Ereignis auslöst.
export const EREIGNISSE_AKTIV = false;
// Zufallsereignisse: so viele, in diesen Runden. Level 1 bleibt ereignisfrei,
// in Level 3 bleibt Zeit, das Nachhaltigkeitsziel zu stabilisieren.
export const EREIGNIS_RUNDEN = { von: 4, bis: 8, anzahl: 4 };

// kostenFaktor: Preisnachlass oder -aufschlag auf alle Maßnahmen in diesem Level.
// Level 1 ist eine Aufbauhilfe: Wer früh handelt, kommt günstiger weg.
// gewicht: So stark zählt der Rundenscore dieses Levels im Nachhaltigkeitsscore. In der Einarbeitung
// zählt er halb (Ausprobieren soll sich nicht rächen), in der Stabilisierung eineinhalbfach.
export const LEVEL = [
  { nr: 1, name: "Einarbeitung",  von: 1,  bis: 3,  kostenFaktor: 0.8, gewicht: 0.5 },
  { nr: 2, name: "Bewährung",     von: 4,  bis: 9,  kostenFaktor: 1,   gewicht: 1 },
  { nr: 3, name: "Stabilisieren", von: 10, bis: 12, kostenFaktor: 1,   gewicht: 1.5 }
];

// Drei Säulen der Nachhaltigkeit: pro Runde eine Entscheidung je Säule
export const SAEULEN = [
  { id: "oeko",      name: "Ökologie", untertitel: "Meer und Artenvielfalt" },
  { id: "oekonomie", name: "Ökonomie", untertitel: "Tourismus und Wirtschaft" },
  { id: "sozial",    name: "Soziales", untertitel: "Akzeptanz der Bevölkerung" }
];
export const ZURUECKSTELLEN = "zurueckstellen";   // Entscheidung: in dieser Säule nichts umsetzen

// Reihenfolge der Regionen; jede Runde gelten die Ökologie-Maßnahmen für einen dieser Bereiche
export const REGIONEN_FOLGE = ["strand", "meer", "land"];

// Feste Angebotstabelle: welche Maßnahmen in welcher Runde zur Wahl stehen (Index 0 = Runde 1).
// Sie hängt nicht von den eigenen Entscheidungen ab. Deshalb stimmen die Etiketten „wieder in Runde X“
// und „letzte Gelegenheit“ immer, und man kann auf eine Maßnahme sparen. Bereits umgesetzte Maßnahmen
// (außer wiederholbaren) fallen aus dem Angebot heraus.
// Regeln beim Zusammenstellen:
// - Ökologie folgt dem Bereich der Runde (Strand → Meer → Land), jede Maßnahme kommt zwei- bis dreimal.
// - Ökonomie mischt in jeder Runde Wachstum (mit Nebenwirkungen) und grünere Wege.
// - Soziales wechselt im Takt von sechs Runden, jede Maßnahme kommt sechsmal.
export const ANGEBOT_PLAN = [
  /* 1 Strand */ { oeko: ["schilder", "kontrollen", "brutschutz"],        oekonomie: ["kreuzfahrt", "quoten", "fischmarkt"],      sozial: ["aufraeumen", "buergerdialog", "umweltbildung"] },
  /* 2 Meer   */ { oeko: ["netzrueckgabe", "schutzgebiet", "flugrouten"], oekonomie: ["flugverkehr", "gewerbe", "oekotourismus"], sozial: ["buergerdialog", "umweltbildung", "schallschutz"] },
  /* 3 Land   */ { oeko: ["pfand", "muellfaenger", "abwasser"],           oekonomie: ["quoten", "windpark", "fischmarkt"],        sozial: ["umweltbildung", "schallschutz", "umstiegshilfe"] },
  /* 4 Strand */ { oeko: ["schilder", "kontrollen", "strandreinigung"],   oekonomie: ["kreuzfahrt", "gewerbe", "hotels"],         sozial: ["schallschutz", "umstiegshilfe", "fischerkooperation"] },
  /* 5 Meer   */ { oeko: ["schutzgebiet", "selektivfang", "hafenabfall"], oekonomie: ["flugverkehr", "oekotourismus", "kurtaxe"], sozial: ["umstiegshilfe", "fischerkooperation", "aufraeumen"] },
  /* 6 Land   */ { oeko: ["muellfaenger", "abwasser", "aue"],             oekonomie: ["co2ausgleich", "windpark", "fischmarkt"],  sozial: ["fischerkooperation", "aufraeumen", "buergerdialog"] },
  /* 7 Strand */ { oeko: ["kontrollen", "brutschutz", "strandreinigung"], oekonomie: ["quoten", "hotels", "kurtaxe"],             sozial: ["aufraeumen", "buergerdialog", "umweltbildung"] },
  /* 8 Meer   */ { oeko: ["netzrueckgabe", "flugrouten", "hafenabfall"],  oekonomie: ["kreuzfahrt", "co2ausgleich", "oekotourismus"], sozial: ["buergerdialog", "umweltbildung", "schallschutz"] },
  /* 9 Land   */ { oeko: ["pfand", "abwasser", "biokraftstoff"],          oekonomie: ["flugverkehr", "gewerbe", "windpark"],      sozial: ["umweltbildung", "schallschutz", "umstiegshilfe"] },
  /* 10 Strand*/ { oeko: ["schilder", "brutschutz", "strandreinigung"],   oekonomie: ["quoten", "fischmarkt", "kurtaxe"],         sozial: ["schallschutz", "umstiegshilfe", "fischerkooperation"] },
  /* 11 Meer  */ { oeko: ["schutzgebiet", "selektivfang", "hafenabfall"], oekonomie: ["co2ausgleich", "hotels", "oekotourismus"], sozial: ["umstiegshilfe", "fischerkooperation", "aufraeumen"] },
  /* 12 Land  */ { oeko: ["muellfaenger", "biokraftstoff", "aue"],        oekonomie: ["kreuzfahrt", "flugverkehr", "gewerbe"],    sozial: ["fischerkooperation", "aufraeumen", "buergerdialog"] }
];

// Darstellung der Bereiche: eigene Farbe und eigenes Symbol, damit sofort klar ist,
// für welchen Bereich die Ökologie-Maßnahmen dieser Runde gelten (Etikett im Maßnahmen-Fenster)
export const BEREICH_STIL = {
  strand: { farbe: "#A86A12" },
  meer:   { farbe: "#0F6E8C" },
  land:   { farbe: "#4E7A2A" }
};

// Kegelrobbe: taucht in diesen Runden im Meer auf und meldet kurz den Zwischenstand. Freiwillig, ohne Strafe.
// In Runde 1 erklärt sie in einer Sprechblase, was als Nächstes zu tun ist.
// Sie liegt links unten in der Ecke des sichtbaren Meeres (siehe robbeOrt).
export const ROBBE_RUNDEN = [3, 6, 9];
export const ROBBE_RAND = { links: 48, unten: 10 };    // Abstand des Fußpunkts zur Ecke in Bildschirmpunkten

// Wissen: Anteil am Endergebnis
export const WISSEN_ANTEIL = 0.2;        // Endergebnis = 80 % Nachhaltigkeit + 20 % Wissen

// Anhörung: Wer ein Anliegen schneller als nach MINDEST_LESEZEIT Sekunden wegklickt,
// hat es nur überflogen und verliert am Rundenende Akzeptanz.
export const MINDEST_LESEZEIT = 2;       // Sekunden
export const ANHOERUNG_STRAFE = 3;       // Akzeptanzpunkte

export const BEREICHE = [
  { id: "strand", name: "Strand" },
  { id: "meer",   name: "Meer" },
  { id: "land",   name: "Land" }
];

// Die drei Quellen des Strandmülls
export const QUELLEN = [
  { id: "strand", name: "Strandbesucher" },
  { id: "meer",   name: "Fischerei und Schifffahrt" },
  { id: "land",   name: "Flüsse und Hinterland" }
];

// Mindestwerte des Nachhaltigkeitsziels. Sie gelten in den letzten ZIEL_RUNDEN Runden gleichzeitig.
// (Früher hieß das Ziel „guter Umweltzustand“. Dieser Begriff der EU-Meeresstrategie-Rahmenrichtlinie ist aber
// rein ökologisch definiert; das Ziel des Spiels umfasst auch Wirtschaft, Tourismus und Akzeptanz. Für den
// Strandmüll gilt weiter der EU-Schwellenwert des guten Umweltzustands.)
// Die Werte sind so gesetzt, dass mehrere unterschiedliche Wege das Ziel erreichen (geprüft mit
// tools/ziel-suche.js); höhere Werte machten es auf allen Wegen unerreichbar.
export const GUTER_ZUSTAND = { meeresgesundheit: 75, artenvielfalt: 75, wirtschaft: 55, tourismus: 50, akzeptanz: 55 };
export const AKZEPTANZ_MINDEST = GUTER_ZUSTAND.akzeptanz;

// Balken im Fenster „Zustand der Region“ (Akzeptanz steht im Kopfbalken)
export const KENNZAHLEN = [
  { id: "meeresgesundheit", name: "Meeresgesundheit", kurz: "Meer",       mindest: GUTER_ZUSTAND.meeresgesundheit },
  { id: "artenvielfalt",    name: "Artenvielfalt",    kurz: "Arten",      mindest: GUTER_ZUSTAND.artenvielfalt },
  { id: "wirtschaft",       name: "Wirtschaft",       kurz: "Wirtschaft", mindest: GUTER_ZUSTAND.wirtschaft },
  { id: "tourismus",        name: "Tourismus",        kurz: "Tourismus",  mindest: GUTER_ZUSTAND.tourismus }
];

// ---------- Bewertung: Kurs halten statt Rohwerte sammeln ----------
// Früher war der Score der Durchschnitt aller Rohwerte über alle 12 Runden. Dadurch war 100 Punkte
// rechnerisch unmöglich (Runde 1 liegt immer am Start) und „Nichts tun“ ergab schon 53 Punkte.
// Jetzt gilt: Jede Kennzahl hat in jeder Runde einen SOLLKURS (KURS). Maßnahmen wirken verzögert,
// deshalb steigt er anfangs flach. Wer auf oder über dem Kurs liegt, bekommt den Kursgrad 1;
// darunter sinkt der Kursgrad auf 0 (nach KURS_TOLERANZ Punkten).
export const KURS_TOLERANZ = 8;
// Die drei Säulen bündeln die Kennzahlen (Anteile je Säule, Summe = 1)
export const SAEULEN_KENNZAHLEN = {
  oeko:      { meeresgesundheit: 0.4, artenvielfalt: 0.3, strandmuell: 0.3 },
  oekonomie: { wirtschaft: 0.5, tourismus: 0.5 },
  sozial:    { akzeptanz: 1 }
};
// Rundenscore = (1 − SCHWAECHSTE) × Mittelwert der drei Säulen + SCHWAECHSTE × schwächste Säule.
// So lässt sich ein Defizit in einer Säule durch die anderen nur teilweise ausgleichen: Mindeststandards für
// alle drei Säulen. Das ist NICHT „starke Nachhaltigkeit“ im fachlichen Sinn (dort ist Naturkapital nicht
// ersetzbar, die Ökologie bildet eine feste Grenze); die Spielinfo und die Quizfrage erklären den Unterschied.
export const SAEULEN_SCHWAECHSTE = 0.6;

// Sollkurs als Stützpunkte [Runde, Sollwert]; dazwischen wird linear gerechnet, danach gilt der letzte Wert.
// Die Werte stammen aus dem Balancing-Test (tools/kurs-ableiten.js) und werden dort geprüft:
// Es muss mindestens ein Weg geben, der in allen 12 Runden auf Kurs liegt (≈ 100 Punkte).
// Tourismus und Akzeptanz liegen nicht mehr unter ihren Startwerten (früher 52 und 56): Sonst waren Ökonomie
// und Soziales fast immer „auf Kurs“, und nur die Ökologie entschied über den Score. Geprüft mit
// 3.000 Zufallsspielen: Ökonomie ist jetzt in rund 11 %, Soziales in rund 18 % der Runden die schwächste Säule
// (vorher 4 % und 8 %); der beste gefundene Weg erreicht 99,8 Punkte und das Nachhaltigkeitsziel.
export const KURS = {
  meeresgesundheit: [[0, 52],[1, 53],[2, 55],[3, 57],[4, 60],[5, 64],[6, 68],[7, 70],[8, 72],[9, 74],[10, 75]],
  artenvielfalt:    [[0, 52],[2, 52],[3, 53],[4, 57],[5, 61],[6, 65],[7, 69],[8, 72],[9, 74],[10, 75]],
  strandmuell:      [[0, 250],[1, 175],[2, 135],[3, 105],[4, 85],[5, 60],[6, 48],[7, 42],[8, 36],[9, 26],[10, 19]],   // Teile pro 100 m: weniger ist besser
  wirtschaft:       [[0, 50],[3, 51],[6, 54],[9, 56]],
  tourismus:        [[0, 58],[6, 60],[9, 62]],
  akzeptanz:        [[0, 62],[6, 60]]
};

export const KENNZAHL_NAMEN = {
  meeresgesundheit: "Meeresgesundheit",
  artenvielfalt:    "Artenvielfalt",
  strandmuell:      "Strandmüll",
  wirtschaft:       "Wirtschaft",
  tourismus:        "Tourismus",
  akzeptanz:        "Akzeptanz"
};

// Mindestbedingungen für das Nachhaltigkeitsziel.
// s = Momentaufnahme einer Runde (siehe momentaufnahme)
function mindestZiel(id, name, mindest) {
  return { id: id, text: name + " mind. " + mindest + " %",
    pruefen: function (s) { return s[id] >= mindest; },
    wert: function (s) { return s[id] + " %"; } };
}
export const ZIELE = [
  mindestZiel("meeresgesundheit", "Meeresgesundheit", GUTER_ZUSTAND.meeresgesundheit),
  mindestZiel("artenvielfalt", "Artenvielfalt", GUTER_ZUSTAND.artenvielfalt),
  { id: "strandmuell", text: "Strandmüll unter " + MUELL_SCHWELLE + " Teile pro 100 m",
    pruefen: function (s) { return s.strandmuell < MUELL_SCHWELLE; },
    wert: function (s) { return s.strandmuell + " Teile"; } },
  mindestZiel("wirtschaft", "Wirtschaft", GUTER_ZUSTAND.wirtschaft),
  mindestZiel("tourismus", "Tourismus", GUTER_ZUSTAND.tourismus),
  mindestZiel("akzeptanz", "Akzeptanz", GUTER_ZUSTAND.akzeptanz),
  { id: "budget", text: "Budget nicht im Minus",
    pruefen: function (s) { return s.budget >= 0; },
    wert: function (s) { return euro(s.budget); } }
];

// Ampelfarben der Balken: grün = Mindestwert erreicht, gelb = knapp darunter, rot = weit entfernt
export const AMPEL = { gruen: "#2E8B57", gelb: "#E2A92B", rot: "#C8382E" };
export const AMPEL_ABSTAND = 20;   // bis so viele Punkte unter dem Mindestwert ist der Balken gelb
