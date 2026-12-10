// ==========================================================
// KEGELROBBE: Figur, Hinweise in Runde 1, Zwischenstand in Sprechblasen, Überleitung zum Abschlussquiz
// ==========================================================
// Die Kegelrobbe liegt links unten auf der Karte, in einer eigenen Ebene über den Fenstern (#robbeEbene), damit
// ihre Sprechblasen nicht unter „Zustand der Region“ verschwinden.
//   Runde 1:                 große Sprechblase mit dem nächsten Schritt (Text aus rundenHinweis in massnahmen.js)
//   ROBBE_RUNDEN (3, 6, 9):  „!“ über ihr; ein Klick öffnet eine Folge von Sprechblasen neben ihr: Stand, in der
//                            Runde vor den Zielrunden das Ziel, dann ein Tipp. Freiwillig, ohne Pop-up.
//   nach dem letzten Bericht: Sie kündigt über der abgedunkelten Karte das Abschlussquiz an (#popupRobbeAbschluss).

import { KENNZAHL_NAMEN, MUELL_SCHWELLE, ROBBE_RAND, ROBBE_RUNDEN, SAEULEN } from "../../daten/regeln.js";
import { kennzahlPunkte, kursGrad, kursSoll, zielFenster } from "../../modell/bewertung.js";
import { abschlussFragen } from "../../modell/quiz.js";
import { vorausrechnen } from "../../modell/runde.js";
import { zustand } from "../../modell/zustand.js";
import { el, elementBauen, zahl } from "../../werkzeuge.js";
import { namenListe, robbeSprechblaseAktualisieren } from "../massnahmen.js";
import { wertVon, ZIELWERTE } from "../zielwerte.js";
import { popupFertig, popupOeffnen } from "./popup.js";

function robbeDa(z) {
  return !z.beendet && ROBBE_RUNDEN.indexOf(z.runde) >= 0;
}

