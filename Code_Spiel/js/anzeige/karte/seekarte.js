// ==========================================================
// SEEKARTE: setzt alle Teile zur Karte zusammen
// ==========================================================

import { istUmgesetzt } from "../../daten/massnahmen.js";
import { DRUCK_START, EINTRAG_GRUND, RUNDEN } from "../../daten/regeln.js";
import { aktiveWirkung } from "../../modell/simulation.js";
import { zustand } from "../../modell/zustand.js";
import { begrenzen, el } from "../../werkzeuge.js";
import { abflugSvg, flughafenBodenSvg, flughafenGebaeude } from "./flughafen.js";
import { abwasserFahneSvg, flussBreite, flussMitte, flussPunkt, flussUferLinie, flussUmriss, glatterPfad } from "./fluss.js";
import {
  brutSchildSvg, fabrikSvg, hotelGrossSvg, hotelKleinSvg, kioskSvg, ORT_GROESSE, rauchSvg,
  schornsteinSpitze
} from "./gebaeude.js";
import { kreuzfahrtschiffSvg, kutterSvg, muelleimerSvg, stegSvg, windradSvg } from "./hafen.js";
import { baeumeSvg, flussOberlaufSvg, meerGlitzerSvg, randLandSvg, strandhaferSvg, wiesenSvg } from "./landschaft.js";
import { hinweisSchildOrte, hinweisSchildSvg, muelleimerOrte, muellfaengerSvg } from "./massnahmen.js";
import { muellSymbolSvg } from "./muell-symbole.js";
import { flussMuellSvg, landMuellListe, strandMuellListe, treibgutSvg } from "./muell.js";
import {
  animStil, KARTE_H, KARTEN_KERN, kartenSicht, kartenSichtSetzen, kuestenlinie, landFlaeche,
  linienPunkte, meerFarben, mischfarbe, sichtBerechnen, STRAND_BREITE
} from "./sicht.js";
import { fischeSvg, landtiereSvg } from "./tiere.js";

