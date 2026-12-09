// ==========================================================
// ANZEIGE: Kopfleiste, Strandmüll und Zustand der Region
// ==========================================================

import { MUELL_ABTRAG, MUELL_SCHWELLE, QUELLEN, RUNDEN } from "../daten/regeln.js";
import { zielFenster, zielZwischenstand } from "../modell/bewertung.js";
import { aktuellesLevel, muellGleichgewicht } from "../modell/simulation.js";
import { zustand } from "../modell/zustand.js";
import { begrenzen, el, euro, zahl } from "../werkzeuge.js";
import { seekarteAnzeigen } from "./karte/seekarte.js";
import { markerAnzeigen, markerFreistellen } from "./marker.js";
import { massnahmenAnzeigen, rundenKnopfAnzeigen } from "./massnahmen.js";
import { popupOeffnen } from "./popups/popup.js";
import { muellProzent, wertVon, ZIELWERTE, zielwertGruppen } from "./zielwerte.js";

function trendHtml(diff, hoeherIstBesser) {
  if (!diff) return "";
  const gut = hoeherIstBesser ? diff > 0 : diff < 0;
  return '<span class="trend ' + (gut ? "trend-gut" : "trend-schlecht") + '">' +
    (diff > 0 ? "▲" : "▼") + " " + zahl(Math.abs(diff), 1) + "</span>";
}

export function alleAnzeigen() {
  kopfleisteAnzeigen();
  seekarteAnzeigen();
  markerAnzeigen();
  muellAnzeigen();
  kennzahlenAnzeigen();
  massnahmenAnzeigen();
  rundenKnopfAnzeigen();
}

function kopfleisteAnzeigen() {
  const z = zustand;
  const runde = Math.min(z.runde, RUNDEN);
  el("anzeigeRunde").textContent = runde;
  el("anzeigeLevel").textContent = z.beendet
    ? "Spiel beendet"
    : "Level " + aktuellesLevel(runde).nr + ": " + aktuellesLevel(runde).name +
      (aktuellesLevel(runde).kostenFaktor < 1 ? " · Preise −" + Math.round((1 - aktuellesLevel(runde).kostenFaktor) * 100) + " %" : "");

  const leiste = el("rundenLeiste");
  leiste.innerHTML = "";
  for (let r = 1; r <= RUNDEN; r++) {
    const feld = document.createElement("span");
    feld.className = "runden-feld level-" + aktuellesLevel(r).nr;
    if (r < z.runde) {
      feld.classList.add("fertig");
    } else if (r === z.runde) {
      feld.classList.add("aktuell");
    }
    leiste.appendChild(feld);
  }

  const budget = el("anzeigeBudget");
  budget.textContent = euro(z.budget);
  budget.classList.toggle("im-minus", z.budget < 0);
}

// Zeile unter den Balken: vor Runde 10 der Stand der sechs Werte, danach ehrlich, ob das Ziel noch zu halten ist
function zielStandHtml(z, erfuellt) {
  const f = zielFenster();
  const zw = zielZwischenstand(z);
  if (zw.verfehlt.length) {
    const v = zw.verfehlt[0];
    return '<span class="ziel-verfehlt">Ziel verfehlt: Runde ' + v.runde + ", " + zielwertName(v.ziel.id) + " " + v.wert + "</span>";
  }
  const kopf = "Ziel in Runde " + f.von + "–" + f.bis + ": <strong>" + erfuellt + " von " + ZIELWERTE.length + "</strong> erfüllt";
  if (!zw.gespielt) return kopf;
  // Strandmüll zählt im Schnitt der Zielrunden: zeigen, wie viel in den übrigen Runden noch erlaubt ist
  if (!zw.rest) return kopf;
  const runden = zw.rest === 1 ? "Runde " + f.bis : "Runde " + (f.bis - zw.rest + 1) + "–" + f.bis + " im Schnitt";
  if (zw.muellHoechstens < 0) return kopf + '<br><span class="ziel-verfehlt">Strandmüll-Schnitt nicht mehr erreichbar</span>';
  const text = "Strandmüll in " + runden + " höchstens " + zw.muellHoechstens + " Teile";
  return kopf + "<br>Bisher gehalten. " + (z.strandmuell > zw.muellHoechstens
    ? '<span class="ziel-verfehlt">' + text + "</span>" : text);
}

function zielwertName(id) {
  return ZIELWERTE.find(function (k) { return k.id === id; }).name;
}