// Kegelrobbe im Stil der Karte: dunkle Kontur, flache Farben. Sie liegt auf einer Sandbank, hat den Vorderkörper
// aufgerichtet, wendet den Kopf halb zum Betrachter und winkt mit einer Vorderflosse.
// Merkmale der Art: lange, gerade („römische“) Schnauze, fast parallele Nasenlöcher, keine Ohrmuscheln, graues Fell
// mit dunklen Flecken, Schnurrhaare. Freundlich, aber nicht kindlich: mittelgroße Augen mit einem Lichtpunkt,
// geschlossener Mund, keine Wangenröte. Ohne Verläufe (keine ids), weil die Figur mehrmals im Dokument stehen kann.
// Die Größe steht in style.css (.robbe-figur).
function robbeSvg() {
  const tinte = "#12304A";
  const fell = "#8592A0";
  const ruecken = "#6F7D89";
  const hell = "#CBD3D9";
  const flosse = "#5D6B77";
  const fleck = "#4E5D69";
  const kontur = ' stroke="' + tinte + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
  const fein = ' fill="none" stroke="' + tinte + '" stroke-linecap="round"';
  return '<svg class="robbe-figur" viewBox="0 0 120 96" aria-hidden="true" focusable="false">' +
    // Sandbank mit Schaumkante und Schatten
    '<ellipse cx="58" cy="87" rx="55" ry="8" fill="#DCCB9C"/>' +
    '<ellipse cx="58" cy="85.5" rx="51" ry="6" fill="#E9DCB5"/>' +
    '<path d="M5 88 Q20 95 58 95 Q96 95 111 88" fill="none" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" opacity="0.85"/>' +
    '<ellipse cx="60" cy="84" rx="40" ry="4.2" fill="#0B2238" opacity="0.16"/>' +
    // Hinterflossen
    '<path d="M25 81 C17 79 10 76 6 71 C4 68 6 66 9 67 L14 70 C12 66 12 62 14 61 C17 60 19 64 21 69 C23 74 24 77 25 81 Z" ' +
    'fill="' + flosse + '"' + kontur + "/>" +
    // Körper: liegt auf dem Bauch, vorne aufgerichtet; Rücken etwas dunkler, Kehle und Brust hell
    '<path d="M24 83 C19 72 31 60 47 56 C60 53 66 47 70 38 L76 30 L97 41 C101 51 103 64 99 76 C97 82 90 84 80 84 L28 84 ' +
    'C25 84 24 84 24 83 Z" fill="' + fell + '"' + kontur + "/>" +
    '<path d="M27 78 C25 69 35 61 48 58 C60 55 66 49 70 41 C66 54 56 60 45 63 C36 66 30 71 27 78 Z" fill="' + ruecken + '" opacity="0.55"/>' +
    '<path d="M90 45 C97 51 100 63 97 75 C95 81 89 83 81 83 C85 71 86 57 90 45 Z" fill="' + hell + '"/>' +
    '<g fill="' + fleck + '" opacity="0.6">' +
    '<ellipse cx="40" cy="64" rx="3.2" ry="2"/><ellipse cx="52" cy="59" rx="2.4" ry="1.6"/><ellipse cx="60" cy="66" rx="2.8" ry="1.9"/>' +
    '<ellipse cx="33" cy="72" rx="2" ry="2.5"/><ellipse cx="66" cy="55" rx="1.8" ry="1.3"/><ellipse cx="78" cy="47" rx="2.1" ry="1.4"/>' +
    '<ellipse cx="47" cy="71" rx="1.6" ry="1.2"/><ellipse cx="86" cy="60" rx="1.7" ry="2.2"/></g>' +
    // Vorderflosse liegt vorne auf dem Sand
    '<path d="M86 81 C90 75 98 73 105 77 C108 80 104 83 96 83.5 Z" fill="' + flosse + '"' + kontur + "/>" +
    // Kopf halb zum Betrachter, lange gerade Schnauze nach rechts (zur Sprechblase hin)
    '<path d="M71 33 C68 21 76 12 86 12 C95 12 100 17 104 23 C107 27 111 30 111 34.5 C111 39 106.5 41 100.5 41 ' +
    'C95 41 91 44 87 46 L74 42 Z" fill="' + fell + '"' + kontur + "/>" +
    '<path d="M95 36.5 C98 33 103 32.5 107 33.5 C109.5 34.2 109.8 38 107.6 39.4 C104.6 40.8 99.5 40.8 96.6 39.6 ' +
    'C95 38.9 94.4 37.6 95 36.5 Z" fill="' + hell + '"/>' +
    '<g fill="' + fleck + '" opacity="0.5"><ellipse cx="80" cy="17" rx="1.9" ry="1.2"/><ellipse cx="75" cy="27" rx="1.4" ry="1.9"/></g>' +
    // Augen mit je einem Lichtpunkt
    '<ellipse cx="84.5" cy="24" rx="2.4" ry="2.7" fill="' + tinte + '"/>' +
    '<ellipse cx="95.2" cy="24.6" rx="2.6" ry="2.9" fill="' + tinte + '"/>' +
    '<circle cx="83.8" cy="23.1" r="0.7" fill="#FFFFFF"/><circle cx="94.4" cy="23.6" r="0.75" fill="#FFFFFF"/>' +
    // Nase mit fast parallelen Nasenlöchern, geschlossener Mund, Schnurrhaare
    '<path d="M106.2 32.4 C107.8 31.4 110.4 31.6 110.8 33.3 C111.1 34.8 109.6 35.8 108.2 35.8 C106.6 35.8 105.4 34.6 105.6 33.5 Z" ' +
    'fill="' + tinte + '"/>' +
    '<path d="M107.4 33 L107.9 34.6 M109.3 32.8 L109.7 34.4" stroke="' + fell + '" stroke-width="0.6" stroke-linecap="round"/>' +
    '<path d="M100.5 39 Q104 40.4 107.6 38.6"' + fein + ' stroke-width="1.2"/>' +
    '<g fill="' + tinte + '" opacity="0.5"><circle cx="101" cy="36.2" r="0.55"/><circle cx="103.2" cy="35.8" r="0.55"/>' +
    '<circle cx="102.2" cy="37.6" r="0.55"/></g>' +
    '<path d="M104 36.6 L115.5 34.2 M104.4 38 L116 38.6 M103.6 39.2 L113.8 42.4"' + fein + ' stroke-width="0.9" opacity="0.6"/>' +
    // winkende Vorderflosse neben dem Kopf: breit und rund, mit drei Krallen an der Spitze
    '<g class="robbe-flosse">' +
    '<path d="M75 52 C70.5 47.5 65.5 42 63.2 36.4 C61.6 32.4 63.6 29.4 67 30.4 C71 31.6 76 37.4 81.5 46 Z" fill="' + flosse + '"' +
    kontur + "/>" +
    '<path d="M64.6 35.2 L62.9 35.6 M65.4 32.9 L63.8 32.6 M67.3 31.4 L66.6 29.9"' + fein + ' stroke-width="1.1"/>' +
    "</g>" +
    "</svg>";
}

