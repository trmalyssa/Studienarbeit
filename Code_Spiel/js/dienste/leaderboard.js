// ==========================================================
// LEADERBOARD
// ==========================================================

import { popupOeffnen } from "../anzeige/popups/popup.js";
import { RUNDEN } from "../daten/regeln.js";
import { endScore, gesamtScore, wissensScore, zielAuswertung } from "../modell/bewertung.js";
import { spielerName, zustand } from "../modell/zustand.js";
import { el, elementBauen, zahl } from "../werkzeuge.js";

// Online-Tabelle (Supabase). Beide Werte leer lassen = nur lokale Tabelle in diesem Browser.
// Tabelle in Supabase anlegen (SQL-Editor):
//   create table leaderboard (
//     id bigint generated always as identity primary key,
//     erstellt timestamptz default now(),
//     name text, score numeric, nachhaltigkeit numeric, wissen numeric,
//     ziel_erreicht boolean, runden int,
//     meeresgesundheit int, artenvielfalt int, wirtschaft int, tourismus int, akzeptanz int,
//     strandmuell int, eintrag_strand numeric, eintrag_meer numeric, eintrag_land numeric, budget int
//   );
//   alter table leaderboard enable row level security;
//   create policy "lesen"    on leaderboard for select using (true);
//   create policy "eintragen" on leaderboard for insert with check (true);
// Eine bestehende Tabelle erweitern:
//   alter table leaderboard add column nachhaltigkeit numeric, add column wissen numeric;
const SUPABASE_URL = "";   // z. B. "https://abcdefgh.supabase.co"
const SUPABASE_KEY = "";   // Schlüssel "anon public" aus den Supabase-Projekteinstellungen
const SUPABASE_TABELLE = "leaderboard";
const LOKAL_SCHLUESSEL = "oceanBalanceLeaderboardV4";   // V4: neue Bewertung, alte Einträge sind nicht vergleichbar

function onlineAktiv() {
  return SUPABASE_URL !== "" && SUPABASE_KEY !== "";
}

function supabaseAnfrage(pfad, optionen) {
  optionen = optionen || {};
  optionen.headers = Object.assign({
    apikey: SUPABASE_KEY,
    Authorization: "Bearer " + SUPABASE_KEY,
    "Content-Type": "application/json"
  }, optionen.headers || {});
  return fetch(SUPABASE_URL.replace(/\/$/, "") + "/rest/v1/" + pfad, optionen).then(function (antwort) {
    if (!antwort.ok) throw new Error("HTTP " + antwort.status);
    return antwort;
  });
}

// Endwerte des Spiels (Namen der Felder = Spaltennamen der Tabelle)
function spielstandEintrag() {
  const z = zustand;
  const ende = z.verlauf[z.verlauf.length - 1];
  return {
    name: spielerName,
    score: endScore(z),
    nachhaltigkeit: gesamtScore(z),
    wissen: wissensScore(z),
    ziel_erreicht: zielAuswertung(z).erreicht,
    runden: ende.runde,
    meeresgesundheit: ende.meeresgesundheit,
    artenvielfalt: ende.artenvielfalt,
    wirtschaft: ende.wirtschaft,
    tourismus: ende.tourismus,
    akzeptanz: ende.akzeptanz,
    strandmuell: ende.strandmuell,
    eintrag_strand: z.eintrag.strand,
    eintrag_meer: z.eintrag.meer,
    eintrag_land: z.eintrag.land,
    budget: ende.budget
  };
}

function lokaleEintraege() {
  try {
    return JSON.parse(localStorage.getItem(LOKAL_SCHLUESSEL)) || [];
  } catch (fehler) {
    return [];
  }
}

function lokalSpeichern(eintrag) {
  try {
    const liste = lokaleEintraege();
    liste.push(eintrag);
    localStorage.setItem(LOKAL_SCHLUESSEL, JSON.stringify(liste));
  } catch (fehler) {
    // Speichern nicht möglich (z. B. privater Modus): Spiel läuft trotzdem weiter
  }
}

export function spielstandSpeichern() {
  const eintrag = spielstandEintrag();
  if (!onlineAktiv()) {
    lokalSpeichern(eintrag);
    return Promise.resolve();
  }
  return supabaseAnfrage(SUPABASE_TABELLE, {
    method: "POST",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify(eintrag)
  }).catch(function () {
    lokalSpeichern(eintrag);
  });
}