// sicht = sichtbarer Ausschnitt {x, y, b, h} in Kartenmaßen (ohne Angabe: nur der Kern)
export function seekarteSvg(z, sicht) {
  sicht = sicht || KARTEN_KERN;
  const k = z.kennzahlen;
  const w = aktiveWirkung(z, Math.min(z.runde, RUNDEN));
  const wirksam = function (id) {
    return istUmgesetzt(z, id) && z.umgesetzt[id][0] < z.runde;
  };
  const tinte = "#12304A";
  let s = "";

  const farben = meerFarben(k.meeresgesundheit);
  // Flusswasser: trüb bei viel Eintrag aus dem Hinterland, klar bei wenig
  const flussTruebung = begrenzen(z.eintrag.land / EINTRAG_GRUND.land, 0, 1);
  const flussFarbe = mischfarbe([112, 178, 214], [140, 162, 140], flussTruebung);
  const unten = sicht.y + sicht.h;
  s += '<svg viewBox="' + [sicht.x, sicht.y, sicht.b, sicht.h].map(function (v) { return v.toFixed(1); }).join(" ") +
    '" xmlns="http://www.w3.org/2000/svg" ' +
    'preserveAspectRatio="xMidYMid slice" focusable="false">';
  s += "<defs>" +
    '<pattern id="schraffur" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">' +
    '<line x1="0" y1="0" x2="0" y2="9" stroke="#B0307A" stroke-width="1.2" opacity="0.35"/></pattern>' +
    // Meer: hell am Ufer, dunkler zur offenen See (wie das Meer im Titelbild)
    '<linearGradient id="kaMeer" x1="0" y1="' + (104 + STRAND_BREITE) + '" x2="0" y2="' + Math.max(KARTE_H, unten).toFixed(0) + '" gradientUnits="userSpaceOnUse">' +
    '<stop offset="0" stop-color="' + farben.flach + '"/><stop offset="1" stop-color="' + farben.tief + '"/></linearGradient>' +
    '<linearGradient id="kaLand" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="#C9D6AC"/><stop offset="1" stop-color="#DCDAAE"/></linearGradient>' +
    '<linearGradient id="kaSand" x1="0" y1="90" x2="0" y2="140" gradientUnits="userSpaceOnUse">' +
    '<stop offset="0" stop-color="#EDE0BF"/><stop offset="1" stop-color="#DCC89C"/></linearGradient>' +
    '<linearGradient id="kaDuene" x1="0" y1="80" x2="0" y2="118" gradientUnits="userSpaceOnUse">' +
    '<stop offset="0" stop-color="#C7C08F" stop-opacity="0"/><stop offset="1" stop-color="#B8A477" stop-opacity="0.75"/></linearGradient>' +
    // Fluss: oben je nach Eintrag aus dem Hinterland klar bis trüb, zur Mündung in die Meeresfarbe übergehend
    '<linearGradient id="kaFluss" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="' + flussFarbe + '"/><stop offset="1" stop-color="' + farben.flach + '"/></linearGradient>' +
    // Gebäude: Wände mit Licht von oben, Dachziegel, Sheddach, Schornstein mit Licht von links, Glas
    '<linearGradient id="kaWandHell" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFBF2"/>' +
    '<stop offset="1" stop-color="#EADFC8"/></linearGradient>' +
    '<linearGradient id="kaWandGrau" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C8CED2"/>' +
    '<stop offset="1" stop-color="#A9B1B6"/></linearGradient>' +
    '<linearGradient id="kaZiegel" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#A85A3C"/>' +
    '<stop offset="1" stop-color="#CF8463"/></linearGradient>' +
    '<linearGradient id="kaShed" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#B3BCC2"/>' +
    '<stop offset="1" stop-color="#8E989F"/></linearGradient>' +
    '<linearGradient id="kaZylinder" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#C9D0D5"/>' +
    '<stop offset="0.45" stop-color="#AEB7BD"/><stop offset="1" stop-color="#7C878F"/></linearGradient>' +
    '<linearGradient id="kaGlas" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#C6E0EE"/>' +
    '<stop offset="1" stop-color="#7FA9C2"/></linearGradient>' +
    '<linearGradient id="kaHolz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D9B48A"/>' +
    '<stop offset="1" stop-color="#BF9466"/></linearGradient>' +
    // Sonnenlicht oben links, wie die Sonne im Titelbild
    '<radialGradient id="kaLicht" cx="40" cy="-30" r="420" gradientUnits="userSpaceOnUse">' +
    '<stop offset="0" stop-color="#FFF8E4" stop-opacity="0.45"/><stop offset="0.5" stop-color="#FFF8E4" stop-opacity="0.1"/>' +
    '<stop offset="1" stop-color="#FFF8E4" stop-opacity="0"/></radialGradient>' +
    '<filter id="kaSchatten" x="-20%" y="-20%" width="150%" height="160%">' +
    '<feDropShadow dx="1.6" dy="2.2" stdDeviation="1.4" flood-color="#0B2238" flood-opacity="0.28"/></filter>' +
    '<filter id="kaWeich" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.6"/></filter>' +
    '<filter id="kaRauchWeich" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="0.9"/></filter>' +
    "</defs>";

  // Meer mit Tiefenverlauf, sanften Dünungslinien und Lichtreflexen
  const flaeche = 'x="' + sicht.x.toFixed(1) + '" y="' + sicht.y.toFixed(1) + '" width="' + sicht.b.toFixed(1) + '" height="' + sicht.h.toFixed(1) + '"';
  s += "<rect " + flaeche + ' fill="url(#kaMeer)"/>';
  for (let versatz = 52; 95 + versatz < unten; versatz += 54) {
    s += '<polyline points="' + linienPunkte(versatz, sicht) + '" fill="none" stroke="#FFFFFF" ' +
      'stroke-opacity="0.1" stroke-width="1.3"/>';
  }
  s += meerGlitzerSvg(sicht);

  // Fische (Artenvielfalt): mehr Tiere und mehr Arten, je besser es der Artenvielfalt geht (siehe FISCH_ARTEN)
  s += fischeSvg(k.artenvielfalt);

  // Abwasserfahne vor dem Rohr (größer und dunkler bei hoher Abwasserbelastung)
  const abwasser = Math.max(0, DRUCK_START.wasser + w.druckWasser);
  if (abwasser > 6) {
    const yRohr = kuestenlinie(652) + STRAND_BREITE;
    s += abwasserFahneSvg(652, yRohr + 6, abwasser);
  }

  // Schutzgebiet (wie ein Sperrgebiet auf Seekarten)
  if (istUmgesetzt(z, "schutzgebiet")) {
    s += '<path d="M372,214 L612,198 L648,300 L356,308 Z" fill="url(#schraffur)" stroke="#B0307A" ' +
      'stroke-width="1.6" stroke-dasharray="11 5"/>';
  }

  // Offshore-Windpark (links unten)
  if (istUmgesetzt(z, "windpark")) {
    // doppelt so große Windräder, deshalb weiter auseinander
    [[112, 264], [170, 294], [228, 260], [286, 292], [344, 264]].forEach(function (p, i) {
      s += windradSvg(p[0], p[1], i, 2);
    });
  }

  // Strand und Land: Sandverlauf, nasser Sand und Schaumkante am Wasser, Dünenkante mit Strandhafer
  s += '<polyline points="' + linienPunkte(STRAND_BREITE + 5, sicht) + '" fill="none" stroke="' + farben.flach + '" ' +
    'stroke-width="12" stroke-opacity="0.55" filter="url(#kaWeich)"/>';
  s += '<polygon points="' + landFlaeche(STRAND_BREITE, sicht) + '" fill="url(#kaSand)"/>';
  s += '<polyline points="' + linienPunkte(STRAND_BREITE - 2.5, sicht) + '" fill="none" stroke="#C4AD80" stroke-width="5" stroke-opacity="0.45"/>';
  s += '<polyline points="' + linienPunkte(STRAND_BREITE + 0.6, sicht) + '" fill="none" stroke="#FFFFFF" stroke-width="2.2" ' +
    'stroke-opacity="0.9" stroke-linejoin="round"/>';
  s += '<polyline points="' + linienPunkte(STRAND_BREITE + 5, sicht) + '" fill="none" stroke="#FFFFFF" stroke-width="1.2" ' +
    'stroke-opacity="0.45" stroke-dasharray="38 14 10 24" stroke-linecap="round"/>';
  s += '<polygon points="' + landFlaeche(0, sicht) + '" fill="url(#kaLand)"/>';
  s += '<polygon points="' + linienPunkte(-16, sicht) + " " + linienPunkte(0, sicht).split(" ").reverse().join(" ") + '" fill="url(#kaDuene)"/>';
  s += randLandSvg(sicht);
  s += wiesenSvg();
  s += strandhaferSvg();
  s += baeumeSvg();
  s += flughafenBodenSvg();
  s += landtiereSvg(z);

  // Brutzone am Strand: rot gestrichelter Bereich links der Flussmündung, mit Schild.
  // Das Schild steht links, damit Müllfänger und Infopunkte am Strand frei bleiben.
  if (istUmgesetzt(z, "brutschutz")) {
    const oben = [];
    const unten = [];
    for (let x = 82; x <= 180; x += 7) {
      oben.push(x + "," + (kuestenlinie(x) + 3).toFixed(1));
      unten.unshift(x + "," + (kuestenlinie(x) + STRAND_BREITE - 3).toFixed(1));
    }
    s += '<polygon points="' + oben.concat(unten).join(" ") + '" fill="#C8382E" fill-opacity="0.08" ' +
      'stroke="#C8382E" stroke-width="1.5" stroke-dasharray="4 3" stroke-linejoin="round"/>';
    s += brutSchildSvg(94, kuestenlinie(94) + STRAND_BREITE - 6, tinte);
  }

  // Fluss mit Mündung: wird zum Meer hin breiter und öffnet sich trichterförmig. Feuchtes Ufer,
  // tiefere Rinne in der Mitte, Lichtkante am linken (sonnigen) Ufer und Glanzstriche, die flussabwärts ziehen.
  // Mit „Flussaue renaturieren“ schlängelt er sich, mit grüner Aue und zwei Altwassern daneben.
  const aue = istUmgesetzt(z, "aue");
  const flussD = "M" + flussMitte(aue ? 30 : 14, aue).map(function (p) { return p.x.toFixed(1) + "," + p.y.toFixed(1); }).join(" L");
  // Der Fluss endet an der Schaumkante und geht dort ins Meer über (Ausschnitt nur über Land und Strand)
  s += '<clipPath id="kaFlussRaum"><polygon points="' + landFlaeche(STRAND_BREITE + 1, sicht) + '"/></clipPath>';
  s += '<g clip-path="url(#kaFlussRaum)">' + flussOberlaufSvg(sicht, flussFarbe);
  if (aue) {
    s += '<path d="' + glatterPfad(flussUmriss(1, 17, aue)) + '" fill="#97BD72" opacity="0.55" filter="url(#kaWeich)"/>';
    [[0.62, 1], [1.12, -1]].forEach(function (a) {
      const p = flussPunkt(a[0], aue);
      const abstand = (flussBreite(a[0]) / 2 + 11) * a[1];
      s += '<ellipse cx="' + (p.x - p.ry * abstand).toFixed(1) + '" cy="' + (p.y + p.rx * abstand).toFixed(1) +
        '" rx="6.5" ry="3" fill="url(#kaFluss)" stroke="#7E9A4E" stroke-opacity="0.6" stroke-width="0.8"/>';
    });
  }
  s += '<path d="' + glatterPfad(flussUmriss(1, 4, aue)) + '" fill="#B9A97C" opacity="0.6" filter="url(#kaWeich)"/>' +
    '<path d="' + glatterPfad(flussUmriss(1, 1.4, aue)) + '" fill="#9E8D62" opacity="0.45"/>' +
    '<path d="' + glatterPfad(flussUmriss(1, 0, aue)) + '" fill="url(#kaFluss)"/>' +
    '<path d="' + glatterPfad(flussUmriss(0.42, 0, aue)) + '" fill="' + farben.tief + '" opacity="0.28" filter="url(#kaWeich)"/>' +
    '<path d="' + flussUferLinie(1, -1.2, aue) + '" fill="none" stroke="#FFFFFF" stroke-opacity="0.45" stroke-width="0.9" stroke-linecap="round"/>' +
    '<path class="ka-fluss-glanz" style="' + animStil(7) + '" d="' + flussD + '" fill="none" stroke="#FFFFFF" stroke-opacity="0.38" ' +
    'stroke-width="1.1" stroke-linecap="round" stroke-dasharray="7 16"/>' +
    '<path class="ka-fluss-glanz" style="' + animStil(11, 3) + '" d="' + flussUferLinie(-1, -3.2, aue) + '" fill="none" stroke="#FFFFFF" ' +
    'stroke-opacity="0.25" stroke-width="0.8" stroke-linecap="round" stroke-dasharray="3 20"/>' +
    "</g>";

  // Müll im Fluss: der Fluss trägt Müll aus dem Hinterland ins Meer
  s += flussMuellSvg(z, wirksam("muellfaenger"));
  if (istUmgesetzt(z, "muellfaenger")) s += muellfaengerSvg(aue);

  // Ort: zu Beginn ein Hotel und ein Gästehaus. Mit „Gewerbegebiet erweitern“
  // wächst der Ort um ein zweites Hotel und zwei Gästehäuser.
  const gewerbe = istUmgesetzt(z, "gewerbe");
  // Hotel und Kiosk stehen nah am Strand: das Hotel an der Dünenkante, der Kiosk direkt am Sand.
  // unten = Unterkante (Boden) des Gebäudes
  const haeuser = [
    { art: "hotel", x: 440, unten: 88 },
    { art: "kiosk", x: 512, unten: 103 }
  ];
  if (gewerbe) {
    haeuser.push({ art: "hotel", x: 380, unten: 84 }, { art: "gast", x: 520, unten: 70 }, { art: "gast", x: 552, unten: 52 });
  }
  // Abwasserrohr zum Meer (unter den Gebäuden, damit es aus der Fabrik kommt)
  const yRohrEnde = (kuestenlinie(652) + STRAND_BREITE + 6).toFixed(1);
  s += '<line x1="652" y1="76" x2="652" y2="' + yRohrEnde + '" stroke="#4D5B66" stroke-width="3.4" stroke-linecap="round"/>' +
    '<line x1="652" y1="76" x2="652" y2="' + yRohrEnde + '" stroke="#A9B3BA" stroke-width="1.4" stroke-linecap="round"/>';

  // Rauch steigt aus den Schornsteinen. Er liegt unter den Gebäuden und quillt so oben aus dem Schornstein heraus.
  s += rauchSvg(schornsteinSpitze(616, 46, 62, 30), 1, 0);
  if (gewerbe) s += rauchSvg(schornsteinSpitze(688, 56, 46, 24), 0.75, 1.3);

  // Gebäude mit weichem Schatten, von hinten nach vorne gezeichnet (nach Unterkante),
  // damit vordere Gebäude die hinteren überdecken
  const gebaeude = haeuser.map(function (h) {
    const svg = h.art === "hotel" ? hotelGrossSvg(h.x, h.unten)
      : h.art === "kiosk" ? kioskSvg(h.x, h.unten)
      : hotelKleinSvg(h.x, h.unten - 13);
    return { unten: h.unten, svg: '<g transform="translate(' + h.x + "," + h.unten + ") scale(" + ORT_GROESSE + ") translate(" +
      (-h.x) + "," + (-h.unten) + ')">' + svg + "</g>" };
  });
  // Fabrik mit Schornstein; mit „Gewerbegebiet erweitern“ eine zweite, kleinere Fabrik rechts daneben
  gebaeude.push({ unten: 76, svg: fabrikSvg(616, 46, 62, 30, 4, 7.6) });
  if (gewerbe) gebaeude.push({ unten: 80, svg: fabrikSvg(688, 56, 46, 24, 3, 6.2) });
  gebaeude.push(flughafenGebaeude(z));
  s += '<g filter="url(#kaSchatten)">' + gebaeude.sort(function (a, b) { return a.unten - b.unten; }).map(function (g) {
    return g.svg;
  }).join("") + "</g>";


  // Hafen: Steg mit Holzplanken und Pfählen; mit Kreuzfahrtanleger wird er zum T
  const yHafen = kuestenlinie(742) + STRAND_BREITE;
  const kreuzfahrt = istUmgesetzt(z, "kreuzfahrt");
  // Steg und Schiffe mit weicherer Kante als die Schilder, passend zu den Gebäuden
  const kante = "#3B5366";
  const steg = stegSvg(yHafen - 4, kreuzfahrt, kante);
  s += '<g filter="url(#kaSchatten)">' + steg.svg;
  if (istUmgesetzt(z, "netzrueckgabe")) {
    s += '<rect x="736" y="' + (yHafen + 6).toFixed(1) + '" width="10" height="8" rx="1.2" fill="#2E8B57" stroke="' + kante + '" stroke-width="0.6"/>';
  }
  // Fischkutter am Steg
  s += kutterSvg(776, yHafen + 56, 1.3, false, kante);
  // Zwei Kreuzfahrtschiffe am T-Stück: eines in der linken Ecke zwischen Steg und Querstück,
  // eines rechts unter dem Querstück
  if (kreuzfahrt) {
    s += kreuzfahrtschiffSvg(690, steg.yEnde - 8, 1.25, kante) + kreuzfahrtschiffSvg(756, steg.tUnten + 30, 1.25, kante);
  }
  // Höhere Fangquoten: zwei weitere Kutter fischen auf See
  if (istUmgesetzt(z, "quoten")) {
    s += kutterSvg(290, 200, 1.15, true, kante) + kutterSvg(765, 300, 1.15, false, kante);
  }
  s += "</g>";

  // Mülleimer (am Strand, am Hotel, an der Fabrik) und Hinweisschilder am Strand
  if (istUmgesetzt(z, "schilder")) {
    muelleimerOrte().forEach(function (o) { s += muelleimerSvg(o.x, o.y, tinte); });
    hinweisSchildOrte().forEach(function (o) { s += hinweisSchildSvg(o.x, o.y); });
  }

  // Startendes Flugzeug über allem anderen
  s += abflugSvg(z);

  // Treibgut im ganzen Meer (Eintrag): Plastikflaschen und -tüten
  s += treibgutSvg(z);

  // Müll am Strand und an Land. Hinten liegende Teile zuerst, damit vordere sie überdecken.
  strandMuellListe(z).concat(landMuellListe(z)).sort(function (a, b) { return a.y - b.y; }).forEach(function (m) {
    s += muellSymbolSvg(m.form, m.x, m.y, m.winkel, m.groesse);
  });

  // Licht von oben links, wie die Sonne im Titelbild
  s += "<rect " + flaeche + ' fill="url(#kaLicht)" pointer-events="none"/>';

  s += "</svg>";
  return s;
}

export function seekarteAnzeigen() {
  const z = zustand;
  kartenSichtSetzen(sichtBerechnen());
  el("seekarte").innerHTML = seekarteSvg(z, kartenSicht);
}
