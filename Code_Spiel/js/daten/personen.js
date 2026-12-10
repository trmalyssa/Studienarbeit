// ==========================================================
// ANHÖRUNG: PERSONEN UND IHRE ANLIEGEN (nur Daten)
// ==========================================================

import { istUmgesetzt } from "./massnahmen.js";
import { DRUCK_START, TOURISMUS_GRENZE } from "./regeln.js";

// Jede Region hat eine Person. x/y = Standort auf der Seekarte in Prozent
// (Füße der Figur). Aus den Aussagen wird jede Runde die wichtigste gewählt,
// deren Bedingung zutrifft und die noch nicht gesagt wurde.
// wenn(z, w): z = Spielzustand, w = aktive Wirkungen der Runde
// wunsch: Maßnahme, die sich die Person wünscht. Solche Aussagen kommen nur in Runden, in denen diese
//         Maßnahme im Angebot steht; das Anliegen-Fenster nennt sie dann als passende Maßnahme.
// passt:  wie wunsch, aber die Aussage (eine Warnung) kommt auch ohne Angebot; der Hinweis nur mit.
export const PERSONEN = {
  strand: { name: "Merle", rolle: "betreibt den Strandkiosk", x: 71.5, y: 37, farbe: "#E2A92B", kleidung: "kiosk" },
  meer:   { name: "Jannik", rolle: "Kutterfischer im Hafen", x: 92.6, y: 56.5, farbe: "#1D4F8C", kleidung: "fischer" },
  land:   { name: "Ole", rolle: "Schichtleiter im Gewerbegebiet", x: 88, y: 29, farbe: "#5E7D4E", kleidung: "arbeiter" }
};

// true, wenn die Maßnahme in den letzten n Runden umgesetzt wurde
function kuerzlich(z, id, n) {
  if (!istUmgesetzt(z, id)) return false;
  const liste = z.umgesetzt[id];
  return z.runde - liste[liste.length - 1] <= n;
}

function belastungAbwasser(w) {
  return DRUCK_START.wasser + w.druckWasser;
}

