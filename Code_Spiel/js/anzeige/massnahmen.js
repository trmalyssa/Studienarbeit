// ==========================================================
// MASSNAHMEN-FENSTER: Anzeige und Bedienung
// ==========================================================
// Reiter der drei Säulen, Karten der Maßnahmen, Auswahl, Übersicht und Rundenknopf.

import { istUmgesetzt, massnahmeFinden } from "../daten/massnahmen.js";
import { PERSONEN } from "../daten/personen.js";
import { AKZEPTANZ_SPERRE, BEREICH_STIL, RUNDEN, SAEULEN, ZURUECKSTELLEN } from "../daten/regeln.js";
import { quizFuerRunde } from "../modell/quiz.js";
import {
  angebot, bereichName, entscheidungenOffen, geplanteKosten, massnahmeStatus, naechstesAngebot,
  offeneAnliegen, pflichtInfosOffen, planDerRunde, regionDerRunde, rundeBereit
} from "../modell/runde.js";
import { aufschlagBerechnen, einnahmenBerechnen, kostenBerechnen } from "../modell/simulation.js";
import { zustand } from "../modell/zustand.js";
import { el, elementBauen, euro } from "../werkzeuge.js";

// ---------- Entscheidungsfenster ----------
// Jede Maßnahme ist eine Karte im Reiter ihrer Säule (Ökologie, Ökonomie, Soziales):
// Der Kopf zeigt Name, Kosten und die Wirkungsrichtung (welcher Wert steigt oder sinkt, ab wann), aber keine
// genauen Zahlen. Ein Klick klappt die Karte auf (Beschreibung und Knopf „Maßnahme wählen“).
// Es ist immer höchstens eine Karte offen.

// Wirkung auf die Zielwerte: Kurzname, Richtung (+1 steigt, −1 sinkt), stark (zwei Pfeile) und ob das dem Ziel hilft
const DRUCK_AUF_MEER = ["druckWasser", "druckFischerei", "druckKlima", "druckFlug"];
const KURZ = { meeresgesundheit: "Meer", artenvielfalt: "Arten", strandmuell: "Müll", wirtschaft: "Wirtschaft",
  tourismus: "Tourismus", akzeptanz: "Akzeptanz", einnahmen: "Einnahmen" };

function wirkungsPfeile(m) {
  const liste = [];
  const dazu = function (ziel, richtung, stark, ab, dauer) {
    const gut = ziel === "strandmuell" ? richtung < 0 : richtung > 0;
    liste.push({ ziel: ziel, richtung: richtung, stark: stark, gut: gut, ab: ab, dauer: dauer });
  };
  if (m.reinigung) dazu("strandmuell", -1, m.reinigung >= 0.5, 0);
  if (m.akzeptanz) dazu("akzeptanz", Math.sign(m.akzeptanz), Math.abs(m.akzeptanz) >= 5, 0);
  (m.wirkungen || []).forEach(function (w) {
    Object.keys(w.wirkung).forEach(function (k) {
      const v = w.wirkung[k];
      if (k.indexOf("eintrag") === 0) dazu("strandmuell", v < 1 ? -1 : 1, Math.abs(1 - v) >= 0.4, w.ab, w.dauer);
      else if (k === "reinigung") dazu("strandmuell", -1, v >= 0.5, w.ab, w.dauer);
      else if (k === "einnahmen") dazu("einnahmen", Math.sign(v), v >= 800, w.ab, w.dauer);
      else if (DRUCK_AUF_MEER.indexOf(k) >= 0) {
        dazu("meeresgesundheit", -Math.sign(v), Math.abs(v) >= 3, w.ab, w.dauer);
        if (k === "druckFischerei") dazu("artenvielfalt", -Math.sign(v), Math.abs(v) >= 6, w.ab, w.dauer);
      } else if (KURZ[k]) dazu(k, Math.sign(v), Math.abs(v) >= 5, w.ab, w.dauer);
    });
  });
  // gleiche Kennzahl in gleicher Richtung nur einmal: frühester Beginn, stark wenn ein Teil stark ist,
  // dauerhaft wenn ein Teil dauerhaft ist
  const zusammen = [];
  liste.forEach(function (p) {
    const q = zusammen.find(function (x) { return x.ziel === p.ziel && x.richtung === p.richtung; });
    if (!q) { zusammen.push(p); return; }
    q.stark = q.stark || p.stark;
    q.ab = Math.min(q.ab, p.ab);
    q.dauer = q.dauer && p.dauer ? Math.max(q.dauer, p.dauer) : undefined;
  });
  return zusammen;
}

