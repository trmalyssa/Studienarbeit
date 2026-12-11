// ==========================================================
// KEGELROBBE: drei Entwürfe der Figur zur Auswahl
// ==========================================================
// Alle im Format 144 × 92 (style.css: .robbe-figur), Kopf rechts, weil die Sprechblase rechts neben ihr steht.
// Jede Figur hat eine Vorderflosse in .robbe-flosse, die beim Erscheinen winkt; den Drehpunkt setzt sie selbst
// (style="transform-origin"). n macht die ids der Verläufe eindeutig, weil die Figur mehrmals im Dokument stehen kann.
//   a  Maskottchen: Comic, sitzt aufrecht auf einer Sandbank und schaut dich an
//   b  Flache Illustration: liegt in Bananen-Haltung auf einem Stein, ohne Konturlinien
//   c  Naturnah: Kopf und Hals schauen aus dem Wasser (langer „Pferdekopf“ der Kegelrobbe)
// Welcher Entwurf gezeigt wird: ROBBE_FIGUR, zum Vergleichen im Spiel auch über die Adresse, z. B. index.html?robbe=c

const KANTE = "#2A3A48";

// ---------- a: Maskottchen ----------
function maskottchen(n) {
  const id = function (name) { return "robbe" + name + n; };
  const k = ' stroke="' + KANTE + '" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"';
  return '<defs><linearGradient id="' + id("F") + '" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="#6F7D89"/><stop offset="1" stop-color="#8C99A3"/></linearGradient></defs>' +
    // Sandbank
    '<ellipse cx="74" cy="85" rx="56" ry="6" fill="#DCCB9C"/><ellipse cx="74" cy="83.8" rx="52" ry="4.6" fill="#E9DCB5"/>' +
    '<path d="M20 86 Q40 92 74 92 Q108 92 128 86" fill="none" stroke="#FFFFFF" stroke-width="1.4" stroke-linecap="round" opacity="0.8"/>' +
    '<ellipse cx="76" cy="82" rx="34" ry="3" fill="#0B2238" opacity="0.18"/>' +
    // Hinterflossen vorne auf dem Sand
    '<path d="M60 80 C54 80 46 81 42 83.5 C40.5 84.5 41.5 86.5 43.5 86.2 C49 85.6 56 85 62 84.6 Z" fill="#5E6B76"' + k + '/>' +
    '<path d="M92 80 C98 80 106 81 110 83.5 C111.5 84.5 110.5 86.5 108.5 86.2 C103 85.6 96 85 90 84.6 Z" fill="#5E6B76"' + k + '/>' +
    // linke Vorderflosse hängt seitlich herab (liegt hinter dem Körper)
    '<path d="M55 51 C48 56 43 63 41 70 C40.4 72.6 43 73.6 44.6 71.8 C48 67 52 62 57 58 Z" fill="#5E6B76"' + k + '/>' +
    // Körper (Birne) mit Kopf
    '<path d="M76 10 C90 10 99 19 99 31 C99 38 97 42 95 46 C102 54 106 64 106 72 C106 80 98 84 76 84 C54 84 46 80 46 72 ' +
    'C46 64 50 54 57 46 C55 42 53 38 53 31 C53 19 62 10 76 10 Z" fill="url(#' + id("F") + ')"' + k + '/>' +
    // heller Bauch
    '<path d="M76 46 C88 46 96 56 96 68 C96 77 88 81 76 81 C64 81 56 77 56 68 C56 56 64 46 76 46 Z" fill="#CFD7DC"/>' +
    // Flecken
    '<g fill="#3E4A55" opacity="0.4"><ellipse cx="60" cy="58" rx="2.6" ry="1.8"/><ellipse cx="99" cy="62" rx="2.2" ry="1.6"/>' +
    '<ellipse cx="94" cy="22" rx="1.8" ry="1.3"/><ellipse cx="57" cy="70" rx="1.8" ry="1.3"/><ellipse cx="62" cy="18" rx="1.5" ry="1.1"/></g>' +
    // rechte Vorderflosse winkt
    '<g class="robbe-flosse" style="transform-origin: 8% 92%">' +
    '<path d="M97 55 C103 51 108 45 111 38 C112.5 35 115.5 35.5 115.6 38.6 C115.8 45 111 53 102 60 Z" fill="#5E6B76"' + k + '/></g>' +
    // Schnauze, Nase, Mund, Barthaare
    '<ellipse cx="76" cy="36" rx="12" ry="7.5" fill="#B9C3CA"/>' +
    '<path d="M72.4 31.6 C74 30.6 78 30.6 79.6 31.6 C80.4 32.6 78.4 34.6 76 34.8 C73.6 34.6 71.6 32.6 72.4 31.6 Z" fill="#1C252D"/>' +
    '<path d="M76 35 L76 37.4 M70.5 37.4 C72.5 40 75 40 76 37.4 C77 40 79.5 40 81.5 37.4" fill="none" stroke="' + KANTE + '" stroke-width="1.1" stroke-linecap="round"/>' +
    '<g fill="' + KANTE + '" opacity="0.5"><circle cx="69" cy="35" r="0.6"/><circle cx="67.5" cy="37" r="0.6"/><circle cx="83" cy="35" r="0.6"/><circle cx="84.5" cy="37" r="0.6"/></g>' +
    '<path d="M67 36 L56 33 M67 38 L56 39.5 M85 36 L96 33 M85 38 L96 39.5" stroke="#F2F5F7" stroke-width="0.7" stroke-linecap="round"/>' +
    // große, freundliche Augen
    '<ellipse cx="67" cy="24.5" rx="4.4" ry="5" fill="#141B22"/><ellipse cx="85" cy="24.5" rx="4.4" ry="5" fill="#141B22"/>' +
    '<circle cx="65.6" cy="22.6" r="1.5" fill="#FFFFFF"/><circle cx="83.6" cy="22.6" r="1.5" fill="#FFFFFF"/>' +
    '<circle cx="68.4" cy="26.6" r="0.7" fill="#FFFFFF" opacity="0.8"/><circle cx="86.4" cy="26.6" r="0.7" fill="#FFFFFF" opacity="0.8"/>' +
    // Wangen
    '<ellipse cx="62" cy="33" rx="3" ry="1.8" fill="#E8A3A0" opacity="0.45"/><ellipse cx="90" cy="33" rx="3" ry="1.8" fill="#E8A3A0" opacity="0.45"/>';
}

