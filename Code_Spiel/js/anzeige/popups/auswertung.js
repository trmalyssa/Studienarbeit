// ==========================================================
// POP-UP: Endauswertung
// ==========================================================

import { massnahmeFinden } from "../../daten/massnahmen.js";
import { GUTER_ZUSTAND, MUELL_SCHWELLE, RUNDEN, SAEULEN, WISSEN_ANTEIL } from "../../daten/regeln.js";
import { INFOPUNKT_PFLICHT_RUNDE, INFOPUNKTE } from "../../daten/wissen.js";
import { endScore, gesamtScore, kompetenzProfil, konflikte, wissensScore, zielAuswertung, zielFenster } from "../../modell/bewertung.js";
import { infopunktGelesen } from "../../modell/runde.js";
import { zustand } from "../../modell/zustand.js";
import { begrenzen, el, runden1, zahl } from "../../werkzeuge.js";
import { popupOeffnen } from "./popup.js";

// ---------- Endauswertung ----------
// Bewertungstext: zuerst zählt, ob das Ziel erreicht wurde, dann wie gut gespielt wurde.
// Liegt das Wissen deutlich unter der Nachhaltigkeit, sagt der Text, woher die Punkte fehlen.
function bewertungsText(ergebnis, erreicht, nachhaltigkeit, wissen) {
  const wert = runden1(ergebnis);
  const wissenFehlt = wissen !== null && wissen < 60 && nachhaltigkeit >= 80;
  if (!erreicht) return wert >= 80 ? "Gut gespielt, aber das Ziel knapp verfehlt." : "Ziel verfehlt. Probier es gleich noch einmal!";
  if (wert >= 100) return "Perfekt!! Ziel erreicht, alles richtig umgesetzt.";
  if (wert >= 90) return "Ziel erreicht, fast perfekt!";
  if (wissenFehlt) return "Ziel erreicht. Beim Quiz ist noch Luft nach oben.";
  if (wert >= 80) return "Ziel erreicht. Gut gemacht!";
  return "Ziel erreicht, aber mit Wackeln.";
}

// Farbe des Endergebnisses, nur nach der Punktzahl: unter 60 rot, von 60 bis 70 orange bis gelb, bis 80 gelbgrün,
// bis 100 dunkelgrün; dazwischen gleitend. Die zweite Farbe ist dunkler, für die ✗ vor verfehlten Bedingungen
// (gut lesbar auf hellem Grund).
const ERGEBNIS_ROT = [200, 56, 46];
const ERGEBNIS_STUFEN = [
  { ab: 60,  farbe: [232, 102, 42] },   // orange
  { ab: 70,  farbe: [226, 169, 43] },   // gelb
  { ab: 80,  farbe: [156, 184, 58] },   // gelbgrün
  { ab: 100, farbe: [30, 107, 58] }     // dunkelgrün
];
const TINTE = [18, 48, 74];

function mischeFarben(a, b, anteil) {
  return a.map(function (wert, i) { return Math.round(wert + (b[i] - wert) * anteil); });
}

function ergebnisFarben(ergebnis) {
  const wert = begrenzen(runden1(ergebnis), 0, 100);
  let farbe = ERGEBNIS_ROT;
  if (wert >= ERGEBNIS_STUFEN[0].ab) {
    const i = ERGEBNIS_STUFEN.findIndex(function (st) { return wert < st.ab; });
    if (i < 0) {
      farbe = ERGEBNIS_STUFEN[ERGEBNIS_STUFEN.length - 1].farbe;
    } else {
      const von = ERGEBNIS_STUFEN[i - 1];
      farbe = mischeFarben(von.farbe, ERGEBNIS_STUFEN[i].farbe, (wert - von.ab) / (ERGEBNIS_STUFEN[i].ab - von.ab));
    }
  }
  const rgb = function (f) { return "rgb(" + f.join(", ") + ")"; };
  return { rand: rgb(farbe), text: rgb(mischeFarben(farbe, TINTE, 0.35)) };
}

// Welche Bedingungen in den Zielrunden gefehlt haben
// Hat die Spielerin oder der Spieler eine Ökonomie-Maßnahme umgesetzt, die das Meer belastet (mehr Eintrag oder Druck)?
function wachstumGewaehlt(z) {
  return Object.keys(z.umgesetzt).some(function (id) {
    const m = massnahmeFinden(id);
    return m && m.saeule === "oekonomie" && z.umgesetzt[id].length && m.wirkungen.some(function (e) {
      return Object.keys(e.wirkung).some(function (k) {
        const v = e.wirkung[k];
        return (k.indexOf("eintrag") === 0 && v > 1) || (k.indexOf("druck") === 0 && v > 0);
      });
    });
  });
}

