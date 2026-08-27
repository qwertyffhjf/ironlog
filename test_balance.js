// Проверка баланса силы и риска травмы (analysis/balance.js).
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
                 'js/analysis/core.js', 'js/analysis/balance.js']) {
  vm.runInContext(fs.readFileSync('build/' + f, 'utf8'), sb, { filename: f });
}
const g = n => vm.runInContext(n, sb);

const DAY = 86400000;
const NOW = new Date('2026-08-26T12:00:00Z').getTime();
const wk = (daysAgo, exs) => ({ date: NOW - daysAgo * DAY, duration: 3600, note: '', exercises: exs });
const ex = (name, sets) => ({ name, sets, plan: null });

let fails = 0;
function check(name, got, want) {
  const ok = got === want;
  if (!ok) fails++;
  console.log(`${ok ? 'OK ' : '!! '} ${name}${ok ? '' : `  получено ${got}, ждали ${want}`}`);
}

const sr = g('strengthRatios');
const ac = g('acwr');

console.log('=== соотношения силы ===');
// 1-повторные подходы → e1rm равен весу, значения точные.
const balanced = [
  wk(1, [ex('Жим лёжа', [{ w: 100, r: 1 }])]),
  wk(2, [ex('Тяга штанги в наклоне', [{ w: 90, r: 1 }])]),
  wk(3, [ex('Становая тяга', [{ w: 140, r: 1 }])]),
  wk(4, [ex('Приседания', [{ w: 100, r: 1 }])]),
  wk(5, [ex('Жим штанги стоя', [{ w: 60, r: 1 }])])
];
const r = sr(balanced);
check('три соотношения посчитаны', r.length, 3);
const pp = r.find(x => x.id === 'push-pull');
console.log(`    жим/тяга ${pp.ratio} · присед/становая ${r.find(x=>x.id==='squat-dead').ratio} · жим/жим стоя ${r.find(x=>x.id==='bench-ohp').ratio}`);
check('жим/тяга = 1.11', pp.ratio, 1.11);           // 100/90
check('жим/тяга в балансе', pp.status, 'ok');
check('присед/становая в балансе', r.find(x => x.id === 'squat-dead').status, 'ok');  // 140/100=1.4
check('жим/жим стоя в балансе', r.find(x => x.id === 'bench-ohp').status, 'ok');       // 100/60=1.67

const imbal = [
  wk(1, [ex('Жим лёжа', [{ w: 150, r: 1 }])]),
  wk(2, [ex('Тяга штанги в наклоне', [{ w: 90, r: 1 }])])
];
const pp2 = sr(imbal).find(x => x.id === 'push-pull');
check('перекос жим≫тяга → отстаёт спина (high)', pp2.status, 'high');  // 1.67 > 1.25
check('лаг определён правильно (тяга)', pp2.bName, 'Тяга штанги в наклоне');

check('без пары соотношение пропущено', sr([wk(1, [ex('Жим лёжа', [{ w: 100, r: 1 }])])]).length, 0);
check('пустая история — нет соотношений', sr([]).length, 0);

console.log('\n=== ACWR (риск травмы) ===');
const spikeMin = ac([
  wk(0, [ex('Жим лёжа', [{ w: 100, r: 5 }])]),   // 500 сегодня
  wk(40, [ex('Жим лёжа', [{ w: 100, r: 5 }])])   // вне 28 дней
], { now: NOW });
check('острая нагрузка = 500', spikeMin.acute, 500);
check('хроническая = 125', spikeMin.chronic, 125);   // только сегодня / 4
check('ACWR = 4.0', spikeMin.ratio, 4);
check('скачок → high', spikeMin.status, 'high');

const steady = [];
for (let d = 0; d < 40; d++) steady.push(wk(d, [ex('Приседания', [{ w: 100, r: 10 }])]));  // 1000/день
const S = ac(steady, { now: NOW });
console.log(`    стабильно: остр ${S.acute} · хрон ${S.chronic} · ACWR ${S.ratio}`);
check('стабильная нагрузка → оптимально', S.status, 'ok');

const spike = [];
for (let d = 8; d <= 28; d++) spike.push(wk(d, [ex('Приседания', [{ w: 100, r: 10 }])]));  // 1000 фон
for (let d = 0; d <= 6; d++) spike.push(wk(d, [ex('Приседания', [{ w: 100, r: 50 }])]));   // 5000 всплеск
const SP = ac(spike, { now: NOW });
console.log(`    всплеск: остр ${SP.acute} · хрон ${SP.chronic} · ACWR ${SP.ratio}`);
check('всплеск объёма → high', SP.status, 'high');

check('пустая история → нет данных', ac([], { now: NOW }).status, 'nodata');

console.log(fails ? `\nОШИБОК: ${fails}` : '\nвсё зелёное');
process.exit(fails ? 1 : 0);