function wirkungHtml(m, runde) {
  return wirkungsPfeile(m).map(function (p) {
    const pfeil = (p.richtung > 0 ? "↑" : "↓").repeat(p.stark ? 2 : 1);
    const zeit = (p.ab ? " ab R" + (runde + p.ab) : "") + (p.dauer ? ", " + p.dauer + " R." : "");
    const titel = KURZ[p.ziel] + (p.richtung > 0 ? " steigt" : " sinkt") + (p.stark ? " deutlich" : "") +
      (p.ab ? " ab Runde " + (runde + p.ab) : " sofort") + (p.dauer ? " für " + p.dauer + " Runden" : "");
    return '<span class="wirkung ' + (p.gut ? "wirkung-gut" : "wirkung-schlecht") + '" title="' + titel + '">' +
      KURZ[p.ziel] + " " + pfeil + zeit + "</span>";
  }).join("");
}

// Symbol eines Bereichs (gleiche Linienführung wie die Seekarte, Farbe über currentColor)
function bereichSymbolSvg(region) {
  const linie = 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
  let inhalt;
  if (region === "strand") {
    // Sonnenschirm im Sand
    inhalt = '<path d="M4.5 11.5 A7.5 7.5 0 0 1 19.5 11.5 Z" fill="currentColor"/>' +
      '<path d="M12 11.5 V19" ' + linie + "/>" +
      '<path d="M2.5 20 Q12 16.5 21.5 20" ' + linie + "/>";
  } else if (region === "meer") {
    // drei Wellen
    inhalt = [7, 12, 17].map(function (y) {
      return '<path d="M2.5 ' + y + " q2.4 -2.6 4.8 0 t4.8 0 t4.8 0 t4.8 0" + '" ' + linie + "/>";
    }).join("");
  } else {
    // Baum und Haus auf festem Boden
    inhalt = '<circle cx="7.5" cy="9" r="4.2" fill="currentColor"/>' +
      '<path d="M7.5 12.5 V19.5" ' + linie + "/>" +
      '<path d="M13.5 19.5 V12.5 L17.5 9 L21.5 12.5 V19.5 Z" ' + linie + "/>" +
      '<path d="M2 19.5 H22" ' + linie + "/>";
  }
  return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + inhalt + "</svg>";
}

// ---------- Maßnahmen-Fenster ----------
// Liegt rechts unten über der Karte und lässt sich auf- und zuklappen. Drei Reiter (Ökologie, Ökonomie,
// Soziales) mit Symbol und Haken, sobald entschieden ist. Die Ökologie-Maßnahmen gelten jede Runde für einen
// Bereich; das steht als Etikett im Reiter Ökologie. Mit „Runde beenden“ klappt das Fenster zu und bleibt zu
// Beginn jeder Runde geschlossen, damit die Karte frei ist: Wer entscheiden will, öffnet es selbst. Nach jeder
// Wahl springt es zum nächsten Reiter, in dem noch nichts entschieden ist.
export const massnahmenFenster = { spiel: null, runde: 0, offen: true, reiter: "oeko" };

const SAEULEN_SYMBOLE = {
  // Blatt
  oeko: '<path d="M5 19 C5 9 11 4 20 4 C20 13 15 19 5 19 Z" fill="currentColor" opacity="0.25"/>' +
    '<path d="M5 19 C5 9 11 4 20 4 C20 13 15 19 5 19 Z M5 19 L14 10" fill="none" stroke="currentColor" stroke-width="1.8" ' +
    'stroke-linejoin="round" stroke-linecap="round"/>',
  // Münzstapel
  oekonomie: '<ellipse cx="12" cy="6.5" rx="7" ry="2.8" fill="none" stroke="currentColor" stroke-width="1.8"/>' +
    '<path d="M5 6.5 V12 C5 13.6 8 14.8 12 14.8 C16 14.8 19 13.6 19 12 V6.5 M5 12 V17.5 C5 19.1 8 20.3 12 20.3 ' +
    'C16 20.3 19 19.1 19 17.5 V12" fill="none" stroke="currentColor" stroke-width="1.8"/>',
  // zwei Personen
  sozial: '<circle cx="9" cy="8" r="3.2" fill="none" stroke="currentColor" stroke-width="1.8"/>' +
    '<circle cx="16.5" cy="9.5" r="2.6" fill="none" stroke="currentColor" stroke-width="1.8"/>' +
    '<path d="M3.5 19.5 C3.5 15.5 6 13.5 9 13.5 C12 13.5 14.5 15.5 14.5 19.5 M14 14.6 C14.8 14.2 15.6 14 16.5 14 ' +
    'C19 14 21 15.8 21 19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'
};

