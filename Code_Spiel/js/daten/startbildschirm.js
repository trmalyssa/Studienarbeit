// ==========================================================
// STARTBILDSCHIRM: MEERESFAKTEN, HINTERGRUNDBILDER, SPRACHEN (nur Daten)
// ==========================================================

// Hintergrundbilder: eigene Fotos in den Ordner "bilder" legen (Querformat,
// mindestens 1920 px breit, ruhige Motive wie Dünen, Strand oder Watt).
// Fehlt ein Bild, wird es übersprungen. Fehlen alle, erscheint eine
// gezeichnete Küstenszene. "nachweis" steht unten rechts auf dem Startbildschirm
// und im Pop-up „Quellen“ (bei Fotos mit CC-Lizenz Pflicht).
export const HINTERGRUNDBILDER = [
  { datei: "bilder/start-1.jpg", nachweis: "" },
  { datei: "bilder/start-2.jpg", nachweis: "" },
  { datei: "bilder/start-3.jpg", nachweis: "" },
  { datei: "bilder/start-4.jpg", nachweis: "" }
];

export const START_BILD_DAUER = 16000;   // ms, so lange steht ein Hintergrundbild
export const START_VERSION = "Version 11";

// Ladebildschirm nach Namenseingabe und Spielstart (siehe Abschnitt „Ladebildschirm“ unten).
// Feste Gesamtdauer: Der Ladebildschirm steht immer genau gesamtDauer ms, egal wie oft übersprungen wird.
// Ohne Eingriff wechselt der Fakt alle faktDauer ms (bei 8 s / 4 s also 2 Fakten, jeder volle 4 s).
// gesamtDauer sollte ein Vielfaches von faktDauer sein, sonst wird der letzte Fakt abgeschnitten.
// Überspringen (Enter, Leertaste, Maustaste) zeigt sofort den nächsten Fakt und startet nur die
// Faktuhr neu, die Gesamtuhr läuft unverändert weiter.
export const LADEBILDSCHIRM = {
  gesamtDauer: 8000,      // ms, feste Gesamtlaufzeit des Ladebildschirms (2 × faktDauer)
  faktDauer: 4000          // ms, so lange steht ein Fakt, wenn niemand überspringt
};

// Statuszeile unter dem Balken, eine pro Drittel der Gesamtzeit
export const LADE_STATUS = [
  "Küstenabschnitt wird vermessen …",
  "Müllfunde werden gezählt …",
  "Region wird übergeben …"
];

// Kurze Zusatzzeile neben dem Titel; bei jedem Öffnen des Startbildschirms eine andere
const START_SPLASH = [
  "Schütze das Watt, rette die Zukunft!",
  "Wie viel Müll verträgt ein Strand?",
  "Deine Küste. Deine Verantwortung.",
  "Weniger als 20 Teile auf 100 m!",
  "Nachhaltigkeit ist kein Zufallsprodukt!",
  "Vorbeugen schlägt Aufräumen."
];

// Sprachwahl auf dem Startbildschirm (Kästchen rechts oben, siehe sprachwahlVorbereiten).
// Bisher übersetzt: die Texte des Startbildschirms. Das Spiel selbst ist noch auf Deutsch.
// Die Wahl wird im Browser gemerkt (SPRACH_SCHLUESSEL) und beim nächsten Besuch wieder gesetzt.
export const SPRACH_SCHLUESSEL = "oceanBalanceSprache";
export const SPRACHEN = {
  de: {
    name: "Deutsch",
    label: "Sprache",
    untertitel: "Planspiel zum Meeresschutz an der Nordsee",
    menue: "Hauptmenü",
    neuesSpiel: "Neues Spiel",
    leaderboard: "Leaderboard",
    spielinfo: "Spielinfo",
    vollbild: "Vollbild",
    vollbildBeenden: "Vollbild beenden",
    quellen: "Quellen",
    splash: START_SPLASH
  },
  en: {
    name: "English",
    label: "Language",
    untertitel: "North Sea marine protection game",
    menue: "Main menu",
    neuesSpiel: "New Game",
    leaderboard: "Leaderboard",
    spielinfo: "Game info",
    vollbild: "Fullscreen",
    vollbildBeenden: "Exit fullscreen",
    quellen: "Sources",
    splash: [
      "Protect the mudflats, save the future!",
      "How much litter can a beach take?",
      "Your coast. Your responsibility.",
      "Fewer than 20 items per 100 m!",
      "Sustainability doesn't happen by chance!",
      "Prevention beats cleaning up."
    ]
  }
};


