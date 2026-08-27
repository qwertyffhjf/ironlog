// IronLog — фидбек по подходам (этап 5)
//
// Чистые функции над текущей сессией и историей. Четыре среза:
//   sessionGoal    — цель сессии по распределению зон повторов
//   expectedReps   — ожидаемые повторы с поправкой на усталость
//   setCommentary  — оценка подхода: в цель / недобор / пора добавить вес
//   progressionHint — когда поднимать рабочий вес (двойная прогрессия)
//
// Опирается на est1RM (analysis/core), exByName (const), CARDIO_EX (muscles).

// -------------------------------------------------------------- цель сессии

// Зона повторов: сила 1–5, гипертрофия 6–12, выносливость 13+.
function repZone(r) { return r <= 5 ? "strength" : r <= 12 ? "hypertrophy" : "endurance"; }

const GOAL_UI = {
  strength:    { label: "Сила",         color: "#4488ff", icon: "🏋" },
  hypertrophy: { label: "Гипертрофия",  color: "#44ff88", icon: "💪" },
  endurance:   { label: "Выносливость", color: "#ff8c00", icon: "🔥" },
  mixed:       { label: "Смешанная",    color: "#cc88ff", icon: "🎯" }
};

// Цель сессии по распределению рабочих подходов. Ведущая зона — если её
// доля ≥ 50% и она строго больше остальных; иначе смешанная.
function sessionGoal(draft) {
  const counts = { strength: 0, hypertrophy: 0, endurance: 0 };
  let total = 0;
  ((draft && draft.exercises) || []).forEach(ex => (ex.sets || []).forEach(s => {
    if ((s.r || 0) > 0) { counts[repZone(s.r)]++; total++; }
  }));
  if (!total) return null;
  const sorted = Object.keys(counts).sort((a, b) => counts[b] - counts[a]);
  const top = sorted[0];
  const zone = (counts[top] / total >= 0.5 && counts[top] > counts[sorted[1]]) ? top : "mixed";
  return Object.assign({ zone, counts, total }, GOAL_UI[zone]);
}

// ------------------------------------------------------- ожидаемые повторы

const FATIGUE_PER_SET = 0.035; // спад эффективного 1ПМ на каждый следующий подход

// Число повторов, дающее целевой 1ПМ при данном весе (перебор по 1..30).
function _repsAt(weight, targetE1RM) {
  if (weight <= 0 || targetE1RM <= 0) return 0;
  if (weight >= targetE1RM) return 1;
  let best = 1, bestD = Infinity;
  for (let r = 1; r <= 30; r++) {
    const d = Math.abs(est1RM(weight, r) - targetE1RM);
    if (d < bestD) { bestD = d; best = r; }
  }
  return best;
}

// Ожидаемые повторы на подходе setIndex (0 — первый) при весе weight,
// с поправкой на усталость относительно опорного подхода refSet {w,r}.
// Пример: первый подход 80×10 → на четвёртом (setIndex 3) ждём ~80×7.
function expectedReps(refSet, weight, setIndex) {
  if (!refSet || !refSet.w || !refSet.r) return null;
  const w = weight || refSet.w;
  const refE1 = est1RM(refSet.w, refSet.r);
  const eff = refE1 * (1 - FATIGUE_PER_SET * Math.max(0, setIndex || 0));
  const reps = _repsAt(w, eff);
  return { reps, low: Math.max(1, reps - 1), high: reps + 1 };
}

// -------------------------------------------------------- оценка подхода

const SET_UI = {
  up:    { color: "#e8ff47", label: "+ вес" },
  ok:    { color: "#44ff88", label: "в цель" },
  under: { color: "#ff8c00", label: "недобор" }
};

// Оценка одного подхода. С планом (planReps) цель постоянна на все подходы;
// без плана — усталостная модель относительно первого подхода сессии.
//   ctx: { weight, reps, setIndex, refSet, planReps }
function setCommentary(ctx) {
  const reps = ctx.reps || 0;
  if (reps <= 0) return null;
  let target = null;
  if (ctx.planReps) target = ctx.planReps;
  else if (ctx.refSet) {
    const e = expectedReps(ctx.refSet, ctx.weight, ctx.setIndex || 0);
    target = e ? e.reps : null;
  }
  if (!target) return null;
  const diff = reps - target;
  const status = diff >= 2 ? "up" : diff <= -2 ? "under" : "ok";
  return Object.assign({ status, target }, SET_UI[status]);
}

// ------------------------------------------------------- прогрессия веса

// Шаг прибавки: штанга 2.5, остальное 2.
function progIncrement(name) {
  return (exByName[name] && exByName[name].e) === "Штанга" ? 2.5 : 2;
}

// Подсказка «пора поднять вес» по последней завершённой сессии упражнения.
// Двойная прогрессия: если на рабочем весе ≥2 подходов достигли целевых
// повторов — предложить прибавку. Без плана цель — верх гипертрофии (12).
function progressionHint(lastSets, plan, name) {
  if (CARDIO_EX.has(name)) return null;
  const sets = (lastSets || []).filter(s => (s.r || 0) > 0);
  if (sets.length < 2) return null;
  const target = (plan && plan.reps) || 12;
  const topW = Math.max.apply(null, sets.map(s => s.w || 0));
  if (topW <= 0) return null;
  const topSets = sets.filter(s => (s.w || 0) === topW);
  if (topSets.length < 2 || !topSets.every(s => s.r >= target)) return null;
  const add = progIncrement(name);
  return { fromW: topW, toW: topW + add, add, target };
}
