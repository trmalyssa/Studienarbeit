// ==========================================================
// QUIZ: Fragen auswählen und Antworten werten
// ==========================================================

import { FRAGEN, INFOPUNKTE } from "../daten/wissen.js";

// ---------- Quiz ----------
// Runde 1 fragt die Pflicht-Infopunkte ab, danach gibt es höchstens eine Frage pro Runde:
// eine Frage, die zählt, hat Vorrang vor einer Bonusfrage.
export function quizFuerRunde(runde) {
  const fragen = FRAGEN.filter(function (f) { return f.runde === runde; });
  if (runde === 1) return fragen;
  const zaehlt = fragen.filter(function (f) { return f.art !== "vorab"; });
  return (zaehlt.length ? zaehlt : fragen).slice(0, 1);
}

// Abschlussquiz: eine Frage zu jedem freiwilligen Infopunkt mit Bezug zum Spiel (ab Runde 2, ohne Bonuswissen)
export function abschlussFragen() {
  return INFOPUNKTE.filter(function (p) { return p.frage && !p.bonus; }).map(function (p) {
    return Object.assign({ id: "ip_" + p.id, art: "infopunkt", quelle: p.quelle }, p.frage);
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
