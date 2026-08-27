// Проверка мышечного слоя (analysis/muscle.js) на синтетических историях.
const fs = require('fs'), vm = require('vm'), React = require('react');

const store = {};
const sb = {
  React, console, setTimeout, clearTimeout, setInterval, clearInterval,
  localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } },
  window: { matchMedia: () => ({ matches: true }) },
  document: { createElement: () => ({ click() {} }) },
  URL: { createObjectURL: () => '' }, Blob: function () {}, fetch: () => Promise.reject()
};
sb.globalThis = sb;
vm.createContext(sb);
for (const f of ['js/core.js', 'js/const.js', 'js/utils.js', 'js/db.js', 'js/muscles.js',
                 'js/analysis/core.js', 'js/analysis/muscle.js']) {
  vm.runInContext(fs.readFileSync('build/' + f, 'utf8'), sb, { filename: f });
}
const g = n => vm.runInContext(n, sb);

const DAY = 86400000;
const NOW = new Date('2026-08-26T12:00:00Z').getTime();

// Тренировка `daysAgo` дней назад: одно упражнение, nSets подходов.
function wkAt(daysAgo, name, nSets, w, r) {
  return {
    date: NOW - daysAgo * DAY, duration: 3600, note: '',
    exercises: [{ name, sets: Array.from({ length: nSets }, () => ({ w, r })), plan: null }]
  };
}
const round1 = x => Math.round(x * 10) / 10;
const round2 = x => Math.round(x * 100) / 100;

let fails = 0;
function check(name, got, want) {
  const ok = got === want;
  if (!ok) fails++;
  console.log(`${ok ? 'OK ' : '!! '} ${name}${ok ? '' : `  получено ${got}, ждали ${want}`}`);
}

const mws = g('muscleWeeklySets');
const mbrk = g('muscleBreakdown');
const bload = g('bodyLoad');
const roll = g('rollingVolume');
const acal = g('activityCalendar');

// 4 недели жима лёжа, 3 подхода раз в неделю.
const bench = [0, 7, 14, 21].map(d => wkAt(d, 'Жим лёжа', 3, 100, 8));

console.log('=== недельный объём на мышцу ===');
const mw = mws(bench, 28, NOW);
console.log(`    грудь ${round1(mw['Грудь'])} · трицепс ${round1(mw['Трицепс'])} · перед.дельта ${round1(mw['Передняя дельта'])}`);
check('грудь = 3 подх/нед', round1(mw['Грудь']), 3);          // 4×3×1.0 / 4 недели
check('трицепс = 1.5 подх/нед', round1(mw['Трицепс']), 1.5);  // вклад 0.5
check('нетренированная мышца = 0', mw['Квадрицепс'], 0);

console.log('\n=== зоны объёма (MEV/MAV/MRV) ===');
const brk = mbrk(bench, 28, NOW);
check('разбор охватывает 17 мышц', brk.length, 17);
check('грудь при 3<8 → недобор (low)', brk.find(x => x.muscle === 'Грудь').zone, 'low');
// перегруз: 8 сессий × 12 подходов = 24/нед > mrv(22)
const heavy = [0, 3, 7, 10, 14, 17, 21, 24].map(d => wkAt(d, 'Жим лёжа', 12, 100, 8));
check('грудь при 24>22 → перебор (over)', mbrk(heavy, 28, NOW).find(x => x.muscle === 'Грудь').zone, 'over');
check('сортировка по группам: первая — грудь', brk[0].grp, 'Грудь');

console.log('\n=== нагрузка на группы (для карты тела) ===');
const bl = bload(bench, 28, NOW);
console.log(`    грудь ${round2(bl['Грудь'])} · ноги ${round2(bl['Ноги'] || 0)}`);
check('нагрузка груди ≈ 0.19 (3/16)', round2(bl['Грудь']), 0.19);
check('нетренированные ноги = 0', bl['Ноги'], 0);
check('перебор упирается в 1', bload(heavy, 28, NOW)['Грудь'], 1);

console.log('\n=== скользящий объём ===');
const rv = roll(bench, { days: 28, window: 14, step: 7, now: NOW });
const peak = Math.max.apply(null, rv.map(p => p.value));
console.log(`    точек ${rv.length} · пик ${peak}`);
check('есть недельные точки', rv.length >= 4, true);
check('сглажено, без пилы (пик ≤ 6)', peak <= 6.01, true);
check('объём ненулевой', peak > 0, true);

console.log('\n=== календарь активности ===');
const cal = acal([wkAt(1, 'Жим лёжа', 12, 100, 8), wkAt(2, 'Скручивания', 2, 0, 15)], { weeks: 53, now: NOW });
function levelOf(daysAgo) {
  const target = new Date(NOW - daysAgo * DAY).setHours(0, 0, 0, 0);
  for (const col of cal.weeks) for (const c of col) if (c.day === target) return c.level;
  return -1;
}
check('активных дней 2', cal.activeDays, 2);
check('всего подходов 14', cal.totalSets, 14);
check('12 подходов → уровень 4', levelOf(1), 4);
check('2 подхода → уровень 1', levelOf(2), 1);

console.log('\n=== пустая история не падает ===');
check('разбор всё равно 17 мышц', mbrk([], 28, NOW).length, 17);
check('нагрузка груди 0', bload([], 28, NOW)['Грудь'], 0);
check('активных дней 0', acal([], { now: NOW }).activeDays, 0);
check('скользящий объём — нули', roll([], { now: NOW }).every(p => p.value === 0), true);

console.log(fails ? `\nОШИБОК: ${fails}` : '\nвсё зелёное');
process.exit(fails ? 1 : 0);