function zielHtml(ziel) {
  const f = zielFenster();
  if (ziel.erreicht) {
    return '<p class="ergebnis-ziel">In Runde ' + f.von + " bis " + f.bis + " hast du das Ziel gehalten.</p>";
  }
  return '<ul class="ergebnis-ziel">' + ziel.details.filter(function (d) { return !d.erfuellt; }).map(function (d) {
    // Strandmüll zählt im Schnitt der Zielrunden: Den Schnitt nennen, nicht einzelne Runden.
    if (d.schnitt !== null) {
      return "<li>" + d.ziel.text + ": " + zahl(d.schnitt, 1) + " Teile</li>";
    }
    return "<li>" + d.ziel.text + ": " + d.verfehlt.map(function (v) {
      return "Runde " + v.runde + " (" + v.wert + ")";
    }).join(", ") + "</li>";
  }).join("") + "</ul>";
}
const REIHEN = [
  { id: "meeresgesundheit", name: "Meeresgesundheit", farbe: "#1F6FB2" },
  { id: "artenvielfalt",    name: "Artenvielfalt",    farbe: "#2E8B57" },
  { id: "wirtschaft",       name: "Wirtschaft",       farbe: "#8A6D1F" },
  { id: "tourismus",        name: "Tourismus",        farbe: "#E8662A" },
  { id: "akzeptanz",        name: "Akzeptanz",        farbe: "#7A4FA0" }
];

// Liniendiagramm als SVG; Beschriftungen stehen außerhalb der Zeichenfläche
function diagrammSvg(verlauf, reihen, yMax, schwelle, schwelleFarbe) {
  const B = 520, H = 190, li = 36, re = 8, ob = 8, un = 24;
  const breite = B - li - re;
  const hoehe = H - ob - un;
  const xPos = function (r) { return li + r / RUNDEN * breite; };
  const yPos = function (w) { return ob + hoehe - begrenzen(w, 0, yMax) / yMax * hoehe; };
  let s = '<svg viewBox="0 0 ' + B + " " + H + '" xmlns="http://www.w3.org/2000/svg" role="img">';
  for (let i = 0; i <= 4; i++) {
    const w = yMax / 4 * i;
    const y = yPos(w);
    s += '<line x1="' + li + '" y1="' + y + '" x2="' + (B - re) + '" y2="' + y + '" stroke="#C9D6DE" stroke-width="1"/>';
    s += '<text x="' + (li - 8) + '" y="' + (y + 4) + '" text-anchor="end" class="achse">' + zahl(w) + "</text>";
  }
  for (let r = 0; r <= RUNDEN; r += 2) {
    s += '<text x="' + xPos(r) + '" y="' + (H - 6) + '" text-anchor="middle" class="achse">' + r + "</text>";
  }
  if (schwelle !== null) {
    s += '<line x1="' + li + '" y1="' + yPos(schwelle) + '" x2="' + (B - re) + '" y2="' + yPos(schwelle) +
      '" stroke="' + schwelleFarbe + '" stroke-width="1.5" stroke-dasharray="6 4"/>';
  }
  reihen.forEach(function (reihe) {
    const punkte = verlauf.map(function (v) { return xPos(v.runde).toFixed(1) + "," + yPos(v[reihe.id]).toFixed(1); });
    s += '<polyline points="' + punkte.join(" ") + '" fill="none" stroke="' + reihe.farbe +
      '" stroke-width="2.2" stroke-linejoin="round"/>';
  });
  s += "</svg>";
  return s;
}