export function massnahmenFensterSetzen(offen) {
  massnahmenFenster.offen = offen;
  el("massnahmenInhalt").hidden = !offen;
  el("massnahmenKlappe").setAttribute("aria-expanded", offen ? "true" : "false");
  el("entscheidungen").classList.toggle("zu", !offen);
  if (zustand) rundenKnopfAnzeigen();      // Hinweis und Leuchten hängen davon ab, ob das Fenster offen ist
}

function reiterWaehlen(id) {
  massnahmenFenster.reiter = id;
  massnahmenAnzeigen();
  el("reiter-" + id).focus();
}

// Pfeiltasten wechseln zwischen den Reitern (Tastaturbedienung wie bei Registerkarten üblich)
function reiterTaste(ereignis) {
  const ids = SAEULEN.map(function (s) { return s.id; });
  const schritt = { ArrowRight: 1, ArrowLeft: -1 }[ereignis.key];
  if (!schritt) return;
  ereignis.preventDefault();
  reiterWaehlen(ids[(ids.indexOf(massnahmenFenster.reiter) + schritt + ids.length) % ids.length]);
}

// Etikett im Reiter Ökologie: für welchen Bereich die Maßnahmen dieser Runde gelten
function bereichEtikettHtml(region) {
  return '<span class="bereich-etikett" style="--bereich:' + BEREICH_STIL[region].farbe + '">' +
    '<span class="bereich-symbol">' + bereichSymbolSvg(region) + "</span>" +
    "Bereich dieser Runde: <strong>" + bereichName(region) + "</strong></span>";
}

