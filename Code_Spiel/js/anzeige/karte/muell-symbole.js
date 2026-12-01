// ==========================================================
// SEEKARTE: Müll als kleine Symbole
// ==========================================================

// ---------- Müll als kleine Symbole ----------
// Drei Farbfamilien: Plastik (weiß/hellblau), Glas (grün), Essensreste (gelb/orange).
// Im Stil des Titelbilds: weiche, farbige Kanten statt Tinte, Licht von links oben (helle Glanzkante),
// Etikett oder Muster für Wiedererkennbarkeit. Am Boden liegender Müll wirft einen kleinen Schatten
// (siehe muellSymbolSvg), schwimmender nicht.
// Alle Formen sind um (0,0) gezeichnet, etwa 12 Einheiten lang (Strand ist 22 breit).
const MUELL_FARBEN = {
  plastik: { flaeche: "#EEF5F8", flaeche2: "#CFE2EC", etikett: "#6FA8CB", rand: "#6F8A9C" },
  glas:    { flaeche: "#6E9E4A", flaeche2: "#A5CB82", etikett: "#EFE6CC", rand: "#4C7334" },
  essen:   { flaeche: "#EDB53C", flaeche2: "#E07B39", kern: "#F6E6BE", rand: "#A9761A" }
};

function muellFormen() {
  const p = MUELL_FARBEN.plastik;
  const g = MUELL_FARBEN.glas;
  const e = MUELL_FARBEN.essen;
  const linie = function (farbe) {
    return ' stroke="' + farbe + '" stroke-opacity="0.8" stroke-width="0.45" stroke-linejoin="round"';
  };
  const glanz = function (d, deckkraft) {
    return '<path d="' + d + '" fill="none" stroke="#FFFFFF" stroke-opacity="' + (deckkraft || 0.75) + '" stroke-width="0.6" stroke-linecap="round"/>';
  };
  return {
    // Plastik: liegende Flasche mit Etikett (Boden links, Verschluss rechts), Tüte mit Falten, bunte Verpackung
    flasche: '<path d="M-6,-2.2 H1.6 Q3,-2.2 3.8,-1 H5 V1 H3.8 Q3,2.2 1.6,2.2 H-6 Q-6.8,2.2 -6.8,1.4 V-1.4 Q-6.8,-2.2 -6,-2.2 Z" ' +
      'fill="' + p.flaeche + '" fill-opacity="0.95"' + linie(p.rand) + "/>" +
      '<rect x="-4" y="-2.2" width="3.8" height="4.4" fill="' + p.etikett + '" opacity="0.85"/>' +
      '<rect x="5" y="-1.35" width="1.6" height="2.7" rx="0.3" fill="' + p.etikett + '"' + linie(p.rand) + "/>" +
      glanz("M-5.6,-1.3 H-4.4 M0.4,-1.3 H2.2"),
    tuete: '<path d="M-4,-4.6 H-2 V-2.4 Q0,-1 2,-2.4 V-4.6 H4 L4.7,4 Q0,5.3 -4.7,4 Z" fill="' + p.flaeche + '" fill-opacity="0.92"' + linie(p.rand) + "/>" +
      '<path d="M-1.6,-0.4 Q-0.6,1.8 -1.8,3.8 M1.8,0 Q1,2 2.2,4" fill="none" stroke="' + p.rand + '" stroke-opacity="0.35" stroke-width="0.4"/>' +
      '<path d="M-2.6,1.4 H2.6" stroke="' + p.etikett + '" stroke-opacity="0.7" stroke-width="0.9"/>' +
      glanz("M-3.2,-0.8 L-3.6,2.6", 0.6),
    verpackung: '<path d="M-2.7,-3.6 L-2,-3.1 L-1.35,-3.6 L-0.7,-3.1 L0,-3.6 L0.7,-3.1 L1.35,-3.6 L2,-3.1 L2.7,-3.6 V3.6 ' +
      'L2,3.1 L1.35,3.6 L0.7,3.1 L0,3.6 L-0.7,3.1 L-1.35,3.6 L-2,3.1 L-2.7,3.6 Z" fill="' + p.flaeche2 + '"' + linie(p.rand) + "/>" +
      '<rect x="-2.7" y="-1.2" width="5.4" height="2.4" fill="#E8662A" opacity="0.75"/>' +
      glanz("M-1.8,-2.4 V-1.6 M-1.8,1.8 V2.4", 0.7),
    // Glas: heile Flasche mit Etikett und langem Hals, zerbrochene Flasche mit Scherben
    glasflasche: '<path d="M-6,-2.3 H0.6 Q2.4,-2.3 3,-1 H6.4 V1 H3 Q2.4,2.3 0.6,2.3 H-6 Q-6.8,2.3 -6.8,1.5 V-1.5 Q-6.8,-2.3 -6,-2.3 Z" ' +
      'fill="' + g.flaeche + '" fill-opacity="0.92"' + linie(g.rand) + "/>" +
      '<rect x="-4.6" y="-2.3" width="3.6" height="4.6" fill="' + g.etikett + '" opacity="0.85"/>' +
      glanz("M-5.8,-1.3 H-4.9 M-0.6,-1.3 H1 M3.4,-0.4 H5.8", 0.6),
    scherbe: '<path d="M5.6,-1 H3.6 Q2.8,-2.4 1.2,-2.4 H-3 L-4.3,-1.3 L-3.3,-0.5 L-5,0.5 L-3.7,1.3 L-4.6,2.4 H1.2 Q2.8,2.4 3.6,1 H5.6 Z" ' +
      'fill="' + g.flaeche + '" fill-opacity="0.92"' + linie(g.rand) + "/>" +
      '<polygon points="-7.4,-1.8 -5.9,0.2 -8,0.6" fill="' + g.flaeche2 + '"' + linie(g.rand) + "/>" +
      '<polygon points="-7.6,2 -6.2,1.6 -6.8,3.3" fill="' + g.flaeche2 + '"' + linie(g.rand) + "/>" +
      glanz("M-2.6,-1.4 H1.4", 0.6),
    // Essensreste: Apfelbutzen (aufrecht) und Bananenschale mit braunen Stellen
    apfel: '<path d="M-2.2,-2.3 Q-0.5,0 -2.2,2.3 H2.2 Q0.5,0 2.2,-2.3 Z" fill="' + e.kern + '"' + linie(e.rand) + "/>" +
      '<path d="M-2.6,-2.3 Q0,-4.8 2.6,-2.3 Q0,-1.6 -2.6,-2.3 Z" fill="' + e.flaeche2 + '"' + linie(e.rand) + "/>" +
      '<path d="M-2.6,2.3 Q0,1.6 2.6,2.3 Q0,4.6 -2.6,2.3 Z" fill="' + e.flaeche2 + '"' + linie(e.rand) + "/>" +
      '<path d="M-0.3,-0.8 l0.3,0.6 M0.4,0.4 l-0.2,0.6" stroke="#6B4A2A" stroke-width="0.5" stroke-linecap="round"/>' +
      '<path d="M0,-3.6 Q0.2,-4.6 0.9,-5.1" fill="none" stroke="#7A5A3A" stroke-width="0.6" stroke-linecap="round"/>' +
      glanz("M-1.6,-3.1 Q-0.8,-3.7 0,-3.8", 0.7),
    banane: '<path d="M0,-2.8 Q-3.8,-1.8 -4.6,3.2 Q-2.6,2 -0.6,-1.4 Z M0,-2.8 Q3.8,-1.6 4.7,2.6 Q2.6,1.7 0.6,-1.4 Z ' +
      'M-0.6,-2.4 Q-1,1.2 0.2,4.8 Q1.6,1.2 0.6,-2.4 Z" fill="' + e.flaeche + '"' + linie(e.rand) + "/>" +
      '<g fill="#8A5A1E" opacity="0.6"><circle cx="-3" cy="1.6" r="0.45"/><circle cx="3.2" cy="1.2" r="0.4"/><circle cx="0.3" cy="2.6" r="0.35"/></g>' +
      '<rect x="-0.5" y="-4.6" width="1" height="1.9" rx="0.3" fill="' + e.rand + '"/>'
  };
}
const MUELL_FORMEN = muellFormen();

