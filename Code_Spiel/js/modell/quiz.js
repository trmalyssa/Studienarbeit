// ==========================================================
// QUIZ: Fragen auswählen und Antworten werten
// ==========================================================

import { FLUGHAFEN_AKTIV } from "../daten/regeln.js";
import { FRAGEN, INFOPUNKTE } from "../daten/wissen.js";

// ---------- Quiz ----------
// Fragen mit flughafen: true gibt es nur, wenn der Flughafen im Spiel ist
export function quizFuerRunde(runde) {
  return FRAGEN.filter(function (f) { return f.runde === runde && (FLUGHAFEN_AKTIV || !f.flughafen); });
}

// Abschlussquiz: eine Frage zu jedem freiwilligen Infopunkt mit Bezug zum Spiel (ab Runde 2, ohne Bonuswissen)
export function abschlussFragen() {
  return INFOPUNKTE.filter(function (p) { return p.frage && !p.bonus; }).map(function (p) {
    return Object.assign({ id: "ip_" + p.id, art: "infopunkt", infopunkt: p.id, quelle: p.quelle }, p.frage);
  });
}

// Bonusfragen (art "vorab") kann man nur raten; sie zählen getrennt und nicht in den Wissensscore
export function quizAntwortWerten(z, frage, index) {
  const ok = index === frage.richtig;
  const bonus = frage.art === "vorab";
  if (bonus) {
    z.quiz.bonusGestellt += 1;
    if (ok) z.quiz.bonusRichtig += 1;
  } else {
    z.quiz.gestellt += 1;
    if (ok) z.quiz.richtig += 1;
  }
  z.quiz.ergebnisse.push({ id: frage.id, richtig: ok, bonus: bonus });
  return ok;
}