export function massnahmenAnzeigen() {
  const z = zustand;
  const runde = Math.min(z.runde, RUNDEN);
  const region = regionDerRunde(runde);

  // neue Runde oder neues Spiel: Reiter Ökologie, Fenster zu
  if (massnahmenFenster.spiel !== z || massnahmenFenster.runde !== z.runde) {
    massnahmenFenster.spiel = z;
    massnahmenFenster.runde = z.runde;
    massnahmenFenster.reiter = "oeko";
    massnahmenFensterSetzen(false);
  }

  const reiterLeiste = el("saeulenReiter");
  const liste = el("massnahmenListe");
  reiterLeiste.innerHTML = "";
  liste.innerHTML = "";

  SAEULEN.forEach(function (s) {
    const aktiv = massnahmenFenster.reiter === s.id;
    const entschieden = Boolean(z.auswahl[s.id]);

    // Reiter mit Symbol, Name und Stand (Haken = entschieden, Punkt = offen)
    const reiter = elementBauen("button", "reiter-knopf" + (entschieden ? " entschieden" : ""));
    reiter.type = "button";
    reiter.id = "reiter-" + s.id;
    reiter.setAttribute("role", "tab");
    reiter.setAttribute("aria-selected", aktiv ? "true" : "false");
    reiter.setAttribute("aria-controls", "saeule-" + s.id);
    reiter.tabIndex = aktiv ? 0 : -1;
    reiter.innerHTML = '<svg class="reiter-symbol" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
      SAEULEN_SYMBOLE[s.id] + "</svg>" +
      '<span class="reiter-name">' + s.name + "</span>" +
      '<span class="reiter-stand" aria-hidden="true">' + (entschieden ? "✓" : "") + "</span>" +
      '<span class="sr-only">' + (entschieden ? "entschieden" : "offen") + "</span>";
    reiter.addEventListener("click", function () { reiterWaehlen(s.id); });
    reiter.addEventListener("keydown", reiterTaste);
    reiterLeiste.appendChild(reiter);

    // Inhalt des Reiters: Untertitel (bei Ökologie mit Bereich), Maßnahmen, „Nichts tun“
    const gruppe = elementBauen("section", "saeule");
    gruppe.id = "saeule-" + s.id;
    gruppe.setAttribute("role", "tabpanel");
    gruppe.setAttribute("aria-labelledby", "reiter-" + s.id);
    gruppe.hidden = !aktiv;
    const kopf = elementBauen("div", "saeule-kopf");
    if (s.id === "oeko" && !z.beendet) kopf.innerHTML = bereichEtikettHtml(region);
    else kopf.appendChild(elementBauen("p", "saeule-untertitel", s.untertitel));
    gruppe.appendChild(kopf);

    const stapel = elementBauen("div", "saeule-optionen");
    const optionen = angebot(z, s.id, runde);
    optionen.forEach(function (m) { stapel.appendChild(massnahmeKarte(m)); });
    // Maßnahmen dieser Runde, die schon umgesetzt sind (fallen aus dem festen Angebot heraus)
    const erledigt = planDerRunde(s.id, runde).filter(function (m) {
      return !m.wiederholbar && istUmgesetzt(z, m.id);
    });
    if (erledigt.length) {
      stapel.appendChild(elementBauen("p", "gruppe-notiz", "Bereits umgesetzt: " +
        erledigt.map(function (m) { return m.name; }).join(", ") + "."));
    }
    if (!optionen.length && !erledigt.length) {
      stapel.appendChild(elementBauen("p", "gruppe-notiz",
        "Hier steht nichts mehr zur Wahl: Neue Maßnahmen würden erst nach Spielende wirken."));
    }
    stapel.appendChild(zurueckKarte(s));
    gruppe.appendChild(stapel);
    liste.appendChild(gruppe);
  });

  uebersichtAnzeigen();
}

// Etikett zur Verfügbarkeit: Muss ich mich jetzt entscheiden, oder kommt die Maßnahme wieder?
function zeitMerkmal(z, m, status, gewaehlt) {
  if (z.beendet || z.runde >= RUNDEN || gewaehlt || status.art === "fertig" || status.art === "nicht-angeboten") {
    return null;
  }
  const wieder = naechstesAngebot(z, m);
  if (wieder === null) {
    return { text: "letzte Gelegenheit", art: "zeit",
      erklaerung: "Letzte Gelegenheit: Nach dieser Runde steht die Maßnahme bis zum Spielende nicht mehr zur Wahl." };
  }
  if (wieder > z.runde + 1) return { text: "nächste Chance: Runde " + wieder };
  return null;
}

// Gemeinsamer Aufbau jeder Karte: Kopf (Knopf zum Aufklappen) und aufklappbarer Inhalt
function karteBauen(k) {
  const z = zustand;
  const offen = z.zuletzt === k.schluessel;
  const karte = elementBauen("div", "massnahme" + (k.klasse ? " " + k.klasse : ""));
  if (k.gewaehlt) karte.classList.add("gewaehlt");
  if (offen) karte.classList.add("offen");
  const detailId = "karte-" + k.schluessel.replace(/[^a-z0-9]/gi, "-");

  const kopf = document.createElement("button");
  kopf.type = "button";
  kopf.className = "massnahme-kopfknopf";
  kopf.setAttribute("aria-expanded", offen ? "true" : "false");
  kopf.setAttribute("aria-controls", detailId);
  kopf.dataset.karte = k.schluessel;
  kopf.innerHTML =
    '<span class="massnahme-kopf">' +
      '<span class="massnahme-name">' + k.name + "</span>" +
      '<span class="massnahme-kosten">' + k.kosten + "</span>" +
      '<span class="massnahme-pfeil" aria-hidden="true"></span>' +
    "</span>" +
    (k.wirkung || k.merkmale.length ? '<span class="massnahme-merkmale">' + (k.wirkung || "") + k.merkmale.map(function (t) {
      return '<span class="merkmal' + (t.art ? " merkmal-" + t.art : "") + '"' +
        (t.erklaerung ? ' title="' + t.erklaerung + '"' : "") + ">" + t.text + "</span>";
    }).join("") + "</span>" : "") +
    (k.gewaehlt ? '<span class="massnahme-gewaehlt">Ausgewählt</span>'
      : k.grund ? '<span class="massnahme-status">' + k.grund + "</span>" : "");
  kopf.addEventListener("click", function () { karteUmschalten(k.schluessel); });
  karte.appendChild(kopf);

  const detail = elementBauen("div", "massnahme-detail");
  detail.id = detailId;
  detail.hidden = !offen;
  if (offen) {
    detail.innerHTML = '<p class="massnahme-text">' + k.text + "</p>";
    const aktion = elementBauen("div", "massnahme-aktion");
    const waehlen = document.createElement("button");
    waehlen.type = "button";
    waehlen.className = (k.gewaehlt ? "knopf-sekundaer" : "knopf-primaer") + " knopf-klein";
    waehlen.textContent = k.gewaehlt ? "Auswahl aufheben" : k.waehlenText;
    waehlen.disabled = z.beendet || (!k.gewaehlt && !k.moeglich);
    waehlen.dataset.waehlen = k.schluessel;
    waehlen.addEventListener("click", k.aktion);
    aktion.appendChild(waehlen);
    if (!k.gewaehlt && !k.moeglich && k.grund) {
      aktion.appendChild(elementBauen("span", "massnahme-grund", k.grund));
    }
    detail.appendChild(aktion);
  }
  karte.appendChild(detail);
  return karte;
}