export const AUSSAGEN = {
  strand: [
    { id: "akzeptanz", passt: "buergerdialog", prio: 9, wenn: function (z) { return z.akzeptanz < 45; },
      text: "Viele hier haben das Gefühl, dass über ihre Köpfe hinweg entschieden wird. Wenn du erklärst, " +
        "warum die Maßnahmen nötig sind, ziehen die Leute eher mit." },
    { id: "ueberlaufen", prio: 8.5, wenn: function (z) { return z.kennzahlen.tourismus > TOURISMUS_GRENZE; },
      text: "In der Hochsaison ist der Strand so voll, dass die Einheimischen ihn meiden. Mein Kiosk läuft, " +
        "aber im Ort wächst der Ärger über Lärm, Verkehr und liegengebliebenen Müll. Mehr Gäste sind nicht " +
        "automatisch besser." },
    { id: "gaeste", prio: 8, wenn: function (z) { return z.kennzahlen.tourismus < 50; },
      text: "Die Buchungen gehen zurück. Gäste wollen einen sauberen Strand und klares Wasser. Ohne Gäste " +
        "muss ich meinen Kiosk bald schließen." },
    { id: "kreuzfahrt", prio: 7.5, wenn: function (z) { return kuerzlich(z, "kreuzfahrt", 2); },
      text: "Wenn ein Kreuzfahrtschiff anlegt, ist mein Kiosk leer gekauft. Aber danach liegt der Strand " +
        "voller Becher, und die Stammgäste beschweren sich über den Trubel." },
    { id: "flugverkehr", prio: 7.2, wenn: function (z) { return kuerzlich(z, "flugverkehr", 2); },
      text: "Seit es die Direktflüge gibt, stehen morgens neue Gesichter an meinem Kiosk. Aber wenn eine " +
        "Maschine startet, versteht man am Tresen sein eigenes Wort nicht mehr." },
    { id: "kontrollen", prio: 7, wenn: function (z) { return kuerzlich(z, "kontrollen", 2); },
      text: "Seit die Streifen kontrollieren, fühlen sich manche Gäste beobachtet. Es liegt weniger Müll " +
        "herum, aber ich hoffe, die Gäste kommen trotzdem wieder." },
    { id: "kurtaxe", prio: 7, wenn: function (z) { return kuerzlich(z, "kurtaxe", 2); },
      text: "An der Kasse im Hotel schimpfen die Gäste über die neue Abgabe. Die Gemeinde hat jetzt Geld " +
        "für den Strand, aber ein paar Stammgäste haben schon angekündigt, nächstes Jahr woanders zu buchen." },
    { id: "hotels", prio: 7, wenn: function (z) { return kuerzlich(z, "hotels", 2); },
      text: "Die Hotels stöhnen über die neuen Auflagen und haben die Preise erhöht. Ich hoffe, das grüne " +
        "Image lockt bald neue Gäste an." },
    { id: "maschine", prio: 6.8, wenn: function (z) { return kuerzlich(z, "strandreinigung", 2); },
      text: "Morgens zieht die Maschine ihre Bahnen, und der Strand glänzt. Aber der Tang am Spülsaum ist " +
        "verschwunden, und mit ihm die Vögel, die dort immer nach Futter gesucht haben." },
    { id: "brut", prio: 6.5, wenn: function (z) { return kuerzlich(z, "brutschutz", 2); },
      text: "Ein Teil des Strandes ist jetzt abgesperrt. Manche Gäste schimpfen, andere bleiben stehen und " +
        "beobachten die Vögel. Ich verkaufe sogar Ferngläser." },
    { id: "nachschub", prio: 6, wenn: function (z) { return kuerzlich(z, "aufraeumen", 2) && z.eintrag.gesamt > 25; },
      text: "Nach der Aufräumaktion war der Strand wunderschön. Aber jede Woche wird neuer Müll angespült. " +
        "Woher kommt das eigentlich alles?" },
    { id: "liegenlassen", wunsch: "schilder", prio: 5, wenn: function (z, w) { return w.eintragStrand > 0.9 && z.strandmuell > 80; },
      text: "Jeden Morgen sammle ich Flaschen und Verpackungen vor meinem Kiosk auf. Viele Gäste lassen " +
        "ihren Müll einfach liegen, und Mülleimer gibt es kaum." },
    { id: "aufklaerung", wunsch: "umweltbildung", prio: 4, wenn: function (z) { return !istUmgesetzt(z, "umweltbildung"); },
      text: "Viele Gäste wissen gar nicht, wie lange eine Plastikflasche im Meer bleibt. Vielleicht hilft " +
        "Aufklärung auf Dauer mehr als jeder Strafzettel." },
    { id: "sauber", prio: 3, wenn: function (z) { return z.strandmuell < 60 && (z.trend.strandmuell || 0) <= 0; },
      text: "So sauber war der Strand seit Jahren nicht. Jetzt dürfen wir nicht nachlassen, sonst sieht es " +
        "in zwei Saisons wieder aus wie früher." },
    { id: "standard", prio: 0, wenn: function () { return true; },
      text: "Der Strand ist unser Aushängeschild. Was hier liegen bleibt, sehen die Gäste zuerst, und was " +
        "ins Meer gelangt, kommt irgendwann zurück." }
  ],
  meer: [
    { id: "abwasser", prio: 8, wenn: function (z, w) { return !istUmgesetzt(z, "abwasser") && belastungAbwasser(w) >= 10; },
      text: "Vor der Einleitstelle der Fabrik ist das Wasser trüb, und im Sommer stinkt es. Da finde ich " +
        "kaum noch Fisch." },
    { id: "quoten", prio: 7.8, wenn: function (z) { return kuerzlich(z, "quoten", 3); },
      text: "Die höheren Quoten helfen mir gerade, die Raten für den Kutter zu zahlen. Aber die alten " +
        "Kollegen sagen: Wer heute zu viel fängt, hat morgen nichts mehr im Netz." },
    { id: "windpark", prio: 7.6, wenn: function (z) { return kuerzlich(z, "windpark", 1); },
      text: "Draußen wird gerammt, das hört man bis in den Hafen. Die Schweinswale sind verschwunden. " +
        "Hoffentlich kommen sie zurück, wenn der Lärm aufhört." },
    { id: "schutzFolge", prio: 7, wenn: function (z) { return kuerzlich(z, "schutzgebiet", 2); },
      text: "Seit das Schutzgebiet gesperrt ist, muss ich weiter rausfahren. Das kostet Diesel und Zeit. " +
        "Ich hoffe, es lohnt sich irgendwann." },
    { id: "selektiv", prio: 6.8, wenn: function (z) { return kuerzlich(z, "selektivfang", 2); },
      text: "Die neuen Netze mit Fluchtfenstern kosten mich anfangs ein paar Kilo Fang. Dafür sehe ich " +
        "weniger Jungfische und Beifang an Bord. Ob das reicht, wenn die Bestände so klein sind?" },
    { id: "netze", wunsch: "netzrueckgabe", prio: 7, wenn: function (z) { return !istUmgesetzt(z, "netzrueckgabe"); },
      text: "Bei jedem Sturm gehen Netze verloren, und ein kaputtes Netz zu entsorgen kostet uns Geld. " +
        "Gäbe es eine kostenlose Abgabe im Hafen, würden das viele nutzen." },
    { id: "schutzSorge", prio: 7.5, wenn: function (z) { return !istUmgesetzt(z, "schutzgebiet"); },
      text: "Die Fänge werden jedes Jahr kleiner. Ich weiß, dass sich die Bestände erholen müssen. Aber " +
        "wenn ihr Fanggebiete sperrt, wovon soll ich dann leben?" },
    { id: "schutzErfolg", prio: 5, wenn: function (z) { return istUmgesetzt(z, "schutzgebiet") && z.kennzahlen.artenvielfalt >= 65; },
      text: "Am Rand des Schutzgebiets fange ich wieder größere Fische. Die Jungfische wachsen dort in " +
        "Ruhe auf. Damit hätte ich nicht gerechnet." },
    { id: "rundfluege", wunsch: "flugrouten", prio: 6.6, wenn: function (z) { return !istUmgesetzt(z, "flugrouten") && z.kennzahlen.artenvielfalt < 65; },
      text: "Wenn ein Rundflug tief über die Sandbank zieht, robben alle Seehunde ins Wasser, auch die " +
        "Mütter mit ihren Jungen. Von oben sieht das bestimmt schön aus. Für die Tiere ist es Stress." },
    { id: "klar", prio: 3, wenn: function (z) { return z.kennzahlen.meeresgesundheit >= 80; },
      text: "Das Wasser ist so klar wie lange nicht. Wenn das so bleibt, hat auch mein Sohn eine Zukunft " +
        "als Fischer." },
    { id: "standard", prio: 0, wenn: function () { return true; },
      text: "Ob es dem Meer gut geht, merke ich zuerst im Netz. Wenn die Fische fehlen, fehlt uns allen " +
        "hier die Lebensgrundlage." }
  ],
  land: [
    { id: "akzeptanz", passt: "buergerdialog", prio: 9, wenn: function (z) { return z.akzeptanz < 45; },
      text: "Im Werk heißt es, an der Küste wird über unsere Köpfe hinweg entschieden. Redet mit den Leuten, " +
        "bevor die nächste Auflage kommt." },
    { id: "arbeit", passt: "umstiegshilfe", prio: 8, wenn: function (z) { return z.kennzahlen.wirtschaft < 45; },
      text: "Die Auftragslage ist schlecht, und jede neue Auflage macht es schwerer. Umweltschutz ist " +
        "wichtig, aber die Leute brauchen auch ihre Arbeit." },
    { id: "gewerbe", prio: 7.5, wenn: function (z) { return kuerzlich(z, "gewerbe", 2); },
      text: "Im neuen Gewerbegebiet wird eingestellt, das freut uns. Nur der Graben dahinter sieht nach " +
        "jedem Regen aus wie eine Müllkippe." },
    { id: "fluglaerm", wunsch: "schallschutz", prio: 7.2, wenn: function (z) { return istUmgesetzt(z, "flugverkehr") && !istUmgesetzt(z, "schallschutz"); },
      text: "Unsere Siedlung liegt genau in der Einflugschneise. Seit dem Ausbau weckt uns die erste Maschine " +
        "um sechs Uhr. Wenigstens bessere Fenster könnte die Gemeinde doch bezahlen." },
    { id: "co2ausgleich", prio: 6.8, wenn: function (z) { return kuerzlich(z, "co2ausgleich", 3); },
      text: "Auf den Plakaten steht jetzt, Fliegen sei klimafreundlich, weil anderswo Bäume gepflanzt werden. " +
        "Die Maschinen über unserem Dach stoßen trotzdem genauso viel aus wie vorher." },
    { id: "klaerFolge", prio: 7, wenn: function (z) { return kuerzlich(z, "abwasser", 3); },
      text: "Die Nachrüstung der Kläranlage kostet uns gerade viel, Kurzarbeit ist im Gespräch. Ich hoffe, " +
        "das zahlt sich aus, wie versprochen." },
    { id: "aue", prio: 6.5, wenn: function (z) { return kuerzlich(z, "aue", 3); },
      text: "Wo früher der Bach im Betonbett lief, wachsen jetzt Weiden. Bis das Wasser wirklich klarer " +
        "wird, dauert es noch, aber die Kinder spielen schon wieder am Ufer." },
    { id: "fluss", wunsch: "muellfaenger", prio: 6, wenn: function (z) { return !istUmgesetzt(z, "muellfaenger"); },
      text: "Nach jedem Regen treibt der Fluss Plastik aus der ganzen Gegend Richtung Küste. Der Müll kommt " +
        "nicht nur vom Strand, sondern von uns allen hier im Hinterland." },
    { id: "abwasserSorge", prio: 5, wenn: function (z) { return !istUmgesetzt(z, "abwasser"); },
      text: "Alle zeigen wegen des Abwassers auf unser Werk. Eine Kläranlage nachzurüsten geht, aber nicht " +
        "über Nacht. Wenn es zu schnell geht, stehen Arbeitsplätze auf dem Spiel." },
    { id: "pfand", wunsch: "pfand", prio: 4, wenn: function (z) { return !istUmgesetzt(z, "pfand"); },
      text: "In den Straßengräben liegen überall Dosen und Einwegflaschen. Wenn eine Flasche Geld wert " +
        "wäre, würde sie niemand wegwerfen." },
    { id: "standard", prio: 0, wenn: function () { return true; },
      text: "Hier im Hinterland merkt man kaum, was an der Küste passiert. Dabei hängt alles zusammen: Was " +
        "wir in den Fluss werfen, liegt später am Strand." }
  ]
};
