// IronLog — корневой компонент и маршрутизация

function App() {
  const [page, setPage] = useState("home");
  const [workouts, setWorkouts] = useState([]);
  const [prs, setPrs] = useState({});
  const [settings, setSettings] = useState({
    name: "Атлет",
    unit: "кг",
    theme: sysPref(),
    sex: "male"
  });
  const [draft, setDraft] = useState(null);
  const [chat, setChat] = useState([]);
  const [onboarded, setOnboarded] = useState(false);
  const [activeProg, setActiveProg] = useState(null);
  const [restTimer, setRestTimer] = useState(null);
  const [restOn, setRestOn] = useState(false);
  const [restDur, setRestDur] = useState(90);
  const [wDur, setWDur] = useState(0);
  const [wOn, setWOn] = useState(false);
  const [finishModal, setFinishModal] = useState(false);
  const tRef = useRef(null),
    wRef = useRef(null);
  const T = settings.theme === "light" ? LIGHT : DARK;
  useEffect(() => {
    // Рекорды пересчитываем из истории при каждом старте: так они не разъезжаются
    // с данными, а старый плоский формат подхватывается без потерь.
    Promise.all([db.get("workouts"), db.get("prs")]).then(([wv, pv]) => {
      const ws = Array.isArray(wv) ? wv : [];
      if (ws.length) setWorkouts(ws);
      const merged = flatPRs(migratePRs(ws, pv && typeof pv === "object" ? pv : {}));
      setPrs(merged);
      db.set("prs", merged);
    });
    db.get("settings").then(v => {
      if (v?.theme) setSettings(s => ({
        ...s,
        ...v
      }));
    });
    db.get("draft").then(v => {
      if (v?.date) setDraft(v);
    });
    db.get("chat").then(v => {
      if (Array.isArray(v)) setChat(v);
    });
    db.get("onboarded").then(v => {
      setOnboarded(!!v);
    });
    db.get("activeProg").then(v => {
      if (v) setActiveProg(v);
    });
  }, []);
  useEffect(() => {
    db.set("draft", draft);
  }, [draft]);
  useEffect(() => {
    if (chat.length) db.set("chat", chat.slice(-40));
  }, [chat]);
  useEffect(() => {
    clearInterval(tRef.current);
    if (restOn) tRef.current = setInterval(() => setRestTimer(t => {
      if (t <= 1) {
        setRestOn(false);
        beep();
        return 0;
      }
      return t - 1;
    }), 1000);
    return () => clearInterval(tRef.current);
  }, [restOn]);
  useEffect(() => {
    clearInterval(wRef.current);
    if (wOn) wRef.current = setInterval(() => setWDur(d => d + 1), 1000);
    return () => clearInterval(wRef.current);
  }, [wOn]);
  function saveW(u) {
    setWorkouts(u);
    db.set("workouts", u);
  }
  function saveP(u) {
    setPrs(u);
    db.set("prs", u);
  }
  function saveS(s) {
    setSettings(s);
    db.set("settings", s);
  }
  function saveAP(p) {
    setActiveProg(p);
    db.set("activeProg", p);
  }
  function finishOnboarding(data) {
    saveS({
      ...settings,
      ...data
    });
    setOnboarded(true);
    db.set("onboarded", true);
  }
  function startActiveProg(progId) {
    saveAP({
      progId,
      week: 1,
      dayIdx: 0,
      startDate: Date.now()
    });
  }
  function advanceActiveProg() {
    if (!activeProg) return;
    const prog = PROGRAMS.find(p => p.id === activeProg.progId);
    if (!prog) return;
    const nd = activeProg.dayIdx + 1;
    if (nd >= prog.days.length) {
      const nw = activeProg.week + 1;
      saveAP(nw > prog.weeks ? {
        ...activeProg,
        done: true
      } : {
        ...activeProg,
        week: nw,
        dayIdx: 0
      });
    } else saveAP({
      ...activeProg,
      dayIdx: nd
    });
  }
  function startWorkout(tmpl = null, fromActive = false) {
    const exs = tmpl ? tmpl.exercises.map(n => ({
      name: n,
      sets: [],
      plan: {
        sets: tmpl.sets,
        reps: tmpl.reps
      }
    })) : [];
    setDraft({
      date: Date.now(),
      exercises: exs,
      note: "",
      fromActive
    });
    setWDur(0);
    setWOn(true);
    setRestTimer(null);
    setRestOn(false);
    setPage("workout");
  }
  function resumeWorkout() {
    setWOn(true);
    setPage("workout");
  }
  function discardDraft() {
    setDraft(null);
    db.del("draft");
    setPage("home");
  }
  function addEx(n) {
    setDraft(d => ({
      ...d,
      exercises: [...d.exercises, {
        name: n,
        sets: [],
        plan: null
      }]
    }));
  }
  function moveEx(ei, dir) {
    setDraft(d => {
      const exs = [...d.exercises],
        ni = ei + dir;
      if (ni < 0 || ni >= exs.length) return d;
      [exs[ei], exs[ni]] = [exs[ni], exs[ei]];
      return {
        ...d,
        exercises: exs
      };
    });
  }
  function addSet(ei, w, r) {
    const wt = parseFloat(w) || 0,
      rp = parseInt(r) || 0;
    if (!wt || !rp) return false;
    setDraft(d => ({
      ...d,
      exercises: d.exercises.map((ex, i) => i === ei ? {
        ...ex,
        sets: [...ex.sets, {
          w: wt,
          r: rp
        }]
      } : ex)
    }));
    const nm = draft.exercises[ei].name;
    if (wt > (prs[nm] || 0)) {
      saveP({
        ...prs,
        [nm]: wt
      });
    }
    setRestTimer(restDur);
    setRestOn(true);
    return true;
  }
  function editSet(ei, si, w, r) {
    setDraft(d => ({
      ...d,
      exercises: d.exercises.map((ex, i) => i === ei ? {
        ...ex,
        sets: ex.sets.map((s, j) => j === si ? {
          w: parseFloat(w) || 0,
          r: parseInt(r) || 0
        } : s)
      } : ex)
    }));
  }
  function removeSet(ei, si) {
    setDraft(d => ({
      ...d,
      exercises: d.exercises.map((ex, i) => i === ei ? {
        ...ex,
        sets: ex.sets.filter((_, j) => j !== si)
      } : ex)
    }));
  }
  function removeEx(ei) {
    setDraft(d => ({
      ...d,
      exercises: d.exercises.filter((_, i) => i !== ei)
    }));
  }
  function setNote(n) {
    setDraft(d => ({
      ...d,
      note: n
    }));
  }
  function confirmFinish() {
    if (draft?.exercises?.length > 0) {
      saveW([{
        ...draft,
        duration: wDur
      }, ...workouts]);
    }
    if (draft?.fromActive) advanceActiveProg();
    setDraft(null);
    db.del("draft");
    setWOn(false);
    setWDur(0);
    setRestOn(false);
    setRestTimer(null);
    setFinishModal(false);
    setPage("home");
  }
  function exportData() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify({
      workouts,
      prs
    }, null, 2)], {
      type: "application/json"
    }));
    a.download = "ironlog.json";
    a.click();
  }

  // Импорт тренировок: replace — заменить всё (восстановление из бэкапа),
  // иначе слить с текущими. Рекорды пересчитываются из итогового массива.
  function importWorkouts(newWs, replace) {
    if (!Array.isArray(newWs) || !newWs.length) return 0;
    const merged = (replace ? newWs.slice() : [...newWs, ...workouts]).sort((a, b) => b.date - a.date);
    saveW(merged);
    saveP(flatPRs(migratePRs(merged, {})));
    return newWs.length;
  }
  const curVol = draft ? volOf(draft) : 0;
  const streak = calcStreak(workouts);
  const thisWeek = workouts.filter(w => weekOf(w.date) === weekOf(Date.now()));
  const weekVol = Math.round(thisWeek.reduce((s, w) => s + volOf(w), 0));
  const P = {
    T,
    settings,
    workouts,
    prs,
    draft,
    restTimer,
    restOn,
    restDur,
    wDur,
    curVol,
    streak,
    chat,
    setChat,
    activeProg,
    setRestDur,
    addEx,
    moveEx,
    addSet,
    editSet,
    removeSet,
    removeEx,
    setNote,
    startWorkout,
    resumeWorkout,
    discardDraft,
    startActiveProg,
    saveAP,
    saveSettings: saveS,
    exportData,
    importWorkouts,
    volOf,
    go: setPage,
    requestFinish: () => setFinishModal(true),
    startRest: () => {
      setRestTimer(restDur);
      setRestOn(true);
    },
    stopRest: () => {
      setRestOn(false);
      setRestTimer(null);
    }
  };
  if (!onboarded) return h(Onboarding, {
    T: T,
    onDone: finishOnboarding
  });
  return h("div", {
    style: {
      background: T.bg,
      minHeight: "100vh",
      color: T.text,
      fontFamily: "system-ui,sans-serif"
    }
  }, h(GStyle, {
    T: T
  }), page === "home" && h(HomePage, {
    ...P,
    thisWeek: thisWeek,
    weekVol: weekVol
  }), page === "workout" && h(WorkoutPage, P), page === "programs" && h(ProgramsPage, P), page === "history" && h(HistoryPage, P), page === "progress" && h(ProgressPage, P), page === "achievements" && h(AchievementsPage, P), page === "calculator" && h(CalculatorPage, P), page === "coach" && h(CoachPage, P), page === "settings" && h(SettingsPage, P), page === "account" && h(AccountPage, P), page === "share" && h(SharePage, P), finishModal && h("div", {
    style: {
      position: "fixed",
      inset: 0,
      background: "rgba(0,0,0,.75)",
      zIndex: 100,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: 20
    }
  }, h("div", {
    style: {
      background: T.card,
      borderRadius: 20,
      padding: 20,
      width: "100%",
      maxWidth: 360
    }
  }, h("div", {
    style: {
      fontSize: 17,
      fontWeight: 800,
      marginBottom: 8
    }
  }, "Завершить тренировку?"), h("div", {
    style: {
      fontSize: 14,
      color: T.muted,
      marginBottom: 16
    }
  }, "Записано ", draft?.exercises?.reduce((s, e) => s + (e.sets || []).length, 0) || 0, " подходов · ", Math.round(curVol), " ", settings.unit), h("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 10
    }
  }, h(Btn, {
    T: T,
    v: "accent",
    onClick: confirmFinish
  }, "Завершить"), h(Btn, {
    T: T,
    v: "ghost",
    onClick: () => setFinishModal(false)
  }, "Продолжить")))));
}
