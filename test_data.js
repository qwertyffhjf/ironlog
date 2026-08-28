// Проверка календарного фильтра (daterange) и импорта/экспорта (dataio).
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
                 'js/analysis/core.js', 'js/analysis/daterange.js', 'js/analysis/dataio.js']) {
  vm.runInContext(fs.readFileSync('build/' + f, 'utf8'), sb, { filename: f });
}
const g = n => vm.runInContext(n, sb);

let fails = 0;
function check(name, got, want) {
  const ok = got === want;
  if (!ok) fails++;
  console.log(`${ok ? 'OK ' : '!! '} ${name}${ok ? '' : `  получено ${got}, ждали ${want}`}`);
}

const DAY = 86400000, NOW = new Date('2026-08-26T12:00:00Z').getTime();
const wk = d => ({ date: NOW - d * DAY, duration: 3600, note: '', exercises: [{ name: 'Жим лёжа', sets: [{ w: 80, r: 8 }] }] });

console.log('=== календарный фильтр ===');
const filterByRange = g('filterByRange');
const rangeDays = g('rangeDays');
const hist = [wk(0), wk(10), wk(60), wk(200), wk(400)];
check('30 дней → 2 тренировки', filterByRange(hist, '30d', NOW).length, 2);   // 0, 10
check('3 месяца → 3', filterByRange(hist, '3m', NOW).length, 3);              // 0,10,60
check('год → 4', filterByRange(hist, '1y', NOW).length, 4);                   // + 200
check('всё время → 5', filterByRange(hist, 'all', NOW).length, 5);
check('произвольный диапазон', filterByRange(hist, { from: NOW - 65 * DAY, to: NOW - 5 * DAY }, NOW).length, 2); // 10,60
check('длина 30d = 30', rangeDays('30d', hist, NOW), 30);
check('длина all = от первой (400)', rangeDays('all', hist, NOW), 400);

console.log('\n=== импорт CSV (Hevy/Strong) ===');
const csvToWorkouts = g('csvToWorkouts');
// формат Hevy: запятая, "Weight (kg)", несколько подходов
const hevy = [
  'Date,Workout Name,Exercise Name,Set Order,Weight (kg),Reps',
  '2026-08-01 10:00,Push,Bench Press,1,80,10',
  '2026-08-01 10:00,Push,Bench Press,2,80,8',
  '2026-08-01 10:00,Push,Overhead Press,1,40,10',
  '2026-08-03 09:00,Pull,Barbell Row,1,70,10'
].join('\n');
const wsH = csvToWorkouts(hevy);
check('Hevy: 2 тренировки (2 даты)', wsH.length, 2);
const push = wsH.find(w => w.note === 'Push');
check('Hevy: в Push два упражнения', push.exercises.length, 2);
check('Hevy: у жима 2 подхода', push.exercises.find(e => e.name === 'Bench Press').sets.length, 2);
check('Hevy: вес распознан', push.exercises.find(e => e.name === 'Bench Press').sets[0].w, 80);

// формат Strong: разделитель ; и кавычки
const strong = [
  'Date;Workout Name;Exercise Name;Weight;Reps',
  '"2026-07-15";"Legs";"Squat";100;5',
  '"2026-07-15";"Legs";"Squat";100;5'
].join('\n');
const wsS = csvToWorkouts(strong);
check('Strong (;): 1 тренировка', wsS.length, 1);
check('Strong: присед 2 подхода', wsS[0].exercises[0].sets.length, 2);
check('Strong: вес 100', wsS[0].exercises[0].sets[0].w, 100);

check('мусор → пусто', csvToWorkouts('какая-то строка\nбез заголовков').length, 0);
check('пустой ввод → пусто', csvToWorkouts('').length, 0);

console.log('\n=== сводка для ИИ ===');
const summaryText = g('summaryText');
check('пусто → заглушка', summaryText([], { unit: 'кг' }, {}).indexOf('нет данных') >= 0, true);
const txt = summaryText([
  { date: NOW, duration: 3600, exercises: [{ name: 'Приседания', sets: [{ w: 100, r: 5 }, { w: 100, r: 5 }] }] }
], { unit: 'кг' }, {});
check('сводка содержит итоги', txt.indexOf('Итого') >= 0, true);
check('сводка содержит рекорды', txt.indexOf('Рекорды') >= 0, true);
check('сводка содержит упражнение', txt.indexOf('Приседания') >= 0, true);

console.log(fails ? `\nОШИБОК: ${fails}` : '\nвсё зелёное');
process.exit(fails ? 1 : 0);
