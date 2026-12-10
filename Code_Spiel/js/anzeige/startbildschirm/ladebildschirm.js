// ==========================================================
// LADEBILDSCHIRM
// ==========================================================

import { LADE_STATUS, LADEBILDSCHIRM, MEERESFAKTEN } from "../../daten/startbildschirm.js";
import { el, mischen } from "../../werkzeuge.js";

// ---------- Ladebildschirm ----------
// Ablauf: Name bestätigen → ladebildschirmStarten() → genau LADEBILDSCHIRM.gesamtDauer (8 s) lang
// Meeresfakten → danach startet das Spiel (Einführung).
//
// Eine Uhr (gesamtDauer, 8 s): startet einmal und wird NIE verlängert oder verkürzt. Sie steuert den
// Ladebalken und das Ende des Ladebildschirms. Der Fakt wechselt NICHT von selbst: Es bleibt beim ersten
// Fakt, bis Enter, Leertaste oder eine Maustaste den nächsten zeigt. Das Ende nach 8 s ändert sich dadurch nicht.
//
// Die Uhr läuft über setTimeout und Zeitstempel (performance.now), nicht über die Bildrate.
// requestAnimationFrame zeichnet nur den Ladebalken. So bleiben die 8 s auch bei ruckelnder
// Darstellung oder einem Tab im Hintergrund exakt (der Browser pausiert dort nur das Zeichnen).
//
// Alle Eingabe-Listener hängen an einem AbortController: Ein einziges abort() beim Beenden
// entfernt sie vollständig, damit nach dem Laden keine Listener (Memory Leaks, Geister-Skips) übrig bleiben.
//
// Zustand während des Ladens (lade):
//   aktiv        läuft der Ladebildschirm gerade?
//   startZeit    performance.now() beim Start; Ende = startZeit + gesamtDauer
//   fakt         der angezeigte Fakt
//   endeTimer    setTimeout-ID der Uhr
//   schleife     requestAnimationFrame-ID der Zeichenschleife
//   abbruch      AbortController der Eingabe-Listener
//   stapel       gemischte Fakten; gezogen wird von oben, leer → neu mischen.
//                So wiederholt sich kein Fakt, bevor alle einmal dran waren.
//   fertig       Rückruf, der genau einmal nach Ablauf der 8 s läuft
const lade = {
  aktiv: false,
  startZeit: 0,
  fakt: null,
  endeTimer: null, schleife: 0,
  abbruch: null,
  prozent: -1, phase: -1,
  stapel: [], fertig: null
};

// Anteil 0…1 der verstrichenen Gesamtzeit (für den Ladebalken)
function ladeGesamtFortschritt(verstrichen, einstellung) {
  const e = einstellung || LADEBILDSCHIRM;
  return Math.min(1, Math.max(0, verstrichen / e.gesamtDauer));
}

// Phase 0, 1 oder 2 der Gesamtzeit (je ein Drittel); bestimmt die Statuszeile unter dem Balken.
// Hängt nur an der Uhr, Überspringen ändert sie also nicht.
function ladePhase(verstrichen, einstellung) {
  const anzahl = LADE_STATUS.length;
  return Math.min(anzahl - 1, Math.floor(ladeGesamtFortschritt(verstrichen, einstellung) * anzahl));
}

// Zieht den nächsten Fakt vom gemischten Stapel. Ist der Stapel leer, wird neu gemischt.
// "ausser": dieser Fakt darf nicht direkt noch einmal kommen (Übergang zwischen zwei Mischungen).
function naechsterFakt(ausser, zufall) {
  if (!lade.stapel.length) {
    lade.stapel = MEERESFAKTEN.slice();
    mischen(lade.stapel, zufall || Math.random);
    const oben = lade.stapel.length - 1;
    if (ausser && lade.stapel.length > 1 && lade.stapel[oben] === ausser) {
      lade.stapel[oben] = lade.stapel[0];          // Doppelten nach unten tauschen
      lade.stapel[0] = ausser;
    }
  }
  return lade.stapel.pop();
}

// Öffnet den Ladebildschirm. fertig() läuft genau einmal, nach exakt gesamtDauer ms.
export function ladebildschirmStarten(fertig) {
  ladeAufraeumen();                                // falls noch ein alter Durchlauf hängt
  lade.fertig = fertig;
  lade.aktiv = true;
  lade.fakt = null;
  lade.prozent = -1;
  lade.phase = -1;

  el("startbildschirm").classList.add("laedt");    // Menü ausblenden, Hintergrund läuft weiter
  el("ladebildschirm").classList.remove("versteckt");
  el("ladeWeiter").disabled = false;

  lade.startZeit = performance.now();
  ladeListenerAnmelden();
  ladeNaechsterFakt();                             // Fakt 1: bleibt stehen, bis jemand weiterschaltet

  // Uhr: einmal gestellt, durch Überspringen nie verändert
  lade.endeTimer = setTimeout(ladebildschirmBeenden, LADEBILDSCHIRM.gesamtDauer);

  ladeZeichnen(lade.startZeit);
  el("ladeWeiter").focus();
  lade.schleife = requestAnimationFrame(ladeSchleife);
}

// Zeigt den nächsten Fakt (beim Start und beim Überspringen)
function ladeNaechsterFakt() {
  if (!lade.aktiv) return;
  lade.fakt = naechsterFakt(lade.fakt);
  ladeFaktZeigen(lade.fakt);
}

function ladeFaktZeigen(f) {
  const karte = el("ladeKarte");
  karte.classList.remove("fakt-ein");
  void karte.offsetWidth;                          // Einblendung neu starten
  el("ladeTitel").textContent = f.titel;
  el("ladeText").textContent = f.text;
  const quelle = el("ladeQuelle");
  quelle.textContent = f.quelle.name;
  quelle.href = f.quelle.url;
  quelle.title = f.quelle.url;                     // volle Adresse beim Überfahren
  karte.classList.add("fakt-ein");
}