// Fakten für den Ladebildschirm. Jeder Fakt hat eine überprüfbare Quelle (Name + Link), die im
// Ladebildschirm unter dem Text und im Pop-up „Quellen“ erscheint.
// Aufbau: titel = die Kernaussage (kurz, mit der wichtigsten Zahl), text = ein bis zwei kurze
// Sätze Zusatzinfo. In 4 s muss beides lesbar sein, also knapp halten.
// Pro Ladung werden ohne Eingriff 2 Fakten gezeigt; der Rest ist Puffer fürs Überspringen.
// Erst wenn alle Fakten einmal dran waren, wird neu gemischt (siehe naechsterFakt).
export const MEERESFAKTEN = [
  {
    id: "schweinswal-ostsee",
    titel: "Nur noch rund 500 Schweinswale in der Ostsee",
    text: "Deutschlands einziger heimischer Wal ist dort akut vom Aussterben bedroht. Viele sterben als Beifang in Stellnetzen.",
    quelle: { name: "Deutsche Umwelthilfe, 2021",
      url: "https://www.duh.de/presse/pressemitteilungen/pressemitteilung/ostsee-schweinswal-vom-aussterben-bedroht-umweltschuetzer-starten-petition-gegen-stellnetze-in-meere/" }
  },
  {
    id: "schweinswal-nordsee",
    titel: "Knapp 28.000 Schweinswale in der Nordsee",
    text: "So viele schätzten Fachleute 2019 nach Zählflügen. Am Sylter Außenriff ging der Bestand zuvor stark zurück.",
    quelle: { name: "Bundesamt für Naturschutz, Monitoringbericht 2019",
      url: "https://www.bfn.de/sites/default/files/2022-05/2019-monitoringbericht-schweinswale.pdf" }
  },
  {
    id: "seehund",
    titel: "Seehunde: tiefster Stand seit 2010",
    text: "2023 zählten Fachleute im Wattenmeer 22.621 Tiere, der dritte Rückgang in Folge. Die Ursache ist noch unklar.",
    quelle: { name: "Gemeinsames Wattenmeersekretariat, Harbour Seal Report 2023",
      url: "https://www.waddensea-worldheritage.org/sites/default/files/Harbour_Seal_Report_2023.pdf" }
  },
  {
    id: "auster",
    titel: "Eine Auster filtert bis zu 240 Liter am Tag",
    text: "In der Nordsee war sie durch Überfischung fast ausgestorben. Heute wird sie wieder angesiedelt, etwa im Borkum Riffgrund.",
    quelle: { name: "Bundesamt für Naturschutz, Faltblatt 2022",
      url: "https://www.bfn.de/sites/default/files/2022-08/2022-faltblatt-die-wiederansiedlung-der-europaeischen-auster-bfn.pdf" }
  },
  {
    id: "rochen",
    titel: "Fast alle Haie und Rochen sind bedroht",
    text: "Von zehn heimischen Arten ist nur der Kleingefleckte Katzenhai nicht gefährdet. Hauptursache ist Beifang.",
    quelle: { name: "Umwelt im Unterricht (Bundesumweltministerium)",
      url: "https://www.umwelt-im-unterricht.de/hintergrund/gefaehrdete-arten-rochen-und-haie-in-deutschen-meeren/" }
  },
  {
    id: "eissturmvogel",
    titel: "89 % der Eissturmvögel haben Plastik im Magen",
    text: "Untersucht wurden tote Vögel von der Nordseeküste (2019–2023). Bei 48 % war es über 0,1 g, Ziel sind höchstens 10 %.",
    quelle: { name: "Umweltbundesamt, Indikator Kunststoffmüll in der Nordsee",
      url: "https://www.umweltbundesamt.de/daten/umweltindikatoren/indikator-kunststoffmuell-in-der-nordsee" }
  },
  {
    id: "zugvoegel",
    titel: "Bis zu 12 Millionen Zugvögel rasten im Watt",
    text: "Und das jedes Jahr. Das Wattenmeer ist seit 2009 UNESCO-Weltnaturerbe und Heimat von rund 10.000 Arten.",
    quelle: { name: "Landesportal Schleswig-Holstein",
      url: "https://www.schleswig-holstein.de/DE/landesportal/land-und-leute/landschaft-natur/wattenmeer" }
  },
  {
    id: "stoer",
    titel: "Der Stör wurde bis zu 5,4 Meter lang",
    text: "In Deutschland gilt er seit den 1970er-Jahren als ausgestorben. Seit 2008 werden Jungstöre in Elbe und Havel ausgesetzt.",
    quelle: { name: "Leibniz-Institut für Gewässerökologie (IGB), 2015", url: "https://idw-online.de/de/news630239" }
  },
  {
    id: "ocean-census",
    titel: "866 neue Meeresarten entdeckt",
    text: "Das meldete Ocean Census 2025, darunter ein Hai. Bekannt sind erst rund 10 % des Lebens im Meer.",
    quelle: { name: "University of Essex, 2025",
      url: "https://www.essex.ac.uk/news/2025/04/14/ocean-census-and-university-of-essex-discover-866-new-species" }
  },
  {
    id: "korallen",
    titel: "84 % der Korallenriffe litten unter Hitze",
    text: "Die vierte weltweite Korallenbleiche (2023 bis 2025) traf Riffe in mindestens 83 Ländern und Gebieten.",
    quelle: { name: "NOAA Coral Reef Watch, Global Bleaching Status 2025",
      url: "https://coralreefwatch.noaa.gov/satellite/research/coral_bleaching_report.php" }
  },
  {
    id: "hochsee",
    titel: "Erstmals Schutz für die Hohe See",
    text: "Seit Januar 2026 gilt das UN-Hochseeabkommen. Es erlaubt Schutzgebiete in Meeren, die keinem Staat gehören.",
    quelle: { name: "Europäische Kommission, Generaldirektion Maritime Angelegenheiten, 2026",
      url: "https://oceans-and-fisheries.ec.europa.eu/news/high-seas-treaty-enters-force-milestone-ocean-conservation-2026-01-16_en" }
  },
  {
    id: "thunfisch",
    titel: "Der Blauflossenthunfisch ist zurück",
    text: "Über 50 Jahre war er in den nordischen Meeren selten. Heute taucht er wieder auf, Satellitensender verfolgen seine Wege.",
    quelle: { name: "Aarestrup et al., Scientific Reports 2022", url: "https://doi.org/10.1038/s41598-022-15819-x" }
  },
  // ----- Erweiterung: Meeresmüll, Klima, Wattenmeer -----
  {
    id: "plastik-eintrag",
    titel: "Bis zu 12,7 Millionen Tonnen Plastik ins Meer",
    text: "So viel Plastikmüll gelangte 2010 schätzungsweise aus 192 Küstenländern ins Meer, in nur einem Jahr.",
    quelle: { name: "Jambeck et al., Science 2015", url: "https://doi.org/10.1126/science.1260352" }
  },
  {
    id: "geisternetze",
    titel: "Fast die Hälfte ist altes Fischernetz",
    text: "Mindestens 46 % des Großen Pazifischen Müllteppichs sind verlorene Netze, sogenannte Geisternetze.",
    quelle: { name: "Lebreton et al., Scientific Reports 2018", url: "https://doi.org/10.1038/s41598-018-22939-w" }
  },
  {
    id: "tiefsee-tuete",
    titel: "Eine Plastiktüte in 10.898 Metern Tiefe",
    text: "Ein Tauchroboter filmte sie im Marianengraben. 89 % des gefundenen Tiefseeplastiks waren Einwegprodukte.",
    quelle: { name: "Chiba et al., Marine Policy 2018", url: "https://doi.org/10.1016/j.marpol.2018.03.022" }
  },
  {
    id: "spuelsaum",
    titel: "Rund 400 Müllteile auf 100 m Strand",
    text: "So viel ergaben ältere Zählungen im Mittel an der deutschen Nordsee, an der Ostsee rund 70. Mindestens 70 % sind Kunststoff.",
    quelle: { name: "Umweltbundesamt, Runder Tisch Meeresmüll",
      url: "https://www.umweltbundesamt.de/presse/pressemitteilungen/runder-tisch-gegen-meeresmuell-geht-in-die-zweite" }
  },
  {
    id: "reifenabrieb",
    titel: "Reifenabrieb: Mikroplastik-Quelle Nr. 1",
    text: "In Deutschland bis zu 100.000 Tonnen im Jahr. Über Regenwasser und Flüsse gelangt er bis ins Meer.",
    quelle: { name: "Fraunhofer UMSICHT, 2024", url: "https://idw-online.de/de/news826927" }
  },
  {
    id: "sauerstoff",
    titel: "Jeder zweite Atemzug kommt aus dem Meer",
    text: "Etwa die Hälfte des Sauerstoffs der Erde stammt aus dem Meer, vor allem von winzigem Plankton.",
    quelle: { name: "NOAA Ocean Service", url: "https://oceanservice.noaa.gov/facts/ocean-oxygen.html" }
  },
  {
    id: "versauerung",
    titel: "Das Meer ist rund 30 % saurer geworden",
    text: "Es schluckt etwa 30 % des CO₂ aus der Luft. Muscheln und Korallen fällt der Bau ihrer Kalkschalen dadurch schwerer.",
    quelle: { name: "NOAA, Ocean Acidification",
      url: "https://www.noaa.gov/education/resource-collections/ocean-coasts/ocean-acidification" }
  },
  {
    id: "ozeanwaerme",
    titel: "90 % der Extra-Wärme steckt im Meer",
    text: "Das Meer hat fast die gesamte zusätzliche Wärme des Treibhauseffekts aufgenommen, vor allem in den oberen 700 m.",
    quelle: { name: "NASA, Vital Signs: Ocean Warming", url: "https://climate.nasa.gov/vital-signs/ocean-warming/" }
  },
  {
    id: "seegras",
    titel: "Seegras bindet CO₂ bis zu 35-mal schneller",
    text: "Schneller als tropischer Regenwald, pro Fläche. Auf 0,2 % des Meeresbodens speichert es 10 % des Kohlenstoffs im Meer.",
    quelle: { name: "UN-Umweltprogramm (UNEP)",
      url: "https://www.unep.org/news-and-stories/story/seagrass-secret-weapon-fight-against-global-heating" }
  },
  {
    id: "watt-weltrekord",
    titel: "Das größte Watt der Welt liegt vor unserer Küste",
    text: "Nirgends gibt es mehr zusammenhängendes Sand- und Schlickwatt. Die Natur läuft hier weitgehend ungestört ab.",
    quelle: { name: "UNESCO-Welterbezentrum", url: "https://whc.unesco.org/en/list/1314" }
  },
  {
    id: "kegelrobbe",
    titel: "Rekord: 11.515 Kegelrobben gezählt",
    text: "So viele lebten 2024 im Wattenmeer und auf Helgoland, 9 % mehr als im Vorjahr. Sie ist Deutschlands größtes Raubtier.",
    quelle: { name: "Gemeinsames Wattenmeersekretariat, 2024", url: "https://waddensea-worldheritage.org/node/2239" }
  },
  {
    id: "schutzgebiete",
    titel: "45 % unserer Meere sind Schutzgebiete",
    text: "In der Nordsee sind es etwa 43 %, in der Ostsee etwa 51 % (Stand April 2024).",
    quelle: { name: "Bundesamt für Naturschutz, Hintergrundpapier 2026",
      url: "https://www.bfn.de/sites/default/files/2026-01/2026%2001%2016%20Hintergrund%20Meere_Schutzgebiete_aktualisiert_pac.pdf" }
  },
  {
    id: "kabeljau",
    titel: "Der Kabeljau flieht nach Norden",
    text: "Das wärmere Wasser vertreibt ihn, wärmeliebende Arten wandern ein. Im Süden seines Gebiets ist er fast verschwunden.",
    quelle: { name: "Umweltbundesamt, Monitoringbericht Klimaanpassung",
      url: "https://www.umweltbundesamt.de/monitoring-zur-das/handlungsfelder/fischerei/fi-i-1/indikator" }
  },
  {
    id: "tiefsee-gesehen",
    titel: "Weniger als 0,001 % der Tiefsee gesehen",
    text: "Mehr haben Menschen bisher nicht vom Tiefseeboden beobachtet: eine Fläche etwa so groß wie Rhode Island.",
    quelle: { name: "Bell et al., Science Advances 2025", url: "https://doi.org/10.1126/sciadv.adp8602" }
  }
];