function massnahmeKarte(m) {
  const z = zustand;
  const status = massnahmeStatus(z, m);
  const gewaehlt = z.auswahl[m.saeule] === m.id;

  const merkmale = [];
  if (m.laufendeKosten) {
    merkmale.push({ text: "Folgekosten " + euro(m.laufendeKosten) + "/Runde", art: "kosten",
      erklaerung: "Folgekosten: Nach der Umsetzung kostet die Maßnahme jede Runde " + euro(m.laufendeKosten) + "." });
  }
  if (m.wiederholbar) {
    merkmale.push({ text: m.kostenAnstieg ? "wiederholbar, jedes Mal teurer" : "wiederholbar",
      erklaerung: "Wiederholbar: Du kannst die Maßnahme mehrmals umsetzen." +
        (m.kostenAnstieg ? " Jede weitere Umsetzung kostet zurzeit " + euro(aufschlagBerechnen(z, m)) + " mehr." : "") });
  }
  if (m.einschraenkend) {
    merkmale.push({ text: "einschränkend",
      erklaerung: "Einschränkend: Die Maßnahme setzt Regeln durch und kostet Zustimmung. Sie ist nur ab " +
        AKZEPTANZ_SPERRE + " % Akzeptanz möglich." });
  }
  if (m.wiederholbar && istUmgesetzt(z, m.id)) merkmale.push({ text: z.umgesetzt[m.id].length + "× umgesetzt" });
  const zeit = zeitMerkmal(z, m, status, gewaehlt);
  if (zeit) merkmale.push(zeit);

  return karteBauen({
    schluessel: m.id,
    klasse: (status.art ? "status-" + status.art : "") + (!status.moeglich && !gewaehlt ? " nicht-waehlbar" : ""),
    name: m.name,
    kosten: euro(kostenBerechnen(z, m)),
    merkmale: merkmale,
    gewaehlt: gewaehlt,
    moeglich: status.moeglich,
    grund: status.grund,
    text: m.beschreibung,
    wirkung: wirkungHtml(m, z.runde),
    waehlenText: "Maßnahme wählen",
    aktion: function () { massnahmeWaehlen(m.id); }
  });
}

