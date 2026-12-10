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

// Kegelrobbe (Halichoerus grypus), möglichst naturnah im Stil der Karte (dunkle Kontur, sanfte Verläufe). Sie liegt
// auf einer Sandbank, der Vorderkörper ist aufgerichtet, und sie winkt mit einer Vorderflosse.
// Merkmale der Art: langer, spindelförmiger Körper mit kleinem Kopf; flacher Scheitel und lange, gerade Schnauze
// („Pferdekopf“); große dunkle Augen; Ohröffnung ohne Ohrmuschel; schlitzförmige Nasenlöcher; helle Schnurrhaare;
// graues Fell, am Rücken dunkler, am Bauch hell, mit unregelmäßigen dunklen Flecken; kurze Vorderflossen mit fünf
// Krallen, fächerförmige Hinterflossen. Die Verläufe bekommen bei jedem Aufruf eigene ids (svgNummer), weil die
// Figur mehrmals im Dokument stehen kann. Die Größe steht in style.css (.robbe-figur, .robbe-ort).
let svgNummer = 0;
function robbeSvg() {
  svgNummer += 1;
  const id = function (name) { return "robbe" + name + svgNummer; };
  const kante = "#2A3A48";
  const kontur = ' stroke="' + kante + '" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round"';
  const fein = ' fill="none" stroke="' + kante + '" stroke-linecap="round"';
  return '<svg class="robbe-figur" viewBox="0 0 144 92" aria-hidden="true" focusable="false">' +
    '<defs>' +
    '<linearGradient id="' + id("Fell") + '" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="#5B6874"/><stop offset="0.55" stop-color="#7E8A94"/><stop offset="1" stop-color="#B7BFC5"/></linearGradient>' +
    '<linearGradient id="' + id("Kopf") + '" x1="0" y1="0" x2="0.35" y2="1">' +
    '<stop offset="0" stop-color="#626F7A"/><stop offset="0.6" stop-color="#85919A"/><stop offset="1" stop-color="#AEB7BD"/></linearGradient>' +
    '<linearGradient id="' + id("Flosse") + '" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="#4E5A65"/><stop offset="1" stop-color="#6C7883"/></linearGradient>' +
    "</defs>" +
    // Sandbank mit Schaumkante und Schatten
    '<ellipse cx="72" cy="85" rx="68" ry="6.5" fill="#DCCB9C"/>' +
    '<ellipse cx="72" cy="83.6" rx="64" ry="5" fill="#E9DCB5"/>' +
    '<path d="M5 86 Q24 92 72 92 Q120 92 139 86" fill="none" stroke="#FFFFFF" stroke-width="1.4" stroke-linecap="round" opacity="0.8"/>' +
    '<ellipse cx="74" cy="81.6" rx="48" ry="3.2" fill="#0B2238" opacity="0.18"/>' +
    // Hinterflossen: fächerförmig, mit Zehen
    '<path d="M33 74 C25 74 17 74.5 10.5 76.5 C8 77.2 7.6 79.4 9.4 80.2 C7.8 81.2 8.6 83.2 10.6 83 C18 82.4 26 81 34 79 Z" fill="url(#' + id("Flosse") + ')"' + kontur + "/>" +
    '<path d="M34 71 C27 69 20 65.5 13 60.5 C10.8 59 8.4 60.4 9.4 62.6 C7.4 62.8 6.6 65 8.2 66.2 C6.8 67.4 7.2 69.4 9 70 C15 72 23 74.4 33 76.4 Z" fill="url(#' + id("Flosse") + ')"' + kontur + "/>" +
    '<path d="M13 63 L24 68.4 M11 66.4 L23 70.6 M13 79.6 L25 78.8"' + fein + ' stroke-width="0.6" opacity="0.55"/>' +
    // Körper mit Hals und Kopf in einem Umriss: langer, spindelförmiger Leib, Vorderkörper aufgerichtet,
    // flacher Scheitel und lange, gerade bis leicht gewölbte Schnauze („Pferdekopf“ der Kegelrobbe)
    '<path d="M31 70 C43 62 58 56.5 74 53.5 C86 51 94 46 99 38 C102 32 103 25 107 19.5 C110.6 15.6 116 14.2 121.5 15.2 ' +
    'C127 16.4 132.5 20.2 137.4 24.4 C139.6 26.4 139.6 29.6 137 31 C132.6 33.2 126.6 34.2 122 35.6 C118.8 36.8 117.4 40.2 117.8 44.5 ' +
    'C118.4 53 116.6 63 111.5 72 C109.4 76 105.4 79.4 99.5 80 L37 80 C32 80 29 76 31 70 Z" fill="url(#' + id("Fell") + ')"' + kontur + "/>" +
    // nasser Glanz auf dem Rücken und dem Scheitel
    '<path d="M46 62.5 C60 56.5 76 54 88 49.5 C93 47.5 96.5 43.5 98.5 39.5" fill="none" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" opacity="0.28"/>' +
    '<path d="M110 19 C113.6 16 118.6 15.4 123.4 16.4" fill="none" stroke="#FFFFFF" stroke-width="1.2" stroke-linecap="round" opacity="0.35"/>' +
    // unregelmäßige dunkle Flecken, auf dem Rücken dichter
    '<g fill="#36424C" opacity="0.42">' +
    '<path d="M48 63 c2-1.6 5-1.4 5.4 0.4 c0.3 1.6-2.4 2.6-4.4 2.4 c-1.6-0.2-2.4-1.6-1-2.8z"/>' +
    '<path d="M60 58.4 c1.6-1 3.8-0.8 4 0.6 c0.2 1.2-1.8 2-3.2 1.8 c-1.2-0.2-1.8-1.4-0.8-2.4z"/>' +
    '<path d="M69 61 c2.4-1.2 5.6-0.6 5.4 1.2 c-0.2 1.6-3.2 2.2-5 1.6 c-1.4-0.4-1.6-2-0.4-2.8z"/>' +
    '<path d="M79 54.6 c1.4-0.8 3.4-0.6 3.4 0.6 c0 1-1.6 1.6-2.8 1.4 c-1-0.2-1.4-1.2-0.6-2z"/>' +
    '<path d="M88 52 c1.2-1 3-0.8 3.2 0.4 c0.1 1-1.4 1.8-2.6 1.6 c-1-0.2-1.4-1.2-0.6-2z"/>' +
    '<path d="M40 70 c1.4-0.8 3.2-0.4 3 0.8 c-0.2 1-1.8 1.4-2.8 1 c-0.8-0.4-1-1.2-0.2-1.8z"/>' +
    '<path d="M56 67 c1-0.6 2.4-0.4 2.4 0.4 c0 0.8-1.2 1.2-2 1 c-0.8-0.2-1-0.9-0.4-1.4z"/>' +
    '<path d="M97 47 c1-0.8 2.6-0.6 2.6 0.4 c0 0.8-1.2 1.4-2 1.2 c-0.8-0.2-1.2-1-0.6-1.6z"/>' +
    '<path d="M104 30 c0.8-1 2.2-1 2.4-0.1 c0.2 0.8-0.8 1.6-1.6 1.6 c-0.8 0-1.2-0.8-0.8-1.5z"/>' +
    '<path d="M108 40 c1-0.6 2.2-0.3 2.1 0.5 c-0.1 0.7-1.1 1-1.8 0.8 c-0.6-0.2-0.8-0.9-0.3-1.3z"/>' +
    "</g>" +
    // Hautfalten am aufgerichteten Hals
    '<path d="M113.5 40.5 C115 42.6 115.8 45 115.6 47.6 M110.6 44 C112 46.4 112.4 49 112 51.4"' + fein + ' stroke-width="0.7" opacity="0.45"/>' +
    // Schnauze etwas heller, Nasenspiegel dunkler, schlitzförmiges Nasenloch, Mundlinie
    '<ellipse cx="137.3" cy="27.7" rx="2" ry="2.6" fill="#3F4B55" opacity="0.7"/>' +
    '<path d="M135.7 25.8 C136.7 26.4 137.4 27.3 137.7 28.4"' + fein + ' stroke-width="1" />' +
    '<path d="M137.2 30.9 C133.4 32.6 128.6 33.4 124.8 33.6"' + fein + ' stroke-width="0.8" opacity="0.8"/>' +
    // Barthaarpolster und helle Schnurrhaare
    '<g fill="' + kante + '" opacity="0.45"><circle cx="130" cy="29.4" r="0.42"/><circle cx="132" cy="29.7" r="0.42"/>' +
    '<circle cx="131" cy="31" r="0.42"/><circle cx="133" cy="31.2" r="0.42"/><circle cx="129.2" cy="30.8" r="0.42"/></g>' +
    '<path d="M133 29.6 C136 28.8 139.4 28.4 143.6 29 M133.2 30.8 C136.6 31 139.6 31.8 143 33.4 M132.4 31.8 C135.4 33.2 137.8 35.2 140.2 37.8"' +
    ' fill="none" stroke="#E4E9EC" stroke-width="0.6" stroke-linecap="round"/>' +
    '<path d="M133 29.6 C136 28.8 139.4 28.4 143.6 29 M133.2 30.8 C136.6 31 139.6 31.8 143 33.4 M132.4 31.8 C135.4 33.2 137.8 35.2 140.2 37.8"' +
    ' fill="none" stroke="' + kante + '" stroke-width="0.25" stroke-linecap="round" opacity="0.5"/>' +
    // Auge: groß und dunkel wie bei Robben, leicht mandelförmig, mit dunklem Rand und einem kleinen Lichtpunkt
    '<ellipse cx="120" cy="21.3" rx="3.8" ry="3" fill="#2E3A44" opacity="0.35"/>' +
    '<ellipse cx="120" cy="21.3" rx="2.5" ry="2.1" fill="#10171E" transform="rotate(-8 120 21.3)"/>' +
    '<circle cx="119.2" cy="20.6" r="0.6" fill="#FFFFFF" opacity="0.9"/>' +
    // Ohröffnung (Robben haben keine Ohrmuscheln)
    '<ellipse cx="111.4" cy="23.6" rx="0.8" ry="0.7" fill="#2A3640" opacity="0.75"/>' +
    // winkende Vorderflosse: kurz und breit, mit fünf Krallen
    '<g class="robbe-flosse">' +
    '<path d="M101 55.5 C99.6 50.4 96.6 45 93.6 41 C91.6 38.2 89.4 35 86.4 34 C83.6 33 80.6 34.2 80.2 36.8 ' +
    'C79.8 39.4 81.6 42 83.4 44.6 C86.2 48.6 89.4 53.8 92.6 59.6 Z" fill="url(#' + id("Flosse") + ')"' + kontur + "/>" +
    '<path d="M80.4 38.6 L78.9 38.9 M80.9 36.6 L79.6 35.7 M82.4 35 L81.8 33.6 M84.3 34.3 L84.2 32.8 M86.3 34.3 L86.8 32.9"' + fein + ' stroke-width="0.8"/>' +
'<path d="M84.2 39.6 C87 43.6 89.6 47.6 92.4 52.4 M87 38.4 C89.8 42 92.6 46 95.2 50.4"' + fein + ' stroke-width="0.5" opacity="0.45"/>' +
    "</g>" +
    // vordere Flosse der anderen Seite liegt auf dem Sand unter der Brust
    '<path d="M104 76.6 C108 76.6 112.6 77.6 116.4 79.4 C118.4 80.4 117.8 82.2 115.6 82.4 L104.6 82.2 C102.6 81.4 102.4 77.6 104 76.6 Z" fill="url(#' + id("Flosse") + ')"' + kontur + "/>" +
    '<path d="M115.8 79.6 L117.4 79.2 M116.6 81 L118.2 81.2"' + fein + ' stroke-width="0.7"/>' +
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
