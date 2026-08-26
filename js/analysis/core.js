// IronLog — ядро аналитики
//
// Чистые функции над массивом тренировок. Никакого React и никакого DOM:
// всё, что здесь, можно вызвать из любой страницы и покрыть тестом.
//
// Формат тренировки:
//   { date: ms, duration: sec, note: "", exercises: [ { name, sets: [{w, r}], plan } ] }

const DAY_MS = 86400000;

// ---------------------------------------------------------------- оценка 1ПМ

// Бжицки до 12 повторов, дальше Эпли — иначе формула уезжает в минус.
function est1RM(w, r) {
  if (!w || !r || r < 1) return 0;
  if (r === 1) return w;
  if (r <= 12) return w / (1.0278 - 0.0278 * r);
  return w * (1 + r / 30);
}

// -------------------------------------------------------------- плоский срез

// Разворачивает тренировки в список подходов. Порядок — по возрастанию даты.
function setRecords(workouts) {
  const out = [];
  (workouts || []).forEach(wk => {
    const date = wk.date;
    const day = new Date(date).setHours(0, 0, 0, 0);
    const week = weekOf(date);
    (wk.exercises || []).forEach((ex, exIdx) => {
      const grp = (exByName[ex.name] && exByName[ex.name].g) || null;
      const cardio = CARDIO_EX.has(ex.name);
      (ex.sets || []).forEach((st, i) => {
        const w = st.w || 0;
        const r = st.r || 0;
        out.push({
          date, day, week,
          ex: ex.name, grp, cardio,
          w, r,
          vol: w * r,
          e1rm: cardio ? 0 : est1RM(w, r),
          exIdx, setIdx: i
        });
      });
    });
  });
  return out.sort((a, b) => a.date - b.date || a.exIdx - b.exIdx || a.setIdx - b.setIdx);
}

// ------------------------------------------------------------------ рекорды

// Два типа рекордов:
//   weight — лучший вес за всю историю (показываем абсолютной дельтой)
//   volume — лучший объём одного подхода, вес × повторы (показываем процентом)
// Второй важнее для гипертрофии: 100×8 сильнее, чем 105×5.
function computePRs(workouts) {
  const prs = {};
  setRecords(workouts).forEach(s => {
    if (s.cardio || !s.w || !s.r) return;
    let p = prs[s.ex];
    if (!p) {
      p = prs[s.ex] = {
        w: 0, wReps: 0, wDate: 0,
        vol: 0, volW: 0, volR: 0, volDate: 0,
        e1rm: 0, e1rmDate: 0
      };
    }
    if (s.w > p.w) { p.w = s.w; p.wReps = s.r; p.wDate = s.date; }
    if (s.vol > p.vol) { p.vol = s.vol; p.volW = s.w; p.volR = s.r; p.volDate = s.date; }
    if (s.e1rm > p.e1rm) { p.e1rm = s.e1rm; p.e1rmDate = s.date; }
  });
  return prs;
}

// Старый формат prs — плоский { "Жим лёжа": 100 }. Приводим к новому,
// пересчитав из истории; вес-рекорд из старых данных не теряем.
function migratePRs(workouts, legacy) {
  const fresh = computePRs(workouts);
  Object.entries(legacy || {}).forEach(([name, val]) => {
    if (typeof val !== "number") return;
    if (!fresh[name]) {
      fresh[name] = { w: val, wReps: 0, wDate: 0, vol: 0, volW: 0, volR: 0, volDate: 0, e1rm: val, e1rmDate: 0 };
    } else if (val > fresh[name].w) {
      fresh[name].w = val;
    }
  });
  return fresh;
}

// Плоский вид для старого UI, который ждёт { имя: вес }.
function flatPRs(prs) {
  const out = {};
  Object.entries(prs || {}).forEach(([n, p]) => {
    out[n] = typeof p === "number" ? p : p.w;
  });
  return out;
}

// --------------------------------------------------- срез по упражнениям

// Для каждого упражнения — сессии по возрастанию даты.
// Сессия = все подходы этого упражнения за одну тренировку.
function exerciseSessions(workouts) {
  const byEx = {};
  (workouts || []).forEach(wk => {
    (wk.exercises || []).forEach(ex => {
      const sets = (ex.sets || []).filter(s => (s.r || 0) > 0);
      if (!sets.length) return;
      const cardio = CARDIO_EX.has(ex.name);
      const vols = sets.map(s => (s.w || 0) * (s.r || 0));
      const e1 = cardio ? [0] : sets.map(s => est1RM(s.w || 0, s.r || 0));
      const top = sets.reduce((a, b) => ((b.w || 0) > (a.w || 0) ? b : a), sets[0]);
      (byEx[ex.name] || (byEx[ex.name] = [])).push({
        date: wk.date,
        sets: sets.length,
        reps: sets.reduce((s, x) => s + (x.r || 0), 0),
        vol: vols.reduce((a, b) => a + b, 0),
        topSetVol: Math.max.apply(null, vols),
        topW: top.w || 0,
        topReps: top.r || 0,
        best1RM: Math.max.apply(null, e1),
        cardio
      });
    });
  });
  Object.values(byEx).forEach(list => list.sort((a, b) => a.date - b.date));
  return byEx;
}

// ------------------------------------------------------------- агрегаты

