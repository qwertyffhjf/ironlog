// IronLog — баланс силы и риск травмы (этап 4)
//
// Чистые функции. Два среза:
//   strengthRatios — соотношения силы между парными движениями; перекос → предупреждение
//   acwr           — острая недельная нагрузка к хронической; резкий скачок → риск травмы
//
// Опирается на analysis.prs (лучшая оценка 1ПМ на упражнение) и DAY_MS из core.

// Лучшая оценка 1ПМ среди упражнения и его альтернатив.
function _bestE1RM(prs, names) {
  let e1rm = 0, from = null;
  names.forEach(n => {
    const p = prs[n];
    if (p && p.e1rm > e1rm) { e1rm = p.e1rm; from = n; }
  });
  return { e1rm, from };
}

// Реестр соотношений. ratio = A / B, здоровая полоса [lo, hi].
// ratio < lo → отстаёт A (доминирует B); ratio > hi → отстаёт B.
const STRENGTH_RATIOS = [
  {
    id: "push-pull",
    label: "Жим / Тяга",
    a: ["Жим лёжа", "Жим гантелей лёжа", "Жим под углом"],
    b: ["Тяга штанги в наклоне", "Тяга гантели", "Тяга нижнего блока"],
    lo: 0.85, hi: 1.25,
    lowMsg: "Горизонтальный жим отстаёт от тяги — добавь работы на грудь и трицепс.",
    highMsg: "Тяга отстаёт от жима — добавь горизонтальных тяг на спину."
  },
  {
    id: "squat-dead",
    label: "Становая / Присед",
    a: ["Становая тяга", "Румынская тяга"],
    b: ["Приседания", "Жим ногами"],
    lo: 1.05, hi: 1.5,
    lowMsg: "Становая отстаёт от приседа — слаба задняя цепь (ягодичные, бицепс бедра).",
    highMsg: "Присед отстаёт от становой — добавь работы на квадрицепс."
  },
  {
    id: "bench-ohp",
    label: "Жим лёжа / Жим стоя",
    a: ["Жим лёжа", "Жим гантелей лёжа"],
    b: ["Жим штанги стоя", "Жим гантелей стоя", "Жим Арнольда"],
    lo: 1.3, hi: 1.9,
    lowMsg: "Жим лёжа подозрительно близок к жиму стоя — проверь технику или добавь работы на грудь.",
    highMsg: "Жим стоя отстаёт — добавь вертикальных жимов на плечи."
  }
];

// Соотношения силы там, где есть данные на обе стороны. Где нет — молчим.
function strengthRatios(workouts) {
  const prs = analysis.prs(workouts);
  const out = [];
  STRENGTH_RATIOS.forEach(r => {
    const A = _bestE1RM(prs, r.a);
    const B = _bestE1RM(prs, r.b);
    if (!A.e1rm || !B.e1rm) return;
    const ratio = A.e1rm / B.e1rm;
    let status, msg;
    if (ratio < r.lo) { status = "low"; msg = r.lowMsg; }
    else if (ratio > r.hi) { status = "high"; msg = r.highMsg; }
    else { status = "ok"; msg = "В балансе."; }
    out.push({
      id: r.id, label: r.label,
      aName: A.from, bName: B.from,
      aE1RM: Math.round(A.e1rm), bE1RM: Math.round(B.e1rm),
      ratio: Math.round(ratio * 100) / 100,
      lo: r.lo, hi: r.hi, status, msg
    });
  });
  return out;
}

// ----------------------------------------------------------------- ACWR

// Тоннаж (вес×повторы рабочих подходов) в окне [since, until).
function _volumeBetween(workouts, since, until) {
  let v = 0;
  (workouts || []).forEach(wk => {
    if (wk.date < since || wk.date >= until) return;
    (wk.exercises || []).forEach(ex => (ex.sets || []).forEach(s => {
      if ((s.r || 0) > 0) v += (s.w || 0) * (s.r || 0);
    }));
  });
  return v;
}

// Acute:Chronic Workload Ratio — острая нагрузка (7 дней) к хронической
// (среднее недельное за 28 дней). Классический безопасный коридор 0.8–1.3.
//   opts: { now }
function acwr(workouts, opts) {
  const o = opts || {};
  const now = o.now || Date.now();
  const acute = _volumeBetween(workouts, now - 7 * DAY_MS, now + 1);
  const chronic = _volumeBetween(workouts, now - 28 * DAY_MS, now + 1) / 4;
  if (chronic <= 0) return { status: "nodata", ratio: 0, acute: Math.round(acute), chronic: 0 };
  const ratio = acute / chronic;
  let status;
  if (ratio < 0.8) status = "low";
  else if (ratio <= 1.3) status = "ok";
  else if (ratio <= 1.5) status = "warn";
  else status = "high";
  return { status, ratio: Math.round(ratio * 100) / 100, acute: Math.round(acute), chronic: Math.round(chronic) };
}

const ACWR_UI = {
  nodata: { color: "#666666", label: "мало данных" },
  low:    { color: "#4488ff", label: "низкая нагрузка" },
  ok:     { color: "#44ff88", label: "оптимально" },
  warn:   { color: "#ff8c00", label: "повышенная" },
  high:   { color: "#ff4444", label: "резкий скачок" }
};

const ACWR_ADVICE = {
  low:  "Нагрузка ниже привычной — можно добавить объём, либо это плановая разгрузка.",
  ok:   "Нагрузка в безопасном коридоре — так и держи.",
  warn: "Объём заметно выше среднего — придержи прибавки ещё неделю.",
  high: "Резкий скачок объёма — частая причина травм. Сбавь на неделю и наращивай плавно."
};
