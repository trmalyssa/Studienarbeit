// ==========================================================
// SPIELREGELN
// ==========================================================
// Alle Stellschrauben für das Balancing an einer Stelle.


export const RUNDEN = 12;              // Spieldauer
export const ZIEL_RUNDEN = 3;          // das Ziel muss in den letzten 3 Runden (10 bis 12) gleichzeitig erfüllt sein
                                // (alle Texte im Spiel leiten sich aus diesem Wert ab: siehe zielFenster())
export const STARTBUDGET = 8000;
export const GRUNDEINKOMMEN = 1200;    // fester Anteil pro Runde
export const EINKOMMEN_FAKTOR = 0.65;  // Anteil aus Tourismus × Wirtschaft (je in %); knapp in Runde 2 bis 7.
                                // Weniger Geld träfe vor allem schwächere Spieler (geprüft), deshalb fordern
                                // die späten Runden über KLIMA_TREND statt über das Budget
export const KOSTEN_FAKTOR = 1.5;      // Preisniveau aller Maßnahmen (Knappheit des Budgets)

// Kennzahlen nähern sich ihrem Richtwert: pro Runde wird dieser Anteil der
// Lücke geschlossen, höchstens aber MAX_AENDERUNG Prozentpunkte.
export const ANNAEHERUNG = 0.6;
export const MAX_AENDERUNG = 5;
// Die Akzeptanz reagiert träger, Sofortwirkungen von Maßnahmen klingen langsam ab
export const AKZEPTANZ_ANNAEHERUNG = 0.3;
export const AKZEPTANZ_MAX_AENDERUNG = 4;
export const AKZEPTANZ_SPERRE = 50;    // einschränkende Maßnahmen erst ab dieser Akzeptanz
// Gegenspieler des Tourismus: Ab dieser Gästezahl fühlen sich Einheimische
// überrannt. Jeder Punkt darüber senkt den Richtwert der Akzeptanz um UEBERLAUFEN.
export const TOURISMUS_GRENZE = 72;
export const UEBERLAUFEN = 0.5;

// Müll in Teilen pro 100 m Strand
export const MUELL_START = 250;        // Ausgangslage, nahe am OSPAR-Median 2018–2020 (252)
export const MUELL_SCHWELLE = 20;      // EU-Schwellenwert: unter 20 Teilen = guter Umweltzustand
export const MUELL_ABTRAG = 0.5;       // Anteil des Bestands, den Wellen, Wind und Gezeiten pro Runde vom Strand holen.
                                // Im Spiel neutral dargestellt: Der Müll ist nicht weg, sondern wieder im Meer.
// Neuer Müll pro Runde aus drei Quellen (ohne Maßnahmen). Der Strand-Anteil
// gilt bei Tourismus 60 %; zu 70 % wächst er mit der Zahl der Gäste, 30 % fallen unabhängig davon an
// (siehe eintragBerechnen: 0,3 + 0,7 × Tourismus / TOURISMUS_BEZUG).
export const EINTRAG_GRUND = { strand: 15, meer: 12.5, land: 15.5 };
export const TOURISMUS_BEZUG = 60;

// Regionalflughafen: Mit false verschwindet er ganz aus dem Spiel (Karte, Maßnahmen, Anliegen, Quiz, Texte).
// Seine Maßnahmen ersetzt im Angebotsplan die zweite Angabe von flug(…), seine Belastung zählt zur Erwärmung.
export const FLUGHAFEN_AKTIV = false;
function flug(id, ersatz) {
  return FLUGHAFEN_AKTIV ? id : ersatz;
}