// ---------- Zwischenstand: Inhalt der Sprechblasen ----------
// Aus der letzten Momentaufnahme: Welche Kennzahlen liegen hinter dem Kurs? Gleicher Maßstab wie die Wertung
// (kursGrad), aber in Worten. Ergebnis: Liste von Sprechblasen (HTML): Stand, (Ziel), Tipp.
function robbeBlasen(s) {
  const kennzahlen = Object.keys(KENNZAHL_NAMEN).map(function (id) {
    const soll = kursSoll(id, s.runde);
    const muell = id === "strandmuell";
    return { name: KENNZAHL_NAMEN[id],
      wert: muell ? zahl(Math.round(s[id])) + " Teile" : s[id] + " %",
      soll: muell ? "bis " + zahl(Math.floor(soll)) + " Teile" : "ab " + Math.ceil(soll) + " %",
      hinten: kursGrad(id, s[id], s.runde) < 1,
      luecke: kennzahlPunkte(id, soll) - kennzahlPunkte(id, s[id]) };
  });
  const hinten = kennzahlen.filter(function (k) { return k.hinten; })
    .sort(function (a, b) { return b.luecke - a.luecke; });
  const imPlan = kennzahlen.filter(function (k) { return !k.hinten; });
  const f = zielFenster();
  const vorDemZiel = zustand.runde === f.von - 1;

  // Urteil nach der Schwere, nicht nach der Anzahl: Maßgeblich ist die schwächste Säule (wie in der Wertung).
  const saeulen = SAEULEN.map(function (sa) { return { name: sa.name, wert: Math.round(s.saeulen[sa.id]) }; })
    .sort(function (a, b) { return a.wert - b.wert; });
  const schwaechste = saeulen[0];
  // Der Strandmüll sinkt anfangs von selbst. Ob das Beschlossene für das Ziel reicht, zeigt erst das Gleichgewicht.
  // Prognosen per Vorausrechnung der Zielrunden: ohne weitere Beschlüsse und mit einer Aufräumaktion in jeder
  // Zielrunde (sie zählt im Schnitt mit). Klimatrend, auslaufende Wirkungen und Tourismus sind so berücksichtigt.
  const zielrunden = function (k) { return k.verlauf.filter(function (x) { return x.runde >= f.von; }); };
  const muellSchnitt = function (liste) {
    return liste.reduce(function (a, x) { return a + x.strandmuell; }, 0) / liste.length;
  };
  const ohne = zielrunden(vorausrechnen(zustand));
  const ohneMuell = muellSchnitt(ohne);
  const mitAktion = muellSchnitt(zielrunden(vorausrechnen(zustand, function (k) {
    return k.runde >= f.von ? { sozial: "aufraeumen" } : {};
  })));
  const muellReicht = Math.min(ohneMuell, mitAktion) < MUELL_SCHWELLE;
  const liste = function (eintraege) {
    return '<ul class="robbe-liste">' + eintraege.map(function (k) {
      return "<li><strong>" + k.name + "</strong> " + k.wert + '<span class="robbe-soll">' + k.soll + "</span></li>";
    }).join("") + "</ul>";
  };
  const blasen = [];

  // 1. Stand
  let stand;
  if (!hinten.length && muellReicht) {
    stand = "<p><strong>Alles auf Kurs!</strong> Alle sechs Werte bringen dir gerade volle Punkte. Bleib dran.</p>";
  } else if (!hinten.length) {
    stand = "<p><strong>Fast alles auf Kurs.</strong> Alle Werte bringen dir gerade volle Punkte. Nur beim Strandmüll " +
      "wird es später eng, dazu gleich mehr.</p>";
  } else if (schwaechste.wert >= 75) {
    stand = "<p><strong>Fast auf Kurs.</strong> Das meiste läuft nach Plan. Knapp hinterher hängst du hier:</p>";
  } else if (schwaechste.wert >= 40) {
    stand = "<p><strong>Zeit gegenzusteuern.</strong> Deine Säule " + schwaechste.name + " steht nur bei " +
      schwaechste.wert + " von 100 und drückt deinen Score. Hier hängst du hinterher:</p>";
  } else {
    stand = "<p><strong>Achtung, weit vom Kurs!</strong> Deine Säule " + schwaechste.name + " ist fast eingebrochen: " +
      schwaechste.wert + " von 100. Wenn du jetzt nicht gegensteuerst, ist das Ziel nicht mehr zu schaffen. " +
      "Am weitesten hinterher hängst du hier:</p>";
  }
  if (hinten.length) {
    stand += liste(hinten.slice(0, 3).map(function (k) {
      return { name: k.name, wert: k.wert, soll: "volle Punkte " + k.soll };
    }));
    // Vor den Zielrunden nicht: „im Plan“ (Kurs) und „noch nicht im Ziel“ (Mindestwert) widersprächen sich scheinbar
    if (imPlan.length && !vorDemZiel) {
      stand += '<p class="robbe-klein">Im Plan: ' + namenListe(imPlan.map(function (k) { return k.name; })) + ".</p>";
    }
  }
  blasen.push(stand);

  // 2. Ziel: letzte Meldung vor den Zielrunden (Kurs und Mindestwert sind nicht dasselbe)
  let jetztHandeln = false;
  if (vorDemZiel) {
    // Strandmüll zählt im Schnitt der Zielrunden: Ob das Beschlossene dafür reicht, sagt der Tipp
    const fehlt = ZIELWERTE.filter(function (k) { return k.id !== "strandmuell" && !k.erfuellt(wertVon(zustand, k.id)); });
    // „steigt von selbst“: ohne weitere Beschlüsse in allen Zielrunden im Ziel (Vorausrechnung)
    const vonSelbst = function (k) { return ohne.every(function (x) { return k.erfuellt(x[k.id]); }); };
    let ziel = "<p><strong>Jetzt wird es ernst: Ab Runde " + f.von + " zählt das Ziel.</strong> Von Runde " + f.von +
      " bis " + f.bis + " müssen alle Werte gleichzeitig im Ziel liegen, beim Strandmüll zählt der Schnitt.";
    if (fehlt.length) {
      ziel += " Noch nicht im Ziel:</p>" + liste(fehlt.map(function (k) {
        return { name: k.name, wert: wertVon(zustand, k.id) + k.einheit,
          soll: "Ziel: " + k.zielText + (vonSelbst(k) ? ", steigt von selbst" : "") };
      }));
      jetztHandeln = !fehlt.every(vonSelbst);
    } else {
      ziel += " Außer dem Strandmüll liegen alle Werte schon im Ziel. Halte sie dort.</p>";
    }
    blasen.push(ziel);
  }

  // 3. Tipp: Strandmüll-Prognose, vor den Zielrunden mit dem Hinweis auf verzögerte Wirkungen
  const runden = "in Runde " + f.von + " bis " + f.bis;
  let tipp = "<p><strong>Tipp:</strong> ";
  if (jetztHandeln) {
    tipp += "Viele Maßnahmen wirken erst nach ein bis drei Runden. Was du jetzt beschließt, zählt fürs Ziel am meisten. ";
  }
  if (ohneMuell < MUELL_SCHWELLE) {
    tipp += "Beim Strandmüll bist du gut unterwegs: Mit allem, was du beschlossen hast, lägen " + runden +
      " im Schnitt etwa <strong>" + zahl(ohneMuell) + " Teile</strong> am Strand. Das reicht fürs Ziel.";
  } else if (muellReicht) {
    tipp += "Beim Strandmüll wird es knapp: Mit allem, was du beschlossen hast, lägen " + runden + " im Schnitt etwa <strong>" +
      zahl(ohneMuell) + " Teile</strong> am Strand. Mit einer Aufräumaktion in jeder dieser Runden wären es etwa " +
      zahl(mitAktion) + ". Das reicht fürs Ziel.";
  } else {
    tipp += "Beim Strandmüll reicht das bisher nicht: Mit allem, was du beschlossen hast, lägen " + runden +
      " im Schnitt noch etwa <strong>" + zahl(ohneMuell) + " Teile</strong> am Strand, auch mit Aufräumaktionen zu viele. " +
      "Sorg dafür, dass weniger neuer Müll vom Strand, aus dem Hafen und aus dem Fluss nachkommt.";
  }
  blasen.push(tipp + "</p>");
  return blasen;
}

