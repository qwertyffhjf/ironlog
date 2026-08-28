// Прогон всех модулей в порядке загрузки + серверный рендер каждой страницы.
const fs = require('fs');
const vm = require('vm');
const React = require('react');
const RDS = require('react-dom/server');

const FILES = [
  'js/core.js', 'js/const.js', 'js/utils.js', 'js/db.js', 'js/ai.js', 'js/muscles.js', 'js/ui.js',
  'js/bodymap.js', 'js/exicon.js', 'js/widgets.js', 'js/share.js',
  'js/analysis/core.js', 'js/analysis/muscle.js', 'js/analysis/balance.js', 'js/analysis/feedback.js', 'js/analysis/sharecards.js', 'js/analysis/daterange.js', 'js/analysis/dataio.js', 'js/analysis/trend.js', 'js/analysis/insights.js',
  'js/pages/onboarding.js', 'js/pages/home.js', 'js/pages/workout.js',
  'js/pages/programs.js', 'js/pages/history.js', 'js/pages/progress.js',
  'js/pages/achievements.js', 'js/pages/calculator.js', 'js/pages/coach.js',
  'js/pages/settings.js', 'js/pages/account.js', 'js/pages/share.js', 'js/app.js'
];

const store = {};
const sandbox = {
  React,
  console,
  setTimeout, clearTimeout, setInterval, clearInterval,
  localStorage: {
    getItem: (k) => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: (k) => { delete store[k]; }
  },
  window: { matchMedia: () => ({ matches: true }), AudioContext: null },
  document: { createElement: () => ({ click() {} }) },
  URL: { createObjectURL: () => 'blob:' },
  Blob: function () {},
  fetch: () => Promise.reject(new Error('no network in test'))
};
sandbox.window.localStorage = sandbox.localStorage;
sandbox.globalThis = sandbox;
vm.createContext(sandbox);

let failed = 0;
for (const f of FILES) {
  try {
    vm.runInContext(fs.readFileSync('build/' + f, 'utf8'), sandbox, { filename: f });
  } catch (e) {
    console.log(`!! ${f}: ${e.message}`);
    failed++;
  }
}
if (failed) { console.log('модули не загрузились'); process.exit(1); }
console.log(`модули загружены: ${FILES.length}`);

sandbox.__React = React;
sandbox.__render = RDS.renderToStaticMarkup;
const T = vm.runInContext('DARK', sandbox);
const pages = [
  ['Onboarding', { T, onDone() {} }],
  ['HomePage', { T, settings: { name: 'Тест', unit: 'кг' }, workouts: [], prs: {},
                 thisWeek: [], weekVol: 0, streak: 0, draft: null, go() {},
                 startWorkout() {}, resumeWorkout() {}, volOf: vm.runInContext('volOf', sandbox),
                 activeProg: null }],
  ['WorkoutPage', { T, settings: { unit: 'кг' }, prs: {}, workouts: [],
                    draft: { date: Date.now(), exercises: [{ name: 'Жим лёжа', sets: [{ w: 80, r: 8 }], plan: null }], note: '' },
                    restTimer: null, restOn: false, restDur: 90, wDur: 0, curVol: 640,
                    setRestDur() {}, addEx() {}, moveEx() {}, addSet() {}, editSet() {},
                    removeSet() {}, removeEx() {}, setNote() {}, discardDraft() {},
                    requestFinish() {}, startRest() {}, stopRest() {}, go() {},
                    volOf: vm.runInContext('volOf', sandbox) }],
  ['ProgressPage', { T, workouts: [], prs: {}, go() {} }],
  ['HistoryPage', { T, workouts: [], settings: { unit: 'кг' }, go() {}, volOf: vm.runInContext('volOf', sandbox) }],
  ['AchievementsPage', { T, workouts: [], prs: {}, streak: 0, go() {}, volOf: vm.runInContext('volOf', sandbox) }],
  ['CalculatorPage', { T, prs: {}, go() {} }],
  ['SettingsPage', { T, settings: { name: 'Тест', unit: 'кг', theme: 'dark' },
                     saveSettings() {}, go() {}, exportData() {} }],
  ['AccountPage', { T, settings: { name: 'Тест', unit: 'кг' }, workouts: [], prs: {}, streak: 0,
                    saveSettings() {}, importWorkouts() { return 0; }, exportData() {}, go() {}, volOf: vm.runInContext('volOf', sandbox) }],
  ['ProgramsPage', { T, go() {}, startWorkout() {}, activeProg: null,
                     startActiveProg() {}, saveAP() {}, settings: { unit: 'кг' } }],
  ['CoachPage', { T, workouts: [], prs: {}, settings: { name: 'Тест' },
                  chat: [], setChat() {}, go() {} }],
  ['SharePage', { T, workouts: [], prs: {}, settings: { unit: 'кг', name: 'Тест' }, go() {} }]
];

for (const [name, props] of pages) {
  let C;
  try { C = vm.runInContext(name, sandbox); } catch (e) { C = undefined; }
  if (typeof C !== 'function') { console.log(`!! ${name}: не определён`); failed++; continue; }
  try {
    const html = RDS.renderToStaticMarkup(React.createElement(C, props));
    console.log(`OK  ${name}  (${html.length} симв.)`);
  } catch (e) {
    console.log(`!! ${name}: ${e.message}`);
    failed++;
  }
}

try {
  const html = RDS.renderToStaticMarkup(React.createElement(vm.runInContext('App', sandbox)));
  console.log(`OK  App  (${html.length} симв.)`);
} catch (e) {
  console.log(`!! App: ${e.message}`);
  failed++;
}

console.log(failed ? `\nОШИБОК: ${failed}` : '\nвсё зелёное');
process.exit(failed ? 1 : 0);
