// ==========================================================
// MASSNAHMEN (nur Daten)
// ==========================================================
// Dazu zwei Abfragen auf diese Daten: massnahmeFinden und istUmgesetzt.

import { RUNDEN } from "./regeln.js";
import { euro } from "../werkzeuge.js";

// saeule          oeko | oekonomie | sozial
// bereich         nur Ökologie: Region im Fokus (strand | meer | land)
// kosten          einmalige Kosten (Basispreis, vor KOSTEN_FAKTOR und Level-Faktor)
// kostenAnstieg   bei wiederholbaren Maßnahmen: Aufschlag für jede weitere Umsetzung
// laufendeKosten  Kosten in jeder Runde ab der Umsetzung (Folgekosten)
// wiederholbar    darf mehrfach gewählt werden
// akzeptanzNach   { massnahme, akzeptanz }: sofortige Akzeptanz, wenn die genannte Maßnahme schon in einer
//                 früheren Runde umgesetzt wurde (siehe sofortAkzeptanz)
// einschraenkend  schränkt Bürger oder Betriebe ein: nur ab AKZEPTANZ_SPERRE
// akzeptanz       sofortige Änderung der Akzeptanz
// reinigung       Anteil des Strandmülls, der sofort entfernt wird
// wirkungen       Liste verzögerter Wirkungen:
//                   ab     = Runden bis zum Wirkungsbeginn (0 = in dieser Runde)
//                   dauer  = Anzahl Runden (weglassen = dauerhaft)
//                   wirkung: eintragStrand/-Meer/-Land = Faktor (0.6 heißt −40 %)
//                            druckWasser/-Fischerei/-Klima/-Flug = Belastung (+/− Punkte)
//                            tourismus/wirtschaft/artenvielfalt/akzeptanz
//                            = Verschiebung des Richtwerts (+/− Punkte)
//                            reinigung = Anteil des Strandmülls, der JEDE Runde entfernt wird
//                            einnahmen = zusätzliches Geld pro Runde (€)
// teaser          VOR der Entscheidung: nur anteasern, keine Zahlen (derzeit nicht angezeigt: Die Karten
//                 zeigen bewusst nur die kurze Beschreibung)
// erklaerung(r, aufschlag)  NACH der Entscheidung: Wirkungskette erklären (r = Runde, aufschlag = Preisaufschlag
//                 der nächsten Umsetzung bei wiederholbaren Maßnahmen)
export const MASSNAHMEN = [
  // ================= ÖKOLOGIE: Strand =================
  {
    id: "schilder", saeule: "oeko", bereich: "strand",
    name: "Mülleimer und Hinweisschilder",
    beschreibung: "Entlang des Strandes werden Mülleimer mit Deckel und Hinweisschilder aufgestellt.",
    kosten: 2500,
    akzeptanz: 0,
    wirkungen: [{ ab: 2, wirkung: { eintragStrand: 0.6 } }],
    teaser: "Wer einen Mülleimer in der Nähe hat, lässt weniger liegen. Aber ändern Menschen ihr Verhalten sofort?",
    erklaerung: function (r) {
      return "Gewohnheiten ändern sich langsam: Ab Runde " + (r + 2) + " hinterlassen Strandbesucher " +
        "40 % weniger Müll, dann aber dauerhaft.";
    }
  },
  {
    id: "kontrollen", saeule: "oeko", bereich: "strand",
    name: "Strandkontrollen und Bußgelder",
    beschreibung: "Streifen des Ordnungsamts kontrollieren den Strand und verhängen Bußgelder fürs Liegenlassen von Müll.",
    kosten: 3000, laufendeKosten: 150, einschraenkend: true,
    akzeptanz: -8,
    wirkungen: [{ ab: 1, wirkung: { eintragStrand: 0.5, tourismus: -1, akzeptanz: -3 } }],
    teaser: "Strafen schrecken ab. Doch wie reagieren Einheimische und Gäste auf ständige Kontrollen?",
    erklaerung: function (r) {
      return "Ab Runde " + (r + 1) + " halbieren die Kontrollen den Müll von Strandbesuchern. Dafür kosten " +
        "die Streifen jede Runde 150 €, die Akzeptanz ist gesunken, und der Strand wirkt auf manche " +
        "Gäste weniger einladend. Der Ärger über die Kontrollen bleibt: Der Richtwert der Akzeptanz " +
        "liegt dauerhaft um 3 Punkte niedriger.";
    }
  },
  {
    id: "brutschutz", saeule: "oeko", bereich: "strand",
    name: "Brutzonen am Strand abzäunen",
    beschreibung: "Abschnitte des Strandes werden während der Brutzeit für Spaziergänger und Hunde gesperrt.",
    kosten: 2000, einschraenkend: true,
    akzeptanz: -3,
    wirkungen: [{ ab: 1, wirkung: { artenvielfalt: 6, tourismus: -2, akzeptanz: -2 } }],
    teaser: "Seltene Vögel brüten mitten im Sand. Wo legen sich dann die Gäste hin?",
    erklaerung: function () {
      return "Vögel wie der Sandregenpfeifer legen ihre Eier gut getarnt in eine Mulde im Sand. In den " +
        "abgezäunten Zonen brüten sie ungestört, die Artenvielfalt erholt sich schneller. Der Strand ist " +
        "dafür kleiner, einige Gäste und Hundebesitzer ärgern sich. Der Richtwert der Akzeptanz liegt " +
        "dauerhaft um 2 Punkte niedriger.";
    }
  },
  {
    id: "strandreinigung", saeule: "oeko", bereich: "strand",
    name: "Maschinelle Strandreinigung",
    beschreibung: "Eine Maschine siebt täglich den Sand und holt Müll heraus, aber auch Tang und Kleintiere. Betrieb und Wartung kosten laufend.",
    kosten: 3000, laufendeKosten: 350,
    akzeptanz: 0,
    wirkungen: [{ ab: 1, wirkung: { reinigung: 0.6, artenvielfalt: -3, tourismus: 2 } }],
    teaser: "Der Strand sieht jeden Morgen frisch aus. Doch was holt so ein Sieb noch aus dem Sand?",
    erklaerung: function (r) {
      return "Ab Runde " + (r + 1) + " entfernt die Maschine jede Runde 60 % des Strandmülls, und gepflegte " +
        "Strände ziehen Gäste an. Sie siebt aber auch Tang und Treibsel ab. Davon leben Strandflöhe, " +
        "Würmer und damit die Vögel: Die Artenvielfalt sinkt dauerhaft. Am Müll-Eintrag ändert die " +
        "Maschine nichts, sie räumt nur hinter ihm her. Betrieb und Wartung kosten 350 € pro Runde.";
    }
  },

  // ================= ÖKOLOGIE: Meer =================
  {
    id: "netzrueckgabe", saeule: "oeko", bereich: "meer",
    name: "Netz-Rückgabestation im Hafen",
    beschreibung: "Fischer geben alte und beschädigte Netze im Hafen kostenlos ab. Die Netze werden recycelt.",
    kosten: 3000, laufendeKosten: 150,
    akzeptanz: 2,
    wirkungen: [{ ab: 1, wirkung: { eintragMeer: 0.55, druckFischerei: -2 } }],
    teaser: "Ein großer Teil des Meeresmülls stammt nicht vom Strand. Woher kommt er dann?",
    erklaerung: function (r) {
      return "Ab Runde " + (r + 1) + " gehen 45 % weniger Netze und Leinen über Bord. Das senkt den Eintrag " +
        "aus Fischerei und Schifffahrt und schützt Tiere vor Geisternetzen. Die Station kostet " +
        "150 € pro Runde.";
    }
  },
  {
    id: "schutzgebiet", saeule: "oeko", bereich: "meer",
    name: "Meeresschutzgebiet ausweisen",
    beschreibung: "In einem Teil des Meeres werden Fischerei und Schiffsverkehr dauerhaft verboten.",
    kosten: 5000, einschraenkend: true,
    akzeptanz: -8, akzeptanzNach: { massnahme: "fischerkooperation", akzeptanz: -3 },
    wirkungen: [
      { ab: 1, wirkung: { druckFischerei: -6, eintragMeer: 0.8, wirtschaft: -3, akzeptanz: -3 } },
      { ab: 1, wirkung: { artenvielfalt: 8 } }
    ],
    teaser: "Die Tierwelt bekommt einen Rückzugsort. Doch wer verzichtet auf Einnahmen, und wie schnell erholt sich die Natur?",
    erklaerung: function (r) {
      return "Ab Runde " + (r + 1) + " sinkt die Belastung durch Fischerei, von See kommt 20 % weniger Müll, " +
        "und die Fischerei verliert " +
        "dauerhaft Einnahmen. Im Schutzgebiet können sich die Bestände erholen. Das braucht Zeit: Die " +
        "Artenvielfalt steigt Runde für Runde, höchstens 5 Punkte pro Runde. Als Ausgleich zahlt der " +
        "EU-Meeresschutzfonds jede Runde 700 €. Fischerei und Betriebe tragen die Auflagen nur " +
        "widerwillig: Der Richtwert der Akzeptanz liegt dauerhaft um 3 Punkte niedriger.";
    }
  },
  {
    id: "flugrouten", saeule: "oeko", bereich: "meer",
    name: "Flugrouten über dem Watt anheben",
    beschreibung: "Flugzeuge müssen über dem Wattenmeer höher fliegen. Rundflüge über Seehundbänken und Rastplätzen der Vögel entfallen.",
    kosten: 1500, einschraenkend: true,
    akzeptanz: -2,
    wirkungen: [{ ab: 1, wirkung: { artenvielfalt: 4, tourismus: -1 } }],
    teaser: "Seehunde und Rastvögel flüchten vor tief fliegenden Maschinen. Wie viel Abstand brauchen sie, und wer verzichtet dafür?",
    erklaerung: function (r) {
      return "Ab Runde " + (r + 1) + " fliegen die Maschinen über dem Watt höher, und die Rundflüge über den " +
        "Seehundbänken fallen weg. Seehunde und Rastvögel werden seltener aufgescheucht, die Artenvielfalt erholt " +
        "sich. Unter Wasser ändert sich wenig, denn Fluglärm dringt kaum ins Meer ein. Einige Gäste vermissen die " +
        "Rundflüge, und die Flugschulen ärgern sich über die Auflagen.";
    }
  },
  {
    id: "selektivfang", saeule: "oeko", bereich: "meer",
    name: "Schonende Fanggeräte fördern",
    beschreibung: "Der Staat bezahlt Fischern den Umbau auf Netze mit Fluchtfenstern für Jungfische und Meeressäuger.",
    kosten: 3200,
    akzeptanz: 2,
    wirkungen: [
      { ab: 1, wirkung: { druckFischerei: -4, wirtschaft: -1 } },
      { ab: 2, wirkung: { artenvielfalt: 3 } }
    ],
    teaser: "Jungfische und Schweinswale sollen aus dem Netz entkommen können. Reicht das, ohne dass Fanggebiete gesperrt werden?",
    erklaerung: function (r) {
      return "Ab Runde " + (r + 1) + " landen weniger Jungfische und Meeressäuger als Beifang im Netz, die " +
        "Belastung durch Fischerei sinkt. Die Fischer verdienen durch den Umbau etwas weniger. Ab Runde " +
        (r + 2) + " erholt sich die Artenvielfalt leicht. Das wirkt schwächer als ein Schutzgebiet, " +
        "kostet dafür aber keine Akzeptanz und keine Fangverbote.";
    }
  },
  {
    id: "hafenabfall", saeule: "oeko", bereich: "meer",
    name: "Abfallabgabe für Schiffe im Hafen",
    beschreibung: "Schiffe müssen ihren Müll im Hafen abgeben und dürfen ihn nicht mehr auf See entsorgen. Die Hafenkontrolle prüft die Abgabe.",
    kosten: 2800, laufendeKosten: 100,
    akzeptanz: 1,
    wirkungen: [{ ab: 1, wirkung: { eintragMeer: 0.45 } }],
    teaser: "Auf See sieht niemand zu, was über Bord geht. Was ändert sich, wenn die Abgabe im Hafen Pflicht wird?",
    erklaerung: function (r) {
      return "Ab Runde " + (r + 1) + " gelangen 55 % weniger Abfälle von Schiffen ins Meer, weil sie ihren Müll im Hafen " +
        "abgeben müssen. Das wirkt nur auf den Teil des Mülls, der von See kommt. Strandbesucher und Flüsse " +
        "bleiben davon unberührt. Die Hafenkontrolle kostet 100 € pro Runde.";
    }
  },

  // ================= ÖKOLOGIE: Land =================
  {
    id: "pfand", saeule: "oeko", bereich: "land",
    name: "Pfand auf Einwegverpackungen",
    beschreibung: "Auf Flaschen und Dosen wird ein Pfand erhoben. Händler stellen Rücknahmeautomaten auf.",
    kosten: 4000, einschraenkend: true,
    akzeptanz: -4,
    wirkungen: [
      { ab: 1, dauer: 2, wirkung: { wirtschaft: -3, akzeptanz: -2 } },
      { ab: 2, wirkung: { eintragStrand: 0.5, eintragLand: 0.5 } }
    ],
    teaser: "Was etwas wert ist, wirft man seltener weg. Doch was sagen Handel und Kundschaft dazu?",
    erklaerung: function (r) {
      return "Der Handel investiert zuerst in Rücknahmeautomaten, das bremst die Wirtschaft zwei Runden " +
        "lang. Ab Runde " + (r + 2) + " sinkt der Müll von Strandbesuchern und aus dem Hinterland " +
        "jeweils um die Hälfte, weil Flaschen und Dosen zurückgebracht werden. Während der Umstellung " +
        "ärgern sich Handel und Kundschaft, die Akzeptanz sinkt zwei Runden lang.";
    }
  },
  {
    id: "muellfaenger", saeule: "oeko", bereich: "land",
    name: "Müllfänger an den Flussmündungen",
    beschreibung: "Schwimmende Barrieren fangen Müll in den Flüssen ab, bevor er das Meer erreicht.",
    kosten: 3500, laufendeKosten: 200,
    akzeptanz: 1,
    wirkungen: [{ ab: 1, wirkung: { eintragLand: 0.35 } }],
    teaser: "Viel Müll reist aus dem Binnenland an. Lässt er sich unterwegs aufhalten?",
    erklaerung: function (r) {
      return "Ab Runde " + (r + 1) + " halten die Barrieren 65 % des Mülls aus Flüssen und Hinterland " +
        "zurück. Sie müssen regelmäßig geleert werden, das kostet 200 € pro Runde.";
    }
  },
  {
    id: "abwasser", saeule: "oeko", bereich: "land",
    name: "Abwasser-Einleitverbot",
    beschreibung: "Betriebe dürfen kein ungeklärtes Abwasser mehr ins Meer leiten und müssen Kläranlagen nachrüsten.",
    kosten: 5000, einschraenkend: true,
    akzeptanz: -6,
    wirkungen: [
      { ab: 1, wirkung: { druckWasser: -8, eintragLand: 0.8 } },
      { ab: 1, dauer: 3, wirkung: { wirtschaft: -6, akzeptanz: -3 } },
      { ab: 4, wirkung: { wirtschaft: 2 } }
    ],
    teaser: "Sauberes Wasser kostet die Industrie neue Anlagen. Wie verkraftet die Wirtschaft das, und wer profitiert?",
    erklaerung: function (r) {
      return "Ab Runde " + (r + 1) + " gelangen deutlich weniger Nähr- und Schadstoffe ins Meer, eine der " +
        "größten Belastungen der Meeresgesundheit, und vom Land kommt 20 % weniger Müll. Die Nachrüstung bremst die Wirtschaft drei Runden " +
        "lang und kostet Rückhalt bei den betroffenen Betrieben. Ab Runde " + (r + 4) +
        " profitieren die modernisierten Betriebe leicht.";
    }
  },
  {
    id: "biokraftstoff", saeule: "oeko", bereich: "land",
    name: "Biokraftstoff für den Flughafen",
    beschreibung: "Der Flughafen mischt dem Kerosin nachhaltigen Flugkraftstoff aus Altspeiseöl und Reststoffen bei. Die Region zahlt den Aufpreis.",
    kosten: 2000, laufendeKosten: 150,
    akzeptanz: 1,
    wirkungen: [{ ab: 1, wirkung: { druckFlug: -2 } }],
    teaser: "Kraftstoff aus Reststoffen statt aus Erdöl. Schadet Fliegen dem Klima dann nicht mehr?",
    erklaerung: function (r) {
      return "Ab Runde " + (r + 1) + " tanken die Flugzeuge zum Teil nachhaltigen Kraftstoff. Über seinen ganzen " +
        "Lebensweg verursacht er etwa 70 bis über 90 % weniger Treibhausgase als Kerosin, er ist aber knapp und " +
        "teuer: 2024 machte er weltweit nur rund 0,3 % des Flugkraftstoffs aus. Kondensstreifen und Stickoxide, die " +
        "zusammen stärker wärmen als das CO2 selbst, entstehen weiter. Eine Region allein rettet das Klima nicht; die " +
        "Maßnahme steht für ihren Beitrag. Der Aufpreis kostet 150 € pro Runde.";
    }
  },
  {
    id: "aue", saeule: "oeko", bereich: "land",
    name: "Flussaue renaturieren",
    beschreibung: "Der begradigte Fluss bekommt Seitenarme und Auwiesen zurück. Die Landwirte erhalten Ausgleichsflächen.",
    kosten: 3800,
    akzeptanz: 2,
    wirkungen: [{ ab: 3, wirkung: { druckWasser: -5, eintragLand: 0.85, artenvielfalt: 3 } }],
    teaser: "Ein Fluss mit Auwiesen reinigt sich fast von selbst. Aber wie lange dauert es, bis Pflanzen und Tiere zurückkehren?",
    erklaerung: function (r) {
      return "Bagger legen Flussarme frei, Auwiesen entstehen. Bis die Vegetation steht, vergehen Jahre. Ab Runde " +
        (r + 3) + " halten die Auen Nährstoffe zurück (Abwasserbelastung sinkt), fangen 15 % des Mülls aus dem " +
        "Hinterland ab und bieten Tieren Lebensraum. Gegen starke Einleitungen reicht das allein nicht.";
    }
  },

  // ================= ÖKONOMIE: Tourismus und Wirtschaft =================
  {
    id: "kreuzfahrt", saeule: "oekonomie",
    name: "Kreuzfahrtanleger ausbauen",
    beschreibung: "Der Hafen bekommt einen Anleger, an dem große Kreuzfahrtschiffe festmachen können.",
    kosten: 3500,
    akzeptanz: -2,
    wirkungen: [{ ab: 1, wirkung: { tourismus: 4, wirtschaft: 4, eintragMeer: 1.3, druckWasser: 1, einnahmen: 300 } }],
    teaser: "Tausende Gäste an einem Tag bringen Geld in die Stadt. Was bringen die Schiffe sonst noch mit?",
    erklaerung: function (r) {
      return "Ab Runde " + (r + 1) + " legen Kreuzfahrtschiffe an. Tourismus und Wirtschaft wachsen, und die " +
        "Liegegebühren bringen jede Runde 300 € in deine Kasse. Die Schiffe hinterlassen aber Abwasser und " +
        "Abfall: Der Eintrag aus Schifffahrt steigt um 30 %, und das Wasser wird etwas stärker belastet. " +
        "Viele Anwohner stört der Andrang.";
    }
  },
  {
    id: "flugverkehr", saeule: "oekonomie",
    name: "Flugverkehr ausbauen",
    beschreibung: "Der Regionalflughafen bekommt neue Direktflüge aus den Großstädten und längere Öffnungszeiten.",
    kosten: 3000,
    akzeptanz: -2,
    wirkungen: [{ ab: 1, wirkung: { tourismus: 6, wirtschaft: 3, druckFlug: 2, akzeptanz: -3, artenvielfalt: -2, einnahmen: 400 } }],
    teaser: "Direktflüge bringen Gäste in wenigen Stunden an die Küste. Was bringen die Flugzeuge außer Gästen mit?",
    erklaerung: function (r) {
      return "Ab Runde " + (r + 1) + " landen mehr Flugzeuge: Tourismus und Wirtschaft wachsen, und Landeentgelte " +
        "bringen 400 € pro Runde in die Kasse. Die Flugzeuge belasten das Klima und damit das Meer, und ihr Lärm " +
        "stört Anwohner, Seehunde und Rastvögel: Der Richtwert der Akzeptanz liegt dauerhaft um 3 Punkte " +
        "niedriger, der der Artenvielfalt um 2.";
    }
  },
  {
    id: "quoten", saeule: "oekonomie",
    name: "Fangquoten anheben",
    beschreibung: "Die Region beantragt höhere Fangmengen für die heimische Fischerei.",
    kosten: 500,
    akzeptanz: 4,
    wirkungen: [{ ab: 0, wirkung: { wirtschaft: 5, druckFischerei: 5 } }],
    teaser: "Mehr Fang, mehr Einnahmen, kaum Kosten. Wie viele Fische bleiben für morgen?",
    erklaerung: function () {
      return "Die Fischer freuen sich, die Wirtschaft wächst sofort. Dafür werden dauerhaft mehr Fische " +
        "gefangen, als nachwachsen können. Die Belastung durch Fischerei steigt, und mit der " +
        "Meeresgesundheit sinkt später auch die Artenvielfalt.";
    }
  },
  {
    id: "gewerbe", saeule: "oekonomie",
    name: "Gewerbegebiet erweitern",
    beschreibung: "Am Ortsrand entsteht Platz für neue Betriebe aus Handwerk, Logistik und Lebensmittelverarbeitung.",
    kosten: 3000,
    akzeptanz: 2,
    wirkungen: [{ ab: 1, wirkung: { wirtschaft: 7, eintragLand: 1.25, druckWasser: 2 } }],
    teaser: "Neue Betriebe bedeuten neue Arbeitsplätze. Wohin fließen ihr Abwasser und ihr Abfall?",
    erklaerung: function (r) {
      return "Ab Runde " + (r + 1) + " arbeiten neue Betriebe in der Region, die Wirtschaft wächst dauerhaft. " +
        "Mit ihnen gelangt mehr Abfall über die Flüsse an die Küste (+25 %), und das Wasser wird etwas " +
        "stärker belastet. Was andere Maßnahmen an Land erreichen, wird teilweise wieder aufgezehrt.";
    }
  },
  {
    id: "oekotourismus", saeule: "oekonomie",
    name: "Siegel für sanften Tourismus",
    beschreibung: "Gastgeber, die Müll vermeiden, regional einkaufen und Gäste über das Watt informieren, erhalten ein Umweltsiegel.",
    kosten: 2500,
    akzeptanz: 1,
    wirkungen: [
      { ab: 1, dauer: 2, wirkung: { tourismus: -4 } },
      { ab: 3, wirkung: { tourismus: 7, eintragStrand: 0.85 } }
    ],
    teaser: "Ein Umweltsiegel kostet die Gastgeber erst einmal Mühe. Zieht es später Gäste an, die bewusster reisen?",
    erklaerung: function (r) {
      return "Zwei Runden lang stellen die Betriebe um, einige Angebote fallen weg. Ab Runde " + (r + 3) +
        " zieht das Siegel dauerhaft Gäste an, die weniger Müll hinterlassen (−15 % Müll von Strandbesuchern).";
    }
  },
  {
    id: "windpark", saeule: "oekonomie",
    name: "Offshore-Windpark genehmigen",
    beschreibung: "Vor der Küste entsteht ein Windpark. Der Hafen wird zum Stützpunkt für Bau und Wartung.",
    kosten: 3500,
    akzeptanz: -3,
    wirkungen: [
      { ab: 0, dauer: 2, wirkung: { artenvielfalt: -4 } },
      { ab: 2, wirkung: { wirtschaft: 6, druckKlima: -2 } }
    ],
    teaser: "Saubere Energie und neue Jobs im Hafen. Doch was hören Schweinswale während des Baus?",
    erklaerung: function (r) {
      return "Beim Rammen der Fundamente entsteht unter Wasser starker Lärm. Schweinswale meiden das Gebiet, " +
        "zwei Runden lang leidet die Artenvielfalt. Ab Runde " + (r + 2) + " schafft der Windpark dauerhaft " +
        "Arbeitsplätze in Hafen und Wartung und senkt den Beitrag der Region zur Erwärmung.";
    }
  },
  {
    id: "fischmarkt", saeule: "oekonomie",
    name: "Regionale Fischvermarktung",
    beschreibung: "Fischer verkaufen ihren Fang direkt an Restaurants und auf einem Markt im Hafen, zu besseren Preisen.",
    kosten: 2000, laufendeKosten: 100,
    akzeptanz: 2,
    wirkungen: [{ ab: 1, wirkung: { wirtschaft: 3, druckFischerei: -2 } }],
    teaser: "Wer seinen Fisch direkt und teurer verkauft, muss vielleicht weniger fangen. Kaufen die Kunden mit?",
    erklaerung: function (r) {
      return "Ab Runde " + (r + 1) + " verdienen die Fischer pro Kilo mehr. Die Wirtschaft wächst leicht, und " +
        "weil sich kleinere Fänge lohnen, sinkt die Belastung durch Fischerei etwas. Den Markt im Hafen " +
        "betreibt die Gemeinde: Das kostet 100 € pro Runde.";
    }
  },
  {
    id: "hotels", saeule: "oekonomie",
    name: "Umweltauflagen für Hotels",
    beschreibung: "Hotels müssen Mehrweggeschirr anbieten, Abfall trennen und ihr Abwasser besser klären.",
    kosten: 2000, einschraenkend: true,
    akzeptanz: -3,
    wirkungen: [
      { ab: 1, wirkung: { eintragStrand: 0.8, eintragLand: 0.9, druckWasser: -2 } },
      { ab: 1, dauer: 2, wirkung: { tourismus: -12, akzeptanz: -2 } },
      { ab: 3, wirkung: { tourismus: 5 } }
    ],
    teaser: "Für die Hotels wird es erst einmal teuer. Wie reagieren die Gäste, und lohnt sich ein grünes Image?",
    erklaerung: function (r) {
      return "Ab Runde " + (r + 1) + " fallen weniger Abfall und Abwasser an. Zwei Runden lang bremsen " +
        "höhere Preise den Tourismus, und die Einheimischen murren. Ab Runde " + (r + 3) +
        " zieht das grüne Image dauerhaft zusätzliche Gäste an.";
    }
  },
  {
    id: "kurtaxe", saeule: "oekonomie",
    name: "Kurtaxe für Gäste",
    beschreibung: "Übernachtungsgäste zahlen eine Abgabe, die direkt in die Gemeindekasse fließt.",
    kosten: 1200, einschraenkend: true,
    akzeptanz: -5,
    wirkungen: [{ ab: 1, wirkung: { tourismus: -3, einnahmen: 900, akzeptanz: -3 } }],
    teaser: "Wer die Küste nutzt, könnte sie auch mitbezahlen. Doch wie viel Abgabe nehmen Gäste und Einheimische hin?",
    erklaerung: function (r) {
      return "Ab Runde " + (r + 1) + " fließen jede Runde zusätzlich 900 € in deine Kasse. Dafür buchen etwas " +
        "weniger Gäste, und viele Betriebe und Anwohner lehnen die Abgabe ab. Das Verursacherprinzip bringt " +
        "Geld für den Meeresschutz, kostet aber dauerhaft Rückhalt: Der Richtwert der Akzeptanz " +
        "liegt um 3 Punkte niedriger.";
    }
  },
  {
    id: "co2ausgleich", saeule: "oekonomie",
    name: "Flüge mit CO2-Ausgleich bewerben",
    beschreibung: "Eine Kampagne wirbt mit Flügen, deren CO2 über Klimaprojekte in anderen Ländern ausgeglichen werden soll.",
    kosten: 1000,
    akzeptanz: 2,
    wirkungen: [
      { ab: 0, dauer: 3, wirkung: { tourismus: 4 } },
      { ab: 2, wirkung: { akzeptanz: -3 } }
    ],
    teaser: "Ein kleiner Aufpreis, und der Flug gilt als klimafreundlich. Fliegt das Flugzeug dann sauberer?",
    erklaerung: function (r) {
      return "Drei Runden lang kommen mehr Gäste. Am Ausstoß der Flugzeuge ändert die Kampagne nichts: " +
        "Ausgleichsprojekte sollen CO2 anderswo einsparen, und ob sie das wirklich tun, ist schwer zu prüfen. Ab Runde " +
        (r + 2) + " kritisieren Umweltverbände die Werbung als Greenwashing, und das Vertrauen ist dauerhaft " +
        "beschädigt: Der Richtwert der Akzeptanz liegt um 3 Punkte niedriger. Seit September 2026 darf in der EU " +
        "ein Produkt nicht mehr allein wegen solcher Ausgleichszahlungen als „klimaneutral“ beworben werden.";
    }
  },

  // ================= SOZIALES: Akzeptanz =================
  {
    id: "aufraeumen", saeule: "sozial",
    name: "Freiwillige Strand-Aufräumaktion",
    beschreibung: "Freiwillige und Gemeinde sammeln an einem Aktionstag den Müll am Strand ein.",
    kosten: 1200, kostenAnstieg: 300, wiederholbar: true,
    akzeptanz: 2, reinigung: 0.9,
    wirkungen: [],
    teaser: "Nach einem Tag ist der Strand sauber. Aber wie lange bleibt er es?",
    erklaerung: function (r, aufschlag) {
      return "Die Aktion hat rund 90 % des Mülls vom Strand entfernt. Am Eintrag ändert sie nichts: " +
        "Strandbesucher, Fischerei und Flüsse bringen jede Runde neuen Müll. Ohne Maßnahmen an den " +
        "Quellen steigt der Bestand deshalb wieder an. Freiwillige lassen sich nicht beliebig oft " +
        "mobilisieren: Jede weitere Aktion kostet zurzeit " + euro(aufschlag) + " mehr.";
    }
  },
  {
    id: "buergerdialog", saeule: "sozial",
    name: "Bürgerdialog und Infokampagne",
    beschreibung: "Infoabende, Strandführungen und eine Kampagne erklären, warum Schutzmaßnahmen nötig sind.",
    kosten: 1000, kostenAnstieg: 500, wiederholbar: true,
    akzeptanz: 10,
    wirkungen: [],
    teaser: "Menschen tragen Entscheidungen eher mit, wenn sie sie verstehen. Hält dieser Effekt an?",
    erklaerung: function (r, aufschlag) {
      return "Die Akzeptanz ist sofort um 10 Punkte gestiegen. Ohne sichtbare Erfolge wie saubere Strände " +
        "und eine stabile Wirtschaft sinkt sie in den nächsten Runden wieder. Jede weitere Kampagne " +
        "kostet zurzeit " + euro(aufschlag) + " mehr, weil neue Formate nötig sind.";
    }
  },
  {
    id: "umweltbildung", saeule: "sozial",
    name: "Umweltbildung an Schulen",
    beschreibung: "Schulen nehmen Meeresschutz in den Unterricht auf, mit Strandprojekten und Exkursionen.",
    kosten: 2000,
    akzeptanz: 3,
    wirkungen: [
      { ab: 2, wirkung: { akzeptanz: 5 } },
      { ab: 3, wirkung: { eintragStrand: 0.75 } }
    ],
    teaser: "Wer früh lernt, handelt später anders. Aber wie lange dauert es, bis man das am Strand sieht?",
    erklaerung: function (r) {
      return "Ab Runde " + (r + 2) + " steigt die Akzeptanz dauerhaft etwas, weil Familien das Thema mit " +
        "nach Hause nehmen. Ab Runde " + (r + 3) + " hinterlassen Strandbesucher 25 % weniger Müll.";
    }
  },
  {
    id: "schallschutz", saeule: "sozial",
    name: "Schallschutzfenster für Anwohner",
    beschreibung: "Häuser in der Einflugschneise des Flughafens bekommen Schallschutzfenster, bezahlt aus der Gemeindekasse.",
    kosten: 2000,
    akzeptanz: 2,
    wirkungen: [{ ab: 1, wirkung: { akzeptanz: 4 } }],
    teaser: "Ruhige Nächte für die Menschen in der Einflugschneise. Wird es dadurch auch über dem Watt leiser?",
    erklaerung: function (r) {
      return "Ab Runde " + (r + 1) + " schlafen die Anwohner ruhiger, der Richtwert der Akzeptanz liegt dauerhaft " +
        "um 4 Punkte höher. Draußen bleibt es so laut wie vorher: Seehunden und Rastvögeln im Watt helfen die " +
        "Fenster nicht.";
    }
  },
  {
    id: "umstiegshilfe", saeule: "sozial",
    name: "Umstiegshilfe für betroffene Betriebe",
    beschreibung: "Betriebe, die von Auflagen getroffen werden, bekommen Beratung und Übergangshilfen für neue Geschäftsmodelle.",
    kosten: 3000,
    akzeptanz: 3,
    wirkungen: [{ ab: 1, dauer: 4, wirkung: { wirtschaft: 4, akzeptanz: 2 } }],
    teaser: "Strenge Auflagen treffen vor allem die, die vom Meer leben. Was bekommen sie, wenn sie mitziehen sollen?",
    erklaerung: function (r) {
      return "Ab Runde " + (r + 1) + " federt die Hilfe " + (r + 4 > RUNDEN ? "bis zum Spielende" : "vier Runden lang") +
        " wirtschaftliche Härten ab: Der " +
        "Richtwert der Wirtschaft steigt um 4 Punkte, der der Akzeptanz um 2. Einen Dauereffekt gibt es " +
        "nicht, danach müssen die Betriebe tragfähig sein. Ein gerechter Übergang gehört zur Nachhaltigkeit: " +
        "Wer die Last trägt, soll nicht allein gelassen werden.";
    }
  },
  {
    id: "fischerkooperation", saeule: "sozial",
    name: "Kooperation mit der Küstenfischerei",
    beschreibung: "Fischer, Forschung und Naturschutz erfassen gemeinsam Fangdaten und vereinbaren freiwillige Schonzeiten.",
    kosten: 2500,
    akzeptanz: 4,
    wirkungen: [{ ab: 1, wirkung: { druckFischerei: -2, akzeptanz: 2 } }, { ab: 1, dauer: 2, wirkung: { wirtschaft: -2 } }],
    teaser: "Fischer kennen das Meer am besten. Was passiert, wenn sie mitentscheiden dürfen, statt nur Auflagen zu bekommen?",
    erklaerung: function (r) {
      return "Die Akzeptanz steigt sofort um 4 Punkte, ihr Richtwert dauerhaft um 2. Ab Runde " + (r + 1) +
        " sinkt die Belastung durch Fischerei etwas, weil sich die Beteiligten an Absprachen halten, die sie " +
        "selbst mitgestaltet haben. In den beiden Runden danach fangen die Betriebe wegen der Schonzeiten " +
        "weniger, die Wirtschaft sinkt so lange. Beteiligung ersetzt keine Schutzgebiete, macht sie aber " +
        "leichter durchsetzbar: Ein Schutzgebiet, das du in einer späteren Runde ausweist, kostet sofort nur " +
        "3 statt 8 Punkte Akzeptanz.";
    }
  }
];

