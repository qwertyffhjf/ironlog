// IronLog — страница

function WorkoutPage({
  T,
  settings,
  draft,
  prs,
  restTimer,
  restOn,
  restDur,
  wDur,
  curVol,
  workouts,
  setRestDur,
  addEx,
  moveEx,
  addSet,
  editSet,
  removeSet,
  removeEx,
  setNote,
  requestFinish,
  startRest,
  stopRest
}) {
  const [showPicker, setShowPicker] = useState(!draft?.exercises?.length);
  const [search, setSearch] = useState("");
  const [equipF, setEquipF] = useState("Все");
  const [groupF, setGroupF] = useState("Все");
  const [sel, setSel] = useState([]);
  const [inputs, setInputs] = useState({});
  const [editing, setEditing] = useState(null);
  const [confirmDel, setConfirmDel] = useState(null);
  const [flash, setFlash] = useState(null);
  const unit = settings?.unit || "кг";
  const sex = settings?.sex || "male";
  const activeMuscles = getMuscles(draft?.exercises?.map(e => e.name) || []);
  const si = (ei, f, v) => setInputs(p => ({
    ...p,
    [ei]: {
      ...(p[ei] || {}),
      [f]: v
    }
  }));
  const gi = (ei, f) => (inputs[ei] || {})[f] ?? "";
  const tPct = restTimer != null ? restTimer / restDur * 100 : 0;
  const tCol = !restTimer ? T.muted : restTimer > restDur * .5 ? T.green : restTimer > restDur * .2 ? T.orange : T.red;
  const filteredEx = EXLIB.filter(ex => (!search || ex.n.toLowerCase().includes(search.toLowerCase())) && (equipF === "Все" || ex.e === equipF) && (groupF === "Все" || ex.g === groupF));
  const handleAdd = ei => {
    const ok = addSet(ei, gi(ei, "w"), gi(ei, "r"));
    if (ok) {
      si(ei, "w", "");
      si(ei, "r", "");
      setFlash(ei);
      setTimeout(() => setFlash(null), 600);
    }
  };
  const autoFill = ei => {
    const ex = draft?.exercises[ei];
    if (ex?.sets?.length) {
      const l = ex.sets[ex.sets.length - 1];
      si(ei, "w", l.w);
      si(ei, "r", l.r);
    }
  };
  const lastResult = n => {
    const w = workouts.find(t => t.exercises?.some(e => e.name === n));
    return w ? w.exercises.find(e => e.name === n) : null;
  };
  const addPickerSel = () => {
    sel.forEach(n => addEx(n));
    setSel([]);
    setShowPicker(false);
    setSearch("");
  };
  const EQUIPS = ["Все", "Штанга", "Гантели", "Тренажёр", "Без веса"];
  const goal = sessionGoal(draft);
  return h("div", {
    style: {
      paddingBottom: 100
    }
  }, h("div", {
    style: {
      position: "sticky",
      top: 0,
      zIndex: 10,
      background: T.bg,
      padding: "12px 16px",
      borderBottom: `1px solid ${T.border}`
    }
  }, h("div", {
    style: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between"
    }
  }, h("div", null, h("div", {
    style: {
      fontSize: 17,
      fontWeight: 800
    }
  }, "Тренировка"), h("div", {
    style: {
      fontSize: 12,
      color: T.muted,
      marginTop: 1
    }
  }, "⏱ ", fmtDur(wDur), " · 🏋️ ", Math.round(curVol), " ", unit, goal && h("span", { style: { color: GOAL_UI[goal.zone].color, marginLeft: 6, fontWeight: 700 } }, GOAL_UI[goal.zone].icon, " ", GOAL_UI[goal.zone].label))), h("button", {
    onClick: requestFinish,
    style: {
      background: T.accent,
      color: "#000",
      border: "none",
      borderRadius: 14,
      padding: "10px 18px",
      fontWeight: 800,
      fontSize: 14,
      cursor: "pointer",
      fontFamily: "inherit"
    }
  }, "Завершить")), restTimer != null && h("div", {
    style: {
      marginTop: 10
    }
  }, h("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 5
    }
  }, h("span", {
    style: {
      fontSize: 12,
      color: T.muted
    }
  }, "Отдых"), h("span", {
    style: {
      fontSize: 22,
      fontWeight: 800,
      color: tCol
    }
  }, fmtClock(restTimer)), h("div", {
    style: {
      display: "flex",
      gap: 6
    }
  }, h(SmBtn, {
    T: T,
    accent: true,
    onClick: startRest
  }, "▶"), h(SmBtn, {
    T: T,
    onClick: stopRest
  }, "✕"))), h("div", {
    style: {
      height: 5,
      borderRadius: 99,
      background: T.border
    }
  }, h("div", {
    style: {
      height: "100%",
      width: `${tPct}%`,
      background: tCol,
      borderRadius: 99,
      transition: "width 1s linear"
    }
  })))), h("div", {
    style: {
      padding: "14px 16px"
    }
  }, draft?.exercises?.length > 0 && h("div", {
    style: {
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      marginBottom: 14
    }
  }, h(BodyMap, {
    sex: sex,
    active: activeMuscles,
    size: 160
  }), h("div", {
    style: {
      display: "flex",
      gap: 6,
      flexWrap: "wrap",
      justifyContent: "center",
      marginTop: 8
    }
  }, activeMuscles.map(m => h("span", {
    key: m,
    style: {
      fontSize: 11,
      padding: "2px 8px",
      borderRadius: 99,
      background: GC[m] + "33",
      color: GC[m],
      fontWeight: 700
    }
  }, m)))), h("div", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: 10,
      background: T.card,
      borderRadius: 14,
      padding: "10px 14px",
      marginBottom: 14
    }
  }, h("span", {
    style: {
      fontSize: 12,
      color: T.muted,
      whiteSpace: "nowrap"
    }
  }, "Отдых:"), h("input", {
    type: "range",
    min: "30",
    max: "300",
    step: "15",
    value: restDur,
    onChange: e => setRestDur(+e.target.value),
    style: {
      flex: 1,
      accentColor: T.accent
    }
  }), h("span", {
    style: {
      fontSize: 13,
      color: T.accent,
      fontWeight: 700,
      minWidth: 36
    }
  }, restDur, "с")), draft?.exercises?.map((ex, ei) => {
    const hasPR = prs[ex.name] && ex.sets.some(s => s.w >= prs[ex.name]);
    const plan = ex.plan,
      pPct = plan ? Math.min(100, ex.sets.length / plan.sets * 100) : null;
    const last = lastResult(ex.name);
    const exData = exByName[ex.name];
    const working = ex.sets.filter(s => (s.r || 0) > 0);
    const refSet = working[0] || null;
    const prog = progressionHint(last?.sets, plan, ex.name);
    const nextTgt = plan?.reps || (refSet ? ((expectedReps(refSet, parseFloat(gi(ei, "w")) || refSet.w, working.length) || {}).reps) : (last?.sets?.[0]?.r || null));
    return h("div", {
      key: ei,
      style: {
        background: flash === ei ? T.green + "22" : T.card,
        borderRadius: 20,
        padding: "16px",
        marginBottom: 14,
        border: `1px solid ${flash === ei ? T.green : "transparent"}`,
        transition: "background .3s"
      }
    }, h("div", {
      style: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 10
      }
    }, h("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 10,
        flex: 1,
        minWidth: 0
      }
    }, exData && h(ExIcon, {
      ic: exData.ic,
      grp: exData.g,
      size: 40
    }), h("div", {
      style: {
        minWidth: 0
      }
    }, h("div", {
      style: {
        fontSize: 15,
        fontWeight: 700,
        overflow: "hidden",
        textOverflow: "ellipsis",
        whiteSpace: "nowrap"
      }
    }, ex.name), exData && h("div", {
      style: {
        fontSize: 11,
        color: T.muted
      }
    }, exData.g, " · ", exData.e)), hasPR && h("span", {
      style: {
        background: T.accent,
        color: "#000",
        fontSize: 10,
        fontWeight: 800,
        padding: "2px 7px",
        borderRadius: 99,
        flexShrink: 0
      }
    }, "ЛР!")), h("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 5
      }
    }, h("button", {
      onClick: () => moveEx(ei, -1),
      style: {
        background: "none",
        border: `1px solid ${T.border}`,
        borderRadius: 8,
        width: 28,
        height: 28,
        cursor: "pointer",
        color: T.muted,
        fontSize: 12,
        opacity: ei === 0 ? .3 : 1
      }
    }, "↑"), h("button", {
      onClick: () => moveEx(ei, 1),
      style: {
        background: "none",
        border: `1px solid ${T.border}`,
        borderRadius: 8,
        width: 28,
        height: 28,
        cursor: "pointer",
        color: T.muted,
        fontSize: 12,
        opacity: ei === draft.exercises.length - 1 ? .3 : 1
      }
    }, "↓"), confirmDel === ei ? h(Frag, null, h(SmBtn, {
      T: T,
      danger: true,
      onClick: () => {
        removeEx(ei);
        setConfirmDel(null);
      }
    }, "Удалить"), h(SmBtn, {
      T: T,
      onClick: () => setConfirmDel(null)
    }, "Нет")) : h("button", {
      onClick: () => setConfirmDel(ei),
      style: {
        background: "none",
        border: "none",
        color: T.muted,
        fontSize: 22,
        cursor: "pointer",
        padding: "0 4px",
        lineHeight: 1
      }
    }, "×"))), last?.sets?.length > 0 && h("div", {
      style: {
        background: T.card2,
        borderRadius: 10,
        padding: "8px 12px",
        marginBottom: 10,
        fontSize: 12,
        color: T.muted
      }
    }, h("span", {
      style: {
        marginRight: 6
      }
    }, "Прошлый раз:"), last.sets.map((s, i) => h("span", {
      key: i,
      style: {
        marginRight: 8,
        color: T.muted2
      }
    }, s.w, "×", s.r)), h("span", {
      style: {
        color: T.blue,
        marginLeft: 4
      }
    }, "1RM≈", calc1RM(Math.max(...last.sets.map(s => s.w)), last.sets[0]?.r || 1), " ", unit)), prog && h("div", { style: { display: "flex", alignItems: "center", gap: 6, background: T.green + "18", border: `1px solid ${T.green}55`, borderRadius: 10, padding: "8px 12px", marginBottom: 10, fontSize: 12, color: T.green, fontWeight: 700 } }, "💡 Пора поднять вес: ", prog.fromW, " → ", prog.toW, " ", unit), plan && h("div", {
      style: {
        marginBottom: 10
      }
    }, h("div", {
      style: {
        display: "flex",
        justifyContent: "space-between",
        fontSize: 11,
        color: T.muted,
        marginBottom: 4
      }
    }, h("span", null, "Прогресс"), h("span", null, ex.sets.length, "/", plan.sets, " подх · план ", plan.reps, " повт")), h("div", {
      style: {
        height: 4,
        borderRadius: 99,
        background: T.border
      }
    }, h("div", {
      style: {
        height: "100%",
        width: `${pPct}%`,
        background: pPct >= 100 ? T.green : T.accent,
        borderRadius: 99,
        transition: "width .3s"
      }
    }))), ex.sets.map((set, si2) => editing?.ei === ei && editing?.si === si2 ? h("div", {
      key: si2,
      style: {
        display: "flex",
        gap: 8,
        marginBottom: 8,
        alignItems: "center"
      }
    }, h("input", {
      type: "number",
      value: editing.w,
      onChange: e => setEditing(v => ({
        ...v,
        w: e.target.value
      })),
      style: {
        flex: 1,
        padding: "10px",
        textAlign: "center"
      }
    }), h("span", {
      style: {
        color: T.muted
      }
    }, "×"), h("input", {
      type: "number",
      value: editing.r,
      onChange: e => setEditing(v => ({
        ...v,
        r: e.target.value
      })),
      style: {
        flex: 1,
        padding: "10px",
        textAlign: "center"
      }
    }), h(SmBtn, {
      T: T,
      accent: true,
      onClick: () => {
        editSet(ei, si2, editing.w, editing.r);
        setEditing(null);
      }
    }, "OK")) : h("div", {
      key: si2,
      style: {
        display: "flex",
        alignItems: "center",
        background: T.card2,
        borderRadius: 12,
        padding: "10px 14px",
        marginBottom: 6,
        gap: 8
      }
    }, h("span", {
      style: {
        color: T.muted,
        fontSize: 12,
        minWidth: 18
      }
    }, si2 + 1), h("span", {
      style: {
        flex: 1,
        fontSize: 16,
        fontWeight: 600
      }
    }, set.w, " ", unit, " ", h("span", {
      style: {
        color: T.muted,
        fontWeight: 400
      }
    }, "×"), " ", set.r), (() => { const fb = setCommentary({ weight: set.w, reps: set.r, setIndex: si2, refSet: refSet, planReps: plan && plan.reps }); return fb && h("span", { style: { fontSize: 11, fontWeight: 700, color: fb.color, marginRight: 4, whiteSpace: "nowrap" } }, fb.label); })(), set.w > 0 && prs[ex.name] && set.w >= prs[ex.name] && h("span", {
      style: {
        color: T.accent,
        fontSize: 11
      }
    }, "★"), h("button", {
      onClick: () => setEditing({
        ei,
        si: si2,
        w: set.w,
        r: set.r
      }),
      style: {
        background: "none",
        border: "none",
        color: T.muted,
        fontSize: 13,
        cursor: "pointer",
        padding: "0 4px"
      }
    }, "✎"), h("button", {
      onClick: () => removeSet(ei, si2),
      style: {
        background: "none",
        border: "none",
        color: T.red,
        fontSize: 18,
        cursor: "pointer",
        lineHeight: 1
      }
    }, "×"))), nextTgt && h("div", { style: { fontSize: 12, color: T.muted2, marginTop: 8 } }, "Цель след. подхода: ~", nextTgt, " повт"), h("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: 10,
        marginTop: 10
      }
    }, [["w", `Вес (${unit})`, 2.5], ["r", "Повторения", 1]].map(([f, label, step]) => h("div", {
      key: f
    }, h("div", {
      style: {
        fontSize: 11,
        color: T.muted,
        marginBottom: 5
      }
    }, label), h("div", {
      style: {
        display: "flex",
        gap: 5,
        alignItems: "center"
      }
    }, h(PmBtn, {
      T: T,
      onClick: () => si(ei, f, Math.max(0, ((f === "w" ? parseFloat : parseInt)(gi(ei, f)) || 0) - step)),
      ch: "−"
    }), h("input", {
      type: "number",
      value: gi(ei, f),
      onChange: e => si(ei, f, e.target.value),
      style: {
        flex: 1,
        textAlign: "center",
        padding: "12px 4px",
        fontSize: 18,
        fontWeight: 700
      }
    }), h(PmBtn, {
      T: T,
      onClick: () => si(ei, f, ((f === "w" ? parseFloat : parseInt)(gi(ei, f)) || 0) + step),
      ch: "+"
    }))))), h("div", {
      style: {
        display: "flex",
        gap: 8,
        marginTop: 8
      }
    }, ex.sets.length > 0 && h("button", {
      onClick: () => autoFill(ei),
      style: {
        background: T.card2,
        border: `1px solid ${T.border}`,
        borderRadius: 10,
        padding: "6px 12px",
        color: T.muted2,
        fontSize: 12,
        cursor: "pointer",
        fontFamily: "inherit"
      }
    }, "↩ Повторить")), h(Btn, {
      T: T,
      v: "accent",
      onClick: () => handleAdd(ei),
      style: {
        marginTop: 10,
        padding: "13px",
        fontWeight: 800
      }
    }, "+ Подход"));
  }), draft?.exercises?.length > 0 && h("div", {
    style: {
      background: T.card,
      borderRadius: 18,
      padding: "14px",
      marginBottom: 14
    }
  }, h("div", {
    style: {
      fontSize: 12,
      color: T.muted,
      marginBottom: 8
    }
  }, "Заметка"), h("textarea", {
    rows: 2,
    placeholder: "Как прошло?",
    value: draft.note || "",
    onChange: e => setNote(e.target.value)
  })), h(Btn, {
    T: T,
    v: "ghost",
    onClick: () => {
      setSel([]);
      setShowPicker(true);
    },
    style: {
      borderStyle: "dashed"
    }
  }, "+ Добавить упражнение")), showPicker && h("div", {
    style: {
      position: "fixed",
      inset: 0,
      background: "rgba(0,0,0,.85)",
      zIndex: 50,
      display: "flex",
      flexDirection: "column",
      justifyContent: "flex-end"
    }
  }, h("div", {
    style: {
      background: T.card,
      borderRadius: "20px 20px 0 0",
      maxHeight: "90vh",
      display: "flex",
      flexDirection: "column"
    }
  }, h("div", {
    style: {
      padding: "14px 16px 0",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      flexShrink: 0
    }
  }, h("button", {
    onClick: () => {
      setShowPicker(false);
      setSearch("");
      setSel([]);
    },
    style: {
      background: "none",
      border: "none",
      color: T.muted,
      fontSize: 15,
      cursor: "pointer",
      fontFamily: "inherit"
    }
  }, "Отмена"), h("div", {
    style: {
      fontSize: 16,
      fontWeight: 800
    }
  }, "Упражнения"), sel.length > 0 ? h("button", {
    onClick: addPickerSel,
    style: {
      background: "none",
      border: "none",
      color: T.accent,
      fontSize: 15,
      fontWeight: 700,
      cursor: "pointer",
      fontFamily: "inherit"
    }
  }, "Добавить (", sel.length, ")") : h("div", {
    style: {
      width: 80
    }
  })), h("div", {
    style: {
      padding: "10px 16px 0",
      flexShrink: 0
    }
  }, h("input", {
    type: "text",
    placeholder: "Поиск...",
    value: search,
    onChange: e => setSearch(e.target.value),
    style: {
      marginBottom: 8
    }
  }), h("div", {
    style: {
      display: "flex",
      gap: 6,
      overflowX: "auto",
      paddingBottom: 6,
      marginBottom: 4
    }
  }, EQUIPS.map(eq => h("button", {
    key: eq,
    onClick: () => setEquipF(eq),
    style: {
      padding: "5px 12px",
      borderRadius: 20,
      border: `1px solid ${equipF === eq ? T.accent : T.border}`,
      background: equipF === eq ? T.accent + "22" : "none",
      color: equipF === eq ? T.accent : T.muted,
      fontSize: 12,
      cursor: "pointer",
      whiteSpace: "nowrap",
      fontFamily: "inherit",
      fontWeight: equipF === eq ? 700 : 400,
      flexShrink: 0
    }
  }, eq))), h("div", {
    style: {
      display: "flex",
      gap: 6,
      overflowX: "auto",
      paddingBottom: 8
    }
  }, ["Все", ...Object.keys(GC)].map(g => h("button", {
    key: g,
    onClick: () => setGroupF(g),
    style: {
      padding: "5px 12px",
      borderRadius: 20,
      border: `1px solid ${groupF === g ? GC[g] || T.accent : T.border}`,
      background: groupF === g ? (GC[g] || T.accent) + "22" : "none",
      color: groupF === g ? GC[g] || T.accent : T.muted,
      fontSize: 12,
      cursor: "pointer",
      whiteSpace: "nowrap",
      fontFamily: "inherit",
      fontWeight: groupF === g ? 700 : 400,
      flexShrink: 0
    }
  }, g)))), h("div", {
    style: {
      overflowY: "auto",
      flex: 1
    }
  }, search && !EXLIB.find(e => e.n.toLowerCase() === search.toLowerCase()) && h("div", {
    onClick: () => {
      addEx(search.trim());
      setShowPicker(false);
      setSearch("");
    },
    style: {
      display: "flex",
      alignItems: "center",
      gap: 12,
      padding: "12px 16px",
      cursor: "pointer",
      borderBottom: `1px solid ${T.border}`,
      background: T.accent + "10"
    }
  }, h("div", {
    style: {
      width: 52,
      height: 52,
      borderRadius: 12,
      background: T.accent + "22",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: 22,
      flexShrink: 0
    }
  }, "+"), h("div", null, h("div", {
    style: {
      fontSize: 15,
      fontWeight: 700,
      color: T.accent
    }
  }, "Добавить «", search, "»"), h("div", {
    style: {
      fontSize: 12,
      color: T.muted
    }
  }, "Своё упражнение"))), filteredEx.map(ex => h(ExRow, {
    key: ex.n,
    ex: ex,
    selected: sel.includes(ex.n),
    onToggle: () => setSel(s => s.includes(ex.n) ? s.filter(n => n !== ex.n) : [...s, ex.n]),
    T: T
  })), filteredEx.length === 0 && h("div", {
    style: {
      textAlign: "center",
      color: T.muted,
      padding: "40px 0",
      fontSize: 14
    }
  }, "Ничего не найдено")), sel.length > 0 && h("div", {
    style: {
      padding: "12px 16px",
      borderTop: `1px solid ${T.border}`,
      flexShrink: 0
    }
  }, h(Btn, {
    T: T,
    v: "accent",
    onClick: addPickerSel
  }, "Добавить ", sel.length, " упражнения")))));
}