// ---------- b: Flache Illustration ----------
function flach() {
  return '' +
    // Wasser um den Stein
    '<ellipse cx="72" cy="84" rx="66" ry="6.5" fill="#FFFFFF" opacity="0.28"/>' +
    '<path d="M10 85 Q40 91 72 91 Q104 91 134 85" fill="none" stroke="#FFFFFF" stroke-width="1.3" stroke-linecap="round" opacity="0.7"/>' +
    // Stein
    '<path d="M14 84 C16 73 30 66 50 65 C66 63 86 62 104 65 C122 68 132 75 132 84 Z" fill="#8A8579"/>' +
    '<path d="M22 74 C32 68 46 66 60 65.5 C76 64.6 94 64.6 108 67 C98 68 84 69 70 69.4 C54 70 36 71 22 74 Z" fill="#A9A497"/>' +
    '<path d="M40 84 C44 79 52 77 60 78 M96 84 C98 81 104 79 110 80" fill="none" stroke="#6F6A60" stroke-width="1.2" stroke-linecap="round"/>' +
    // Hinterflossen zusammen nach oben (Bananen-Haltung), fächerförmig mit zwei Lappen
    '<path d="M31 46 C25 43 19 39 13 34.4 C10.6 32.6 8 33.6 8.6 36 C9.6 38.4 11.4 40.2 13.6 41.6 ' +
    'C10 42.2 6.4 43 3.4 44.4 C1.6 45.4 2.4 47.8 4.6 47.8 C12 48 20 51.6 30 57.6 Z" fill="#56626C"/>' +
    '<path d="M13.6 41.6 C18 42.6 23 44.6 28 47.6" fill="none" stroke="#47535D" stroke-width="0.9" stroke-linecap="round"/>' +
    // Körper: kräftig, Rücken dunkel; Kopf mit langer, gerader Schnauze
    '<path d="M29 50 C38 46 56 44 74 46 C90 47 100 42 106 34 C109 28 112 22 118 18 C124 14 132 14 137 18 ' +
    'C140 21 142 25 141.6 28 C141 31 137 32.4 132 33 C126 34 122 37 120 42 C118 52 112 62 100 67 ' +
    'C84 73 56 74 40 68 C32 65 28 59 29 50 Z" fill="#6E7B86"/>' +
    // heller Bauch und helle Kehle
    '<path d="M33 61 C46 69 70 71 90 69 C104 67 114 59 119 48 C116 60 108 68 98 70.6 C82 75 56 75 42 70 C38 68 35 65 33 61 Z" fill="#C3CBD1"/>' +
    '<path d="M120 42 C122 37 126 34 132 33 C135 32.6 138 32 140 31 C136 35 130 36.6 126 39 C123 41 121 44 120 47 Z" fill="#AEB8BF"/>' +
    // Flecken
    '<g fill="#47535D" opacity="0.6"><ellipse cx="50" cy="52" rx="3" ry="1.6"/><ellipse cx="64" cy="50" rx="2.2" ry="1.3"/>' +
    '<ellipse cx="80" cy="52" rx="2.8" ry="1.5"/><ellipse cx="94" cy="47" rx="2" ry="1.2"/><ellipse cx="40" cy="56" rx="1.8" ry="1.1"/>' +
    '<ellipse cx="108" cy="38" rx="1.8" ry="1.1"/><ellipse cx="70" cy="58" rx="1.6" ry="1"/></g>' +
    // Auge, Nase, Mund, Schnurrhaare
    '<circle cx="127.6" cy="22.6" r="2.7" fill="#141B22"/><circle cx="126.8" cy="21.8" r="0.8" fill="#FFFFFF"/>' +
    '<ellipse cx="140" cy="25.4" rx="1.7" ry="1.3" fill="#141B22"/>' +
    '<path d="M141 30 C138 31.4 134 32 130 32" fill="none" stroke="#3B4650" stroke-width="0.8" stroke-linecap="round"/>' +
    '<path d="M134 29.6 L143.6 27.6 M134.4 30.8 L143.6 31.6 M133.6 31.8 L141 35.4" stroke="#E6EBEE" stroke-width="0.6" stroke-linecap="round"/>' +
    // Vorderflosse winkt
    '<g class="robbe-flosse" style="transform-origin: 10% 10%">' +
    '<path d="M104 58 C110 60 116 64 119.6 69 C121 71.2 118.8 72.6 117 71 C112.6 67.4 107 64.4 101 62.6 Z" fill="#56626C"/></g>';
}

