// IronLog — анализ мышечного объёма (этап 3)
//
// Чистые функции над историей тренировок. Никакого React и DOM.
// Опирается на muscles.js (MUSCLES с зонами MEV/MAV/MRV, musclesOf, volumeZone)
// и на DAY_MS из analysis/core.js. Даёт четыре среза:
//   muscleWeeklySets / muscleBreakdown — недельные подходы на каждую мышцу и их зона
//   rollingVolume                      — скользящее окно, чтобы видеть тренд, а не пилу
//   bodyLoad                           — нагрузка на 8 групп для тепловой карты тела
//   activityCalendar                   — годовая карта активности (как контриб-граф)
//
// Дробный вклад: сет жима лёжа = 1.0 подхода груди, 0.5 трицепсу, 0.35 передней дельте.

// Порядок мышечных групп сверху вниз — для стабильной сортировки в UI.
const MG_ORDER = ["Грудь", "Спина", "Плечи", "Руки", "Кор", "Ноги"];

// Число рабочих подходов упражнения в тренировке (повторы > 0).
function _workingSets(ex) {
  return (ex.sets || []).filter(s => (s.r || 0) > 0).length;
}

// ------------------------------------------------ недельный объём на мышцу

// Рабочие подходы на каждую мышцу за последние `days`, приведённые к
// недельному темпу. `now` инъектируется ради тестов.
// Возвращает { "Грудь": 14.5, "Трицепс": 8.2, ... } по всем MUSCLE_NAMES.
function muscleWeeklySets(workouts, days, now) {
  const span = days || 28;
  const end = now || Date.now();
  const since = end - span * DAY_MS;
  const acc = {};
  (workouts || []).forEach(wk => {
    if (wk.date < since || wk.date > end) return;
    (wk.exercises || []).forEach(ex => {
      const n = _workingSets(ex);
      if (!n) return;
      const mm = musclesOf(ex.name);
      Object.keys(mm).forEach(m => {
        acc[m] = (acc[m] || 0) + n * mm[m];
      });
    });
  });
  const weeks = span / 7;
  const out = {};
  MUSCLE_NAMES.forEach(m => { out[m] = (acc[m] || 0) / weeks; });
  return out;
}

// Полный разбор по мышцам: недельные подходы, зона, границы MEV/MAV/MRV,
// доля шкалы (0..1, где 1 — MRV) для полоски. Отсортировано по группам,
// внутри группы — по объёму убыванием.
function muscleBreakdown(workouts, days, now) {
  const wk = muscleWeeklySets(workouts, days, now);
  return MUSCLE_NAMES.map(m => {
    const z = MUSCLES[m];
    const sets = Math.round((wk[m] || 0) * 10) / 10;
    return {
      muscle: m,
      grp: z.grp,
      sets,
      mev: z.mev, mav: z.mav, mrv: z.mrv,
      zone: volumeZone(m, sets),
      fill: z.mrv ? Math.max(0, Math.min(1, sets / z.mrv)) : 0
    };
  }).sort((a, b) =>
    (MG_ORDER.indexOf(a.grp) - MG_ORDER.indexOf(b.grp)) || (b.sets - a.sets)
  );
}

// ------------------------------------------------------- скользящий объём

// Скользящий недельный объём в подходах — сглаживает пилу «тяжёлая/лёгкая
// неделя». Точки по `step` дней за период `days`, каждая — сумма за
// трейлинг-окно `window` дней, приведённая к недельному темпу.
//   opts: { days=84, window=14, step=7, muscle=null (null → все мышцы), now }
function rollingVolume(workouts, opts) {
  const o = opts || {};
  const days = o.days || 84;
  const win = o.window || 14;
  const step = o.step || 7;
  const now = o.now || Date.now();
  const muscle = o.muscle || null;

  const perDay = {};
  (workouts || []).forEach(wk => {
    const day = new Date(wk.date).setHours(0, 0, 0, 0);
    (wk.exercises || []).forEach(ex => {
      const n = _workingSets(ex);
      if (!n) return;
      if (muscle) {
        const w = musclesOf(ex.name)[muscle];
        if (w) perDay[day] = (perDay[day] || 0) + n * w;
      } else {
        perDay[day] = (perDay[day] || 0) + n;
      }
    });
  });

  const end = new Date(now).setHours(0, 0, 0, 0);
  const start = end - days * DAY_MS;
  const out = [];
  for (let t = start; t <= end; t += step * DAY_MS) {
    let sum = 0;
    for (let d = t - (win - 1) * DAY_MS; d <= t; d += DAY_MS) {
      sum += perDay[d] || 0;
    }
    out.push({ t, value: Math.round((sum * 7 / win) * 10) / 10 });
  }
  return out;
}

// ---------------------------------------------------- нагрузка на группы

// Интенсивность 0..1 на каждую из 8 групп для тепловой карты тела.
// 1.0 ≈ группа тренируется на оптимуме (сумма подходов достигла суммы MAV
// её мышц). Перебор просто упирается в 1.
function bodyLoad(workouts, days, now) {
  const wk = muscleWeeklySets(workouts, days, now);
  const sets = {}, target = {};
  MUSCLE_NAMES.forEach(m => {
    const g = MUSCLES[m].grp;
    sets[g] = (sets[g] || 0) + (wk[m] || 0);
    target[g] = (target[g] || 0) + (MUSCLES[m].mav || 0);
  });
  const out = {};
  Object.keys(sets).forEach(g => {
    out[g] = target[g] > 0 ? Math.max(0, Math.min(1, sets[g] / target[g])) : 0;
  });
  return out;
}

// -------------------------------------------------- календарь активности

// Годовая карта активности, как контриб-граф GitHub: недели-столбцы,
// внутри 7 дней (пн→вс). Уровень 0..4 по числу рабочих подходов за день.
//   opts: { weeks=53, now }
function activityCalendar(workouts, opts) {
  const o = opts || {};
  const now = o.now || Date.now();
  const weeks = o.weeks || 53;

  const perDay = {};
  (workouts || []).forEach(wk => {
    const day = new Date(wk.date).setHours(0, 0, 0, 0);
    let sets = 0;
    (wk.exercises || []).forEach(ex => { sets += _workingSets(ex); });
    if (sets) perDay[day] = (perDay[day] || 0) + sets;
  });

  const today = new Date(now).setHours(0, 0, 0, 0);
  const monday = weekOf(now);                       // понедельник текущей недели
  const startMonday = monday - (weeks - 1) * 7 * DAY_MS;

  const level = s => s === 0 ? 0 : s <= 3 ? 1 : s <= 6 ? 2 : s <= 10 ? 3 : 4;

  const cols = [];
  let max = 0, activeDays = 0, totalSets = 0;
  for (let w = 0; w < weeks; w++) {
    const col = [];
    for (let d = 0; d < 7; d++) {
      const day = startMonday + (w * 7 + d) * DAY_MS;
      const sets = perDay[day] || 0;
      if (sets) { activeDays++; totalSets += sets; if (sets > max) max = sets; }
      col.push({ day, sets, level: level(sets), future: day > today });
    }
    cols.push(col);
  }
  return { weeks: cols, max, activeDays, totalSets };
}
