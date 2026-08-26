// IronLog — тренды и плато
//
// Главный принцип: любой вывод идёт с уровнем уверенности и коротким
// обоснованием. Без этого на трёх тренировках приложение начнёт кричать
// «ПЛАТО!», и пользователь перестанет верить любым подсказкам.

const TREND = {
  NEW:        "NEW",         // мало данных
  OVERLOAD:   "OVERLOAD",    // прогрессия идёт
  STAGNANT:   "STAGNANT",    // топчется, но недолго
  PLATEAU:    "PLATEAU",     // застой достаточно давно
  REGRESSION: "REGRESSION",  // откат
  STALE:      "STALE"        // давно не делал
};

const TREND_UI = {
  NEW:        { label: "Новое",     color: "#4488ff", icon: "🌱" },
  OVERLOAD:   { label: "Прогресс",  color: "#44ff88", icon: "📈" },
  STAGNANT:   { label: "Топчется",  color: "#ff8c00", icon: "➖" },
  PLATEAU:    { label: "Плато",     color: "#ff8c00", icon: "⏸" },
  REGRESSION: { label: "Откат",     color: "#ff4444", icon: "📉" },
  STALE:      { label: "Заброшено", color: "#666",    icon: "💤" }
};

const TREND_CFG = {
  minSessions: 3,      // меньше — считаем, что данных нет
  window: 8,           // сколько последних сессий берём
  windowDays: 120,     // и не глубже этого срока
  growPct: 2,          // рост за 30 дней, с которого это прогресс, %
  dropPct: -3,         // падение, с которого это откат, %
  plateauDays: 21,     // застой дольше этого — уже плато, а не «топчется»
  plateauSessions: 4,
  staleDays: 45        // не делал дольше — упражнение заброшено
};

// Линейная регрессия. x — дни, y — метрика. Возвращает наклон и R².
function linFit(pts) {
  const n = pts.length;
  if (n < 2) return { slope: 0, intercept: pts[0] ? pts[0].y : 0, r2: 0 };
  let sx = 0, sy = 0;
  for (const p of pts) { sx += p.x; sy += p.y; }
  const mx = sx / n, my = sy / n;
  let num = 0, den = 0;
  for (const p of pts) { num += (p.x - mx) * (p.y - my); den += (p.x - mx) * (p.x - mx); }
  const slope = den === 0 ? 0 : num / den;
  const intercept = my - slope * mx;
  let ssRes = 0, ssTot = 0;
  for (const p of pts) {
    const pred = slope * p.x + intercept;
    ssRes += (p.y - pred) * (p.y - pred);
    ssTot += (p.y - my) * (p.y - my);
  }
  const r2 = ssTot === 0 ? 0 : Math.max(0, 1 - ssRes / ssTot);
  return { slope, intercept, r2, mean: my };
}

// «1 сессия», «4 сессии», «8 сессий»
function nSess(n) {
  const t = n % 10, h = n % 100;
  if (h >= 11 && h <= 14) return n + " сессий";
  if (t === 1) return n + " сессия";
  if (t >= 2 && t <= 4) return n + " сессии";
  return n + " сессий";
}

function pct(n, digits) {
  const d = digits === undefined ? 1 : digits;
  return (n >= 0 ? "+" : "") + n.toFixed(d) + "%";
}