// Klartext für die Bausteine einer Wirkung (für Berichte)
export const WIRKUNG_TEXTE = {
  eintragStrand:  "Müll von Strandbesuchern",
  eintragMeer:    "Müll aus Fischerei und Schifffahrt",
  eintragLand:    "Müll aus Flüssen und Hinterland",
  druckWasser:    "Belastung durch Abwasser",
  druckFischerei: "Belastung durch Fischerei",
  druckKlima:     "Belastung durch Erwärmung",
  druckFlug:      "Belastung durch Flugverkehr",
  tourismus:      "Richtwert Tourismus",
  wirtschaft:     "Richtwert Wirtschaft",
  artenvielfalt:  "Richtwert Artenvielfalt",
  akzeptanz:      "Richtwert Akzeptanz",
  reinigung:      "Strandreinigung pro Runde",
  einnahmen:      "Zusatzeinnahmen pro Runde"
};

// Belege für die Zahlen in den Flughafen-Maßnahmen und der Quizfrage (Pop-up „Quellen“)
export const QUELLEN_FLUGVERKEHR = [
  { thema: "Kondensstreifen und Stickoxide wärmen stärker als das CO2", name: "Lee et al., Atmospheric Environment 2021",
    url: "https://centaur.reading.ac.uk/92633" },
  { thema: "Biokraftstoff spart 70 bis über 90 % Treibhausgase", name: "EASA, Sustainable Aviation Fuel",
    url: "https://www.easa.europa.eu/en/node/130804" },
  { thema: "Anteil am Flugkraftstoff 2024 rund 0,3 %", name: "IATA nach International Airport Review, 2024",
    url: "https://www.internationalairportreview.com/news/232770/iata-reveals-saf-production-growth-in-2024-urges-acceleration-to-meet-decarbonisation-targets" },
  { thema: "Werbung mit „klimaneutral“ durch Ausgleich", name: "Richtlinie (EU) 2024/825 (EmpCo), EUR-Lex",
    url: "https://eur-lex.europa.eu/eli/dir/2024/825/oj" },
  { thema: "Fluglärm unter Wasser", name: "Erbe et al., Marine Pollution Bulletin 2018",
    url: "https://agris.fao.org/search/en/records/65df83bc0f3e94b9e5d95dfa" },
  { thema: "Seehunde flüchten bei Störungen", name: "Nationalpark Wattenmeer, Wassersport-Faltblatt 2025",
    url: "https://www.nationalpark-wattenmeer.de/wp-content/uploads/2025/12/Wassersport-Folder-2025.pdf" }
];