// Zeichenschleife: rechnet nichts fort, sondern liest nur die Uhr ab
function ladeSchleife(zeit) {
  if (!lade.aktiv) return;
  ladeZeichnen(zeit);
  lade.schleife = requestAnimationFrame(ladeSchleife);
}

// Zeichnet Ladebalken, Prozentzahl und Statuszeile für den Zeitpunkt "jetzt"
function ladeZeichnen(jetzt) {
  const verstrichen = jetzt - lade.startZeit;
  const gesamt = ladeGesamtFortschritt(verstrichen);
  el("ladeFuellung").style.transform = "scaleX(" + gesamt.toFixed(4) + ")";

  const prozent = Math.round(gesamt * 100);
  if (prozent !== lade.prozent) {                  // Text und ARIA nur bei Änderung anfassen
    lade.prozent = prozent;
    el("ladeProzent").textContent = prozent + " %";
    el("ladeBalken").setAttribute("aria-valuenow", String(prozent));
  }
  const phase = ladePhase(verstrichen);
  if (phase !== lade.phase) {
    lade.phase = phase;
    el("ladeStatus").textContent = LADE_STATUS[phase];
  }
}

// Aktuellen Fakt überspringen: sofort der nächste Fakt.
// Die Uhr bleibt unberührt, das Ende nach 8 s verschiebt sich also nicht.
function ladeUeberspringen() {
  if (!lade.aktiv) return;
  ladeNaechsterFakt();
}

// Nach Ablauf der Uhr: Balken auf 100 %, alles abbauen, dann das Spiel starten
function ladebildschirmBeenden() {
  if (!lade.aktiv) return;
  ladeZeichnen(lade.startZeit + LADEBILDSCHIRM.gesamtDauer);   // sichtbar voll, auch wenn ein Bild fehlte
  el("ladeStatus").textContent = "Bereit!";
  ladeAufraeumen();
  el("ladebildschirm").classList.add("versteckt");
  el("startbildschirm").classList.remove("laedt");
  const fertig = lade.fertig;
  lade.fertig = null;
  if (fertig) fertig();
}

// Gibt alles frei, was der Ladebildschirm belegt: die Uhr, die Zeichenschleife und
// sämtliche Eingabe-Listener. Mehrfacher Aufruf ist unschädlich.
function ladeAufraeumen() {
  lade.aktiv = false;
  clearTimeout(lade.endeTimer);
  cancelAnimationFrame(lade.schleife);
  lade.endeTimer = null;
  lade.schleife = 0;
  if (lade.abbruch) {
    lade.abbruch.abort();                          // entfernt alle Listener aus ladeListenerAnmelden
    lade.abbruch = null;
  }
}

// Meldet die Eingaben an, die einen Fakt überspringen. Nur solange der Ladebildschirm läuft.
//   Enter / Leertaste        keydown auf document
//   linke Maustaste, Tippen  click
//   mittlere Maustaste       auxclick (mousedown verhindert vorher das Auto-Scrollen)
//   rechte Maustaste         contextmenu (das Browsermenü wird unterdrückt)
function ladeListenerAnmelden() {
  lade.abbruch = new AbortController();
  const optionen = { signal: lade.abbruch.signal };
  const flaeche = el("ladebildschirm");
  document.addEventListener("keydown", ladeTaste, optionen);
  flaeche.addEventListener("click", ladeKlick, optionen);
  flaeche.addEventListener("auxclick", ladeKlick, optionen);
  flaeche.addEventListener("mousedown", ladeMittelklickVorbereiten, optionen);
  flaeche.addEventListener("contextmenu", ladeKlick, optionen);
}

// Klick mit einer Maustaste irgendwo auf den Ladebildschirm (auch auf „Weiter“) überspringt den Fakt.
// Ausnahmen: Der Quellenlink soll sich normal öffnen, und wer Text markiert, will nicht weiter.
function ladeKlick(ereignis) {
  if (ereignis.target.closest && ereignis.target.closest("a")) return;
  // Rechtsklick kommt als contextmenu; das zusätzliche auxclick der rechten Taste ignorieren,
  // sonst würde ein Rechtsklick zwei Fakten überspringen
  if (ereignis.type === "auxclick" && ereignis.button !== 1) return;
  if (ereignis.type === "contextmenu") ereignis.preventDefault();
  else if (window.getSelection && String(window.getSelection()) !== "") return;
  ladeUeberspringen();
}

// Mittlere Maustaste: Auto-Scrollen des Browsers verhindern, damit der Klick als auxclick ankommt
function ladeMittelklickVorbereiten(ereignis) {
  if (ereignis.button === 1 && !(ereignis.target.closest && ereignis.target.closest("a"))) {
    ereignis.preventDefault();
  }
}

// Leertaste oder Enter überspringen den Fakt.
// Liegt der Fokus auf einem Knopf oder Link, löst der Browser bei Leertaste/Enter selbst einen
// Klick aus; dann hier nichts tun, sonst würde doppelt übersprungen.
// defaultPrevented: Das Enter aus der Namenseingabe startet das Laden und darf nicht gleich überspringen.
// repeat: Gedrückt gehaltene Tasten zählen nur einmal.
function ladeTaste(ereignis) {
  if (!lade.aktiv || ereignis.defaultPrevented || ereignis.repeat) return;
  const taste = ereignis.key;
  if (taste !== " " && taste !== "Enter") return;
  const ziel = ereignis.target;
  if (ziel.closest && ziel.closest("button, a")) return;
  ereignis.preventDefault();
  ladeUeberspringen();
}