// ---------- Sprechblase mit „weiterklicken“ ----------
// Aufbau: Text (wird vorgelesen, wenn er wechselt), unten klein „1 / 3“ und der Knopf „weiterklicken ›“. Der Knopf
// deckt die ganze Blase ab (style.css: .robbe-blase-weiter::after), ein Klick irgendwo in die Blase schaltet also weiter.
// optionen: id, endeText (Knopf auf der letzten Blase), weiter (Klick), schliessen (× und Escape, optional)
function blaseBauen(optionen) {
  const blase = elementBauen("section", "robbe-blase robbe-dialog");
  blase.id = optionen.id;
  blase.setAttribute("aria-label", "Die Kegelrobbe sagt");
  blase.innerHTML = '<div class="robbe-blase-text" aria-live="polite"></div>' +
    '<div class="robbe-blase-fuss"><span class="robbe-blase-schritt"></span>' +
    '<button type="button" class="robbe-blase-weiter" data-fokus></button></div>';
  blase.querySelector(".robbe-blase-weiter").addEventListener("click", optionen.weiter);
  if (optionen.schliessen) {
    const zu = elementBauen("button", "robbe-blase-zu");
    zu.type = "button";
    zu.setAttribute("aria-label", "Sprechblase schließen");
    zu.innerHTML = '<span aria-hidden="true">×</span>';
    zu.addEventListener("click", optionen.schliessen);
    blase.appendChild(zu);
    blase.addEventListener("keydown", function (ereignis) {
      if (ereignis.key !== "Escape") return;
      ereignis.preventDefault();
      optionen.schliessen();
    });
  }
  return blase;
}

