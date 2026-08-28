// IronLog — данные карточек для шеринга (этап 6)
//
// Чистые функции: собирают спецификации карточек из истории. Рисует их
// canvas-рендерер в share.js — здесь только данные, поэтому всё тестируемо.
//
// Спецификация карточки:
//   { id, title, accent, big, bigUnit, subtitle, rows:[{label,value}], footer }

function _fmtInt(n) { return Math.round(n || 0).toLocaleString("ru-RU"); }

// Лучшая серия за всю историю (макс. подряд идущих дней с тренировкой).
function _bestStreak(workouts) {
  const days = [...new Set((workouts || []).map(w => new Date(w.date).setHours(0, 0, 0, 0)))].sort((a, b) => a - b);
  if (!days.length) return 0;
  let best = 1, run = 1;
  for (let i = 1; i < days.length; i++) {
    if (days[i] - days[i - 1] === 86400000) { run++; if (run > best) best = run; }
    else run = 1;
  }
  return best;
}

function _bestMonth(workouts) {
  const by = {};
  (workouts || []).forEach(w => {
    const d = new Date(w.date), k = d.getFullYear() + "-" + d.getMonth();
    by[k] = (by[k] || 0) + volOf(w);
  });
  let bestK = null, bestV = 0;
  Object.keys(by).forEach(k => { if (by[k] > bestV) { bestV = by[k]; bestK = k; } });
  if (!bestK || bestV <= 0) return null;
  const p = bestK.split("-"), y = +p[0], m = +p[1];
  return { volume: bestV, name: new Date(y, m, 1).toLocaleDateString("ru-RU", { month: "long", year: "numeric" }) };
}

function _topExercises(workouts, n) {
  const by = {};
  (workouts || []).forEach(w => (w.exercises || []).forEach(ex => {
    let v = 0; (ex.sets || []).forEach(s => v += (s.w || 0) * (s.r || 0));
    if (v > 0) by[ex.name] = (by[ex.name] || 0) + v;
  }));
  return Object.keys(by).map(k => [k, by[k]]).sort((a, b) => b[1] - a[1]).slice(0, n || 5);
}

function _topPRs(workouts, n) {
  const prs = analysis.prs(workouts);
  return Object.keys(prs).map(k => [k, prs[k]]).filter(e => e[1].w > 0)
    .sort((a, b) => b[1].e1rm - a[1].e1rm).slice(0, n || 5)
    .map(e => ({ name: e[0], w: e[1].w, r: e[1].wReps }));
}

function _muscleFocus(workouts, n) {
  const wk = muscleWeeklySets(workouts, 28);
  return Object.keys(wk).map(k => [k, wk[k]]).filter(e => e[1] > 0)
    .sort((a, b) => b[1] - a[1]).slice(0, n || 5)
    .map(e => ({ m: e[0], sets: Math.round(e[1] * 10) / 10 }));
}

// Все доступные карточки для текущей истории. Пустые срезы пропускаются.
function shareCards(workouts, settings) {
  const ws = workouts || [];
  if (!ws.length) return [];
  const unit = (settings && settings.unit) || "кг";
  const s = analysis.summary(ws);
  const out = [];

  out.push({
    id: "summary", title: "Мой прогресс", accent: GC["Грудь"],
    big: _fmtInt(s.workouts), bigUnit: "тренировок",
    subtitle: s.firstDate ? "с " + fmtDateShort(s.firstDate) : "",
    rows: [
      { label: "Подходов", value: _fmtInt(s.sets) },
      { label: "Объём", value: _fmtInt(s.vol) + " " + unit },
      { label: "Упражнений", value: _fmtInt(s.exercises) },
      { label: "Время в зале", value: fmtDur(s.duration) }
    ]
  });

  const cur = calcStreak(ws), best = _bestStreak(ws);
  if (best > 0) out.push({
    id: "streak", title: "Серия тренировок", accent: GC["Плечи"],
    big: _fmtInt(cur), bigUnit: "дней подряд",
    subtitle: cur > 0 ? "Не прерывай!" : "Серия прервана",
    rows: [
      { label: "Лучшая серия", value: _fmtInt(best) + " дн" },
      { label: "Всего тренировок", value: _fmtInt(s.workouts) }
    ]
  });

  const te = _topExercises(ws, 5);
  if (te.length) out.push({
    id: "top", title: "Топ упражнения", accent: GC["Спина"],
    big: _fmtInt(te[0][1]), bigUnit: unit,
    subtitle: te[0][0],
    rows: te.map(e => ({ label: e[0], value: _fmtInt(e[1]) + " " + unit }))
  });

  const pr = _topPRs(ws, 5);
  if (pr.length) out.push({
    id: "pr", title: "Личные рекорды", accent: GC["Ноги"],
    big: _fmtInt(pr[0].w), bigUnit: unit,
    subtitle: pr[0].name,
    rows: pr.map(p => ({ label: p.name, value: p.w + " " + unit + (p.r ? " × " + p.r : "") }))
  });

  const mf = _muscleFocus(ws, 5);
  if (mf.length) out.push({
    id: "muscle", title: "Фокус по мышцам", accent: GC["Руки"],
    big: String(mf[0].sets), bigUnit: "подх/нед",
    subtitle: mf[0].m,
    rows: mf.map(x => ({ label: x.m, value: x.sets + " подх/нед" }))
  });

  const bm = _bestMonth(ws);
  if (bm) out.push({
    id: "month", title: "Лучший месяц", accent: GC["Кор"],
    big: _fmtInt(bm.volume), bigUnit: unit,
    subtitle: bm.name,
    rows: [{ label: "Объём за месяц", value: _fmtInt(bm.volume) + " " + unit }]
  });

  return out;
}