// Тренд по одному упражнению.
// sessions — из exerciseSessions(), по возрастанию даты.
function exerciseTrend(sessions, now) {
  const T0 = now || Date.now();
  const all = (sessions || []).filter(s => !s.cardio && s.best1RM > 0);

  if (!all.length) {
    return { status: TREND.NEW, confidence: 0, evidence: "Нет силовых данных.", samples: 0 };
  }

  const last = all[all.length - 1];
  const daysSinceLast = Math.round((T0 - last.date) / DAY_MS);

  if (all.length < TREND_CFG.minSessions) {
    const left = TREND_CFG.minSessions - all.length;
    return {
      status: TREND.NEW,
      confidence: 0.2,
      evidence: `Пока ${nSess(all.length)}. Нужно ещё ${left}, чтобы судить о тренде.`,
      samples: all.length,
      daysSinceLast
    };
  }

  if (daysSinceLast > TREND_CFG.staleDays) {
    return {
      status: TREND.STALE,
      confidence: 0.9,
      evidence: `Последний раз ${daysSinceLast} дней назад. Тренд устарел.`,
      samples: all.length,
      daysSinceLast
    };
  }

  // окно: последние N сессий, но не глубже windowDays
  const cutoff = T0 - TREND_CFG.windowDays * DAY_MS;
  let win = all.filter(s => s.date >= cutoff);
  if (win.length < TREND_CFG.minSessions) win = all.slice(-TREND_CFG.minSessions);
  win = win.slice(-TREND_CFG.window);

  const t0 = win[0].date;
  const pts = win.map(s => ({ x: (s.date - t0) / DAY_MS, y: s.best1RM }));
  const fit = linFit(pts);
  const spanDays = Math.max(1, Math.round((win[win.length - 1].date - t0) / DAY_MS));
  const slope30 = fit.slope * 30;
  const slopePct = fit.mean > 0 ? (slope30 / fit.mean) * 100 : 0;

  // разброс внутри окна — насколько метрика вообще стабильна
  const vals = win.map(s => s.best1RM);
  const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
  const spread = mean > 0 ? (Math.max.apply(null, vals) - Math.min.apply(null, vals)) / mean * 100 : 0;

  // сколько подряд последних сессий не побили лучший результат окна
  const bestIdx = vals.indexOf(Math.max.apply(null, vals));
  const flatSessions = win.length - 1 - bestIdx;
  const flatDays = Math.round((win[win.length - 1].date - win[bestIdx].date) / DAY_MS);

  let status;
  if (slopePct >= TREND_CFG.growPct) status = TREND.OVERLOAD;
  else if (slopePct <= TREND_CFG.dropPct) status = TREND.REGRESSION;
  else if (flatDays >= TREND_CFG.plateauDays && flatSessions >= TREND_CFG.plateauSessions) status = TREND.PLATEAU;
  else status = TREND.STAGNANT;

  // Уверенность: объём выборки + длина окна + качество подгонки.
  // Для «ровных» статусов R² не помогает (там наклона и нет),
  // зато помогает низкий разброс.
  const nScore = Math.min(1, (win.length - 2) / 5);
  const spanScore = Math.min(1, spanDays / 42);
  const fitScore = (status === TREND.OVERLOAD || status === TREND.REGRESSION)
    ? fit.r2
    : Math.max(0, 1 - spread / 12);
  let confidence = 0.25 + 0.30 * nScore + 0.20 * spanScore + 0.25 * fitScore;
  if (daysSinceLast > 21) confidence *= 0.8;
  confidence = Math.max(0, Math.min(1, confidence));

  const k = settingsUnitHint();
  let evidence;
  if (status === TREND.OVERLOAD) {
    evidence = `${nSess(win.length)} за ${spanDays} дн: оценка 1ПМ растёт на ${pct(slopePct)} в месяц (${Math.round(win[0].best1RM)} → ${Math.round(last.best1RM)} ${k}).`;
  } else if (status === TREND.REGRESSION) {
    evidence = `${nSess(win.length)} за ${spanDays} дн: оценка 1ПМ падает на ${pct(slopePct)} в месяц (${Math.round(win[0].best1RM)} → ${Math.round(last.best1RM)} ${k}).`;
  } else if (status === TREND.PLATEAU) {
    evidence = `Личный максимум окна не сдвинулся ${flatDays} дн — ${nSess(flatSessions)} подряд без прироста. Держится около ${Math.round(mean)} ${k}.`;
  } else {
    evidence = `${nSess(win.length)} за ${spanDays} дн: держится около ${Math.round(mean)} ${k}, разброс ${spread.toFixed(1)}%.`;
  }

  return {
    status, confidence, evidence,
    slopePct, spanDays, spread,
    samples: win.length,
    totalSamples: all.length,
    daysSinceLast,
    flatDays, flatSessions,
    first: win[0].best1RM,
    last: last.best1RM,
    mean
  };
}

// Единица измерения для текста. Настройки лежат в localStorage,
// синхронно их читать проще, чем протаскивать через все вызовы.
function settingsUnitHint() {
  try {
    const s = JSON.parse(localStorage.getItem("settings") || "{}");
    return s.unit === "фунты" ? "фнт" : "кг";
  } catch (e) {
    return "кг";
  }
}

// Тренды по всем упражнениям сразу.
function allTrends(workouts, now) {
  const sess = analysis.sessions(workouts);
  const out = {};
  Object.entries(sess).forEach(([name, list]) => {
    out[name] = exerciseTrend(list, now);
  });
  return out;
}

// Что показать на главной: проблемные упражнения, отсортированные
// по важности. Заброшенное и «топчется» не тревожим — только плато и откат,
// и только там, где уверенность приличная.
function trendAlerts(workouts, opts) {
  const o = opts || {};
  const minConf = o.minConfidence === undefined ? 0.5 : o.minConfidence;
  const limit = o.limit === undefined ? 3 : o.limit;
  const trends = allTrends(workouts, o.now);

  const rank = { REGRESSION: 0, PLATEAU: 1 };
  return Object.entries(trends)
    .filter(([, t]) => (t.status === TREND.PLATEAU || t.status === TREND.REGRESSION) && t.confidence >= minConf)
    .map(([name, t]) => ({ name, ...t }))
    .sort((a, b) => (rank[a.status] - rank[b.status]) || (b.confidence - a.confidence))
    .slice(0, limit);
}

// Что делать с плато — короткая подсказка под алертом.
function trendAdvice(t) {
  if (!t) return "";
  if (t.status === TREND.PLATEAU) {
    return "Попробуй разгрузочную неделю, смену диапазона повторов или замену упражнения на близкое.";
  }
  if (t.status === TREND.REGRESSION) {
    return t.daysSinceLast > 14
      ? "Похоже на потерю формы из-за перерыва. Вернись к весам на 10–15% ниже и набирай заново."
      : "Проверь сон, питание и общий объём: откат чаще про восстановление, чем про технику.";
  }
  return "";
}
