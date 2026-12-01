// ==========================================================
// EREIGNISSE (nur Daten)
// ==========================================================

import { istUmgesetzt, massnahmeFinden } from "./massnahmen.js";
import { RUNDEN } from "./regeln.js";

// ausloesen(z) liefert, was passiert:
//   text, strandmuell (+Teile), akzeptanz (+/−), budget (+/−),
//   wirkungen: [{ dauer, wirkung }] ab der aktuellen Runde,
//   foerderaufruf: { massnahme, bisRunde, betrag }
export const EREIGNISSE = [
  {
    id: "sturmflut", titel: "Sturmflut",
    ausloesen: function () {
      return {
        text: "Ein schwerer Herbststurm drückt das Wasser weit auf den Strand. Die Wellen spülen " +
          "60 Müllteile pro 100 m aus dem Meer an.",
        strandmuell: 60
      };
    }
  },
  {
    id: "algenbluete", titel: "Hitzewelle und Algenblüte",
    ausloesen: function (z) {
      const vorgesorgt = istUmgesetzt(z, "abwasser");
      return {
        text: vorgesorgt
          ? "Eine Hitzewelle erwärmt das Küstenwasser. Weil kaum noch Abwasser eingeleitet wird, " +
            "fehlen den Algen die Nährstoffe. Die Blüte bleibt schwach."
          : "Eine Hitzewelle erwärmt das Küstenwasser. Nährstoffe aus Abwässern lassen Algen " +
            "massenhaft wachsen, Badestellen werden gesperrt.",
        wirkungen: [
          { dauer: 2, wirkung: { druckKlima: 5, druckWasser: vorgesorgt ? 1 : 8 } },
          { dauer: 1, wirkung: { tourismus: vorgesorgt ? -2 : -8 } }
        ]
      };
    }
  },
  {
    id: "havarie", titel: "Frachter verliert Container",
    ausloesen: function () {
      return {
        text: "Bei schwerer See verliert ein Frachter vor der Küste mehrere Container. Verpackungen und " +
          "Kunststoffgranulat treiben an (+40 Teile pro 100 m). Viele Menschen fordern jetzt mehr Meeresschutz.",
        strandmuell: 40,
        akzeptanz: 6,
        wirkungen: [{ dauer: 2, wirkung: { druckWasser: 4 } }]
      };
    }
  },
  {
    id: "reisebericht", titel: "Reisebericht im Fernsehen",
    ausloesen: function (z) {
      if (z.strandmuell < 80) {
        return {
          text: "Ein Reisemagazin zeigt deine sauberen Strände. Die Buchungen steigen, und mit den " +
            "zusätzlichen Gästen kommt auch zusätzlicher Müll.",
          wirkungen: [{ dauer: 2, wirkung: { tourismus: 10 } }]
        };
      }
      return {
        text: "Ein Reisemagazin zeigt Bilder vom vermüllten Strand. Viele Gäste buchen um.",
        wirkungen: [{ dauer: 2, wirkung: { tourismus: -10 } }]
      };
    }
  },
  {
    id: "krise", titel: "Konjunktureinbruch",
    ausloesen: function () {
      return {
        text: "Die Nachfrage nach Produkten aus der Region bricht ein. Betriebe melden Kurzarbeit, " +
          "und die Stimmung gegenüber neuen Auflagen kippt.",
        akzeptanz: -6,
        wirkungen: [{ dauer: 2, wirkung: { wirtschaft: -6 } }]
      };
    }
  },
  {
    id: "foerderaufruf", titel: "EU-Förderaufruf",
    ausloesen: function (z) {
      // Fördert die erste Maßnahme gegen Müll-Eintrag, die noch fehlt
      const kandidaten = ["muellfaenger", "netzrueckgabe", "pfand", "abwasser"];
      const offen = kandidaten.filter(function (id) { return !istUmgesetzt(z, id); });
      if (offen.length === 0) {
        return {
          text: "Die EU zeichnet deine Region als Vorbild im Kampf gegen Meeresmüll aus. Du erhältst " +
            "eine Prämie von 2.000 €.",
          budget: 2000
        };
      }
      const m = massnahmeFinden(offen[0]);
      const bis = Math.min(RUNDEN, z.runde + 2);
      return {
        text: "Die EU fördert Maßnahmen gegen Meeresmüll: Setzt du bis Ende von Runde " + bis +
          " die Maßnahme „" + m.name + "“ um, erhältst du einmalig 2.500 €.",
        foerderaufruf: { massnahme: m.id, bisRunde: bis, betrag: 2500 }
      };
    }
  }
];