// Belastungen der Meeresgesundheit (Punkte, die vom Höchstwert 100 abgehen).
// Die Erwärmung hat zwei Anteile: klima (Industrie und Energie, der Windpark senkt ihn) und flug (der
// Regionalflughafen). Sie sind getrennt, weil ein Windpark keine Flugzeuge sauberer macht.
export const DRUCK_START = { wasser: 7, fischerei: 6, klima: FLUGHAFEN_AKTIV ? 2 : 3, flug: FLUGHAFEN_AKTIV ? 1 : 0 };
// Die Erwärmung wächst von selbst: ab Runde 4 jede Runde um 0,5 Punkte (Runde 12: +4,5). Wer nur früh
// handelt und dann aufhört, fällt dadurch am Ende wieder unter das Ziel. Mit Flughafen stammt die Hälfte davon
// aus dem wachsenden Flugverkehr (Biokraftstoff senkt diesen Teil), siehe belastungenBerechnen.
export const KLIMA_TREND = { ab: 4, proRunde: 0.5 };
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
// Sie hängt nicht von den eigenen Entscheidungen ab. Deshalb stimmt das Etikett „Letzte Chance in dieser Runde“
// immer, und man kann auf eine Maßnahme sparen. Bereits umgesetzte Maßnahmen
// (außer wiederholbaren) fallen aus dem Angebot heraus.
// Regeln beim Zusammenstellen:
// - Ökologie folgt dem Bereich der Runde (Strand → Meer → Land), jede Maßnahme kommt zwei- bis viermal
//   (ohne Flughafen: Schutzgebiet viermal, Pfand dreimal wirksam – in Runde 12 entfällt es, weil es erst nach zwei
//   Runden wirkt –, damit man sie nach einem Fehlstart noch nachholen kann).
//   Pfand in Runde 6 macht den Weg über die Müllquellen gangbar: Auch ganz ohne Aufräumaktion bleibt das Ziel
//   erreichbar (bester Weg 97 Punkte, 933 Zielwege). Ohne Pfand in Runde 6 waren es nur 95 Punkte und 106 Wege.
// - Ökonomie mischt in jeder Runde Wachstum (mit Nebenwirkungen) und grünere Wege. In Runde 11 stehen nur Karten,
//   die man meist noch nicht hat (Hotels und Siegel wären dort fast immer schon umgesetzt und fielen heraus).
// - Soziales kommt sechs- bis achtmal (ohne Flughafen ersetzen Aufräumaktion, Bürgerdialog und Kooperation
//   den Schallschutz).
// - Was in Runde 12 beschlossen wird, wirkt nur noch sofort (Akzeptanz, Aufräumaktion): Die übrigen Wirkungen
//   setzen erst nach dem Spielende ein.
// - flug(Flughafen-Maßnahme, Ersatz): Ohne Flughafen steht der Ersatz im Angebot (siehe FLUGHAFEN_AKTIV).
// - Den Ausbau des Flugverkehrs gibt es erst ab Level 2 (Runde 5, 7 und 9): Er ist ein echter Zielkonflikt
//   (mehr Gäste und Landeentgelte, aber Meer und Artenvielfalt leiden) und soll keine Anfängerfalle sein.
export const ANGEBOT_PLAN = [
  /* 1 Strand */ { oeko: ["schilder", "kontrollen", "brutschutz"],
                   oekonomie: ["kreuzfahrt", "quoten", "fischmarkt"],
                   sozial: ["aufraeumen", "buergerdialog", "umweltbildung"] },
  /* 2 Meer   */ { oeko: ["netzrueckgabe", "schutzgebiet", flug("flugrouten", "selektivfang")],
                   oekonomie: ["kreuzfahrt", "gewerbe", "oekotourismus"],
                   sozial: ["buergerdialog", "umweltbildung", flug("schallschutz", "fischerkooperation")] },
  /* 3 Land   */ { oeko: ["pfand", "muellfaenger", "abwasser"],
                   oekonomie: ["quoten", "windpark", "fischmarkt"],
                   sozial: ["umweltbildung", flug("schallschutz", "buergerdialog"), "umstiegshilfe"] },
  /* 4 Strand */ { oeko: ["schilder", "kontrollen", "strandreinigung"],
                   oekonomie: ["kreuzfahrt", "gewerbe", "hotels"],
                   sozial: ["umweltbildung", "umstiegshilfe", flug("schallschutz", "fischerkooperation")] },
  /* 5 Meer   */ { oeko: ["schutzgebiet", "selektivfang", "hafenabfall"],
                   oekonomie: [flug("flugverkehr", "gewerbe"), "oekotourismus", "kurtaxe"],
                   sozial: ["umstiegshilfe", "fischerkooperation", "aufraeumen"] },
  /* 6 Land   */ { oeko: ["pfand", "abwasser", "aue"],
                   oekonomie: [flug("co2ausgleich", "quoten"), "windpark", "fischmarkt"],
                   sozial: ["fischerkooperation", "aufraeumen", "buergerdialog"] },
  /* 7 Strand */ { oeko: ["kontrollen", "brutschutz", "strandreinigung"],
                   oekonomie: [flug("flugverkehr", "quoten"), "hotels", "kurtaxe"],
                   sozial: ["aufraeumen", "buergerdialog", "umweltbildung"] },
  /* 8 Meer   */ { oeko: ["netzrueckgabe", flug("flugrouten", "schutzgebiet"), "hafenabfall"],
                   oekonomie: ["kreuzfahrt", flug("co2ausgleich", "fischmarkt"), "oekotourismus"],
                   sozial: ["buergerdialog", "umweltbildung", flug("schallschutz", "aufraeumen")] },
  /* 9 Land   */ { oeko: ["pfand", flug("biokraftstoff", "muellfaenger"), "aue"],
                   oekonomie: [flug("flugverkehr", "kreuzfahrt"), "gewerbe", "windpark"],
                   sozial: ["umweltbildung", flug("schallschutz", "fischerkooperation"), "umstiegshilfe"] },
  /* 10 Strand*/ { oeko: ["schilder", "brutschutz", "strandreinigung"],
                   oekonomie: ["quoten", "fischmarkt", "kurtaxe"],
                   sozial: ["aufraeumen", "umstiegshilfe", flug("schallschutz", "fischerkooperation")] },
  /* 11 Meer  */ { oeko: ["schutzgebiet", "selektivfang", "hafenabfall"],
                   oekonomie: ["quoten", "fischmarkt", "gewerbe"],
                   sozial: ["umstiegshilfe", "fischerkooperation", "aufraeumen"] },
  /* 12 Land  */ { oeko: ["muellfaenger", flug("biokraftstoff", "pfand"), "aue"],
                   oekonomie: ["kreuzfahrt", flug("flugverkehr", "fischmarkt"), "gewerbe"],
                   sozial: ["fischerkooperation", "aufraeumen", "buergerdialog"] }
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
export const ROBBE_RAND = { links: 80, unten: 10 };     // Abstand des Fußpunkts zur Ecke in Bildschirmpunkten

// Wissen: Anteil am Endergebnis
export const WISSEN_ANTEIL = 0.2;        // Endergebnis = 80 % Nachhaltigkeit + 20 % Wissen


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
// Die Werte sind so gesetzt, dass viele unterschiedliche Wege das Ziel erreichen (Beam-Search über alle
// Entscheidungen, ohne Flughafen: der beste Weg erreicht 100 Punkte; unter 1.000 Zielwegen sind 699 verschiedene
// Maßnahmen-Mengen).
export const GUTER_ZUSTAND = { meeresgesundheit: 75, artenvielfalt: 75, wirtschaft: 55, tourismus: 50, akzeptanz: 55 };
export const AKZEPTANZ_MINDEST = GUTER_ZUSTAND.akzeptanz;

// Balken im Fenster „Zustand der Region“ (Akzeptanz steht im Kopfbalken). Achtung: Die Liste steuert auch die
// Simulation (runde.js bewegt genau diese Kennzahlen auf ihre Richtwerte zu); die Akzeptanz hat dort eigene Regeln.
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
// Die Werte stammen aus dem Balancing-Test (tools/kurs-ableiten.js, nicht im Repository) und wurden dort geprüft:
// Es muss mindestens ein Weg geben, der in allen 12 Runden auf Kurs liegt (≈ 100 Punkte).
// Die Sollwerte für Tourismus (ab 58) und Akzeptanz (ab 62) liegen näher an den Startwerten (60 und 70) als
// früher (52 und 56): Sonst waren Ökonomie und Soziales fast immer „auf Kurs“, und nur die Ökologie
// entschied über den Score. Geprüft mit 1.500 Spielen einer überlegten Strategie (Quellen zuerst, Anliegen
// folgen), ohne Flughafen: Ø 81 Punkte, Ziel in 21 %; Ökologie, Ökonomie und Soziales sind in 35 %, 29 % und 37 %
// der Runden die schwächste Säule. Zufällige Spiele erreichen Ø 56 (Ziel unter 1 %), „immer nichts tun“ 26 Punkte.
// Artenvielfalt in Runde 1: Soll 50 (so weit sinkt sie in Runde 1 ohne Maßnahmen), damit Runde 1 volle Punkte
// erlauben kann.
// Kein Fehlstart ist eine Sackgasse: Auch nach dem Kreuzfahrtanleger in Runde 1 bleibt das Ziel erreichbar (96 Punkte).
// (Mit Flughafen, Stand vor dieser Abstimmung: Ø 82 Punkte, Ziel in 16 %, Zufall Ø 52.)
export const KURS = {
  meeresgesundheit: [[0, 52],[1, 53],[2, 55],[3, 57],[4, 60],[5, 64],[6, 68],[7, 70],[8, 72],[9, 74],[10, 75]],
  artenvielfalt:    [[0, 50],[1, 50],[2, 52],[3, 53],[4, 57],[5, 61],[6, 65],[7, 69],[8, 72],[9, 74],[10, 75]],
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

// Mindestbedingungen für das Nachhaltigkeitsziel in den Zielrunden.
// s = Momentaufnahme einer Runde (siehe momentaufnahme). Der Strandmüll zählt im Schnitt der Zielrunden
// (pruefenGesamt), weil er von Runde zu Runde stark schwankt; die übrigen Werte in jeder Zielrunde.
function mindestZiel(id, name, mindest) {
  return { id: id, text: name + " mind. " + mindest + " %",
    pruefen: function (s) { return s[id] >= mindest; },
    wert: function (s) { return s[id] + " %"; } };
}
export const ZIELE = [
  mindestZiel("meeresgesundheit", "Meeresgesundheit", GUTER_ZUSTAND.meeresgesundheit),
  mindestZiel("artenvielfalt", "Artenvielfalt", GUTER_ZUSTAND.artenvielfalt),
  { id: "strandmuell", text: "Strandmüll im Schnitt unter " + MUELL_SCHWELLE + " Teilen pro 100 m",
    pruefen: function (s) { return s.strandmuell < MUELL_SCHWELLE; },
    pruefenGesamt: function (liste) {
      return liste.reduce(function (summe, s) { return summe + s.strandmuell; }, 0) / liste.length < MUELL_SCHWELLE;
    },
    wert: function (s) { return s.strandmuell + " Teile"; } },
  mindestZiel("wirtschaft", "Wirtschaft", GUTER_ZUSTAND.wirtschaft),
  mindestZiel("tourismus", "Tourismus", GUTER_ZUSTAND.tourismus),
  mindestZiel("akzeptanz", "Akzeptanz", GUTER_ZUSTAND.akzeptanz)
];

// Ampelfarben der Balken: grün = Mindestwert erreicht, gelb = knapp darunter, rot = weit entfernt
export const AMPEL = { gruen: "#2E8B57", gelb: "#E2A92B", rot: "#C8382E" };
export const AMPEL_ABSTAND = 20;   // bis so viele Punkte unter dem Mindestwert ist der Balken gelb