function blaseFuellen(blase, blasen, schritt, endeText) {
  const letzte = schritt === blasen.length - 1;
  blase.querySelector(".robbe-blase-text").innerHTML = blasen[schritt];
  blase.querySelector(".robbe-blase-schritt").textContent = blasen.length > 1 ? (schritt + 1) + " / " + blasen.length : "";
  const knopf = blase.querySelector(".robbe-blase-weiter");
  knopf.innerHTML = (letzte ? endeText : "weiterklicken") + ' <span aria-hidden="true">›</span>';
  knopf.setAttribute("aria-label", letzte ? endeText : "weiterklicken, " + (schritt + 1) + " von " + blasen.length);
}

// ---------- Kegelrobbe auf der Karte ----------
// Offene Sprechblasen-Folge. Sie steht nicht im Spielzustand (der wird per structuredClone kopiert und ist nur Daten):
// z = Spiel, zu dem sie gehört (ein neues Spiel lässt sie verfallen), runde, blasen (HTML), schritt (ab 0)
let gespraech = null;
// Was zuletzt gezeichnet wurde (Art, Runde, offen): Nur wenn sich das ändert, wird die Robbe neu gebaut. So bleiben
// Fokus und Vorlesen erhalten, wenn die Marker neu gezeichnet werden, und sie taucht nicht jedes Mal neu auf.
let gezeichnet = "";

function gespraechOffen(z) {
  return gespraech !== null && gespraech.z === z && gespraech.runde === z.runde && !z.beendet;
}

