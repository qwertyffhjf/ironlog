// Проверка фидбека по подходам (analysis/feedback.js).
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
                 'js/analysis/core.js', 'js/analysis/feedback.js']) {
  vm.runInContext(fs.readFileSync('build/' + f, 'utf8'), sb, { filename: f });
}
const g = n => vm.runInContext(n, sb);

let fails = 0;
function check(name, got, want) {
  const ok = got === want;
  if (!ok) fails++;
  console.log(`${ok ? 'OK ' : '!! '} ${name}${ok ? '' : `  получено ${got}, ждали ${want}`}`);
}

const sessionGoal = g('sessionGoal');
const expectedReps = g('expectedReps');
const setCommentary = g('setCommentary');
const progressionHint = g('progressionHint');
const draft = sets => ({ exercises: [{ name: 'Жим лёжа', sets }] });

console.log('=== цель сессии ===');
check('нет подходов → null', sessionGoal({ exercises: [] }), null);
check('силовая (все 1–5)', sessionGoal(draft([{ w: 100, r: 3 }, { w: 100, r: 4 }, { w: 100, r: 3 }])).zone, 'strength');
check('гипертрофия (все 6–12)', sessionGoal(draft([{ w: 80, r: 8 }, { w: 80, r: 10 }, { w: 80, r: 8 }])).zone, 'hypertrophy');
check('выносливость (все 13+)', sessionGoal(draft([{ w: 40, r: 15 }, { w: 40, r: 20 }])).zone, 'endurance');
check('смешанная (поровну)', sessionGoal(draft([{ w: 100, r: 3 }, { w: 80, r: 10 }])).zone, 'mixed');

console.log('\n=== ожидаемые повторы (усталость) ===');
const e1 = expectedReps({ w: 80, r: 10 }, 80, 0);
check('первый подход = опорным повторам', e1.reps, 10);
const e4 = expectedReps({ w: 80, r: 10 }, 80, 3);
console.log(`    80×10 первый → на 4-м подходе ждём 80×${e4.reps}`);
check('усталость снижает повторы к 4-му (~7)', e4.reps >= 6 && e4.reps <= 8, true);
check('без опоры → null', expectedReps(null, 80, 2), null);
check('монотонность: 2-й ≥ 4-го', expectedReps({ w: 80, r: 10 }, 80, 1).reps >= e4.reps, true);

console.log('\n=== оценка подхода ===');
check('в цель по плану', setCommentary({ weight: 80, reps: 8, planReps: 8 }).status, 'ok');
check('перебор по плану → + вес', setCommentary({ weight: 80, reps: 12, planReps: 8 }).status, 'up');
check('недобор по плану', setCommentary({ weight: 80, reps: 5, planReps: 8 }).status, 'under');
check('без цели → null', setCommentary({ weight: 80, reps: 8 }), null);
// без плана: держит повторы вопреки усталости → пора добавить вес
check('держит повторы на 4-м → + вес', setCommentary({ weight: 80, reps: 10, setIndex: 3, refSet: { w: 80, r: 10 } }).status, 'up');
check('падение по усталости → в цель', setCommentary({ weight: 80, reps: 7, setIndex: 3, refSet: { w: 80, r: 10 } }).status, 'ok');

console.log('\n=== прогрессия веса ===');
const done = [{ w: 80, r: 12 }, { w: 80, r: 12 }, { w: 80, r: 12 }];
const ph = progressionHint(done, { reps: 12 }, 'Жим лёжа');
check('все подходы в цель → подсказка', !!ph, true);
check('прибавка штанги 2.5', ph.add, 2.5);
check('новый вес 82.5', ph.toW, 82.5);
check('недобор → без подсказки', progressionHint([{ w: 80, r: 8 }, { w: 80, r: 7 }], { reps: 12 }, 'Жим лёжа'), null);
check('один подход → без подсказки', progressionHint([{ w: 80, r: 12 }], { reps: 12 }, 'Жим лёжа'), null);
check('гантели → шаг 2', progressionHint([{ w: 30, r: 12 }, { w: 30, r: 12 }], null, 'Сгибание с гантелями').add, 2);

console.log(fails ? `\nОШИБОК: ${fails}` : '\nвсё зелёное');
process.exit(fails ? 1 : 0);
