// Проверка аналитического слоя на синтетических историях.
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
                 'js/analysis/core.js', 'js/analysis/muscle.js', 'js/analysis/balance.js', 'js/analysis/feedback.js', 'js/analysis/sharecards.js', 'js/analysis/daterange.js', 'js/analysis/dataio.js', 'js/analysis/trend.js']) {
  vm.runInContext(fs.readFileSync('build/' + f, 'utf8'), sb, { filename: f });
}
const g = n => vm.runInContext(n, sb);

const DAY = 86400000;
const NOW = new Date('2026-08-26T12:00:00Z').getTime();

// Строим историю: сессии раз в 3.5 дня, вес по заданной функции.
function history(spec) {
  const ws = [];
  for (let i = 0; i < spec.n; i++) {
    const date = NOW - (spec.n - 1 - i) * spec.everyDays * DAY;
    const w = spec.weight(i);
    ws.push({
      date, duration: 3600, note: '',
      exercises: [{
        name: spec.ex,
        sets: Array.from({ length: spec.sets || 3 }, () => ({ w, r: spec.reps || 8 })),
        plan: null
      }]
    });
  }
  return ws.reverse(); // приложение хранит новые первыми
}

let fails = 0;
function check(name, got, want) {
  const ok = got === want;
  if (!ok) fails++;
  console.log(`${ok ? 'OK ' : '!! '} ${name}${ok ? '' : `  получено ${got}, ждали ${want}`}`);
}

console.log('=== est1RM ===');
const est = g('est1RM');
check('1 повтор = вес', est(100, 1), 100);
console.log(`    100×8 → ${est(100, 8).toFixed(1)} | 100×12 → ${est(100, 12).toFixed(1)} | 100×20 → ${est(100, 20).toFixed(1)}`);
check('20 повторов не уходит в минус', est(100, 20) > 100, true);
check('30 повторов не уходит в минус', est(100, 30) > 100, true);
check('монотонность 8<12', est(100, 8) < est(100, 12), true);

console.log('\n=== рекорды ===');
const prWs = [{
  date: NOW, duration: 0, exercises: [{
    name: 'Жим лёжа',
    sets: [{ w: 100, r: 5 }, { w: 90, r: 10 }, { w: 105, r: 3 }]
  }]
}];
const prs = g('computePRs')(prWs);
const p = prs['Жим лёжа'];
check('вес-рекорд = 105', p.w, 105);
check('объём-рекорд = 900 (90×10)', p.vol, 900);
check('объём-рекорд не от 105×3', p.volW, 90);
console.log(`    оценка 1ПМ: ${p.e1rm.toFixed(1)}`);

console.log('\n=== миграция старых рекордов ===');
const mig = g('migratePRs')(prWs, { 'Жим лёжа': 120, 'Приседания': 150 });
check('старый рекорд выше — сохранён', mig['Жим лёжа'].w, 120);
check('упражнение без истории перенесено', mig['Приседания'].w, 150);
check('объём из истории не потерян', mig['Жим лёжа'].vol, 900);

console.log('\n=== недельные подходы на мышцу ===');
const bench = history({ ex: 'Жим лёжа', n: 3, everyDays: 2, weight: () => 80, sets: 4 });
const mps = g('muscleSetsPerWeek')(bench, 28);
console.log(`    Грудь ${mps['Грудь'].toFixed(1)} | Трицепс ${mps['Трицепс'].toFixed(1)} | Передняя дельта ${mps['Передняя дельта'].toFixed(1)}`);
check('грудь = 12 подходов за 4 недели → 3/нед', Math.round(mps['Грудь'] * 10) / 10, 3);
check('трицепс = половина от груди', Math.round(mps['Трицепс'] * 10) / 10, 1.5);
check('ноги не задеты', mps['Квадрицепс'], 0);
check('зона: мало', g('volumeZone')('Грудь', 3), 'low');
check('зона: норма', g('volumeZone')('Грудь', 12), 'ok');
check('зона: перебор', g('volumeZone')('Грудь', 30), 'over');

