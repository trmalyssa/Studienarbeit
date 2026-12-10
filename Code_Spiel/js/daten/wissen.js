// ==========================================================
// WISSEN: INFOPUNKTE UND QUIZ (nur Daten)
// ==========================================================

// Schauplatz: eine Küstenregion an der deutschen Nordsee, am Rand des Wattenmeers.
//
// Infopunkte (i-Zeichen auf der Karte), jeder mit genau einem Fakt:
// - Runde 1: je ein Infopunkt für Strand, Meer und Land. Pflicht: Erst danach
//   melden sich die Menschen vor Ort. Die Fakten kommen im Quiz von Runde 1 vor.
// - Ab Runde 2: ein Infopunkt pro Runde, im Gebiet der Runde (Strand → Meer → Land).
//   Freiwillig und nur in seiner Runde sichtbar. Die Frage dazu kommt im Abschlussquiz.
//   bonus: true = Bonuswissen ohne Bezug zu den Entscheidungen im Spiel (Tiere, Tiefsee, Erdgeschichte).
//   Dazu gibt es keine Frage im Abschlussquiz; so bleibt es bei sechs Fragen. Die Frage-Daten bleiben
//   erhalten, falls ein längeres Quiz gewünscht ist.
// x/y = Mitte des Zeichens auf der Karte in Prozent
export const INFOPUNKT_PFLICHT_RUNDE = 1;

