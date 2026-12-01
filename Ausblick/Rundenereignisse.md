# Ausblick: Rundenereignisse

Dieses Dokument sichert die **Rundenereignisse** (im Code „Sonderereignisse“) für den Ausblick der Studienarbeit. Sie waren im Spiel programmiert, aber ausgeschaltet (`EREIGNISSE_AKTIV = false`). Mit der Aufteilung des Codes in Module wurden sie aus dem Spiel entfernt.

- **Zuletzt im Code:** Commit `c3badc9` (Datei `Code_Spiel/js/daten/ereignisse.js` und die unten genannten Stellen).
- **Wiederherstellen:** `git show c3badc9:Code_Spiel/js/daten/ereignisse.js` zeigt die Daten. Der vollständige Original-Code steht außerdem im Anhang dieses Dokuments.
- **Warum ausgeschaltet:** Laut Kommentar im Code „vorerst ausgeschaltet, damit sich das Grundkonzept ungestört prüfen lässt“.

## Spielmechanik

Jedes Spiel erhält zu Beginn einen **Ereignisplan**:

- **Anzahl:** Es gibt 6 mögliche Ereignisse. 4 davon werden zufällig auf die Runden 4 bis 8 verteilt, jedes höchstens einmal (`EREIGNIS_RUNDEN = { von: 4, bis: 8, anzahl: 4 }`).
- **Freie Phasen:** Level 1 (Einarbeitung, Runden 1 bis 3) bleibt ereignisfrei. In Level 3 bleibt Zeit, das Nachhaltigkeitsziel zu stabilisieren.
- **Ablauf:** Ein Ereignis wird nach dem Abschluss einer Runde ausgelöst, gilt also für die folgende Runde. Es erscheint in einem eigenen Pop-up nach dem Rundenbericht.
- **Arten von Folgen:** Sofortfolgen (Strandmüll, Akzeptanz, Budget), zeitlich begrenzte Wirkungen auf das Modell (z. B. Wasserbelastung für 2 Runden) oder ein Förderaufruf.

| Ereignis | Bedingung | Folgen |
|---|---|---|
| Sturmflut | keine | sofort +60 Teile Strandmüll pro 100 m |
| Hitzewelle und Algenblüte | Ist die Maßnahme „Abwasser“ umgesetzt? | 2 Runden: Klimabelastung +5, Wasserbelastung +8 (mit Abwasser-Maßnahme nur +1); 1 Runde: Tourismus −8 (mit Abwasser-Maßnahme nur −2) |
| Frachter verliert Container | keine | sofort +40 Teile Strandmüll, Akzeptanz +6; 2 Runden: Wasserbelastung +4 |
| Reisebericht im Fernsehen | Strandmüll unter 80 Teilen? | sauber: 2 Runden Tourismus +10; vermüllt: 2 Runden Tourismus −10 |
| Konjunktureinbruch | keine | sofort Akzeptanz −6; 2 Runden: Wirtschaft −6 |
| EU-Förderaufruf | erste noch fehlende Maßnahme aus Müllfänger, Netzrückgabe, Pfand, Abwasser | einmalig 2.500 €, wenn diese Maßnahme bis Ende von Runde +2 umgesetzt wird; sind alle umgesetzt: sofort 2.000 € Prämie |

Am **EU-Förderaufruf** hingen drei Anzeigen:

- ein Hinweis über der Maßnahmenliste,
- das Etikett „gefördert“ an der betroffenen Maßnahme,
- eine Zeile im Rundenbericht („erfüllt“ oder „verpasst“).

## Anknüpfungspunkte für die Arbeit