console.log('\n=== тренды ===');
const trend = g('exerciseTrend');
const sessOf = ws => g('exerciseSessions')(ws)[ws[0].exercises[0].name];

const cases = [
  ['мало данных → NEW', { ex: 'Жим лёжа', n: 2, everyDays: 4, weight: () => 80 }, 'NEW'],
  ['стабильный рост → OVERLOAD', { ex: 'Жим лёжа', n: 8, everyDays: 4, weight: i => 80 + i * 2.5 }, 'OVERLOAD'],
  ['плоско 8 сессий → PLATEAU', { ex: 'Жим лёжа', n: 8, everyDays: 4, weight: () => 100 }, 'PLATEAU'],
  ['падение → REGRESSION', { ex: 'Жим лёжа', n: 8, everyDays: 4, weight: i => 110 - i * 2.5 }, 'REGRESSION'],
  ['плоско, но недолго → STAGNANT', { ex: 'Жим лёжа', n: 4, everyDays: 3, weight: () => 100 }, 'STAGNANT']
];
for (const [name, spec, want] of cases) {
  const t = trend(sessOf(history(spec)), NOW);
  check(name, t.status, want);
  console.log(`     уверенность ${t.confidence.toFixed(2)} · ${t.evidence}`);
}

// заброшено
const old = history({ ex: 'Жим лёжа', n: 6, everyDays: 4, weight: () => 100 })
  .map(w => ({ ...w, date: w.date - 60 * DAY }));
const tStale = trend(sessOf(old), NOW);
check('давно не делал → STALE', tStale.status, 'STALE');
console.log(`     ${tStale.evidence}`);

// шумные данные не должны давать высокую уверенность
const noisy = history({ ex: 'Жим лёжа', n: 5, everyDays: 4, weight: i => [100, 82, 108, 88, 102][i] });
const tNoisy = trend(sessOf(noisy), NOW);
check('шумные данные → уверенность ниже 0.7', tNoisy.confidence < 0.7, true);
console.log(`     ${tNoisy.status} ${tNoisy.confidence.toFixed(2)} · ${tNoisy.evidence}`);

console.log('\n=== алерты на главной ===');
const mixed = [
  ...history({ ex: 'Жим лёжа', n: 8, everyDays: 4, weight: () => 100 }),
  ...history({ ex: 'Приседания', n: 8, everyDays: 4, weight: i => 120 - i * 3 }),
  ...history({ ex: 'Подтягивания', n: 8, everyDays: 4, weight: i => 5 + i * 2 })
];
const alerts = g('trendAlerts')(mixed, { now: NOW });
console.log('    ' + alerts.map(a => `${a.name}: ${a.status} (${a.confidence.toFixed(2)})`).join(' | '));
check('откат идёт первым', alerts[0] && alerts[0].status, 'REGRESSION');
check('растущее упражнение не в алертах', alerts.some(a => a.name === 'Подтягивания'), false);
check('алертов ровно 2', alerts.length, 2);

console.log('\n=== кэш ===');
const A = g('analysis');
const t1 = A.prs(mixed), t2 = A.prs(mixed);
check('повторный вызов возвращает тот же объект', t1 === t2, true);
const mixed2 = mixed.concat([{ date: NOW + DAY, exercises: [{ name: 'Жим лёжа', sets: [{ w: 200, r: 1 }] }] }]);
check('изменение данных сбрасывает кэш', A.prs(mixed2) !== t1, true);
check('новый рекорд подхвачен', A.prs(mixed2)['Жим лёжа'].w, 200);

console.log('\n=== сводка ===');
const s = g('summarize')(mixed);
console.log(`    тренировок ${s.workouts} · подходов ${s.sets} · объём ${Math.round(s.vol)} · упражнений ${s.exercises}`);
check('тренировок 24', s.workouts, 24);
check('подходов 72', s.sets, 72);

console.log(fails ? `\nОШИБОК: ${fails}` : '\nвсё зелёное');
process.exit(fails ? 1 : 0);