function eintraegeLaden() {
  if (!onlineAktiv()) {
    return Promise.resolve({
      eintraege: lokaleEintraege(),
      hinweis: "Es werden nur Spielstände aus diesem Browser angezeigt."
    });
  }
  return supabaseAnfrage(SUPABASE_TABELLE + "?select=*&order=ziel_erreicht.desc,score.desc&limit=100")
    .then(function (antwort) { return antwort.json(); })
    .then(function (liste) { return { eintraege: liste, hinweis: "" }; })
    .catch(function () {
      return {
        eintraege: lokaleEintraege(),
        hinweis: "Die Online-Tabelle ist nicht erreichbar. Angezeigt werden die Spielstände aus diesem Browser."
      };
    });
}

function optionalZahl(wert) {
  return wert === null || wert === undefined ? "–" : zahl(wert, 1);
}

const LEADERBOARD_SPALTEN = [
  { titel: "Name",             klasse: "spalte-name", wert: function (e) { return e.name; } },
  { titel: "Endergebnis",      klasse: "spalte-score", wert: function (e) { return optionalZahl(e.score); } },
  { titel: "Nachhaltigkeit",   wert: function (e) { return optionalZahl(e.nachhaltigkeit); } },
  { titel: "Wissen",           wert: function (e) { return optionalZahl(e.wissen); } },
  { titel: "Ziel erreicht",    wert: function (e) { return e.ziel_erreicht ? "ja" : "nein"; } },
  { titel: "Meeresgesundheit", wert: function (e) { return e.meeresgesundheit + " %"; } },
  { titel: "Artenvielfalt",    wert: function (e) { return e.artenvielfalt + " %"; } },
  { titel: "Wirtschaft",       wert: function (e) { return e.wirtschaft + " %"; } },
  { titel: "Tourismus",        wert: function (e) { return e.tourismus + " %"; } },
  { titel: "Akzeptanz",        wert: function (e) { return e.akzeptanz + " %"; } },
  { titel: "Strandmüll",       wert: function (e) { return e.strandmuell; } },
  { titel: "Eintrag Strand",   wert: function (e) { return zahl(e.eintrag_strand, 1); } },
  { titel: "Eintrag Meer",     wert: function (e) { return zahl(e.eintrag_meer, 1); } },
  { titel: "Eintrag Land",     wert: function (e) { return zahl(e.eintrag_land, 1); } }
];

// Sortierung: erst „Nachhaltigkeitsziel erreicht“, dann Endergebnis
function leaderboardTabelleBauen(eintraege) {
  const sortiert = eintraege.slice().sort(function (a, b) {
    if (Boolean(a.ziel_erreicht) !== Boolean(b.ziel_erreicht)) return a.ziel_erreicht ? -1 : 1;
    return Number(b.score) - Number(a.score);
  });

  const tabelle = elementBauen("table", "leaderboard-tabelle");
  const kopf = document.createElement("tr");
  kopf.appendChild(elementBauen("th", "", "Platz"));
  LEADERBOARD_SPALTEN.forEach(function (s) { kopf.appendChild(elementBauen("th", s.klasse || "", s.titel)); });
  const thead = document.createElement("thead");
  thead.appendChild(kopf);
  tabelle.appendChild(thead);

  const tbody = document.createElement("tbody");
  sortiert.forEach(function (eintrag, index) {
    const zeile = document.createElement("tr");
    if (eintrag.ziel_erreicht) zeile.className = "zeile-erreicht";
    zeile.appendChild(elementBauen("td", "", String(index + 1)));
    LEADERBOARD_SPALTEN.forEach(function (s) {
      zeile.appendChild(elementBauen("td", s.klasse || "", String(s.wert(eintrag))));
    });
    tbody.appendChild(zeile);
  });
  tabelle.appendChild(tbody);
  return tabelle;
}

export function leaderboardOeffnen() {
  const status = el("leaderboardStatus");
  const rahmen = el("leaderboardTabelle");
  status.textContent = "Spielstände werden geladen.";
  rahmen.textContent = "";
  popupOeffnen("popupLeaderboard");

  eintraegeLaden().then(function (ergebnis) {
    let text = ergebnis.hinweis;
    if (ergebnis.eintraege.length === 0) {
      text = (text ? text + " " : "") + "Noch keine Spielstände. Spiele eine Partie bis Runde " + RUNDEN + ", um hier zu erscheinen.";
    } else {
      rahmen.appendChild(leaderboardTabelleBauen(ergebnis.eintraege));
    }
    status.textContent = text;
  });
}