// Belege für Modell und Spielregeln (Pop-up „Quellen“). Die Stärke der einzelnen Wirkungen bleibt eine Annahme.
export const QUELLEN_MODELL = [
  { thema: "Startwert Strandmüll (rund 250 Teile pro 100 m, Median 2018 bis 2020 im Nordostatlantik)",
    name: "OSPAR, Quality Status Report 2023: Marine Litter",
    url: "https://oap.ospar.org/en/ospar-assessments/quality-status-reports/qsr-2023/thematic-assessments/marine-litter/pressures/" },
  { thema: "Strandmüll in der Region Größere Nordsee (Median 205 Teile pro 100 m)",
    name: "OSPAR, Beach Litter Technical Supplement, Region Greater North Sea",
    url: "https://oap.ospar.org/media/filer_public/f8/08/f8085ceb-0252-432f-9053-11d94ab10277/beach_litter_technical_supplement_5_ospar_region_gns.pdf" },
  { thema: "EU-Schwellenwert unter 20 Teilen pro 100 m", name: "Gemeinsame Forschungsstelle der EU (JRC), 2020",
    url: "https://publications.jrc.ec.europa.eu/repository/handle/JRC121707" },
  { thema: "Begriff „guter Umweltzustand“", name: "Meeresstrategie-Rahmenrichtlinie 2008/56/EG, EUR-Lex",
    url: "https://eur-lex.europa.eu/eli/dir/2008/56/oj" },
  { thema: "Quellen des Mülls (Strand, Fischerei und Schifffahrt, Flüsse) als Orientierung für die Anteile",
    name: "OSPAR, Quality Status Report 2023: Marine Litter (Thematic Assessment)",
    url: "https://oap.ospar.org/media/filer_public/41/1b/411b78c2-cb52-46e6-b239-a38a00c38ed1/p00878_qsr2023_marine_litter_ta.pdf" },
  { thema: "Drei Säulen der Nachhaltigkeit", name: "Brundtland-Bericht „Our Common Future“, 1987",
    url: "https://sustainabledevelopment.un.org/content/documents/5987our-common-future.pdf" },
  { thema: "Starke und schwache Nachhaltigkeit", name: "Ott und Döring (bpb, APuZ)",
    url: "https://www.bpb.de/apuz/30431/der-schutz-des-naturerbes-als-postulat-der-zukunftsverantwortung" },
  { thema: "Austernriff auf der Karte: Wiederansiedlung der Europäischen Auster in der deutschen Nordsee",
    name: "Alfred-Wegener-Institut, Projekt RESTORE",
    url: "https://www.awi.de/en/science/biosciences/shelf-sea-system-ecology/main-research-focus/european-oyster/restore.html" },
  { thema: "Tote Mannshand: heimische Weichkoralle auf Hartgrund in der Nordsee",
    name: "Schutzstation Wattenmeer, Tier des Monats",
    url: "https://www.schutzstation-wattenmeer.de/fileadmin/schutzstation/dokumente/wissen/Tier_des_Monates_pdf/Tier_Totemannshand_2020.pdf" }
];

export function massnahmeFinden(id) {
  return MASSNAHMEN.find(function (m) { return m.id === id; }) || null;
}

export function istUmgesetzt(z, id) {
  return Boolean(z.umgesetzt[id] && z.umgesetzt[id].length > 0);
}

// Sofortige Akzeptanzänderung einer Maßnahme, die in Runde „runde“ beschlossen wird. Zählt nur, was in einer
// früheren Runde umgesetzt wurde (z. B. Schutzgebiet nach einer Kooperation mit der Küstenfischerei).
export function sofortAkzeptanz(z, m, runde) {
  const n = m.akzeptanzNach;
  const vorher = n && (z.umgesetzt[n.massnahme] || []).some(function (r) { return r < runde; });
  return vorher ? n.akzeptanz : (m.akzeptanz || 0);
}