// Ein offenes Strandmüll-Pop-up rechnet nach jeder Runde neu
function muellAnzeigen() {
  if (!el("popupMuell").classList.contains("versteckt")) el("muellInhalt").innerHTML = muellPopupHtml();
}

// Inhalt des Pop-ups „Strandmüll“: Bestand, neuer Müll pro Quelle, Bilanz der letzten Runde.
// Wird bei jedem Öffnen neu berechnet und passt sich so jeder Runde an.
function muellPopupHtml() {
  const z = zustand;
  const runde = Math.min(z.runde, RUNDEN);
  let html = '<div class="muell-stand">' +
    '<p class="muell-zahl"><strong>' + zahl(z.strandmuell) + "</strong><span>Teile pro 100 m Strand</span></p>" +
    // muellBilanz gibt es erst nach Runde 1; ein Trend von 0 heißt „unverändert“, nicht „Spielbeginn“
    '<p class="muell-trend">' + (!z.muellBilanz ? "Ausgangslage zu Spielbeginn"
      : z.trend.strandmuell ? trendHtml(z.trend.strandmuell, false) + " seit letzter Runde"
      : "unverändert seit letzter Runde") + "</p>" +
    '<div class="muell-skala" aria-hidden="true">' +
      '<span class="muell-fuellung' + (z.strandmuell < MUELL_SCHWELLE ? " unter-schwelle" : "") +
        '" style="width:' + muellProzent(z.strandmuell) + '%"></span>' +
      '<span class="muell-schwelle" style="left:' + muellProzent(MUELL_SCHWELLE) + '%"></span>' +
    "</div>" +
    '<p class="tafel-fuss"><span class="schwelle-zeichen" aria-hidden="true"></span>' +
    "EU-Schwellenwert für einen guten Umweltzustand (Meeresstrategie-Rahmenrichtlinie): unter " + MUELL_SCHWELLE + " Teilen</p>" +
    '<p class="muell-prognose">Mit allem, was bisher beschlossen ist, pendelt sich der Bestand bei etwa <strong>' +
    zahl(muellGleichgewicht(z)) + " Teilen</strong> ein.</p></div>";

  html += '<section class="bericht-block"><h3>' + (z.beendet ? "Neuer Müll pro Runde zum Spielende" :
    "Neuer Müll in Runde " + runde) + "</h3>" +
    '<div class="eintrag-liste">' + QUELLEN.map(function (q) {
      const wert = z.eintrag[q.id];
      return '<div class="eintrag-zeile"><span class="eintrag-name">' + q.name + "</span>" +
        '<span class="eintrag-balken"><span style="width:' + begrenzen(wert / 40 * 100, 0, 100) + '%"></span></span>' +
        '<span class="eintrag-wert">' + zahl(wert, 1) + "</span></div>";
    }).join("") + "</div>" +
    '<p class="eintrag-summe">Zusammen <strong>' + zahl(z.eintrag.gesamt, 1) + "</strong> Teile pro 100 m</p>" +
    (z.beendet ? "" : '<p class="klein">Stand vor deinen Entscheidungen dieser Runde. Maßnahmen, die jetzt ' +
      "beschlossen werden, sind darin noch nicht enthalten.</p>") + "</section>";

  const b = z.muellBilanz;
  html += '<section class="bericht-block"><h3>' + (b ? "Bilanz von Runde " + b.runde : "Bilanz") + "</h3>";
  html += b ? bilanzHtml(b) : "<p>Nach der ersten Runde siehst du hier, wie sich der Bestand verändert hat.</p>";
  html += '<p class="tafel-fuss">Bestand der nächsten Runde = Bestand − Reinigung − zurück ins Meer gespült ' +
    "(" + Math.round(MUELL_ABTRAG * 100) + " % des Rests) + neuer Müll</p>" +
    '<p class="klein">Wellen und Gezeiten nehmen jede Runde einen Teil des Mülls vom Strand mit. Das ist kein Erfolg: ' +
    "Der Müll treibt im Meer weiter, zerfällt zu Mikroplastik und kann an anderer Stelle wieder angespült werden.</p></section>";
  return html;
}

export function muellPopupZeigen() {
  el("muellInhalt").innerHTML = muellPopupHtml();
  popupOeffnen("popupMuell");
  el("muellInhalt").scrollTop = 0;     // erst wenn sichtbar: in verborgenen Elementen ignoriert der Browser scrollTop
}

