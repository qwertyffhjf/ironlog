// Проверка карточек шеринга: данные (analysis/sharecards.js) и рисовальщик
// (share.js) через фейковый 2D-контекст. Реального canvas в Node нет.
const fs = require('fs'), vm = require('vm'), React = require('react');

const store = {};
const sb = {
  React, console, setTimeout, clearTimeout, setInterval, clearInterval,
  localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } },
  window: { matchMedia: () => ({ matches: true }) },
  document: { createElement: () => ({ click() {}, getContext: () => null }) },
  navigator: {}, URL: { createObjectURL: () => '' }, Blob: function () {}, File: function () {},
  fetch: () => Promise.reject()
};
sb.globalThis = sb;
vm.createContext(sb);
for (const f of ['js/core.js', 'js/const.js', 'js/utils.js', 'js/db.js', 'js/muscles.js',
                 'js/analysis/core.js', 'js/analysis/muscle.js', 'js/analysis/sharecards.js', 'js/share.js']) {
  vm.runInContext(fs.readFileSync('build/' + f, 'utf8'), sb, { filename: f });
}
const g = n => vm.runInContext(n, sb);

let fails = 0;
function check(name, got, want) {
  const ok = got === want;
  if (!ok) fails++;
  console.log(`${ok ? 'OK ' : '!! '} ${name}${ok ? '' : `  получено ${got}, ждали ${want}`}`);
}

const DAY = 86400000, NOW = Date.now();
const ws = [
  { date: NOW, duration: 3600, note: '', exercises: [
    { name: 'Приседания', sets: [{ w: 100, r: 5 }, { w: 100, r: 5 }] },
    { name: 'Жим лёжа', sets: [{ w: 80, r: 8 }, { w: 80, r: 8 }] }
  ] },
  { date: NOW - DAY, duration: 1800, note: '', exercises: [
    { name: 'Приседания', sets: [{ w: 100, r: 5 }] }
  ] }
];

console.log('=== данные карточек ===');
const shareCards = g('shareCards');
check('пустая история → нет карточек', shareCards([], { unit: 'кг' }).length, 0);
const cards = shareCards(ws, { unit: 'кг' });
const byId = {};
cards.forEach(c => { byId[c.id] = c; });
check('собраны все шесть карточек', cards.length, 6);
['summary', 'streak', 'top', 'pr', 'muscle', 'month'].forEach(id =>
  check('есть карточка ' + id, !!byId[id], true));
check('у всех есть заголовок и строки', cards.every(c => typeof c.title === 'string' && Array.isArray(c.rows)), true);
check('сводка: 2 тренировки', byId.summary.big, '2');
check('топ-упражнение — приседания (1500 > 1280)', byId.top.subtitle, 'Приседания');
check('серия 2 дня подряд', byId.streak.big, '2');
check('фокус по мышцам не пуст', byId.muscle.rows.length > 0, true);

console.log('\n=== рисовальщик (фейковый контекст) ===');
function fakeCtx() {
  const calls = [];
  return {
    calls,
    font: '', fillStyle: '', strokeStyle: '', lineWidth: 0, textAlign: '', textBaseline: '',
    fillRect() {}, strokeRect() {}, beginPath() {}, moveTo() {}, lineTo() {}, arcTo() {}, closePath() {}, stroke() {}, fill() {},
    createLinearGradient() { return { addColorStop() {} }; },
    measureText(t) { const m = /(\d+)px/.exec(this.font || ''); const px = m ? +m[1] : 20; return { width: String(t).length * px * 0.52 }; },
    fillText(t) { calls.push(String(t)); }
  };
}
const drawShareCard = g('drawShareCard');
const T = g('DARK');
const fc = fakeCtx();
let threw = false;
try { drawShareCard(fc, 1080, 1350, byId.summary, T); } catch (e) { threw = true; console.log('   ', e.message); }
check('рисование не падает', threw, false);
check('нарисован вордмарк IRONLOG', fc.calls.includes('IRONLOG'), true);
check('нарисован заголовок', fc.calls.includes('Мой прогресс'), true);
check('нарисовано герой-число', fc.calls.includes('2'), true);
check('нарисован футер со ссылкой', fc.calls.some(c => c.indexOf('ironlog') >= 0), true);

// длинные значения не роняют fit/clip
const long = { id: 'x', title: 'Очень длинный заголовок карточки прогресса', accent: '#e8ff47',
  big: '1 234 567', bigUnit: 'кг', subtitle: 'Сверхдлинное имя упражнения для проверки обрезки',
  rows: [{ label: 'Очень длинная подпись строки статистики', value: '9 999 999 кг' }] };
const fc2 = fakeCtx(); let threw2 = false;
try { drawShareCard(fc2, 1080, 1350, long, T); } catch (e) { threw2 = true; }
check('длинный текст не роняет рисование', threw2, false);

console.log(fails ? `\nОШИБОК: ${fails}` : '\nвсё зелёное');
process.exit(fails ? 1 : 0);
