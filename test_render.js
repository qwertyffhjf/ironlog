// Рендер страниц на непустой истории — именно там работает новый код.
const fs = require('fs'), vm = require('vm'), React = require('react'), RDS = require('react-dom/server');

const store = { settings: JSON.stringify({ unit: 'кг' }) };
const sb = {
  React, console, setTimeout, clearTimeout, setInterval, clearInterval,
  localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } },
  window: { matchMedia: () => ({ matches: true }) },
  document: { createElement: () => ({ click() {} }) },
  URL: { createObjectURL: () => '' }, Blob: function () {}, fetch: () => Promise.reject()
};
sb.globalThis = sb;
vm.createContext(sb);
const FILES = ['js/core.js', 'js/const.js', 'js/utils.js', 'js/db.js', 'js/ai.js', 'js/muscles.js',
  'js/ui.js', 'js/bodymap.js', 'js/exicon.js', 'js/widgets.js', 'js/share.js',
  'js/analysis/core.js', 'js/analysis/muscle.js', 'js/analysis/balance.js', 'js/analysis/feedback.js', 'js/analysis/sharecards.js', 'js/analysis/daterange.js', 'js/analysis/dataio.js', 'js/analysis/trend.js', 'js/analysis/insights.js',
  'js/pages/onboarding.js', 'js/pages/home.js', 'js/pages/workout.js', 'js/pages/programs.js',
  'js/pages/history.js', 'js/pages/progress.js', 'js/pages/achievements.js',
  'js/pages/calculator.js', 'js/pages/coach.js', 'js/pages/settings.js', 'js/pages/account.js', 'js/pages/share.js',
  'js/app.js'];
for (const f of FILES) vm.runInContext(fs.readFileSync('build/' + f, 'utf8'), sb, { filename: f });
const g = n => vm.runInContext(n, sb);

const DAY = 86400000, NOW = Date.now();
function hist(ex, n, everyDays, weight, sets) {
  const out = [];
  for (let i = 0; i < n; i++) {
    out.push({
      date: NOW - (n - 1 - i) * everyDays * DAY, duration: 3400, note: '',
      exercises: [{ name: ex, sets: Array.from({ length: sets || 3 }, () => ({ w: weight(i), r: 8 })), plan: null }]
    });
  }
  return out.reverse();
}

const workouts = [
  ...hist('Жим лёжа', 8, 4, () => 100, 4),          // плато
  ...hist('Приседания', 8, 4, i => 130 - i * 3, 4), // откат
  ...hist('Подтягивания', 8, 4, i => 5 + i * 2, 3), // рост
  ...hist('Махи в стороны', 6, 5, () => 12, 3)
].sort((a, b) => b.date - a.date);

const T = g('DARK');
const prs = g('flatPRs')(g('computePRs')(workouts));
const volOf = g('volOf');
let fails = 0;
function must(name, cond) { if (!cond) fails++; console.log(`${cond ? 'OK ' : '!! '} ${name}`); }

console.log('=== HomePage с данными ===');
const home = RDS.renderToStaticMarkup(React.createElement(g('HomePage'), {
  T, settings: { name: 'Тест', unit: 'кг' }, workouts, prs,
  thisWeek: workouts.filter(w => g('weekOf')(w.date) === g('weekOf')(NOW)),
  weekVol: 12000, streak: 3, draft: null, activeProg: null,
  go() {}, startWorkout() {}, resumeWorkout() {}, volOf
}));
must('блок «Требует внимания» отрисован', home.includes('Требует внимания'));
must('плато по жиму найдено', home.includes('Жим лёжа') && home.includes('Плато'));
must('откат по приседу найден', home.includes('Приседания') && home.includes('Откат'));
must('растущее упражнение не в алертах', !home.includes('Подтягивания'));
must('есть обоснование', home.includes('сессии') || home.includes('сессий'));
must('есть уверенность', home.includes('уверенность'));
must('есть совет', home.includes('разгрузочную') || home.includes('восстановление'));

console.log('\n=== HomePage без проблем (блок должен молчать) ===');
const clean = hist('Подтягивания', 8, 4, i => 5 + i * 2, 3);
const home2 = RDS.renderToStaticMarkup(React.createElement(g('HomePage'), {
  T, settings: { name: 'Т', unit: 'кг' }, workouts: clean, prs: {},
  thisWeek: [], weekVol: 0, streak: 0, draft: null, activeProg: null,
  go() {}, startWorkout() {}, resumeWorkout() {}, volOf
}));
must('блок скрыт, когда тревожить не о чем', !home2.includes('Требует внимания'));

console.log('\n=== ProgressPage с данными ===');
const prog = RDS.renderToStaticMarkup(React.createElement(g('ProgressPage'), {
  T, workouts, prs, go() {}
}));
must('статус тренда показан', /Плато|Прогресс|Откат|Топчется/.test(prog));
must('рекорд веса показан', prog.includes('Рекорд веса'));
must('рекорд объёма показан', prog.includes('Рекорд объёма'));
must('обоснование показано', prog.includes('уверенность'));
must('точки статуса в чипах', prog.includes('borderRadius:99px') || prog.includes('border-radius:99px'));

console.log('\n=== остальные страницы на непустых данных ===');
const pages = [
  ['HistoryPage', { T, workouts, settings: { unit: 'кг' }, go() {}, volOf }],
  ['AchievementsPage', { T, workouts, prs, streak: 3, go() {}, volOf }],
  ['AccountPage', { T, settings: { name: 'Т' }, workouts, prs, streak: 3, saveSettings() {}, go() {}, volOf }],
  ['CalculatorPage', { T, prs, go() {} }]
];
for (const [name, props] of pages) {
  try {
    const html = RDS.renderToStaticMarkup(React.createElement(g(name), props));
    console.log(`OK  ${name} (${html.length} симв.)`);
  } catch (e) { console.log(`!! ${name}: ${e.message}`); fails++; }
}

console.log('\n=== миграция рекордов не ломает старый UI ===');
must('prs плоский, значения — числа', Object.values(prs).every(v => typeof v === 'number'));
must('жим лёжа = 100', prs['Жим лёжа'] === 100);
must('присед = 130 (лучший из истории)', prs['Приседания'] === 130);

console.log(fails ? `\nОШИБОК: ${fails}` : '\nвсё зелёное');
process.exit(fails ? 1 : 0);