// ---------- c: Naturnah im Wasser ----------
function naturnah(n) {
  const id = function (name) { return "robbe" + name + n; };
  const k = ' stroke="' + KANTE + '" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round"';
  const fein = ' fill="none" stroke="' + KANTE + '" stroke-linecap="round"';
  const weiss = ' fill="none" stroke="#FFFFFF" stroke-linecap="round"';
  return '<defs><linearGradient id="' + id("F") + '" x1="0" y1="0" x2="1" y2="0.6">' +
    '<stop offset="0" stop-color="#4F5C67"/><stop offset="0.55" stop-color="#76838D"/><stop offset="1" stop-color="#A3ADB4"/></linearGradient>' +
    '<linearGradient id="' + id("W") + '" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="#0B2238" stop-opacity="0.32"/><stop offset="1" stop-color="#0B2238" stop-opacity="0"/></linearGradient></defs>' +
    // Körper unter Wasser
    '<path d="M30 74 C42 68 64 66 86 68 C102 69.6 112 72 114 76 C112 82 94 86 72 86 C50 86 32 82 30 74 Z" fill="url(#' + id("W") + ')"/>' +
    // Vorderflosse winkt aus dem Wasser
    '<g class="robbe-flosse" style="transform-origin: 90% 100%">' +
    '<path d="M60 70 C53 66.6 47.6 61 45 55 C43.8 52.2 46.6 50.4 48.4 52.4 C52.4 57 57 61.6 63 65.6 Z" fill="#56626C"' + k + '/>' +
    '<path d="M45.2 55.4 L43.6 55.6 M45 53.4 L43.6 52.8 M46.2 51.8 L45.4 50.6 M47.8 51.4 L47.8 50" stroke="' + KANTE + '" stroke-width="0.7" stroke-linecap="round"/></g>' +
    // Hals und Kopf: großer Kopf, flacher Scheitel, lange gerade Schnauze („Pferdekopf“)
    '<path d="M62 70 C59.4 60 59.6 48 62.6 37 C66 24 72 15 81 11 C89 8 97 9 104 13 C111 17 118 21 125 25 ' +
    'C129 27.6 130 31.4 128.4 34 C126.6 36.6 122 37.6 117 38 C111 38.6 106 40.6 103 44 C99.6 48.6 99.6 55 101.6 60.6 ' +
    'C103 64.6 105 67.6 105 70 Z" fill="url(#' + id("F") + ')"' + k + '/>' +
    // nasser Glanz
    '<path d="M68 32 C70 23 75 16 83 12.6"' + weiss + ' stroke-width="1.5" opacity="0.35"/>' +
    '<path d="M105 15.4 C111 18.6 117 22 123 25.4"' + weiss + ' stroke-width="1.1" opacity="0.35"/>' +
    // Flecken
    '<g fill="#36424C" opacity="0.45"><path d="M68 52 c1.8-1.2 4.2-0.8 4 0.8 c-0.2 1.4-2.6 2-4 1.2 c-1-0.6-0.8-1.4 0-2z"/>' +
    '<path d="M73 61 c1.4-0.8 3.4-0.4 3.2 0.8 c-0.2 1-2 1.4-3 0.8 c-0.8-0.4-0.8-1.2-0.2-1.6z"/>' +
    '<path d="M66 41 c1-0.8 2.6-0.6 2.6 0.4 c0 0.8-1.4 1.4-2.2 1 c-0.8-0.3-0.9-1-0.4-1.4z"/>' +
    '<path d="M88 54 c1.2-0.8 3-0.6 3 0.4 c0 1-1.6 1.4-2.6 1 c-0.8-0.3-1-1-0.4-1.4z"/>' +
    '<path d="M82 20 c0.8-0.8 2.2-0.6 2.2 0.3 c0 0.8-1.2 1.2-1.9 0.9 c-0.6-0.3-0.7-0.8-0.3-1.2z"/></g>' +
    // Hautfalten am Hals
    '<path d="M95 50 C93 54 92.4 58 92.8 62 M91 46 C88.6 49 87.6 52.6 87.6 56"' + fein + ' stroke-width="0.7" opacity="0.4"/>' +
    // Schnauze: schräge Nasenlöcher, Mund, Barthaarpolster, helle Barthaare
    '<path d="M125 27.4 C126.2 28.2 127 29.4 127.2 30.8 M122.2 27.8 C123.4 28.8 124 30 124.2 31.4"' + fein + ' stroke-width="1"/>' +
    '<path d="M128 34.4 C123 36.6 116 37.4 109 38"' + fein + ' stroke-width="0.8" opacity="0.8"/>' +
    '<g fill="' + KANTE + '" opacity="0.45"><circle cx="116" cy="32.4" r="0.45"/><circle cx="118.4" cy="32.8" r="0.45"/>' +
    '<circle cx="117" cy="34.4" r="0.45"/><circle cx="119.6" cy="34.6" r="0.45"/><circle cx="114.6" cy="34.2" r="0.45"/></g>' +
    '<path d="M118 32.8 C122 32.4 127 32.8 133 34.4 M118.4 34.4 C122.6 35.4 127 37.4 131.6 40.8 M116.6 35.2 C119.6 37.4 122 40.4 124 44.4"' +
    ' fill="none" stroke="#E4E9EC" stroke-width="0.6" stroke-linecap="round"/>' +
    // Auge groß und dunkel, Ohröffnung
    '<ellipse cx="99" cy="21" rx="4.4" ry="3.6" fill="#2E3A44" opacity="0.35"/>' +
    '<ellipse cx="99" cy="21" rx="3" ry="2.6" fill="#10171E" transform="rotate(-10 99 21)"/>' +
    '<circle cx="98" cy="20.1" r="0.8" fill="#FFFFFF" opacity="0.9"/>' +
    '<ellipse cx="86" cy="25" rx="0.9" ry="0.8" fill="#2A3640" opacity="0.7"/>' +
    // Wasserlinie: Ringe um den Hals
    '<path d="M44 70.6 C50 68.4 58 68.8 64 70.4 M104 70.4 C109 68.6 115 68.8 120 70.8"' + weiss + ' stroke-width="1.4" opacity="0.85"/>' +
    '<ellipse cx="81" cy="71" rx="42" ry="5" fill="none" stroke="#FFFFFF" stroke-width="1" opacity="0.5"/>' +
    '<ellipse cx="81" cy="73" rx="58" ry="8" fill="none" stroke="#FFFFFF" stroke-width="0.8" opacity="0.28"/>' +
    '<path d="M60 70.6 C70 72.6 94 72.6 106 70.6"' + weiss + ' stroke-width="1.6" opacity="0.9"/>';
}

const FIGUREN = { a: maskottchen, b: flach, c: naturnah };
const ROBBE_FIGUR = "a";

function figurWahl() {
  const wunsch = new URLSearchParams(window.location.search).get("robbe");
  return FIGUREN[wunsch] ? wunsch : ROBBE_FIGUR;
}

let svgNummer = 0;
export function robbeSvg() {
  svgNummer += 1;
  return '<svg class="robbe-figur" viewBox="0 0 144 92" aria-hidden="true" focusable="false">' +
    FIGUREN[figurWahl()](svgNummer) + "</svg>";
}
