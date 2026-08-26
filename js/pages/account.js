// IronLog — страница

function AccountPage({
  T,
  settings,
  workouts,
  prs,
  streak,
  saveSettings,
  go,
  volOf
}) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(settings.name || "Атлет");
  const [bio, setBio] = useState(settings.bio || "");
  const [age, setAge] = useState(settings.age || "");
  const [height, setHeight] = useState(settings.height || "");
  const [weight, setWeight] = useState(settings.weight || "");
  const [goal, setGoal] = useState(settings.goal || "strength");
  const totalVol = Math.round(workouts.reduce((s, w) => s + volOf(w), 0));
  const totalSets = workouts.reduce((s, w) => s + (w.exercises || []).reduce((ss, ex) => ss + (ex.sets || []).length, 0), 0);
  const firstDate = workouts.length ? fmtDate(workouts[workouts.length - 1].date) : null;
  const goalNames = {
    "strength": "💪 Набор силы",
    "muscle": "🏋️ Набор массы",
    "fat": "🔥 Похудение",
    "endurance": "🏃 Выносливость"
  };
  const save = () => {
    saveSettings({
      ...settings,
      name,
      bio,
      age,
      height,
      weight,
      goal
    });
    setEditing(false);
  };
  const initials = name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2) || "?";
  const topPRs = Object.entries(prs).sort((a, b) => b[1] - a[1]).slice(0, 5);
  return h("div", {
    className: "pe",
    style: {
      padding: "16px 16px 40px"
    }
  }, h("div", {
    style: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 20
    }
  }, h("button", {
    onClick: () => go("home"),
    style: {
      background: "none",
      border: "none",
      color: T.accent,
      fontSize: 15,
      cursor: "pointer",
      padding: 0
    }
  }, "← Назад"), h("span", {
    style: {
      fontSize: 18,
      fontWeight: 800
    }
  }, "Мой аккаунт"), h("button", {
    onClick: () => editing ? save() : setEditing(true),
    style: {
      background: "none",
      border: "none",
      color: T.accent,
      fontSize: 15,
      cursor: "pointer",
      fontFamily: "inherit",
      fontWeight: 700
    }
  }, editing ? "Сохранить" : "Изменить")), h("div", {
    style: {
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      marginBottom: 24
    }
  }, h("div", {
    style: {
      width: 88,
      height: 88,
      borderRadius: "50%",
      background: `linear-gradient(135deg,${T.accent},${T.orange})`,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: 32,
      fontWeight: 800,
      color: "#000",
      marginBottom: 12
    }
  }, initials), editing ? h("input", {
    type: "text",
    value: name,
    onChange: e => setName(e.target.value),
    style: {
      textAlign: "center",
      fontSize: 20,
      fontWeight: 800,
      marginBottom: 8,
      maxWidth: 240
    }
  }) : h("div", {
    style: {
      fontSize: 22,
      fontWeight: 800,
      marginBottom: 4
    }
  }, name), editing ? h("textarea", {
    placeholder: "О себе...",
    value: bio,
    onChange: e => setBio(e.target.value),
    rows: 2,
    style: {
      textAlign: "center",
      fontSize: 13,
      maxWidth: 280
    }
  }) : h("div", {
    style: {
      fontSize: 13,
      color: T.muted,
      textAlign: "center",
      maxWidth: 280
    }
  }, bio || "Нет описания"), firstDate && h("div", {
    style: {
      fontSize: 12,
      color: T.muted,
      marginTop: 6
    }
  }, "В приложении с ", firstDate)), h("div", {
    style: {
      background: T.card,
      borderRadius: 18,
      padding: "16px",
      marginBottom: 14
    }
  }, h("div", {
    style: {
      fontSize: 13,
      fontWeight: 700,
      marginBottom: 12
    }
  }, "Физические данные"), h("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr 1fr",
      gap: 10,
      marginBottom: 12
    }
  }, [["Возраст", age, setAge, "лет"], ["Рост", height, setHeight, "см"], ["Вес", weight, setWeight, "кг"]].map(([l, v, fn, u]) => h("div", {
    key: l,
    style: {
      background: T.card2,
      borderRadius: 12,
      padding: "10px",
      textAlign: "center"
    }
  }, h("div", {
    style: {
      fontSize: 11,
      color: T.muted,
      marginBottom: 4
    }
  }, l), editing ? h("input", {
    type: "number",
    value: v,
    onChange: e => fn(e.target.value),
    style: {
      textAlign: "center",
      padding: "4px",
      fontSize: 16,
      fontWeight: 700
    }
  }) : h("div", {
    style: {
      fontSize: 18,
      fontWeight: 800,
      color: T.accent
    }
  }, v || "—", h("span", {
    style: {
      fontSize: 11,
      color: T.muted,
      fontWeight: 400
    }
  }, " ", v ? u : ""))))), h("div", {
    style: {
      fontSize: 12,
      color: T.muted,
      marginBottom: 8
    }
  }, "Цель"), editing ? h("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 8
    }
  }, Object.entries(goalNames).map(([k, l]) => h("button", {
    key: k,
    onClick: () => setGoal(k),
    style: {
      padding: "10px",
      borderRadius: 12,
      border: `1px solid ${goal === k ? T.accent : T.border}`,
      background: goal === k ? T.accent + "22" : T.card2,
      color: goal === k ? T.accent : T.muted,
      fontSize: 13,
      cursor: "pointer",
      fontFamily: "inherit",
      fontWeight: goal === k ? 700 : 400
    }
  }, l))) : h("div", {
    style: {
      background: T.card2,
      borderRadius: 12,
      padding: "10px 14px",
      fontSize: 14,
      fontWeight: 600,
      color: T.accent
    }
  }, goalNames[goal] || "Не указана")), h("div", {
    style: {
      background: T.card,
      borderRadius: 18,
      padding: "16px",
      marginBottom: 14
    }
  }, h("div", {
    style: {
      fontSize: 13,
      fontWeight: 700,
      marginBottom: 12
    }
  }, "Статистика"), h("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 10
    }
  }, [["🏋️ Тренировок", workouts.length], ["📦 Подходов", totalSets], ["⚡ Объём", totalVol.toLocaleString() + " кг"], ["🏆 Рекорды", Object.keys(prs).length]].map(([l, v]) => h("div", {
    key: l,
    style: {
      background: T.card2,
      borderRadius: 12,
      padding: "12px",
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
      fontSize: 12,
      color: T.muted,
      marginTop: 2
    }
  }, l)))), streak > 0 && h("div", {
    style: {
      background: T.card2,
      borderRadius: 12,
      padding: "12px",
      display: "flex",
      alignItems: "center",
      gap: 10,
      marginTop: 10
    }
  }, h("span", {
    style: {
      fontSize: 24
    }
  }, "🔥"), h("div", {
    style: {
      fontWeight: 700,
      color: T.accent
    }
  }, "Стрик: ", streak, " ", streak === 1 ? "день" : streak < 5 ? "дня" : "дней"))), topPRs.length > 0 && h("div", {
    style: {
      background: T.card,
      borderRadius: 18,
      padding: "16px",
      marginBottom: 14
    }
  }, h("div", {
    style: {
      fontSize: 13,
      fontWeight: 700,
      marginBottom: 12
    }
  }, "🥇 Топ рекордов"), topPRs.map(([n, val], i) => h("div", {
    key: n,
    style: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "8px 0",
      borderBottom: i < topPRs.length - 1 ? `1px solid ${T.border}` : "none"
    }
  }, h("div", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: 10
    }
  }, h("span", {
    style: {
      fontSize: 16,
      width: 24,
      textAlign: "center"
    }
  }, ["🥇", "🥈", "🥉", "4️⃣", "5️⃣"][i]), h("span", {
    style: {
      fontSize: 14
    }
  }, n)), h("span", {
    style: {
      fontSize: 16,
      fontWeight: 800,
      color: T.accent
    }
  }, val, " кг")))), editing && h(Btn, {
    T: T,
    v: "accent",
    onClick: save,
    style: {
      marginTop: 4
    }
  }, "Сохранить изменения"));
}
