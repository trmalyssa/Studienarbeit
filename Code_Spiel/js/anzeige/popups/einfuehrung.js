// ==========================================================
// POP-UP: Einführung
// ==========================================================

import { FLUGHAFEN_AKTIV, MUELL_SCHWELLE } from "../../daten/regeln.js";
import { zielFenster } from "../../modell/bewertung.js";
import { spielerName, zustand } from "../../modell/zustand.js";
import { begrenzen, el, escapeHtml, zahl } from "../../werkzeuge.js";
import { wertVon, ZIELWERTE } from "../zielwerte.js";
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
        (FLUGHAFEN_AKTIV ? ", Fischerei und der wachsende Flugverkehr" : " und Fischerei") + " den Tieren zu.</p>"
    },
    {
      titel: "Dein Ziel: eine nachhaltige Küstenregion!",
      html:
        "<p>Bring fünf Werte mindestens auf ihre Marke und den Strandmüll darunter. Halte das in <strong>Runde " +
        zielFenster().von + " bis " + zielFenster().bis + "</strong>.</p>" + zielBalkenHtml() +
        "<p>Die meisten Maßnahmen wirken erst ab der nächsten Runde, und viele kosten an anderer Stelle. Wähle mit Bedacht.</p>",
      start: zielBalkenAnimieren
    },
    {
      titel: "Befreie die Küste von Müll",
      html: "<p>Zu Spielbeginn liegen rund 250 Müllteile auf 100 m Strand. In Runde " + zielFenster().von + " bis " +
        zielFenster().bis + " sollen es im Schnitt " +
        "unter " + MUELL_SCHWELLE + " sein.</p>" +
        '<div class="seekarte minikarte" role="img" aria-label="Die Karte deiner Region: Erst liegt überall Müll, ' +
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

// Die sechs Zielbalken: ist = Startwert, soll = Mindestwert des Ziels
// (Strandmüll: knapp unter dem Schwellenwert); liegt ein Wert schon darüber, bleibt er stehen.
function zielBalkenZeilen() {
  return ZIELWERTE.map(function (k) {
    const ist = wertVon(zustand, k.id);
    const soll = k.id === "strandmuell" ? MUELL_SCHWELLE - 2 : Math.max(ist, k.marke);
    return { name: k.name, ziel: k.zielText, ist: ist, soll: soll, marke: k.marke, einheit: k.einheit,
      breite: k.breite, farbe: k.farbe };
  });
}

function zielBalkenHtml() {
  return '<div class="kennzahlen-liste ziel-balken">' + zielBalkenZeilen().map(function (k) {
    return '<div class="kennzahl"><div class="kennzahl-kopf"><span class="kennzahl-name">' + k.name + "</span>" +
      '<span class="kennzahl-wert"><strong>' + zahl(k.ist) + k.einheit + "</strong></span></div>" +
      '<div class="balken"><div class="balken-fuellung" style="width:' + k.breite(k.ist) + "%;background-color:" + k.farbe(k.ist) + '"></div>' +
      '<div class="balken-ziel" style="left:' + k.marke + '%" title="Ziel: ' + k.ziel + '"></div></div>' +
      '<span class="sr-only">Ziel: ' + k.ziel + "</span></div>";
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