function dailyTotals(workouts) {
  const by = {};
  (workouts || []).forEach(wk => {
    const day = new Date(wk.date).setHours(0, 0, 0, 0);
    const d = by[day] || (by[day] = { day, vol: 0, sets: 0, workouts: 0, duration: 0 });
    d.workouts += 1;
    d.duration += wk.duration || 0;
    (wk.exercises || []).forEach(ex => (ex.sets || []).forEach(s => {
      d.sets += 1;
      d.vol += (s.w || 0) * (s.r || 0);
    }));
  });
  return Object.values(by).sort((a, b) => a.day - b.day);
}

function weeklyTotals(workouts) {
  const by = {};
  (workouts || []).forEach(wk => {
    const k = weekOf(wk.date);
    const d = by[k] || (by[k] = { week: k, vol: 0, sets: 0, workouts: 0 });
    d.workouts += 1;
    (wk.exercises || []).forEach(ex => (ex.sets || []).forEach(s => {
      d.sets += 1;
      d.vol += (s.w || 0) * (s.r || 0);
    }));
  });
  return Object.values(by).sort((a, b) => a.week - b.week);
}

// Недельные подходы на каждую мышцу, дробными долями.
// { weekKey: { "Грудь": 14.5, "Трицепс": 8.2, ... } }
function weeklyMuscleSets(workouts) {
  const by = {};
  (workouts || []).forEach(wk => {
    const k = weekOf(wk.date);
    const acc = by[k] || (by[k] = {});
    (wk.exercises || []).forEach(ex => {
      const n = (ex.sets || []).filter(s => (s.r || 0) > 0).length;
      if (!n) return;
      const mm = musclesOf(ex.name);
      Object.entries(mm).forEach(([m, wgt]) => {
        acc[m] = (acc[m] || 0) + n * wgt;
      });
    });
  });
  return by;
}

// Подходы на мышцу за последние N дней, приведённые к недельному темпу.
function muscleSetsPerWeek(workouts, days) {
  const span = days || 28;
  const since = Date.now() - span * DAY_MS;
  const acc = {};
  (workouts || []).forEach(wk => {
    if (wk.date < since) return;
    (wk.exercises || []).forEach(ex => {
      const n = (ex.sets || []).filter(s => (s.r || 0) > 0).length;
      if (!n) return;
      Object.entries(musclesOf(ex.name)).forEach(([m, wgt]) => {
        acc[m] = (acc[m] || 0) + n * wgt;
      });
    });
  });
  const weeks = span / 7;
  const out = {};
  MUSCLE_NAMES.forEach(m => { out[m] = (acc[m] || 0) / weeks; });
  return out;
}

// ------------------------------------------------------------- сводка

function summarize(workouts) {
  const ws = workouts || [];
  const recs = setRecords(ws);
  const thisWeek = weekOf(Date.now());
  const prevWeek = thisWeek - 7 * DAY_MS;
  const wt = weeklyTotals(ws);
  const cur = wt.find(x => x.week === thisWeek);
  const prev = wt.find(x => x.week === prevWeek);
  const curVol = cur ? cur.vol : 0;
  const prevVol = prev ? prev.vol : 0;

  return {
    workouts: ws.length,
    sets: recs.length,
    reps: recs.reduce((s, x) => s + x.r, 0),
    vol: recs.reduce((s, x) => s + x.vol, 0),
    exercises: new Set(recs.map(x => x.ex)).size,
    duration: ws.reduce((s, w) => s + (w.duration || 0), 0),
    firstDate: ws.length ? Math.min.apply(null, ws.map(w => w.date)) : 0,
    lastDate: ws.length ? Math.max.apply(null, ws.map(w => w.date)) : 0,
    weekVol: curVol,
    prevWeekVol: prevVol,
    weekDeltaPct: prevVol > 0 ? ((curVol - prevVol) / prevVol) * 100 : null
  };
}

// --------------------------------------------------------------- кэш

// Аналитика гоняется на каждый рендер. Дешёвая подпись данных избавляет
// от пересчёта, пока история не изменилась.
const _analysisCache = new Map();

function dataSignature(workouts) {
  const ws = workouts || [];
  if (!ws.length) return "0";
  let sets = 0;
  for (let i = 0; i < ws.length; i++) {
    const exs = ws[i].exercises || [];
    for (let j = 0; j < exs.length; j++) sets += (exs[j].sets || []).length;
  }
  return ws.length + ":" + sets + ":" + ws[0].date + ":" + ws[ws.length - 1].date;
}

function cached(key, workouts, fn) {
  const sig = key + "|" + dataSignature(workouts);
  if (_analysisCache.has(sig)) return _analysisCache.get(sig);
  const val = fn(workouts);
  if (_analysisCache.size > 40) _analysisCache.clear();
  _analysisCache.set(sig, val);
  return val;
}

// Готовые обёртки — их и зовут страницы.
const analysis = {
  prs:       ws => cached("prs", ws, computePRs),
  sessions:  ws => cached("sessions", ws, exerciseSessions),
  daily:     ws => cached("daily", ws, dailyTotals),
  weekly:    ws => cached("weekly", ws, weeklyTotals),
  muscles:   ws => cached("muscles", ws, weeklyMuscleSets),
  summary:   ws => cached("summary", ws, summarize)
};
