// IronLog — календарный фильтр (этап 7)
//
// Чистые функции. Весь аналитический слой принимает массив тренировок на
// вход, поэтому фильтр — это просто срез по датам плюс длина периода для
// окон недельного объёма.

const RANGE_PRESETS = [
  { id: "30d", label: "30 дней", days: 30 },
  { id: "3m", label: "3 месяца", days: 90 },
  { id: "1y", label: "Год", days: 365 },
  { id: "all", label: "Всё время", days: null }
];

// Границы диапазона. range — id пресета или { from, to }. now инъектируется.
function rangeBounds(range, now) {
  const end = now || Date.now();
  if (range && typeof range === "object" && range.from != null) {
    return { from: range.from, to: range.to != null ? range.to : end };
  }
  const p = RANGE_PRESETS.find(x => x.id === range);
  if (!p || p.days == null) return { from: 0, to: end };
  return { from: end - p.days * 86400000, to: end };
}

// Тренировки внутри диапазона.
function filterByRange(workouts, range, now) {
  const b = rangeBounds(range, now);
  return (workouts || []).filter(w => w.date >= b.from && w.date <= b.to);
}

// Длина диапазона в днях — для окон недельного объёма. Для "all" считаем от
// первой тренировки до now; для custom — to − from. Минимум 7 дней.
function rangeDays(range, workouts, now) {
  const end = now || Date.now();
  if (range && typeof range === "object" && range.from != null) {
    return Math.max(7, Math.round(((range.to != null ? range.to : end) - range.from) / 86400000));
  }
  const p = RANGE_PRESETS.find(x => x.id === range);
  if (p && p.days != null) return p.days;
  const ws = workouts || [];
  if (!ws.length) return 30;
  const first = Math.min.apply(null, ws.map(w => w.date));
  return Math.max(7, Math.round((end - first) / 86400000));
}
