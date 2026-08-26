// IronLog — калькуляторы 5/3/1 и конструктор мышц

function Calc531({
  T
}) {
  const [w, setW] = useState(""),
    [r, setR] = useState("");
  const orm = w && r ? calc1RM(parseFloat(w), parseInt(r)) : null;
  const weeks = [{
    n: "Неделя 1",
    sets: [{
      pct: 65,
      reps: "5"
    }, {
      pct: 75,
      reps: "5"
    }, {
      pct: 85,
      reps: "5+"
    }]
  }, {
    n: "Неделя 2",
    sets: [{
      pct: 70,
      reps: "3"
    }, {
      pct: 80,
      reps: "3"
    }, {
      pct: 90,
      reps: "3+"
    }]
  }, {
    n: "Неделя 3",
    sets: [{
      pct: 75,
      reps: "5"
    }, {
      pct: 85,
      reps: "3"
    }, {
      pct: 95,
      reps: "1+"
    }]
  }, {
    n: "Неделя 4 — Разгрузка",
    sets: [{
      pct: 40,
      reps: "5"
    }, {
      pct: 50,
      reps: "5"
    }, {
      pct: 60,
      reps: "5"
    }]
  }];
  return h("div", {
    style: {
      background: T.card2,
      borderRadius: 14,
      padding: "14px",
      marginBottom: 16
    }
  }, h("div", {
    style: {
      fontSize: 13,
      fontWeight: 700,
      color: T.accent,
      marginBottom: 10
    }
  }, "🧮 Калькулятор весов 5/3/1"), h("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 8,
      marginBottom: 10
    }
  }, h("div", null, h("div", {
    style: {
      fontSize: 11,
      color: T.muted,
      marginBottom: 5
    }
  }, "Рабочий вес (кг)"), h("input", {
    type: "number",
    placeholder: "80",
    value: w,
    onChange: e => setW(e.target.value)
  })), h("div", null, h("div", {
    style: {
      fontSize: 11,
      color: T.muted,
      marginBottom: 5
    }
  }, "Повторения"), h("input", {
    type: "number",
    placeholder: "5",
    value: r,
    onChange: e => setR(e.target.value)
  }))), orm && h(Frag, null, h("div", {
    style: {
      textAlign: "center",
      marginBottom: 12
    }
  }, h("span", {
    style: {
      fontSize: 12,
      color: T.muted
    }
  }, "Расчётный 1RM: "), h("span", {
    style: {
      fontSize: 20,
      fontWeight: 800,
      color: T.accent
    }
  }, orm, " кг")), weeks.map((wk, wi) => h("div", {
    key: wi,
    style: {
      marginBottom: 10
    }
  }, h("div", {
    style: {
      fontSize: 12,
      fontWeight: 700,
      color: wi === 3 ? T.muted : T.text,
      marginBottom: 6
    }
  }, wk.n), h("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "repeat(3,1fr)",
      gap: 6
    }
  }, wk.sets.map((s, si) => h("div", {
    key: si,
    style: {
      background: T.card,
      borderRadius: 10,
      padding: "8px",
      textAlign: "center"
    }
  }, h("div", {
    style: {
      fontSize: 11,
      color: T.muted,
      marginBottom: 2
    }
  }, s.pct, "%"), h("div", {
    style: {
      fontSize: 16,
      fontWeight: 800,
      color: T.accent
    }
  }, Math.round(orm * s.pct / 100 / 2.5) * 2.5, " кг"), h("div", {
    style: {
      fontSize: 11,
      color: T.muted
    }
  }, "× ", s.reps))))))));
}
function MuscleBuilder({
  T,
  group,
  exercises,
  onStart
}) {
  const [sel, setSel] = useState([]);
  const [sets, setSets] = useState(3);
  const [reps, setReps] = useState(10);
  return h("div", null, h("div", {
    style: {
      display: "flex",
      flexWrap: "wrap",
      gap: 8,
      marginBottom: 14
    }
  }, exercises.map(ex => h("button", {
    key: ex,
    onClick: () => setSel(s => s.includes(ex) ? s.filter(e => e !== ex) : [...s, ex]),
    style: {
      padding: "9px 14px",
      borderRadius: 12,
      border: `1px solid ${sel.includes(ex) ? GC[group] : T.border}`,
      background: sel.includes(ex) ? GC[group] + "22" : T.card2,
      color: sel.includes(ex) ? GC[group] : T.muted2,
      fontSize: 13,
      cursor: "pointer",
      fontWeight: sel.includes(ex) ? 700 : 400,
      fontFamily: "inherit"
    }
  }, ex))), h("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 10,
      marginBottom: 14
    }
  }, [["Подходов", sets, setSets, 1, 8], ["Повторений", reps, setReps, 3, 30]].map(([l, v, fn, mn, mx]) => h("div", {
    key: l,
    style: {
      background: T.card2,
      borderRadius: 12,
      padding: "10px 12px"
    }
  }, h("div", {
    style: {
      fontSize: 11,
      color: T.muted,
      marginBottom: 6
    }
  }, l), h("div", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: 8
    }
  }, h(PmBtn, {
    T: T,
    onClick: () => fn(x => Math.max(mn, x - 1)),
    ch: "−"
  }), h("span", {
    style: {
      flex: 1,
      textAlign: "center",
      fontWeight: 800,
      fontSize: 18
    }
  }, v), h(PmBtn, {
    T: T,
    onClick: () => fn(x => Math.min(mx, x + 1)),
    ch: "+"
  }))))), h(Btn, {
    T: T,
    v: sel.length ? "accent" : "ghost",
    disabled: !sel.length,
    onClick: () => onStart({
      name: `${group} — тренировка`,
      exercises: sel,
      sets,
      reps
    })
  }, sel.length ? `Начать (${sel.length} упр)` : "Выбери упражнения"));
}
function LineChart({
  T,
  points
}) {
  if (points.length < 2) return h("div", {
    style: {
      color: T.muted,
      textAlign: "center",
      padding: "20px 0",
      fontSize: 13
    }
  }, "Нужно больше данных");
  const W = 300,
    H = 130,
    PL = 32,
    PR = 12,
    PT = 22,
    PB = 26;
  const vals = points.map(p => p.max),
    mn = Math.min(...vals),
    mx = Math.max(...vals),
    rng = mx - mn || 1;
  const cx = i => PL + i / (points.length - 1) * (W - PL - PR);
  const cy = v => PT + (1 - (v - mn) / rng) * (H - PT - PB);
  const path = points.map((p, i) => `${i === 0 ? "M" : "L"}${cx(i).toFixed(1)},${cy(p.max).toFixed(1)}`).join(" ");
  const area = path + ` L${cx(points.length - 1).toFixed(1)},${H - PB} L${cx(0).toFixed(1)},${H - PB} Z`;
  return h("svg", {
    viewBox: `0 0 ${W} ${H}`,
    style: {
      width: "100%",
      height: "auto"
    }
  }, h("defs", null, h("linearGradient", {
    id: "lg1",
    x1: "0",
    y1: "0",
    x2: "0",
    y2: "1"
  }, h("stop", {
    offset: "0%",
    stopColor: T.accent,
    stopOpacity: "0.3"
  }), h("stop", {
    offset: "100%",
    stopColor: T.accent,
    stopOpacity: "0"
  }))), h("line", {
    x1: PL,
    y1: PT,
    x2: PL,
    y2: H - PB,
    stroke: T.border,
    strokeWidth: "1"
  }), h("line", {
    x1: PL,
    y1: H - PB,
    x2: W - PR,
    y2: H - PB,
    stroke: T.border,
    strokeWidth: "1"
  }), h("text", {
    x: PL - 4,
    y: PT + 4,
    fill: T.muted,
    fontSize: "9",
    textAnchor: "end"
  }, mx), h("text", {
    x: PL - 4,
    y: H - PB + 4,
    fill: T.muted,
    fontSize: "9",
    textAnchor: "end"
  }, mn), h("path", {
    d: area,
    fill: "url(#lg1)"
  }), h("path", {
    d: path,
    fill: "none",
    stroke: T.accent,
    strokeWidth: "2.5",
    strokeLinejoin: "round",
    strokeLinecap: "round"
  }), points.map((p, i) => h("g", {
    key: i
  }, h("circle", {
    cx: cx(i),
    cy: cy(p.max),
    r: "4",
    fill: T.bg,
    stroke: T.accent,
    strokeWidth: "2"
  }), h("text", {
    x: cx(i),
    y: cy(p.max) - 9,
    fill: T.text,
    fontSize: "10",
    textAnchor: "middle",
    fontWeight: "700"
  }, p.max))));
}