export const INFOPUNKTE = [
  // ---------- Runde 1: Pflicht ----------
  {
    id: "schwelle", runde: 1, region: "strand", x: 15, y: 40, titel: "Wie viel Müll ist zu viel?",
    quelle: { name: "OSPAR, Quality Status Report 2023: Marine Litter", url: "https://oap.ospar.org/en/ospar-assessments/quality-status-reports/qsr-2023/thematic-assessments/marine-litter/pressures/" },
    text: "An Stränden des Nordostatlantiks lagen 2018 bis 2020 im Median rund 250 Müllteile auf 100 m, so viele " +
      "wie an deinem Strand zu Spielbeginn. An der Nordsee waren es rund 200. Als guter Umweltzustand gilt in der " +
      "EU: weniger als 20 Teile."
  },
  {
    id: "ueberfischung", runde: 1, region: "meer", x: 50, y: 80, titel: "Leere Netze",
    quelle: { name: "FAO, The State of World Fisheries and Aquaculture 2024", url: "https://openknowledge.fao.org/server/api/core/bitstreams/1273bc36-339b-43d2-8163-af4d805f2ad2/content/sofia/2024/key-messages.html" },
    text: "Weltweit gelten 37,7 % der überwachten Fischbestände als überfischt (FAO-Bericht 2024). " +
      "Der Anteil steigt seit Jahrzehnten."
  },
  {
    id: "meeresspiegel", runde: 1, region: "land", x: 30, y: 17, titel: "Steigendes Wasser",
    quelle: { name: "NASA Sea Level Change: Melting ocean ice affects sea level", url: "https://sealevel.nasa.gov/news/261/melting-ocean-ice-affects-sea-level-unlike-ice-cubes-in-a-glass" },
    text: "Der Meeresspiegel steigt, weil Eis an Land schmilzt und sich erwärmtes Wasser ausdehnt. " +
      "Schmelzendes Meereis hebt ihn kaum an, denn es schwimmt bereits."
  },

  // ---------- ab Runde 2: freiwillig, im Wechsel der Gebiete ----------
  {
    id: "tiefsee", runde: 2, region: "meer", bonus: true, x: 70, y: 86, titel: "Unbekannte Tiefe",
    quelle: { name: "Bell et al., Science Advances 2025", url: "https://doi.org/10.1126/sciadv.adp8602" },
    text: "Mehr als 90 % des Ozeans sind Tiefsee, also tiefer als 200 m. Gesehen haben Menschen davon " +
      "nur einen winzigen Bruchteil: weniger als 0,001 % des Tiefseebodens.",
    frage: {
      frage: "Welcher Anteil des Tiefseebodens wurde schon direkt gesehen, mit eigenen Augen oder Kameras?",
      antworten: ["weniger als 0,001 %", "rund 5 %", "rund 27 %", "rund 50 %"], richtig: 0,
      erklaerung: "Vermessen per Echolot ist inzwischen gut ein Viertel des Meeresbodens. Gesehen wurde " +
        "aber weniger als 0,001 % des Tiefseebodens. Vermessen heißt also noch lange nicht erforscht."
    }
  },
  {
    id: "fluss", runde: 3, region: "land", x: 32, y: 10, titel: "Müll auf Reisen",
    quelle: { name: "OSPAR, Quality Status Report 2023: Marine Litter (Thematic Assessment)", url: "https://oap.ospar.org/media/filer_public/41/1b/411b78c2-cb52-46e6-b239-a38a00c38ed1/p00878_qsr2023_marine_litter_ta.pdf" },
    text: "Viel Müll an der Küste wird gar nicht am Strand weggeworfen. Flüsse tragen Verpackungen, " +
      "Flaschen und Mikroplastik aus dem Binnenland bis ins Meer.",
    frage: {
      frage: "Woher kommt ein großer Teil des Mülls an der Küste, außer von Strandbesuchern?",
      antworten: [
        "Strandbesucher sind die einzige Quelle.",
        "Flüsse tragen ihn aus dem Binnenland ins Meer.",
        "Er entsteht durch Ebbe und Flut im Watt.",
        "Er stammt fast nur von anderen Kontinenten."
      ], richtig: 1,
      erklaerung: "Flüsse sammeln Abfall aus dem ganzen Hinterland ein. Deshalb wirken Maßnahmen an Land " +
        "auch am Strand, zum Beispiel Müllfänger an den Flussmündungen."
    }
  },
  {
    id: "kegelrobbe", runde: 4, region: "strand", bonus: true, x: 8, y: 39, titel: "Gast auf der Sandbank",
    quelle: { name: "NABU, Die Kegelrobbe: Deutschlands größtes Raubtier", url: "https://www.nabu.de/natur-und-artenwissen/saeugetiere/portraets-saeugetiere/die-kegelrobbe" },
    text: "Die Kegelrobbe ist das größte Raubtier Deutschlands. Um 1910 war sie im Wattenmeer durch " +
      "Bejagung ausgerottet. Seit sie streng geschützt ist, wächst der Bestand wieder.",
    frage: {
      frage: "Welches Tier ist das größte frei lebende Raubtier Deutschlands?",
      antworten: ["Wolf", "Kegelrobbe", "Braunbär", "Seeadler"], richtig: 1,
      erklaerung: "Kegelrobben-Männchen werden über 2 m lang und deutlich schwerer als 200 kg. Nach " +
        "Jagdverbot und besserem Schutz leben heute wieder Tausende im Wattenmeer."
    }
  },
  {
    id: "schweinswal", runde: 5, region: "meer", x: 30, y: 72, titel: "Der heimische Wal",
    quelle: { name: "Bundesamt für Naturschutz, Sylter Außenriff und Östliche Deutsche Bucht", url: "https://www.bfn.de/en/sylt-outer-reefeastern-german-bight-nca" },
    text: "Der Schweinswal ist der einzige heimische Wal in Nord- und Ostsee. Seine wichtigste " +
      "Kinderstube in der deutschen Nordsee liegt vor Sylt und Amrum.",
    frage: {
      frage: "Welcher Wal ist in der deutschen Nordsee heimisch und zieht hier seine Jungen auf?",
      antworten: ["Blauwal", "Orca", "Schweinswal", "Pottwal"], richtig: 2,
      erklaerung: "Der Schweinswal ist der einzige heimische Wal in Nord- und Ostsee. Beifang in " +
        "Stellnetzen und Lärm, etwa beim Bau von Offshore-Anlagen, gefährden ihn."
    }
  },
  {
    id: "naehrstoffe", runde: 6, region: "land", x: 96, y: 27, titel: "Zu viel Dünger im Wasser",
    quelle: { name: "Umweltbundesamt, Flusseinträge und direkte Einträge in die Nordsee", url: "https://www.umweltbundesamt.de/daten/wasser/nordsee/flusseintraege-direkte-eintraege-in-die-nordsee" },
    text: "Nährstoffe aus Abwasser und Dünger lassen Algen massenhaft wachsen. Sterben die Algen ab, " +
      "verbraucht ihr Abbau den Sauerstoff im Wasser.",
    frage: {
      frage: "Warum können Nährstoffe aus Abwasser Fische töten?",
      antworten: [
        "Sie sind für Fische so giftig wie Öl.",
        "Abgestorbene Algen verbrauchen beim Abbau den Sauerstoff im Wasser.",
        "Sie machen das Wasser zu salzig.",
        "Sie kühlen das Wasser stark ab."
      ], richtig: 1,
      erklaerung: "Nicht die Nährstoffe selbst vergiften die Fische, sondern ihre Folge: Zu viele Nährstoffe " +
        "(Eutrophierung) lösen Algenblüten aus. Beim Abbau der abgestorbenen Algen entstehen sauerstoffarme Zonen, " +
        "in denen kaum etwas überlebt."
    }
  },
  {
    id: "gezeiten", runde: 7, region: "strand", bonus: true, x: 62, y: 38, titel: "Ebbe und Flut",
    quelle: { name: "Nationalpark Wattenmeer, Faltblatt Gezeiten", url: "https://www.nationalpark-wattenmeer.de/wp-content/uploads/2021/10/FB_Gezeiten-web.pdf" },
    text: "An der Nordsee steigt und fällt das Wasser zweimal am Tag. Bei Ebbe fällt das Watt trocken, " +
      "und Würmer, Muscheln und Schnecken werden für Vögel erreichbar.",
    frage: {
      frage: "Wie oft fällt das Watt an der Nordsee ungefähr pro Tag trocken?",
      antworten: ["einmal", "zweimal", "viermal", "gar nicht, es ist immer bedeckt"], richtig: 1,
      erklaerung: "Die Gezeiten wiederholen sich etwa alle 12 Stunden und 25 Minuten. Deshalb gibt es " +
        "pro Tag zweimal Niedrigwasser, jeden Tag ein wenig später."
    }
  },
  {
    id: "seegras", runde: 8, region: "meer", x: 22, y: 72, titel: "Wiesen unter Wasser",
    quelle: { name: "UN-Umweltprogramm (UNEP), Seagrass", url: "https://www.unep.org/news-and-stories/story/seagrass-secret-weapon-fight-against-global-heating" },
    text: "Seegraswiesen wachsen im flachen, klaren Wasser. Sie sind Kinderstube für junge Fische und " +
      "speichern Kohlenstoff im Boden.",
    frage: {
      frage: "Welche Aufgabe erfüllen Seegraswiesen?",
      antworten: [
        "Sie lösen Algenblüten aus.",
        "Sie filtern Plastik vollständig aus dem Wasser.",
        "Sie dienen jungen Fischen als Kinderstube und speichern Kohlenstoff.",
        "Sie sind eine eingeschleppte Art, die bekämpft werden muss."
      ], richtig: 2,
      erklaerung: "Seegras ist eine Blütenpflanze, keine Alge. Es braucht Licht. Deshalb schadet ihm " +
        "trübes Wasser durch Nährstoffe aus Abwasser besonders."
    }
  },
  {
    id: "versauerung", runde: 9, region: "land", x: 66, y: 6, titel: "Saurer werdendes Meer",
    quelle: { name: "NOAA, Ocean Acidification", url: "https://www.noaa.gov/education/resource-collections/ocean-coasts/ocean-acidification" },
    text: "Der Ozean nimmt rund 30 % des Kohlendioxids auf, das in die Luft gelangt. Dadurch ist das " +
      "Oberflächenwasser seit Beginn der Industrialisierung um rund 30 % saurer geworden.",
    frage: {
      frage: "Was passiert mit dem Meerwasser, wenn es Kohlendioxid aus der Luft aufnimmt?",
      antworten: ["Es wird saurer.", "Es wird süßer.", "Es wird kälter.", "Es verdunstet schneller."], richtig: 0,
      erklaerung: "Gelöstes CO2 bildet Kohlensäure. Der pH-Wert ist seit der Industrialisierung um 0,1 " +
        "gesunken. Muscheln, Schnecken und Korallen fällt es dadurch schwerer, ihre Kalkschalen zu bilden."
    }
  },
  {
    id: "sandregenpfeifer", runde: 10, region: "strand", x: 17, y: 39, titel: "Nest im Sand",
    quelle: { name: "NABU, Rote Liste der Brutvögel Deutschlands 2021", url: "https://www.nabu.de/tiere-und-pflanzen/voegel/artenschutz/rote-listen/roteliste-2021.html" },
    text: "Der Sandregenpfeifer legt seine Eier gut getarnt in eine flache Mulde im Sand. In Deutschland " +
      "gilt er als vom Aussterben bedroht.",
    frage: {
      frage: "Warum sind Vögel wie der Sandregenpfeifer am Strand besonders gefährdet?",
      antworten: [
        "Sie brüten direkt im Sand, wo Gelege leicht zertreten oder gestört werden.",
        "Sie fressen ausschließlich Plastik.",
        "Sie können nicht fliegen.",
        "Sie brüten nur im Winter, wenn Stürme die Nester zerstören."
      ], richtig: 0,
      erklaerung: "Spaziergänger, Hunde und Strandbetrieb stören die Brut. Abgezäunte Brutzonen helfen, " +
        "auch wenn der Strand für die Gäste dann etwas kleiner wird."
    }
  },
  {
    id: "pottwal", runde: 11, region: "meer", bonus: true, x: 84, y: 84, titel: "Rekordtaucher",
    quelle: { name: "NOAA Fisheries, Sperm Whale", url: "https://www.fisheries.noaa.gov/species/sperm-whale" },
    text: "Pottwale jagen Tintenfische in der Tiefe. Ihre Tauchgänge führen regelmäßig auf rund 600 m und " +
      "dauern bis zu 45 Minuten. Dort ist der Druck rund 60-mal so hoch wie an der Oberfläche.",
    frage: {
      frage: "Wie tief tauchen Pottwale auf der Jagd nach Tintenfischen?",
      antworten: ["etwa 20 m", "etwa 60 m", "etwa 600 m", "über 20.000 m"], richtig: 2,
      erklaerung: "Pottwale tauchen regelmäßig rund 600 m tief und bleiben bis zu 45 Minuten unten. Ihre Lunge " +
        "fällt dabei kontrolliert zusammen. Über 20.000 m ist unmöglich: Die tiefste Stelle des Ozeans liegt bei rund 11 km."
    }
  },
  {
    id: "doggerland", runde: 12, region: "land", bonus: true, x: 46, y: 9, titel: "Versunkenes Land",
    quelle: { name: "University of Bradford, Europe’s Lost Frontiers", url: "https://bradford.ac.uk/archaeological-forensic-sciences/research/europes-lost-frontiers" },
    text: "Vor rund 10.000 Jahren verband eine große Landmasse England mit dem Festland, dort, wo heute " +
      "die südliche Nordsee liegt. Als die Gletscher der Eiszeit schmolzen, stieg der Meeresspiegel und " +
      "überflutete dieses Doggerland.",
    frage: {
      frage: "Was lag vor rund 10.000 Jahren dort, wo heute die südliche Nordsee ist?",
      antworten: ["ein tiefer Ozeangraben", "Land, das England mit dem Festland verband",
        "ein aktives Vulkangebiet", "eine Wüste"], richtig: 1,
      erklaerung: "Forschende nennen es Doggerland. Vor rund 8.000 Jahren war es fast ganz versunken. " +
        "Ein Beispiel dafür, wie stark ein steigender Meeresspiegel Küsten verändert."
    }
  }
];

