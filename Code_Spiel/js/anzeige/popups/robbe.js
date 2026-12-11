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

// Kegelrobbe als flache Zeichnung ohne Konturlinien: Sie sitzt auf einem Stein im Wasser, stützt sich auf die
// Vorderflossen, der Rücken fällt rund nach hinten ab, die Hinterflossen liegen fächerförmig hinten auf dem Stein.
// Der runde Kopf schaut dich an. Kopf rechts, weil die Sprechblase rechts neben ihr steht. Format 144 × 92, die Größe
// steht in style.css (.robbe-figur, .robbe-ort).
function robbeSvg() {
  const RUECKEN = "#7A8894", BAUCH = "#C9D1D7", FLOSSE = "#5F6C78", ARM = "#6C7985", FLECK = "#55626D";
  return '<svg class="robbe-figur" viewBox="0 0 144 92" aria-hidden="true" focusable="false">' +
    // Wasser um den Stein
    '<ellipse cx="72" cy="84" rx="66" ry="6.5" fill="#FFFFFF" opacity="0.28"/>' +
    '<path d="M10 85 Q40 91 72 91 Q104 91 134 85" fill="none" stroke="#FFFFFF" stroke-width="1.3" stroke-linecap="round" opacity="0.7"/>' +
    // Stein
    '<path d="M12 84 C14 74 28 68 48 67 C66 65 88 65 106 67 C124 69 134 76 134 84 Z" fill="#8A8579"/>' +
    '<path d="M22 75 C32 70 46 68.6 60 68 C76 67.2 94 67.2 108 69.4 C98 70.2 84 71 70 71.4 C54 72 36 72.6 22 75 Z" fill="#A9A497"/>' +
    '<path d="M40 84 C44 80 52 78.6 60 79.4 M98 84 C100 81.4 106 80 112 81" fill="none" stroke="#6F6A60" stroke-width="1.2" stroke-linecap="round"/>' +
    // hintere Vorderflosse (unter dem Bauch, nach vorne)
    '<path d="M86 66 C86 71 87.6 74.6 90.6 76.2 C92.4 77.2 95.4 77.4 98.6 77.2 L103.4 77 C106.4 76.8 106.8 74 104.4 73.2 ' +
    'C100.8 72.2 98 70.4 96.4 66.4 Z" fill="' + ARM + '"/>' +
    // Hinterflossen liegen hinten auf dem Stein, fächerförmig mit zwei Lappen
    '<path d="M24 68 C18 65.6 11 63.6 5 62.8 C2.4 62.4 1.6 65.2 3.6 66.4 C5.6 67.6 7.6 68.6 9.4 69.4 ' +
    'C7 70.4 4.6 71.6 3 73 C1.4 74.4 2.8 76.6 5 76 C11 74.6 18 73.8 25 73.6 Z" fill="' + FLOSSE + '"/>' +
    '<path d="M9.4 69.4 C14 70.2 18.6 71 23.4 71.6" fill="none" stroke="' + FLECK + '" stroke-width="0.9" stroke-linecap="round"/>' +
    // Körper: vorne aufrecht, Rücken fällt nach hinten zu den Hinterflossen ab
    '<path d="M116 38 C121 47 121.4 59 116 68 C113 73 106 75.6 96 76 C80 76.8 60 76.4 44 74.6 ' +
    'C34 73.6 25 73 19 71.6 C18 60 30 44 50 37 C64 32 78 27 88 18 L104 12 Z" fill="' + RUECKEN + '"/>' +
    // heller Bauch und helle Brust
    '<path d="M110 40 C116 48 117.4 58 113 67 C110 72 104 74.6 96 75.2 C80 76.2 60 76 46 74.2 C34 73 26 72.4 22 71.2 ' +
    'C34 71.6 52 71 70 69.4 C86 68 98 63.6 103 55 C106 50 107.4 45 107 40 Z" fill="' + BAUCH + '"/>' +
    // Flecken auf Rücken und Hüfte
    '<g fill="' + FLECK + '" opacity="0.55"><ellipse cx="50" cy="46" rx="3" ry="2.2"/><ellipse cx="62" cy="42" rx="2.2" ry="1.6"/>' +
    '<ellipse cx="40" cy="54" rx="2.4" ry="1.7"/><ellipse cx="54" cy="55" rx="3.2" ry="2.2"/><ellipse cx="68" cy="50" rx="2" ry="1.5"/>' +
    '<ellipse cx="32" cy="62" rx="1.8" ry="1.3"/><ellipse cx="44" cy="63" rx="1.6" ry="1.1"/><ellipse cx="74" cy="38" rx="1.6" ry="1.2"/>' +
    '<ellipse cx="64" cy="61" rx="1.6" ry="1.1"/><ellipse cx="80" cy="44" rx="1.4" ry="1"/></g>' +
    // vordere Vorderflosse: kurzes, rundes Paddel, stützt den Körper, liegt vorne auf dem Stein
    '<path d="M106 62 C106 57.6 109.6 55.2 113 55.4 C116 55.6 117.4 58 117.6 60.8 C118 64.8 119.6 68.4 122.6 70.6 ' +
    'C124.6 72 127 72.6 128.4 73.2 C130.8 74.2 130 77.2 126.4 77.2 L118 77.2 C114.4 77.2 111.6 76.4 110 74.4 ' +
    'C107.4 71 106 66.6 106 62 Z" fill="' + ARM + '"/>' +
    '<path d="M121.8 74 L125.4 75 M120.4 72 L124 73" stroke="' + FLECK + '" stroke-width="0.7" stroke-linecap="round"/>' +
    // Kopf: rund, schaut dich an (Gesicht leicht nach vorne gedreht)
    '<ellipse cx="104" cy="27" rx="19" ry="17.5" fill="' + RUECKEN + '"/>' +
    '<g fill="' + FLECK + '" opacity="0.55"><ellipse cx="94" cy="14.6" rx="1.8" ry="1.2"/><ellipse cx="102" cy="11.6" rx="1.4" ry="1"/>' +
    '<ellipse cx="88" cy="22" rx="1.4" ry="1"/></g>' +
    // Wangen, Schnauze, Nase, Mund, Barthaarpunkte, Schnurrhaare
    '<ellipse cx="97.6" cy="30.4" rx="3.2" ry="2" fill="#E89A9C" opacity="0.55"/>' +
    '<ellipse cx="119" cy="30.4" rx="2.8" ry="2" fill="#E89A9C" opacity="0.55"/>' +
    '<ellipse cx="108.4" cy="32.6" rx="7.6" ry="5.2" fill="#D6DDE2"/>' +
    '<path d="M105.8 28.8 C107 28.1 109.8 28.1 111 28.8 C111.7 29.7 110.2 31.3 108.4 31.5 C106.6 31.3 105.1 29.7 105.8 28.8 Z" fill="#1C252D"/>' +
    '<path d="M104.6 33.2 C105.6 35.4 107.6 35.6 108.4 33.4 C109.2 35.6 111.2 35.4 112.2 33.2" fill="none" stroke="#1C252D" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<g fill="' + FLECK + '" opacity="0.6"><circle cx="103" cy="31.6" r="0.5"/><circle cx="102.4" cy="33.4" r="0.5"/>' +
    '<circle cx="113.8" cy="31.6" r="0.5"/><circle cx="114.4" cy="33.4" r="0.5"/></g>' +
    '<path d="M101.6 32.2 L92 30.6 M101.6 33.8 L92.6 35.6 M115.2 32.2 L124.6 30.4 M115.2 33.8 L124 35.6" stroke="#EEF2F4" stroke-width="0.6" stroke-linecap="round"/>' +
    // Augen: groß, dunkel, mit Lichtpunkten
    '<ellipse cx="100.6" cy="23.4" rx="2.9" ry="3.3" fill="#141B22"/><ellipse cx="116" cy="23.4" rx="2.9" ry="3.3" fill="#141B22"/>' +
    '<circle cx="99.7" cy="22.2" r="1" fill="#FFFFFF"/><circle cx="115.1" cy="22.2" r="1" fill="#FFFFFF"/>' +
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
// „!“ in der kleinen Blase über ihr als Zeichnung: dick und gleich groß, egal welche Schrift geladen ist
const AUSRUFEZEICHEN = '<svg class="robbe-ausruf" viewBox="0 0 10 24" focusable="false">' +
  '<path d="M1.8 3.6 a3.2 3.2 0 0 1 6.4 0 L6.8 15.4 a1.8 1.8 0 0 1 -3.6 0 Z"/><circle cx="5" cy="20.6" r="2.9"/></svg>';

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
  knopf.innerHTML = '<span class="person-blase" aria-hidden="true">' + (gelesen ? "✓" : AUSRUFEZEICHEN) + "</span>" + figur;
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
