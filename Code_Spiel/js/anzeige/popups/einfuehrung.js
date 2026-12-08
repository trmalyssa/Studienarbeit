// ==========================================================
// POP-UP: Einführung
// ==========================================================

import { AKZEPTANZ_MINDEST, AMPEL, FLUGHAFEN_AKTIV, KENNZAHLEN, MUELL_SCHWELLE } from "../../daten/regeln.js";
import { zielFenster } from "../../modell/bewertung.js";
import { spielerName, zustand } from "../../modell/zustand.js";
import { begrenzen, el, escapeHtml, zahl } from "../../werkzeuge.js";
import { akzeptanzFarbe, ampelFarbe, muellProzent } from "../anzeige.js";
import { seekarteSvg } from "../karte/seekarte.js";
import { popupOeffnen, popupSchliessen } from "./popup.js";

// ---------- Einführung ----------
// Drei Seiten: Willkommen, Ziel (Status-Balken pendeln zwischen Ist- und Soll-Zustand) und
// „Befreie die Küste von Müll“ (Minikarte räumt sich bis auf drei Müllteile auf).
// start(inhalt) läuft, sobald die Seite sichtbar ist, und startet ihre Animation.
export let einfuehrungSchritt = 0;

function einfuehrungSeiten() {
  return [
    {
      titel: "Willkommen, " + escapeHtml(spielerName) + "!",
      html:
        "<p>Du bist <strong>Küstenmanager:in</strong> einer Region an der Nordsee, direkt am Wattenmeer.</p>" +
        "<p>Der Strand und das Meer sind hier stark mit Müll belastet. Außerdem setzen Abwasser" +
        (FLUGHAFEN_AKTIV ? ", Fischerei und der Lärm des Flughafens" : " und Fischerei") + " den Tieren zu.</p>"
    },
    {
      titel: "Dein Ziel: eine nachhaltige Küstenregion!",
      html:
        "<p>Erreiche das <strong>Nachhaltigkeitsziel</strong>: Meer, Tiere und Strand in gutem Zustand, ohne dass " +
        "Wirtschaft, Tourismus oder der Rückhalt der Bevölkerung wegbrechen. Halte es in den Runden " + zielFenster().von +
        " bis " + zielFenster().bis + " stabil.</p>" + zielBalkenHtml() +
        "<p>Um das zu erreichen, setzt du jede Runde gezielte Maßnahmen um. Aber Vorsicht: Jede Entscheidung verändert " +
        "das Gefüge vor Ort, und nicht jede Maßnahme wird bei allen gut ankommen.</p>",
      start: zielBalkenAnimieren
    },
    {
      titel: "Befreie die Küste von Müll",
      html: '<div class="seekarte minikarte" role="img" aria-label="Die Karte deiner Region: Erst liegt überall Müll, ' +
        'dann wird sie sauber, bis nur noch drei Teile übrig sind.">' +
        eigeneIds(seekarteSvg(zustand, { x: MINIKARTE[0], y: MINIKARTE[1], b: MINIKARTE[2], h: MINIKARTE[3] }), "mini-") +
        "</div>",
      breit: true,
      start: minikarteAufraeumen
    }
  ];
}

export function einfuehrungZeigen(schrittNr) {
  const seiten = einfuehrungSeiten();
  einfuehrungSchritt = begrenzen(schrittNr, 0, seiten.length - 1);
  const seite = seiten[einfuehrungSchritt];
  el("einfuehrungTitel").innerHTML = seite.titel;
  el("popupEinfuehrung").querySelector(".popup").classList.toggle("popup-breit", Boolean(seite.breit));
  el("einfuehrungInhalt").innerHTML = seite.html;
  el("einfuehrungPunkte").innerHTML = seiten.map(function (_, i) {
    return '<span class="' + (i === einfuehrungSchritt ? "aktiv" : "") + '"></span>';
  }).join("");
  el("einfuehrungZurueck").classList.toggle("unsichtbar", einfuehrungSchritt === 0);
  el("einfuehrungWeiter").textContent = einfuehrungSchritt === seiten.length - 1 ? "Spiel starten" : "Weiter";
  popupOeffnen("popupEinfuehrung");
  if (seite.start) seite.start(el("einfuehrungInhalt"));
}

export function einfuehrungWeiter() {
  if (einfuehrungSchritt < einfuehrungSeiten().length - 1) {
    einfuehrungZeigen(einfuehrungSchritt + 1);
  } else {
    popupSchliessen("popupEinfuehrung");
  }
}

// Status-Balken wie im Fenster „Zustand der Region“, dazu Akzeptanz und Strandmüll.
// ist = Startwert, soll = Mindestwert des Nachhaltigkeitsziels (Strandmüll: knapp unter dem Schwellenwert);
// liegt ein Wert schon darüber, bleibt er stehen.
function zielBalkenZeilen() {
  const z = zustand;
  return KENNZAHLEN.map(function (k) {
    return { name: k.name, ist: z.kennzahlen[k.id], soll: Math.max(z.kennzahlen[k.id], k.mindest), marke: k.mindest,
      einheit: " %", breite: function (x) { return x; }, farbe: function (x) { return ampelFarbe(x, k.mindest); } };
  }).concat([
    { name: "Akzeptanz", ist: z.akzeptanz, soll: Math.max(z.akzeptanz, AKZEPTANZ_MINDEST), marke: AKZEPTANZ_MINDEST,
      einheit: " %", breite: function (x) { return x; }, farbe: akzeptanzFarbe },
    { name: "Strandmüll", ist: z.strandmuell, soll: MUELL_SCHWELLE - 2, marke: muellProzent(MUELL_SCHWELLE),
      einheit: " Teile", breite: muellProzent, farbe: function (x) { return x < MUELL_SCHWELLE ? AMPEL.gruen : AMPEL.rot; } }
  ]);
}