export function auswertungZeigen() {
  const z = zustand;
  const ende = endScore(z);
  const nachhaltigkeit = gesamtScore(z);
  const wissen = wissensScore(z);
  const ziel = zielAuswertung(z);
  let html = "";

  const farben = ergebnisFarben(ende);
  html += '<div class="ergebnis" style="--ergebnis-farbe: ' + farben.rand + "; --ergebnis-farbe-text: " + farben.text + '">' +
    '<div class="ergebnis-score"><span class="ergebnis-zahl">' + zahl(ende, 1) + "</span>" +
    '<span class="ergebnis-einheit">Endergebnis von 100</span></div>' +
    '<div class="ergebnis-text"><p class="ergebnis-titel">' + bewertungsText(ende, ziel.erreicht, nachhaltigkeit, wissen) + "</p>" +
    zielHtml(ziel) +
    '<p class="ergebnis-teile">Nachhaltigkeit <strong>' + zahl(nachhaltigkeit, 1) + "</strong> × " +
    Math.round((1 - WISSEN_ANTEIL) * 100) + " % + Wissen <strong>" + (wissen === null ? "–" : zahl(wissen, 1)) +
    "</strong> × " + Math.round(WISSEN_ANTEIL * 100) + " %</p>" +
    "</div></div>";

  // Verlauf: Kennzahlen und Strandmüll nebeneinander (auf schmalen Bildschirmen untereinander)
  html += '<section class="bericht-block diagramm-paar"><div><h3>Verlauf der Kennzahlen</h3>' +
    '<div class="diagramm">' + diagrammSvg(z.verlauf, REIHEN, 100, GUTER_ZUSTAND.meeresgesundheit, "#12304A") + "</div>" +
    '<ul class="diagramm-legende">' + REIHEN.map(function (r) {
      return '<li><span class="linie" style="background:' + r.farbe + '"></span>' + r.name + "</li>";
    }).join("") + '<li><span class="linie gestrichelt"></span>Mindestwert Meeresgesundheit und Artenvielfalt ' +
      GUTER_ZUSTAND.meeresgesundheit + " %</li></ul></div>" +
    '<div><h3>Strandmüll in Teilen pro 100 m</h3>' +
    '<div class="diagramm">' + diagrammSvg(z.verlauf, [{ id: "strandmuell", farbe: "#C8382E" }], 300, MUELL_SCHWELLE, "#2E8B57") + "</div>" +
    '<ul class="diagramm-legende"><li><span class="linie" style="background:#C8382E"></span>Strandmüll</li>' +
    '<li><span class="linie gestrichelt gruen"></span>EU-Schwellenwert ' + MUELL_SCHWELLE + "</li></ul></div></section>";

  // Kompetenzprofil und Zielkonflikte
  html += '<section class="bericht-block"><h3>Dein Kompetenzprofil</h3>' +
    '<p class="klein">Berechnet aus dem Verlauf deiner Region und dem Quiz. Eine Messung deiner Fähigkeiten ist es nicht.</p>' +
    '<ul class="profil-liste">' + kompetenzProfil(z).map(function (k) {
      return '<li><div class="profil-kopf"><span>' + k.name + "</span><strong>" + k.wert + " von 100</strong></div>" +
        '<div class="profil-balken" role="img" aria-label="' + k.name + ": " + k.wert + ' von 100"><span style="width:' + k.wert +
        '%"></span></div><p class="profil-beleg">' + k.beleg + "</p></li>";
    }).join("") + "</ul></section>";

  const konfl = konflikte(z, 3);
  html += '<section class="bericht-block"><h3>Wo es geknirscht hat</h3>' +
    '<p class="klein">Die größten Einbrüche einer Säule. Genannt wird, was in der Runde wirkte, auch wenn es Runden ' +
    "vorher beschlossen wurde.</p>" + (konfl.length
    ? '<ul class="konflikt-liste">' + konfl.map(function (k) {
        return "<li><strong>Runde " + k.runde + ": " + k.saeule.name + " fiel von " + zahl(k.von) + " auf " + zahl(k.auf) +
          " (von 100).</strong> " +
          (k.grund.length ? "Hinter dem Kurs lagen: " + k.grund.map(function (g) {
            return g.name + " " + zahl(g.wert) + g.einheit + " statt " + (g.hoeher ? "" : "höchstens ") + zahl(g.soll) + g.einheit;
          }).join(", ") + ". " : "") +
          (k.ursachen.length
            ? "In dieser Runde wirkten dagegen: " + k.ursachen.slice(0, 3).map(function (u) {
                return u.name + " (" + (u.massnahme ? "beschlossen in Runde " + u.beschlossen + ": " : "") + u.text + ")";
              }).join("; ") + "."
            : "Keine Maßnahme hat hier direkt dagegen gewirkt. Der Sollkurs steigt, und es fehlten Maßnahmen, die " +
              "rechtzeitig greifen. Viele wirken erst ein bis drei Runden nach dem Beschluss.") + "</li>";
      }).join("") + "</ul>"
    : "<p>Keine Säule ist in einer Runde deutlich eingebrochen. Du hast die Zielkonflikte früh abgefedert.</p>") +
    "</section>";

  // Wissen
  const freiwillige = INFOPUNKTE.filter(function (p) { return p.runde !== INFOPUNKT_PFLICHT_RUNDE; });
  const freiwilligGelesen = freiwillige.filter(function (p) { return infopunktGelesen(z, p.id); }).length;
  html += '<section class="bericht-block"><h3>Dein Wissen</h3>' +
    "<p>Du hast <strong>" + z.quiz.richtig + " von " + z.quiz.gestellt + "</strong> Quizfragen richtig " +
    "beantwortet. Sie ergeben den Wissensscore. Dazu kommen <strong>" + z.quiz.bonusRichtig + " von " +
    z.quiz.bonusGestellt + "</strong> richtig geratene Bonusfragen, die nicht zählen. Gelesen hast du <strong>" +
    freiwilligGelesen + " von " + freiwillige.length + "</strong> freiwilligen Infopunkten.</p></section>";

  // Deine Entscheidungen: jede Runde eine Zeile, je Säule eine Spalte. So steht jede umgesetzte
  // Maßnahme an ihrem Platz, auch wiederholte (z. B. Aufräumaktion in mehreren Runden).
  const proRunde = [];
  for (let r = 1; r <= RUNDEN; r++) proRunde.push({ oeko: [], oekonomie: [], sozial: [] });
  let anzahlMassnahmen = 0;
  Object.keys(z.umgesetzt).forEach(function (id) {
    const m = massnahmeFinden(id);
    if (!m) return;
    z.umgesetzt[id].forEach(function (r) {
      if (r < 1 || r > RUNDEN) return;
      proRunde[r - 1][m.saeule].push(m.name);
      anzahlMassnahmen += 1;
    });
  });
  html += '<details class="bericht-block aufklapp-block"><summary><h3>Deine Entscheidungen</h3>' +
    '<span class="klein">' + anzahlMassnahmen + " Maßnahmen</span>" +
    '<span class="bericht-pfeil" aria-hidden="true">▼</span></summary>' +
    (anzahlMassnahmen
      ? '<p class="klein">„–“ heißt: In dieser Säule wurde nichts umgesetzt.</p>' +
        '<div class="entscheidungen-rahmen"><table class="entscheidungen-tabelle"><thead><tr><th scope="col">Runde</th>' +
        SAEULEN.map(function (sl) { return '<th scope="col">' + sl.name + "</th>"; }).join("") + "</tr></thead><tbody>" +
        proRunde.map(function (zeile, i) {
          return '<tr><th scope="row">' + (i + 1) + "</th>" + SAEULEN.map(function (sl) {
            const namen = zeile[sl.id];
            return '<td data-saeule="' + sl.name + '">' + (namen.length ? namen.join("<br>") : '<span class="gedaempft">–</span>') + "</td>";
          }).join("") + "</tr>";
        }).join("") + "</tbody></table></div>"
      : "<p>Du hast keine Maßnahme umgesetzt.</p>") + "</details>";

  html += '<section class="bericht-block reflexion"><h3>Zum Nachdenken</h3><ul class="liste-kompakt">' +
    "<li>Welche Maßnahme hat den Müll-Eintrag am stärksten gesenkt? Warum hätte Aufräumen allein nicht gereicht?</li>" +
    (wachstumGewaehlt(z)
      ? "<li>Welche Maßnahme für die Wirtschaft hat dem Meer geschadet, und hat sich das gelohnt?</li>"
      : "<li>Auf welche Maßnahme für mehr Wachstum hast du verzichtet, und was hätte sie dem Meer gekostet?</li>") +
    "<li>Wo musstest du zwischen Meeresschutz, Wirtschaft und Akzeptanz abwägen, und wie hast du entschieden? Wer hat die Last getragen, und wie hast du sie abgefedert?</li>" +
    "<li>Wann hat eine Säule deinen Score nach unten gezogen, obwohl die anderen gut standen? Was sagt das über Nachhaltigkeit als Gleichgewicht?</li>" +
    "<li>Welche Wirkung kam verzögert? Was würdest du in einer neuen Runde früher anpacken?</li>" +
    "<li>Welche Anliegen von Merle, Jannik und Ole haben deine Entscheidungen beeinflusst?</li>" +
    "</ul></section>";

  el("auswertungInhalt").innerHTML = html;
  popupOeffnen("popupAuswertung");
  el("auswertungInhalt").scrollTop = 0;     // erst wenn sichtbar: in verborgenen Elementen ignoriert der Browser scrollTop
}
