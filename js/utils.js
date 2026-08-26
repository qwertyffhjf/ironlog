// IronLog — чистые утилиты: форматирование, объём, 1ПМ, стрик, звук

const volOf = w => (w.exercises || []).reduce((s, ex) => s + (ex.sets || []).reduce((ss, st) => ss + (st.w || 0) * (st.r || 0), 0), 0);
const fmtDate = d => new Date(d).toLocaleDateString("ru-RU", {
  day: "numeric",
  month: "long",
  year: "numeric"
});
const fmtDateShort = d => new Date(d).toLocaleDateString("ru-RU", {
  day: "numeric",
  month: "short"
});
const fmtDur = s => {
  const m = Math.floor(s / 60),
    sc = s % 60;
  return m > 0 ? `${m}м ${sc}с` : `${sc}с`;
};
const fmtClock = s => `${Math.floor(s / 60).toString().padStart(2, "0")}:${(s % 60).toString().padStart(2, "0")}`;
const weekOf = d => {
  const dt = new Date(d);
  dt.setHours(0, 0, 0, 0);
  dt.setDate(dt.getDate() - dt.getDay() + 1);
  return dt.getTime();
};
const weekLbl = k => {
  const n = weekOf(Date.now());
  return k === n ? "Эта неделя" : k === n - 604800000 ? "Прошлая неделя" : fmtDateShort(+k);
};
const calc1RM = (w, r) => r === 1 ? w : Math.round(w / (1.0278 - 0.0278 * r));
const getMuscles = names => {
  const s = new Set();
  names.forEach(n => {
    const e = exByName[n];
    if (e) s.add(e.g);
  });
  return [...s];
};
const calcStreak = ws => {
  if (!ws.length) return 0;
  const days = [...new Set(ws.map(w => new Date(w.date).toDateString()))].sort((a, b) => new Date(b) - new Date(a));
  if (days[0] !== new Date().toDateString()) return 0;
  let s = 1;
  for (let i = 1; i < days.length; i++) {
    if (Math.round((new Date(days[i - 1]) - new Date(days[i])) / 86400000) === 1) s++;else break;
  }
  return s;
};
function beep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [0, 160, 320].forEach(d => {
      const o = ctx.createOscillator(),
        g = ctx.createGain();
      o.connect(g);
      g.connect(ctx.destination);
      o.frequency.value = 880;
      g.gain.value = 0.3;
      o.start(ctx.currentTime + d / 1000);
      o.stop(ctx.currentTime + d / 1000 + 0.13);
    });
  } catch (e) {}
}

// localStorage вместо window.storage для GitHub Pages