// Karte „Nichts tun“: in dieser Säule bewusst nichts umsetzen. Ein Klick wählt sie (oder hebt die Wahl auf),
// ohne sie erst aufzuklappen.
function zurueckKarte(s) {
  const z = zustand;
  const schluessel = ZURUECKSTELLEN + ":" + s.id;
  const gewaehlt = z.auswahl[s.id] === ZURUECKSTELLEN;
  const karte = elementBauen("div", "massnahme zurueck" + (gewaehlt ? " gewaehlt" : ""));
  const knopf = document.createElement("button");
  knopf.type = "button";
  knopf.className = "massnahme-kopfknopf";
  knopf.dataset.waehlen = schluessel;
  knopf.setAttribute("aria-pressed", gewaehlt ? "true" : "false");
  knopf.disabled = z.beendet;
  knopf.innerHTML =
    '<span class="massnahme-kopf">' +
      '<span class="massnahme-name">Nichts tun' +
        '<span class="massnahme-zusatz">Budget sparen.</span></span>' +
      '<span class="massnahme-kosten">' + euro(0) + "</span>" +
    "</span>" +
    (gewaehlt ? '<span class="massnahme-gewaehlt">Ausgewählt (erneut klicken zum Aufheben)</span>' : "");
  knopf.addEventListener("click", function () { zurueckstellen(s.id); });
  karte.appendChild(knopf);
  return karte;
}

// Aufklappen und Zuklappen: Ein Klick auf eine andere Karte schließt die offene
function karteUmschalten(schluessel) {
  const z = zustand;
  z.zuletzt = z.zuletzt === schluessel ? null : schluessel;
  massnahmenAnzeigen();
  fokusAuf('[data-karte="' + schluessel + '"]');
}

// Nach dem Neuzeichnen den Tastaturfokus wieder auf denselben Knopf setzen
function fokusAuf(selektor) {
  const ziel = el("massnahmenListe").querySelector(selektor);
  if (ziel) ziel.focus({ preventScroll: true });
}

function uebersichtAnzeigen() {
  const z = zustand;
  const feld = el("auswahlUebersicht");
  const stand = el("massnahmenStand");
  if (z.beendet) {
    feld.innerHTML = "";
    stand.textContent = "";
    return;
  }
  const entschieden = SAEULEN.length - entscheidungenOffen(z).length;
  const kosten = geplanteKosten(z, null);
  stand.innerHTML = entschieden + " von " + SAEULEN.length + '<span class="stand-zusatz"> entschieden</span>';
  stand.classList.toggle("komplett", entschieden === SAEULEN.length);
  feld.innerHTML =
    '<span class="uebersicht-kosten">Kosten <strong>' + euro(kosten) + "</strong> · Rest <strong" +
      (z.budget - kosten < 0 ? ' class="im-minus"' : "") + ">" + euro(z.budget - kosten) + "</strong>" +
      ' · Einnahmen ca. <strong>+' + euro(Math.max(0, einnahmenBerechnen(z).summe)) + "</strong></span>";
}

export function rundenKnopfAnzeigen() {
  const z = zustand;
  const knopf = el("naechsteRunde");
  knopf.disabled = !rundeBereit(z);
  knopf.textContent = z.beendet ? "Spiel beendet"
    : z.runde === RUNDEN ? "Letzte Runde beenden" : "Runde " + z.runde + " beenden";
  // Über dem Knopf steht, was noch fehlt (nur bei gesperrtem Knopf; in Runde 1 sagt es die Kegelrobbe)
  el("rundenHinweisZeile").textContent = !z.beendet && knopf.disabled && z.runde > 1 ? rundenHinweis(z) : "";
  // Zugeklapptes Fenster leuchtet, sobald entschieden werden kann
  el("entscheidungen").classList.toggle("einladen", !z.beendet && !massnahmenFenster.offen &&
    !pflichtInfosOffen(z).length && entscheidungenOffen(z).length > 0);
  robbeSprechblaseAktualisieren();
  personenHervorheben();
}

// Sind alle drei Entscheidungen getroffen, fehlen aber noch Anliegen, pulsieren diese Personen auf der Karte
export function personenHervorheben() {
  const z = zustand;
  const blockiert = !z.beendet && entscheidungenOffen(z).length === 0 && offeneAnliegen(z).length > 0;
  el("personen").querySelectorAll(".person.ungelesen:not(.robbe)").forEach(function (p) {
    p.classList.toggle("pulsieren", blockiert);
  });
}