- **Vorsorge sichtbar machen:** Bei der Algenblüte hängt die Stärke davon ab, ob die Abwasser-Maßnahme schon umgesetzt ist. Das Ereignis belohnt also vorausschauendes Handeln.
- **Externe Schocks:** Sturmflut, Havarie und Konjunktureinbruch prüfen, wie robust die Region ist, die der Spieler aufgebaut hat.
- **Anreize statt Pflicht:** Der Förderaufruf ist ein zeitlich begrenztes Angebot. Er lenkt Entscheidungen, ohne eine Maßnahme vorzuschreiben.
- **Offene Frage Vergleichbarkeit:** Zufällige Ereignisse machen Ergebnisse im Leaderboard schwerer vergleichbar. Möglich wäre ein fester Ereignisplan für alle oder ein gemeinsamer Zufallsstartwert pro Woche.
- **Offene Frage Balancing:** Die Ereignisse waren beim Balancing ausgeschaltet. Vor einer Wiederaufnahme müssten Schwierigkeit und Ziel neu geprüft werden.

## Wiederaufnahme in die modulare Struktur

| Teil | Ziel im heutigen Code |
|---|---|
| `EREIGNISSE` (Daten) | neue Datei `js/daten/ereignisse.js` |
| `EREIGNIS_RUNDEN`, Schalter | `js/daten/regeln.js` |
| `ereignisPlanErstellen`, Felder `ereignisPlan`, `ereignis`, `foerderaufruf` | `js/modell/zustand.js` (`neuerZustand`) |
| `ereignisAusloesen`, Förderaufruf auszahlen | `js/modell/runde.js` (`rundeAbschliessen`) |
| Pop-up nach dem Bericht | `js/ablauf/spielablauf.js` (`berichtWeiter`), Anzeige z. B. in `js/anzeige/popups/` |
| Förderhinweis und Etikett „gefördert“ | `js/anzeige/massnahmen.js` |
| Zeile im Rundenbericht | `js/anzeige/popups/bericht.js` |

## Anhang: Original-Code

Stand vor dem Entfernen (aus der früheren `script.js`).

### Schalter und Runden (Spielregeln)

```js
// Sonderereignisse (Sturmflut, Algenblüte …) sind vorerst ausgeschaltet, damit
// sich das Grundkonzept ungestört prüfen lässt. Zum Einschalten auf true setzen.
// Bewusst behalten, solange sie aus sind: EREIGNISSE (Abschnitt 3), ereignisPlanErstellen,
// ereignisAusloesen, ereignisZeigen, Pop-up „Ereignis“ (index.html) und der EU-Förderaufruf
// (foerderaufruf, foerderHinweis, Etikett „gefördert“), den nur ein Ereignis auslöst.
const EREIGNISSE_AKTIV = false;
// Zufallsereignisse: so viele, in diesen Runden. Level 1 bleibt ereignisfrei,
// in Level 3 bleibt Zeit, das Nachhaltigkeitsziel zu stabilisieren.
const EREIGNIS_RUNDEN = { von: 4, bis: 8, anzahl: 4 };
```

### Daten: die sechs Ereignisse

```js
// ausloesen(z) liefert, was passiert:
//   text, strandmuell (+Teile), akzeptanz (+/−), budget (+/−),
//   wirkungen: [{ dauer, wirkung }] ab der aktuellen Runde,
//   foerderaufruf: { massnahme, bisRunde, betrag }
const EREIGNISSE = [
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
```

### Spielzustand: Felder in `neuerZustand`

```js
    ereignisPlan: ereignisPlanErstellen(zufall || Math.random),
    ereignis: null,            // Ereignis der aktuellen Runde
    foerderaufruf: null,       // offener EU-Förderaufruf
```

### Ereignisplan erstellen

```js
// Verteilt die Zufallsereignisse auf zufällige Runden (jedes Ereignis höchstens einmal)
function ereignisPlanErstellen(zufall) {
  if (!EREIGNISSE_AKTIV) return {};
  const runden = [];
  for (let r = EREIGNIS_RUNDEN.von; r <= EREIGNIS_RUNDEN.bis; r++) {
    runden.push(r);
  }
  const ids = EREIGNISSE.map(function (e) { return e.id; });
  mischen(runden, zufall);
  mischen(ids, zufall);
  const plan = {};
  for (let i = 0; i < EREIGNIS_RUNDEN.anzahl && i < ids.length; i++) {
    plan[runden[i]] = ids[i];
  }
  return plan;
}
```