export function robbeAnzeigen() {
  const z = zustand;
  const ebene = el("robbeEbene");
  const art = z.beendet ? "" : z.runde === 1 ? "erklaert" : robbeDa(z) ? "meldung" : "ruhig";
  const offen = art === "meldung" && gespraechOffen(z);
  const schluessel = [art, z.runde, offen].join("|");
  if (schluessel === gezeichnet && ebene.firstChild) {
    if (art === "erklaert") robbeSprechblaseAktualisieren();
    return;
  }
  // Auftauchen nur, wenn sie neu erscheint (neue Runde oder neue Art), nicht beim Öffnen und Schließen der Blasen
  const neu = gezeichnet.split("|").slice(0, 2).join("|") !== [art, z.runde].join("|");
  gezeichnet = schluessel;
  ebene.innerHTML = "";
  if (!art) return;

  const ort = elementBauen("div", "robbe-ort robbe-" + art + (neu ? " auftauchen" : ""));
  ort.style.left = ROBBE_RAND.links + "px";
  ort.style.bottom = ROBBE_RAND.unten + "px";
  const figur = robbeSvg() + '<span class="person-name" aria-hidden="true">Kegelrobbe</span>';
  if (art === "erklaert") {
    ort.innerHTML = '<p id="robbeSprechblase" class="robbe-blase robbe-hinweis" aria-live="polite"></p>' + figur;
    ebene.appendChild(ort);
    robbeSprechblaseAktualisieren();
    return;
  }
  if (art === "ruhig") {
    ort.title = "Die Kegelrobbe meldet sich in Runde " + namenListe(ROBBE_RUNDEN.map(String)) + " mit deinem Zwischenstand.";
    ort.innerHTML = figur;
    ebene.appendChild(ort);
    return;
  }
  // Meldung in den ROBBE_RUNDEN: Die Robbe ist ein Knopf, daneben (wenn offen) die Sprechblase
  const gelesen = z.robbeGelesen.indexOf(z.runde) >= 0;
  const knopf = elementBauen("button", "robbe-knopf " + (gelesen ? "gelesen" : "ungelesen"));
  knopf.type = "button";
  knopf.setAttribute("aria-label", gelesen ? "Kegelrobbe: Zwischenstand noch einmal ansehen" : "Kegelrobbe: Zwischenstand ansehen");
  knopf.setAttribute("aria-expanded", String(offen));
  knopf.innerHTML = '<span class="person-blase" aria-hidden="true">' + (gelesen ? "✓" : "!") + "</span>" + figur;
  knopf.addEventListener("click", function () {
    if (gespraechOffen(zustand)) gespraechSchliessen(); else robbeOeffnen();
  });
  ort.appendChild(knopf);
  if (offen) {
    ort.classList.add("spricht");
    knopf.setAttribute("aria-controls", "robbeBlase");
    const blase = blaseBauen({ id: "robbeBlase", weiter: gespraechWeiter, schliessen: gespraechSchliessen });
    blaseFuellen(blase, gespraech.blasen, gespraech.schritt, "schließen");
    ort.appendChild(blase);
  }
  ebene.appendChild(ort);
}

// Klick auf die Robbe: Sprechblasen ab der ersten öffnen (die Prognosen werden dabei einmal vorausgerechnet)
function robbeOeffnen() {
  const z = zustand;
  if (!robbeDa(z)) return;
  gespraech = { z: z, runde: z.runde, blasen: robbeBlasen(z.verlauf[z.verlauf.length - 1]), schritt: 0 };
  robbeAnzeigen();
  fokusAuf(".robbe-blase-weiter");
}

function gespraechWeiter() {
  if (!gespraechOffen(zustand)) return;
  if (gespraech.schritt >= gespraech.blasen.length - 1) {
    gespraechSchliessen();
    return;
  }
  gespraech.schritt += 1;
  blaseFuellen(el("robbeBlase"), gespraech.blasen, gespraech.schritt, "schließen");
}

function gespraechSchliessen() {
  const z = zustand;
  if (gespraechOffen(z) && z.robbeGelesen.indexOf(z.runde) < 0) z.robbeGelesen.push(z.runde);
  const fokusInBlase = Boolean(document.activeElement && document.activeElement.closest("#robbeEbene"));
  gespraech = null;
  robbeAnzeigen();
  if (fokusInBlase) fokusAuf(".robbe-knopf");
}

function fokusAuf(selektor) {
  const ziel = el("robbeEbene").querySelector(selektor);
  if (ziel) ziel.focus({ preventScroll: true });
}

// ---------- Nach dem letzten Rundenbericht: Überleitung zum Abschlussquiz ----------
// Die Karte wird abgedunkelt (ein Pop-up-Hintergrund ohne Fenster), die Robbe steht etwas größer links unten (Platz in
// style.css, .robbe-abschluss) und sagt in einer Sprechblase, was jetzt kommt. weiter() läuft genau einmal, nach dem
// Klick (popupFertig).
export function robbeAbschlussZeigen(weiter) {
  const ort = el("robbeAbschlussOrt");
  ort.innerHTML = robbeSvg() + '<span class="person-name" aria-hidden="true">Kegelrobbe</span>';
  const blase = blaseBauen({ id: "robbeAbschlussBlase", weiter: function () { popupFertig("popupRobbeAbschluss"); } });
  blaseFuellen(blase, ["<p><strong>Das Spiel ist jetzt vorbei!</strong> Damit ich sehen kann, ob dir das alles etwas " +
    "gebracht hat, gibt es noch ein kleines Abschlussquiz mit " + abschlussFragen().length + " Fragen. Mal schauen, was du " +
    "alles mitgenommen hast!</p>"], 0, "weiterklicken");
  ort.insertBefore(blase, ort.firstChild);
  popupOeffnen("popupRobbeAbschluss", weiter);
}