// Was als Nächstes zu tun ist; in Runde 1 sagt es die Kegelrobbe in ihrer Sprechblase
function rundenHinweis(z) {
  const pflicht = pflichtInfosOffen(z);
  const offen = offeneAnliegen(z);
  const saeulenOffen = entscheidungenOffen(z);
  if (pflicht.length) {
    return "Klicke auf die blauen i-Zeichen und lies die Infopunkte zu " +
      namenListe(pflicht.map(function (p) { return bereichName(p.region); })) + ".";
  }
  if (offen.length) {
    return "Klicke auf die Sprechblase" + (offen.length > 1 ? "n" : "") + " und hör dir an, was " +
      namenListe(offen.map(function (a) { return PERSONEN[a.region].name; })) + (offen.length > 1 ? " sagen." : " sagt.");
  }
  if (saeulenOffen.length && !massnahmenFenster.offen) {
    return "Öffne rechts unten „Maßnahmen der Runde“ und entscheide dich in " +
      namenListe(saeulenOffen.map(function (s) { return s.name; })) + ".";
  }
  if (saeulenOffen.length) {
    return "Noch offen: " + namenListe(saeulenOffen.map(function (s) { return s.name; })) + ".";
  }
  return "Alles entschieden. Beende die Runde" + (quizFuerRunde(z.runde).length ? ", danach kommt ein kurzes Quiz." : ".");
}

// Sprechblase der Kegelrobbe in Runde 1 (sie gibt es nur dann, siehe markerAnzeigen)
export function robbeSprechblaseAktualisieren() {
  const blase = el("robbeSprechblase");
  if (!blase) return;
  blase.textContent = rundenHinweis(zustand);
}

export function namenListe(namen) {
  if (namen.length <= 1) return namen.join("");
  return namen.slice(0, -1).join(", ") + " und " + namen[namen.length - 1];
}

function massnahmeWaehlen(id) {
  const z = zustand;
  const m = massnahmeFinden(id);
  if (!m || z.beendet) return;
  if (z.auswahl[m.saeule] === id) {
    z.auswahl[m.saeule] = null;          // erneuter Klick hebt die Auswahl auf
  } else if (massnahmeStatus(z, m).moeglich) {
    z.auswahl[m.saeule] = id;
  } else {
    return;
  }
  z.zuletzt = id;
  auswahlAktualisieren();
  if (z.auswahl[m.saeule]) zumNaechstenReiter(m.saeule);
}

// Nach einer Entscheidung kurz stehen lassen („Ausgewählt“ ist zu sehen), dann zum nächsten offenen Reiter
const REITER_WECHSEL_MS = 450;
let reiterTimer = null;

function zumNaechstenReiter(saeule) {
  clearTimeout(reiterTimer);
  const z = zustand;
  const runde = z.runde;
  reiterTimer = setTimeout(function () {
    if (zustand !== z || z.runde !== runde || z.beendet || !z.auswahl[saeule]) return;
    if (massnahmenFenster.reiter !== saeule) return;    // inzwischen selbst gewechselt
    const ids = SAEULEN.map(function (s) { return s.id; });
    const start = ids.indexOf(saeule);
    for (let i = 1; i < ids.length; i++) {
      const id = ids[(start + i) % ids.length];
      if (!z.auswahl[id]) {
        z.zuletzt = null;
        reiterWaehlen(id);
        return;
      }
    }
    // Alles entschieden: Fokus auf „Runde beenden“, falls frei
    const knopf = el("naechsteRunde");
    if (!knopf.disabled) knopf.focus();
  }, REITER_WECHSEL_MS);
}

function auswahlAktualisieren() {
  massnahmenAnzeigen();
  rundenKnopfAnzeigen();
  // Fokus bleibt auf dem Knopf in der offenen Karte (oder auf ihrem Kopf, falls er gesperrt ist)
  if (zustand.zuletzt) {
    fokusAuf('[data-waehlen="' + zustand.zuletzt + '"]:not(:disabled)');
    if (!el("massnahmenListe").contains(document.activeElement)) fokusAuf('[data-karte="' + zustand.zuletzt + '"]');
  }
}

function zurueckstellen(saeule) {
  const z = zustand;
  if (z.beendet) return;
  z.auswahl[saeule] = z.auswahl[saeule] === ZURUECKSTELLEN ? null : ZURUECKSTELLEN;
  z.zuletzt = null;
  auswahlAktualisieren();
  fokusAuf('[data-waehlen="' + ZURUECKSTELLEN + ":" + saeule + '"]');
  if (z.auswahl[saeule]) zumNaechstenReiter(saeule);
}
