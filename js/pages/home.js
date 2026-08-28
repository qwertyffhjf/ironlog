// IronLog — страница

function HomePage({
  T,
  settings,
  workouts,
  prs,
  draft,
  streak,
  activeProg,
  startWorkout,
  resumeWorkout,
  discardDraft,
  go,
  volOf,
  exportData,
  thisWeek,
  weekVol
}) {
  const total = workouts.length,
    kg = Math.round(workouts.reduce((s, w) => s + volOf(w), 0)),
    prC = Object.keys(prs).length;
  const ap = activeProg && !activeProg.done ? PROGRAMS.find(p => p.id === activeProg.progId) : null;
  const nextDay = ap ? ap.days[activeProg.dayIdx] : null;
  const progPct = ap ? Math.round(((activeProg.week - 1) * ap.days.length + activeProg.dayIdx) / (ap.weeks * ap.days.length) * 100) : 0;
  return h("div", {
    className: "pe",
    style: {
      padding: "28px 16px 40px"
    }
  }, h("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "flex-start",
      marginBottom: 20
    }
  }, h("div", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: 12
    }
  }, h(AppIcon, {
    size: 44
  }), h("div", null, h("div", {
    style: {
      fontSize: 12,
      color: T.muted,
      letterSpacing: 3,
      textTransform: "uppercase"
    }
  }, "Привет, ", settings.name), h("div", {
    style: {
      fontSize: 24,
      fontWeight: 800,
      lineHeight: 1.1
    }
  }, "Штанга ждёт.", h("br", null), h("span", {
    style: {
      color: T.accent
    }
  }, "Ты нет? 💪")))), h("button", {
    onClick: () => go("settings"),
    style: {
      background: T.card,
      border: "none",
      borderRadius: 12,
      padding: "10px 14px",
      color: T.muted,
      cursor: "pointer",
      fontSize: 18
    }
  }, "⚙")), ap && nextDay && h("div", {
    style: {
      background: T.card,
      border: `1px solid ${T.accent}44`,
      borderRadius: 18,
      padding: "14px 16px",
      marginBottom: 14
    }
  }, h("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      marginBottom: 6
    }
  }, h("div", {
    style: {
      fontSize: 13,
      color: T.accent,
      fontWeight: 700
    }
  }, ap.name), h("div", {
    style: {
      fontSize: 12,
      color: T.muted
    }
  }, "Нед. ", activeProg.week, "/", ap.weeks)), h("div", {
    style: {
      height: 4,
      borderRadius: 99,
      background: T.border,
      marginBottom: 10
    }
  }, h("div", {
    style: {
      height: "100%",
      width: `${progPct}%`,
      background: T.accent,
      borderRadius: 99
    }
  })), h("div", {
    style: {
      fontSize: 15,
      fontWeight: 700,
      marginBottom: 4
    }
  }, "Следующая: ", nextDay.name), h("div", {
    style: {
      fontSize: 12,
      color: T.muted,
      marginBottom: 12
    }
  }, nextDay.exercises.slice(0, 3).join(" · ")), h(Btn, {
    T: T,
    v: "accent",
    onClick: () => startWorkout(nextDay, true),
    style: {
      padding: "12px",
      fontWeight: 800
    }
  }, "Начать по программе →")), thisWeek.length > 0 && h("div", {
    style: {
      background: T.card,
      borderRadius: 18,
      padding: "14px 16px",
      marginBottom: 12
    }
  }, h("div", {
    style: {
      fontSize: 11,
      color: T.muted,
      fontWeight: 700,
      textTransform: "uppercase",
      letterSpacing: 1,
      marginBottom: 8
    }
  }, "Эта неделя"), h("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "repeat(3,1fr)",
      gap: 8
    }
  }, [["Тренировок", thisWeek.length], ["Объём", weekVol + " кг"], ["Рекорды", prC]].map(([l, v]) => h("div", {
    key: l,
    style: {
      textAlign: "center"
    }
  }, h("div", {
    style: {
      fontSize: 18,
      fontWeight: 800,
      color: T.accent
    }
  }, v), h("div", {
    style: {
      fontSize: 11,
      color: T.muted,
      marginTop: 2
    }
  }, l))))), streak > 0 && h("div", {
    style: {
      background: T.card,
      borderRadius: 16,
      padding: "12px 16px",
      marginBottom: 12,
      display: "flex",
      alignItems: "center",
      gap: 12
    }
  }, h("span", {
    style: {
      fontSize: 26
    }
  }, "🔥"), h("div", null, h("div", {
    style: {
      fontWeight: 800,
      color: T.accent
    }
  }, "Стрик ", streak, " ", streak === 1 ? "день" : streak < 5 ? "дня" : "дней", "!"), h("div", {
    style: {
      fontSize: 12,
      color: T.muted
    }
  }, "Не прерывай серию"))), h(PlateauAlert, {
    T: T,
    workouts: workouts,
    go: go
  }), h(InjuryAlert, {
    T: T,
    workouts: workouts,
    go: go
  }), draft && h("div", {
    style: {
      background: T.card,
      border: `1px solid ${T.accent}55`,
      borderRadius: 18,
      padding: "14px 16px",
      marginBottom: 14
    }
  }, h("div", {
    style: {
      fontSize: 13,
      color: T.accent,
      fontWeight: 700,
      marginBottom: 6
    }
  }, "⚡ Незавершённая тренировка"), h("div", {
    style: {
      fontSize: 13,
      color: T.muted,
      marginBottom: 12
    }
  }, draft.exercises.length, " упр"), h("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 10
    }
  }, h(Btn, {
    T: T,
    v: "accent",
    onClick: resumeWorkout
  }, "Продолжить"), h(Btn, {
    T: T,
    v: "ghost",
    onClick: discardDraft
  }, "Удалить"))), h("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "repeat(3,1fr)",
      gap: 10,
      marginBottom: 18
    }
  }, [["Тренировок", total], ["Объём, кг", kg.toLocaleString()], ["Рекорды", prC]].map(([l, v]) => h("div", {
    key: l,
    style: {
      background: T.card,
      borderRadius: 18,
      padding: "14px 8px",
      textAlign: "center"
    }
  }, h("div", {
    style: {
      fontSize: 20,
      fontWeight: 800,
      color: T.accent
    }
  }, v), h("div", {
    style: {
      fontSize: 11,
      color: T.muted,
      marginTop: 2
    }
  }, l)))), !draft && h(Btn, {
    T: T,
    v: ap ? "dark" : "accent",
    onClick: () => startWorkout(null),
    style: {
      marginBottom: 10,
      fontSize: ap ? 15 : 17,
      fontWeight: 800
    }
  }, ap ? "+ Свободная тренировка" : "+ Новая тренировка"), h(Btn, {
    T: T,
    v: "dark",
    onClick: () => go("programs"),
    style: {
      marginBottom: 10
    }
  }, "🗓 Программы"), h("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 10,
      marginBottom: 10
    }
  }, h(Btn, {
    T: T,
    v: "dark",
    onClick: () => go("history")
  }, "📋 История"), h(Btn, {
    T: T,
    v: "dark",
    onClick: () => go("progress")
  }, "📈 Прогресс")), h("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 10,
      marginBottom: 10
    }
  }, h(Btn, {
    T: T,
    v: "dark",
    onClick: () => go("achievements")
  }, "🏆 Достижения"), h(Btn, {
    T: T,
    v: "dark",
    onClick: () => go("calculator")
  }, "🧮 Калькулятор")), h("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 10,
      marginBottom: 10
    }
  }, h(Btn, {
    T: T,
    v: "dark",
    onClick: () => go("coach")
  }, "🤖 ИИ-тренер"), h(Btn, {
    T: T,
    v: "dark",
    onClick: () => go("account")
  }, "👤 Аккаунт")), workouts.length > 0 && h(Btn, { T: T, v: "dark", onClick: () => go("share"), style: { marginTop: 4 } }, "📤 Поделиться прогрессом"), workouts.length > 0 && h(Btn, {
    T: T,
    v: "ghost",
    onClick: exportData,
    style: {
      marginTop: 4
    }
  }, "⬇ Экспорт JSON"));
}