// Formen je Müllart; liegende Formen werden flach gedreht, aufrechte nur leicht geneigt
export const MUELL_ARTEN = {
  plastik: ["flasche", "tuete", "verpackung", "flasche"],
  glas: ["scherbe", "glasflasche", "scherbe"],
  essen: ["apfel", "banane"]
};
export const MUELL_AUFRECHT = ["apfel", "banane", "tuete", "verpackung"];

// schwimmt = true: im Wasser, ohne Schatten (Treibgut, Müll im Fluss).
// Jedes Teil steckt in einer Gruppe .ka-muell, damit die Minikarte der Einführung es ausblenden kann.
export function muellSymbolSvg(form, x, y, winkel, groesse, schwimmt) {
  let s = "";
  if (!schwimmt) {
    const tief = MUELL_AUFRECHT.indexOf(form) >= 0 ? 4.4 : 2;
    s += '<ellipse cx="' + (x + 1.4 * groesse).toFixed(1) + '" cy="' + (y + tief * groesse).toFixed(1) + '" rx="' + (5.4 * groesse).toFixed(1) +
      '" ry="' + (1.5 * groesse).toFixed(1) + '" fill="#3B2F1E" opacity="0.16"/>';
  }
  return '<g class="ka-muell">' + s + '<g transform="translate(' + x.toFixed(1) + "," + y.toFixed(1) + ") rotate(" + Math.round(winkel) +
    ") scale(" + groesse.toFixed(2) + ')">' + MUELL_FORMEN[form] + "</g></g>";
}