Dazu gehört die Hilfsfunktion `mischen` (heute in `js/werkzeuge.js`).

### Ereignis auslösen

```js
// Löst das geplante Ereignis der aktuellen Runde aus (falls vorhanden)
function ereignisAusloesen(z) {
  const id = z.ereignisPlan[z.runde];
  if (!id) {
    z.ereignis = null;
    return null;
  }
  const ereignis = EREIGNISSE.find(function (e) { return e.id === id; });
  const folge = ereignis.ausloesen(z);
  // Sofortfolgen fließen auch in den angezeigten Trend ein
  if (folge.strandmuell) {
    z.strandmuell += folge.strandmuell;
    z.trend.strandmuell = (z.trend.strandmuell || 0) + folge.strandmuell;
  }
  if (folge.akzeptanz) {
    const vorher = z.akzeptanz;
    z.akzeptanz = begrenzen(z.akzeptanz + folge.akzeptanz, 0, 100);
    z.trend.akzeptanz = (z.trend.akzeptanz || 0) + (z.akzeptanz - vorher);
  }
  if (folge.budget) z.budget += folge.budget;
  (folge.wirkungen || []).forEach(function (e) {
    z.effekte.push({
      quelle: ereignis.titel, massnahme: null,
      start: z.runde, ende: z.runde + e.dauer,
      wirkung: e.wirkung, gemeldet: true
    });
  });
  if (folge.foerderaufruf) z.foerderaufruf = folge.foerderaufruf;
  z.ereignis = { id: id, titel: ereignis.titel, text: folge.text };
  return z.ereignis;
}
```

### Einbindung in `rundeAbschliessen`

Förderaufruf auszahlen oder verfallen lassen (nach den Einnahmen):

```js
  if (z.foerderaufruf) {
    const fa = z.foerderaufruf;
    if (istUmgesetzt(z, fa.massnahme)) {
      z.budget += fa.betrag;
      bericht.foerderungen.push("EU-Förderaufruf erfüllt: einmalig " + euro(fa.betrag) + ".");
      z.foerderaufruf = null;
    } else if (r >= fa.bisRunde) {
      bericht.foerderungen.push("EU-Förderaufruf verpasst: Die Frist ist abgelaufen.");
      z.foerderaufruf = null;
    }
  }
```

Ereignis für die nächste Runde auslösen (am Ende der Runde):

```js
  // 7. Nächste Runde vorbereiten
  z.runde = r + 1;
  z.auswahl = leereAuswahl();
  z.zuletzt = null;
  if (z.runde > RUNDEN) {
    z.beendet = true;
    z.ereignis = null;
  } else {
    bericht.ereignis = ereignisAusloesen(z);
    z.eintrag = eintragBerechnen(z, aktiveWirkung(z, z.runde));
  }
```

### Anzeige: Förderhinweis über der Maßnahmenliste

```js
  // Hinweis auf offenen Förderaufruf (nur mit Sonderereignissen)
  const hinweis = el("foerderHinweis");
  if (z.foerderaufruf && !z.beendet) {
    const m = massnahmeFinden(z.foerderaufruf.massnahme);
    hinweis.textContent = "EU-Förderaufruf: „" + m.name + "“ bis Ende von Runde " +
      z.foerderaufruf.bisRunde + " umsetzen und " + euro(z.foerderaufruf.betrag) + " erhalten.";
    hinweis.classList.remove("versteckt");
  } else {
    hinweis.classList.add("versteckt");
  }
```

### Anzeige: Etikett „gefördert“ an der Maßnahme

```js
  if (z.foerderaufruf && z.foerderaufruf.massnahme === m.id) {
    merkmale.push({ text: "gefördert",
      erklaerung: "Gefördert: Setzt du die Maßnahme bis Ende von Runde " + z.foerderaufruf.bisRunde +
        " um, erhältst du " + euro(z.foerderaufruf.betrag) + " aus dem EU-Förderaufruf." });
  }
```