// Quizfragen am Rundenende. art: "infopunkt" = aus den Infopunkten der Runde,
// "vorab" = Bonusfrage: kam noch nicht vor, die Erklärung bringt das Wissen (Pretesting). Weil man sie nur
//           raten kann, zählt sie NICHT in den Wissensscore (siehe quizAntwortWerten).
// "spiel" = aus dem Spielgeschehen. Runden ohne Frage: nur der Infopunkt.
// quelle: Beleg für die Erklärung (erscheint nach der Antwort und im Pop-up „Quellen“). Fragen zu Spielmechanik
//         oder Grundlagenphysik (Wasserdruck) haben keine eigene Quelle.
export const FRAGEN = [
  // Runde 1: drei Fragen zu den drei Pflicht-Infopunkten
  { id: "schwelle", runde: 1, art: "infopunkt",
    quelle: { name: "Gemeinsame Forschungsstelle der EU (JRC), Schwellenwert für Strandmüll, 2020", url: "https://publications.jrc.ec.europa.eu/repository/handle/JRC121707" },
    frage: "Wie viele Müllteile auf 100 m Strand gelten in der EU höchstens als guter Umweltzustand?",
    antworten: ["weniger als 20", "weniger als 100", "weniger als 250", "weniger als 500"], richtig: 0,
    erklaerung: "Die EU-Mitgliedstaaten haben 20 Teile auf 100 m als Schwellenwert festgelegt. Zu " +
      "Spielbeginn liegen an deinem Strand rund 250 Teile, mehr als zwölfmal so viel." },
  { id: "ueberfischt", runde: 1, art: "infopunkt",
    quelle: { name: "FAO, The State of World Fisheries and Aquaculture 2024", url: "https://openknowledge.fao.org/server/api/core/bitstreams/1273bc36-339b-43d2-8163-af4d805f2ad2/content/sofia/2024/key-messages.html" },
    frage: "Welcher Anteil der weltweit überwachten Fischbestände gilt als überfischt?",
    antworten: ["rund 10 %", "rund 25 %", "rund 38 %", "rund 60 %"], richtig: 2,
    erklaerung: "Laut FAO-Bericht 2024 sind es 37,7 %, und der Anteil steigt seit Jahrzehnten. Große, " +
      "gut verwaltete Bestände stehen meist besser da als kleine." },
  { id: "meereis", runde: 1, art: "infopunkt",
    quelle: { name: "NASA Sea Level Change: Melting ocean ice affects sea level", url: "https://sealevel.nasa.gov/news/261/melting-ocean-ice-affects-sea-level-unlike-ice-cubes-in-a-glass" },
    frage: "Was trägt am wenigsten zum Anstieg des Meeresspiegels bei?",
    antworten: ["schmelzende Gletscher in den Alpen", "schmelzendes Meereis in der Arktis",
      "die Ausdehnung von erwärmtem Meerwasser", "schmelzendes Eis auf Grönland"], richtig: 1,
    erklaerung: "Meereis schwimmt bereits und verdrängt fast so viel Wasser, wie es beim Schmelzen hinzufügt. " +
      "Weil es aus Süßwasser besteht, hebt es den Meeresspiegel nur minimal an (laut NASA rund 3 % der Wirkung " +
      "von Landeis). Den Anstieg verursachen vor allem Eis an Land, das ins Meer fließt, und die Ausdehnung des " +
      "wärmer werdenden Wassers. Tief liegende Inseln und Küsten sind dadurch bedroht." },

  // Runde 2
  { id: "kartiert", runde: 2, art: "vorab",
    quelle: { name: "Nippon Foundation-GEBCO Seabed 2030, Juni 2025", url: "https://tnfsa.nippon-foundation.or.jp/news/2756701" },
    frage: "Welcher Anteil des Meeresbodens ist mit moderner Technik (Fächerecholot) genau vermessen?",
    antworten: ["rund 5 %", "rund 27 %", "rund 60 %", "rund 90 %"], richtig: 1,
    erklaerung: "Laut dem Projekt Seabed 2030 waren es im Juni 2025 27,3 %. Satelliten liefern zwar eine " +
      "grobe Karte des gesamten Bodens, Details zeigt aber erst das Echolot vom Schiff aus. Die oft " +
      "zitierten „5 % erforscht“ sind keine belegte Zahl." },
  { id: "ozeane", runde: 2, art: "vorab",
    quelle: { name: "NOAA Ocean Service, How many oceans are there?", url: "https://oceanservice.noaa.gov/facts/howmanyoceans.html" },
    frage: "Welche Aufzählung nennt die fünf Ozeane der Erde?",
    antworten: [
      "Pazifik, Atlantik, Indischer Ozean, Mittelmeer und Nordsee",
      "Pazifik, Atlantik, Indischer, Arktischer und Südlicher Ozean",
      "Atlantik, Pazifik, Karibik, Arktischer Ozean und Ostsee",
      "Pazifik, Atlantik, Rotes Meer, Indischer und Südlicher Ozean"
    ], richtig: 1,
    erklaerung: "Die fünf Ozeane bedecken zusammen rund 70 % der Erde. Nordsee, Ostsee oder Mittelmeer " +
      "sind Meere, also Teile oder Nebenmeere eines Ozeans. Die Nordsee gehört zum Atlantik." },

  // Runde 3
  { id: "druck", runde: 3, art: "vorab",
    frage: "Um wie viel steigt der Wasserdruck mit jeweils 10 m Wassertiefe?",
    antworten: ["um etwa 0,1 bar", "um etwa 1 bar", "um etwa 10 bar", "um etwa 100 bar"], richtig: 1,
    erklaerung: "Druck ist Kraft pro Fläche: p = ρ · g · h ≈ 1.025 kg/m³ · 9,81 m/s² · 10 m ≈ 100.000 N/m² " +
      "= 1 bar. In 10 m Tiefe drückt also zusätzlich eine Kraft von etwa 100.000 Newton auf jeden " +
      "Quadratmeter. Im Marianengraben, rund 11 km tief, sind es etwa 1.100 bar." },
  { id: "waerme", runde: 3, art: "vorab",
    quelle: { name: "NASA, Vital Signs: Ocean Warming", url: "https://climate.nasa.gov/vital-signs/ocean-warming/" },
    frage: "Welcher Anteil der zusätzlichen Wärme durch den Klimawandel landet im Ozean?",
    antworten: ["rund 10 %", "rund 30 %", "rund 50 %", "über 90 %"], richtig: 3,
    erklaerung: "Der Ozean nimmt über 90 % der zusätzlichen Wärme auf. Das bremst die Erwärmung an Land, " +
      "lässt aber das Wasser sich ausdehnen und setzt Fischen, Seegras und Korallen zu." },

  // Fragen zum Drei-Säulen-Modell und zu Zielkonflikten (Runden 4, 6, 9 und 10)
  { id: "saeulen", runde: 4, art: "spiel",
    quelle: { name: "Weltkommission für Umwelt und Entwicklung, Our Common Future (Brundtland-Bericht), 1987", url: "https://sustainabledevelopment.un.org/content/documents/5987our-common-future.pdf" },
    frage: "Wofür steht das Drei-Säulen-Modell der Nachhaltigkeit?",
    antworten: [
      "Ökologie, Ökonomie und Soziales sollen gleichzeitig berücksichtigt werden.",
      "Drei Staaten teilen sich die Verantwortung für ein Meer.",
      "Erst kommt die Wirtschaft, dann die Umwelt, dann die Gesellschaft.",
      "Abfall wird vermieden, verwertet und entsorgt."
    ], richtig: 0,
    erklaerung: "Nachhaltige Entwicklung heißt nach dem Brundtland-Bericht von 1987, die Bedürfnisse der " +
      "Gegenwart zu befriedigen, ohne die Möglichkeiten künftiger Generationen zu gefährden. Das " +
      "Drei-Säulen-Modell baut darauf auf und verlangt, Ökologie, Ökonomie und Soziales gleichwertig zu " +
      "behandeln (so etwa die Enquete-Kommission des Bundestages). Im Spiel sind das deine drei " +
      "Entscheidungen pro Runde." },
  { id: "konflikt", runde: 6, art: "spiel",
    frage: "Eine Gemeinde führt Bußgelder für Müll am Strand ein. Welcher Zielkonflikt ist am wahrscheinlichsten?",
    antworten: [
      "Ökologie gegen Soziales: Der Strand wird sauberer, aber die Zustimmung sinkt.",
      "Es gibt keinen Konflikt, weil ein sauberer Strand allen gleich nützt.",
      "Ökonomie gegen Technik: Die Streifen brauchen neue Software.",
      "Soziales gegen Soziales: Alle Anwohner sind automatisch dafür."
    ], richtig: 0,
    erklaerung: "Maßnahmen wirken selten nur auf eine Säule. Kontrollen senken den Müll, stoßen aber bei " +
      "Einheimischen und Gästen auf Widerstand, und wer die Last trägt, ist nicht immer derjenige, der " +
      "profitiert. Im Spiel kostet ein solcher Beschluss deshalb dauerhaft Zustimmung." },
  { id: "starke", runde: 9, art: "spiel",
    quelle: { name: "Ott und Döring, Der Schutz des Naturerbes als Postulat der Zukunftsverantwortung (bpb, APuZ)", url: "https://www.bpb.de/apuz/30431/der-schutz-des-naturerbes-als-postulat-der-zukunftsverantwortung" },
    frage: "Was unterscheidet starke von schwacher Nachhaltigkeit?",
    antworten: [
      "Bei starker Nachhaltigkeit gilt Naturkapital als nicht durch Geld oder Technik ersetzbar.",
      "Starke Nachhaltigkeit gilt nur für große Staaten.",
      "Schwache Nachhaltigkeit verbietet jede wirtschaftliche Nutzung der Natur.",
      "Beide meinen dasselbe, nur das Wort ist ein anderes."
    ], richtig: 0,
    erklaerung: "Schwache Nachhaltigkeit nimmt an, dass sich Verluste an Natur durch Geld und Technik " +
      "ausgleichen lassen, solange das Gesamtvermögen nicht sinkt. Starke Nachhaltigkeit hält Naturkapital " +
      "für nicht ersetzbar: Die Natur setzt Grenzen, innerhalb derer sich Wirtschaft und Gesellschaft " +
      "entwickeln. Das Spiel liegt dazwischen: Die schwächste Säule zieht den Score stärker nach unten, so " +
      "dass sich die Säulen nur teilweise ausgleichen. Streng nach starker Nachhaltigkeit wäre ein gesundes " +
      "Meer eine feste Bedingung, die kein Wirtschaftserfolg aufwiegt." },
  { id: "uebergang", runde: 10, art: "spiel",
    quelle: { name: "ILO, Guidelines for a just transition, 2015", url: "https://www.ilo.org/publications/guidelines-just-transition-towards-environmentally-sustainable-economies" },
    frage: "Was meint der Begriff „gerechter Übergang“ (Just Transition)?",
    antworten: [
      "Wer durch Umweltauflagen Arbeit oder Einkommen verliert, wird beim Umstieg unterstützt.",
      "Alle Betriebe müssen gleichzeitig dieselben Auflagen erfüllen.",
      "Der Staat übernimmt sämtliche Kosten des Umweltschutzes.",
      "Schutzmaßnahmen werden verschoben, bis alle zustimmen."
    ], richtig: 0,
    erklaerung: "Der Gedanke stammt aus der Arbeitswelt und wird unter anderem von der Internationalen " +
      "Arbeitsorganisation (ILO) vertreten: Der Wandel zu einer umweltverträglichen Wirtschaft soll " +
      "Beschäftigte und Gemeinden nicht allein belasten. Im Spiel entspricht dem die Umstiegshilfe für " +
      "betroffene Betriebe." },

  // ab Runde 5: ein bis zwei Fragen; Runde 12 hat keine, danach folgt das Abschlussquiz
  { id: "geisternetz", runde: 5, art: "vorab",
    quelle: { name: "FAO und UNEP, Abandoned, lost or otherwise discarded fishing gear, 2009", url: "https://www.fao.org/4/i0620e/i0620e00.htm" },
    frage: "Was passiert mit Fischernetzen, die im Meer verloren gehen?",
    antworten: [
      "Sie zersetzen sich in wenigen Wochen.",
      "Sie fangen weiter Fische, Robben und Vögel, obwohl sie niemand mehr einholt.",
      "Sie sinken ab und sind dann harmlos.",
      "Sie werden von Bakterien abgebaut und düngen das Meer."
    ], richtig: 1,
    erklaerung: "Solche Geisternetze bestehen meist aus Kunststoff und halten viele Jahre. Tiere verfangen " +
      "sich darin und verenden. Dauerhaft hilft am meisten, wenn gar nicht erst Netze verloren gehen." },
  { id: "krake", runde: 6, art: "vorab",
    quelle: { name: "Smithsonian Magazine, Ten wild facts about octopuses", url: "https://www.smithsonianmag.com/science-nature/ten-wild-facts-about-octopuses-they-have-three-hearts-big-brains-and-blue-blood-7625828/" },
    frage: "Wie viele Herzen hat ein Krake?",
    antworten: ["eines", "zwei", "drei", "acht"], richtig: 2,
    erklaerung: "Zwei Kiemenherzen pumpen das Blut durch die Kiemen, ein Körperherz versorgt den Rest des " +
      "Körpers. Sein Blut ist blau, weil es kupferhaltiges Hämocyanin statt Hämoglobin enthält." },
  { id: "mikroplastik", runde: 7, art: "vorab",
    quelle: { name: "Umweltbundesamt, Was ist Mikroplastik?", url: "https://www.umweltbundesamt.de/service/uba-fragen/was-ist-mikroplastik" },
    frage: "Ab welcher Größe nennt man Kunststoffteilchen Mikroplastik?",
    antworten: ["kleiner als 5 mm", "kleiner als 5 cm", "kleiner als 0,001 mm", "nur Plastik aus Kosmetik"], richtig: 0,
    erklaerung: "Als Mikroplastik gelten Teilchen unter 5 mm. Ein großer Teil entsteht, wenn Flaschen, " +
      "Tüten oder Netze durch Sonne und Wellen zerfallen. Wer heute Müll vom Strand holt, verhindert " +
      "also auch das Mikroplastik von morgen." },
  { id: "flugklima", runde: 7, art: "vorab", flughafen: true,
    quelle: { name: "Lee et al., Atmospheric Environment 2021", url: "https://doi.org/10.1016/j.atmosenv.2020.117834" },
    frage: "Welcher Anteil der Klimawirkung des Fliegens geht nicht auf das CO2 zurück, sondern vor allem auf " +
      "Kondensstreifen und Stickoxide?",
    antworten: ["fast nichts", "etwa ein Zehntel", "etwa ein Drittel", "etwa zwei Drittel"], richtig: 3,
    erklaerung: "Kondensstreifen-Wolken und Stickoxide machen rund zwei Drittel der Klimawirkung des Luftverkehrs " +
      "aus, das CO2 etwa ein Drittel (Lee und andere, 2021). Biokraftstoff senkt vor allem den CO2-Anteil." },
  { id: "bestand", runde: 8, art: "spiel",
    frage: "Warum bleibt ein aufgeräumter Strand nicht lange sauber?",
    antworten: [
      "Weil Müll im Sand von selbst nach oben wandert.",
      "Weil Aufräumaktionen den Müll nur verschieben.",
      "Weil jede Runde neuer Müll von Besuchern, aus der Fischerei und aus Flüssen nachkommt.",
      "Weil Möwen den Müll aus den Mülleimern zurück an den Strand tragen."
    ], richtig: 2,
    erklaerung: "Strandmüll ist ein Bestand mit Zufluss. Aufräumen senkt den Bestand einmalig, am Zufluss " +
      "ändert es nichts. Dauerhaft sauber wird der Strand erst, wenn weniger neuer Müll entsteht." },
  { id: "sauerstoff", runde: 9, art: "vorab",
    quelle: { name: "NOAA Ocean Service, How much oxygen comes from the ocean?", url: "https://oceanservice.noaa.gov/facts/ocean-oxygen.html" },
    frage: "Welcher Anteil des Sauerstoffs, der jedes Jahr auf der Erde entsteht, wird im Meer gebildet?",
    antworten: ["fast nichts", "rund 10 %", "rund die Hälfte", "fast alles"], richtig: 2,
    erklaerung: "Winziges Plankton bildet rund die Hälfte des Sauerstoffs. Fast genauso viel verbrauchen " +
      "Meereslebewesen und der Abbau toter Biomasse aber wieder. Was wir atmen, stammt größtenteils aus " +
      "dem Vorrat der Atmosphäre, der sich über Jahrmillionen aufgebaut hat." },
  { id: "blauwal", runde: 11, art: "vorab",
    quelle: { name: "NOAA Fisheries, Blue Whale", url: "https://www.fisheries.noaa.gov/species/blue-whale" },
    frage: "Welches ist das größte Tier, das nach heutigem Wissen je auf der Erde gelebt hat?",
    antworten: ["Brachiosaurus", "Megalodon", "Blauwal", "Pottwal"], richtig: 2,
    erklaerung: "Der Blauwal wird über 30 m lang und deutlich über 100 t schwer. Er ernährt sich fast " +
      "nur von Krill, kleinen Krebstieren, die er aus dem Wasser filtert." }
];