function zielBalkenHtml() {
  return '<div class="kennzahlen-liste ziel-balken">' + zielBalkenZeilen().map(function (k) {
    return '<div class="kennzahl"><div class="kennzahl-kopf"><span class="kennzahl-name">' + k.name + "</span>" +
      '<span class="kennzahl-wert"><strong>' + zahl(k.ist) + k.einheit + "</strong></span></div>" +
      '<div class="balken"><div class="balken-fuellung" style="width:' + k.breite(k.ist) + "%;background-color:" + k.farbe(k.ist) + '"></div>' +
      '<div class="balken-ziel" style="left:' + k.marke + '%"></div></div></div>';
  }).join("") + "</div>";
}

// Balken, Zahl und Farbe pendeln in einer Schleife: 1 s Ist-Wert stehen, weich zum Soll-Wert wechseln,
// 1 s Soll-Wert stehen, weich zurück zum Ist-Wert wechseln. Bei „Bewegung reduzieren“ stehen sie still.
const ZIEL_BALKEN_TAKT = { stehen: 1000, wechseln: 1500 };

function zielBalkenAnimieren(inhalt) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const zeilen = zielBalkenZeilen();
  const fuellungen = inhalt.querySelectorAll(".ziel-balken .balken-fuellung");
  const zahlen = inhalt.querySelectorAll(".ziel-balken .kennzahl-wert strong");
  const halb = ZIEL_BALKEN_TAKT.stehen + ZIEL_BALKEN_TAKT.wechseln;     // Ist → Soll, danach Soll → Ist
  const beginn = performance.now();
  const bild = function (jetzt) {
    if (!inhalt.contains(fuellungen[0])) return;              // Seite gewechselt oder Fenster neu gefüllt
    const zeit = (jetzt - beginn) % (2 * halb);
    const t = begrenzen(((zeit % halb) - ZIEL_BALKEN_TAKT.stehen) / ZIEL_BALKEN_TAKT.wechseln, 0, 1);
    const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const anteil = zeit < halb ? e : 1 - e;                   // 0 = Ist, 1 = Soll
    zeilen.forEach(function (k, i) {
      const wert = k.ist + (k.soll - k.ist) * anteil;
      fuellungen[i].style.width = k.breite(wert) + "%";
      fuellungen[i].style.backgroundColor = k.farbe(wert);
      zahlen[i].textContent = zahl(Math.round(wert)) + k.einheit;
    });
    requestAnimationFrame(bild);
  };
  requestAnimationFrame(bild);
}

// Minikarte: herangezoomter Ausschnitt der Karte (x, y, Breite, Höhe; Seitenverhältnis wie die Karte)
// um die Flussmündung mit Strand, Fluss und Treibgut, wo zu Spielbeginn viel Müll liegt.
// Der Müll im Ausschnitt verschwindet ab 0,8 s nach und nach von links nach rechts, drei verteilte Teile bleiben liegen.
const MINIKARTE = [160, 70, 250, 100];

// Die Minikarte steht gleichzeitig mit der großen Karte im Dokument. Ohne eigene ids zeigten ihre Verläufe und
// Filter (url(#kaMeer) usw.) auf die gleichnamigen Definitionen der großen Karte, die andere Maße hat.
function eigeneIds(svg, praefix) {
  return svg.replace(/id="([^"]+)"/g, 'id="' + praefix + '$1"')
    .replace(/url\(#([^)]+)\)/g, "url(#" + praefix + "$1)");
}

function minikarteAufraeumen(inhalt) {
  // auch angeschnittene Teile am Rand zählen als sichtbar
  const sichtbar = function (b) {
    return b.x + b.width > MINIKARTE[0] && b.x < MINIKARTE[0] + MINIKARTE[2] &&
      b.y + b.height > MINIKARTE[1] && b.y < MINIKARTE[1] + MINIKARTE[3];
  };
  const teile = Array.prototype.filter.call(inhalt.querySelectorAll(".ka-muell"), function (t) {
    return !t.parentElement.closest(".ka-muell") && sichtbar(t.getBBox());
  }).map(function (t) { return { el: t, x: t.getBBox().x }; }).sort(function (a, b) { return a.x - b.x; });
  const ganz = teile.filter(function (t) {
    const b = t.el.getBBox();
    return b.x > MINIKARTE[0] + 8 && b.x + b.width < MINIKARTE[0] + MINIKARTE[2] - 8 &&
      b.y > MINIKARTE[1] + 8 && b.y + b.height < MINIKARTE[1] + MINIKARTE[3] - 8;
  });
  const bleiben = [0.15, 0.5, 0.85].map(function (a) { return teile.indexOf(ganz[Math.round(a * (ganz.length - 1))]); });
  const weg = teile.filter(function (_, i) { return bleiben.indexOf(i) < 0; });
  const ruhig = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  weg.forEach(function (t, i) {
    t.el.style.transition = "opacity 0.6s ease, transform 0.6s ease";
    t.el.style.transitionDelay = ruhig ? "0s" : (0.8 + i * 4 / weg.length).toFixed(2) + "s";
  });
  // zwei Bilder warten, damit der volle Ist-Zustand erst gezeichnet ist
  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      weg.forEach(function (t) { t.el.classList.add("ka-muell-weg"); });
    });
  });
}