// Zustand der Region: alle sechs Kennzahlen des Ziels, nach Säulen gruppiert, mit Zielmarke und Haken
export function kennzahlenErstellen() {
  const liste = el("kennzahlenListe");
  liste.innerHTML = "";
  zielwertGruppen().forEach(function (g) {
    liste.appendChild(Object.assign(document.createElement("p"), { className: "kennzahl-gruppe", textContent: g.saeule.name }));
    g.werte.forEach(function (k) {
      const zeile = document.createElement("div");
      zeile.className = "kennzahl";
      zeile.id = "zeile-" + k.id;
      zeile.innerHTML =
        '<div class="kennzahl-kopf">' +
          '<span class="kennzahl-name">' + k.name +
            (k.id === "strandmuell" ? ' <button id="muellInfoKnopf" class="info-knopf info-knopf-hell" type="button" ' +
              'aria-label="Strandmüll: neuer Müll pro Runde und Bilanz">i</button>' : "") + "</span>" +
          '<span class="kennzahl-wert" id="wert-' + k.id + '"></span>' +
        "</div>" +
        '<div class="balken">' +
          '<div class="balken-fuellung" id="balken-' + k.id + '"></div>' +
          (k.sperre ? '<div class="balken-sperre" style="left:' + k.sperre + '%" title="Unter ' + k.sperre +
            ' % sind einschränkende Maßnahmen gesperrt"></div>' : "") +
          '<div class="balken-ziel" style="left:' + k.marke + '%" title="Ziel: ' + k.zielText + '"></div>' +
        "</div>";
      liste.appendChild(zeile);
    });
  });
}

function kennzahlenAnzeigen() {
  const z = zustand;
  let erfuellt = 0;
  ZIELWERTE.forEach(function (k) {
    const wert = wertVon(z, k.id);
    const ok = k.erfuellt(wert);
    if (ok) erfuellt++;
    const balken = el("balken-" + k.id);
    balken.style.width = k.breite(wert) + "%";
    balken.style.backgroundColor = k.farbe(wert);
    el("zeile-" + k.id).classList.toggle("erfuellt", ok);
    el("wert-" + k.id).innerHTML = trendHtml(z.trend[k.id], k.hoeherBesser) + "<strong>" + zahl(wert) + k.einheit + "</strong>" +
      '<span class="ziel-haken" aria-label="' + (ok ? "Ziel erfüllt" : "Ziel nicht erfüllt") + '">' + (ok ? "✓" : "") + "</span>";
  });
  el("zielStand").innerHTML = zielStandHtml(z, erfuellt);
  // eingeklappt: Kurzname, Ampelpunkt und Wert
  el("kennzahlenKurz").innerHTML = ZIELWERTE.map(function (k) {
    const wert = wertVon(z, k.id);
    return '<span class="kurzwert" title="' + k.name + '"><span class="ampel-punkt" style="background:' + k.farbe(wert) +
      '"></span>' + k.kurz + " <strong>" + zahl(wert) + (k.id === "strandmuell" ? "" : " %") + "</strong></span>";
  }).join("");
}

// ---------- Fenster über der Karte: Zustand der Region ----------
// Zustand der Region (links oben) klappt auf die Kurzwerte zusammen
export function zustandFensterSetzen(offen) {
  el("zustandInhalt").hidden = !offen;
  el("kennzahlenKurz").hidden = offen;
  el("zustandKlappe").setAttribute("aria-expanded", offen ? "true" : "false");
  el("kennzahlen").classList.toggle("zu", !offen);
  markerFreistellen();
}

function bilanzFeld(titel, wert, art) {
  return '<div class="bilanz-feld ' + art + '"><span class="bilanz-wert">' + wert +
    '</span><span class="bilanz-titel">' + titel + "</span></div>";
}

// Müllbilanz einer Runde: vorher − Reinigung − Abtrag + Eintrag = danach
function bilanzHtml(b) {
  return '<div class="bilanz">' +
    bilanzFeld("Bestand vorher", zahl(b.bestand), "") +
    bilanzFeld("Reinigung", b.entfernt ? "−" + zahl(b.entfernt) : "0", "gut") +
    bilanzFeld("zurück ins Meer gespült", "−" + zahl(b.abtrag), "neutral") +
    bilanzFeld("neuer Eintrag", "+" + zahl(b.eintrag.gesamt, 1), "schlecht") +
    bilanzFeld("Bestand danach", zahl(b.neu), "summe") + "</div>";
}