### Rundenbericht: Zeilen zum Förderaufruf

```js

  // Neu wirksam / befristete Wirkungen vorbei / Förderaufrufe
  if (bericht.neuWirksam.length || bericht.ausgelaufen.length || bericht.foerderungen.length) {
    html += '<section class="bericht-block"><h3>Wirkungen</h3><ul class="liste-kompakt">';
    bericht.neuWirksam.forEach(function (e) {
      html += "<li><strong>Wirkt ab jetzt: " + e.titel + "</strong> (beschlossen in Runde " + e.beschlossen + "). " +
        e.text + ".</li>";
    });
    bericht.ausgelaufen.forEach(function (e) {
      const m = massnahmeFinden(e.massnahme);
      const bleibt = m && m.wirkungen.some(function (x) { return !x.dauer; });
      html += "<li><strong>Befristete Wirkung vorbei: " + e.titel + ".</strong> Diese Wirkung gilt ab jetzt nicht mehr: " +
        e.text + "." + (bleibt ? " Die dauerhaften Wirkungen der Maßnahme bleiben." : "") + "</li>";
    });
    bericht.foerderungen.forEach(function (t) {
      html += "<li>" + t + "</li>";
    });
    html += "</ul></section>";
  }
```

### Pop-up nach dem Rundenbericht

```js
function berichtWeiter() {
  popupSchliessen("popupBericht");
  const b = aktuellerBericht;
  if (zustand.beendet) {
    abschlussQuizStarten();
    return;
  }
  // Beginnt mit der neuen Runde ein neues Level, erklärt ein kurzes Fenster, was sich ändert
  const level = aktuellesLevel(zustand.runde);
  const levelNeu = level.von === zustand.runde && zustand.runde > 1;
  const danach = levelNeu ? function () { levelZeigen(level); } : null;
  if (b && b.ereignis) {
    ereignisZeigen(b.ereignis, danach);
  } else if (danach) {
    danach();
  }
}

// ---------- Ereignis ----------
function ereignisZeigen(ereignis, nachher) {
  el("ereignisMarke").textContent = "Ereignis";
  el("ereignisTitel").textContent = ereignis.titel;
  el("ereignisInhalt").innerHTML = '<p id="ereignisText"></p>';
  el("ereignisText").textContent = ereignis.text;
  popupOeffnen("popupEreignis", nachher);
}
```

### HTML

```html
        <p id="foerderHinweis" class="foerder-hinweis versteckt"></p>
```

```html
  <!-- ===== Pop-up: Ereignis (auch für den Levelwechsel: dann steht „Neues Level“ in der Marke) ===== -->
  <div class="overlay versteckt" id="popupEreignis" role="dialog" aria-modal="true" aria-labelledby="ereignisTitel">
    <div class="popup popup-ereignis">
      <div class="popup-kopf">
        <p id="ereignisMarke" class="ereignis-marke">Ereignis</p>
        <h2 id="ereignisTitel"></h2>
      </div>
      <div class="popup-inhalt" id="ereignisInhalt"><p id="ereignisText"></p></div>
      <div class="popup-fuss">
        <button id="ereignisOk" class="knopf-primaer" type="button" data-fokus>Verstanden</button>
      </div>
    </div>
  </div>
```

### CSS

```css
.foerder-hinweis {
  margin-bottom: 10px;
  padding: 8px 10px;
  font-size: 0.85rem;
  background: #FBF3DF;
  border-left: 3px solid var(--gelb);
}
```

```css
.popup-ereignis .popup-kopf {
  border-top: 6px solid var(--gelb);
  border-radius: 10px 10px 0 0;
}

.ereignis-marke {
  margin-bottom: 2px;
  font-size: 0.85rem;
  font-weight: 600;
  color: #9A6A00;
}
```
