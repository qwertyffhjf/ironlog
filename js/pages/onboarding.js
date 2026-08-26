// IronLog — страница

function Onboarding({
  T,
  onDone
}) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [sex, setSex] = useState("male");
  const [goal, setGoal] = useState("strength");
  const [level, setLevel] = useState("beginner");
  return h("div", {
    style: {
      background: T.bg,
      minHeight: "100vh",
      color: T.text,
      fontFamily: "system-ui,sans-serif",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: "24px 20px"
    }
  }, h(GStyle, {
    T: T
  }), step === 0 && h("div", {
    className: "pe",
    style: {
      width: "100%",
      maxWidth: 380,
      textAlign: "center"
    }
  }, h("div", {
    style: {
      fontSize: 60,
      marginBottom: 16
    }
  }, "💪"), h("div", {
    style: {
      fontSize: 28,
      fontWeight: 800,
      marginBottom: 8
    }
  }, "IronLog"), h("div", {
    style: {
      fontSize: 15,
      color: T.muted,
      marginBottom: 28
    }
  }, "Твой персональный трекер тренировок"), h("div", {
    style: {
      textAlign: "left",
      marginBottom: 14
    }
  }, h("div", {
    style: {
      fontSize: 12,
      color: T.muted,
      marginBottom: 8
    }
  }, "Как тебя зовут?"), h("input", {
    type: "text",
    placeholder: "Имя...",
    value: name,
    onChange: e => setName(e.target.value),
    onKeyDown: e => e.key === "Enter" && name.trim() && setStep(1)
  })), h("div", {
    style: {
      textAlign: "left",
      marginBottom: 20
    }
  }, h("div", {
    style: {
      fontSize: 12,
      color: T.muted,
      marginBottom: 8
    }
  }, "Пол"), h("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 10
    }
  }, [["male", "👨 Мужской"], ["female", "👩 Женский"]].map(([k, l]) => h("button", {
    key: k,
    onClick: () => setSex(k),
    style: {
      padding: "12px",
      borderRadius: 12,
      border: `2px solid ${sex === k ? T.accent : T.border}`,
      background: sex === k ? T.accent + "22" : T.card,
      color: T.text,
      cursor: "pointer",
      fontFamily: "inherit",
      fontWeight: sex === k ? 700 : 400
    }
  }, l)))), h("div", {
    style: {
      background: T.card,
      borderRadius: 16,
      padding: 16,
      marginBottom: 20
    }
  }, h(BodyMap, {
    sex: sex,
    active: [],
    size: 130
  })), h(Btn, {
    T: T,
    v: "accent",
    disabled: !name.trim(),
    onClick: () => setStep(1)
  }, "Начать →")), step === 1 && h("div", {
    className: "pe",
    style: {
      width: "100%",
      maxWidth: 380
    }
  }, h("div", {
    style: {
      fontSize: 22,
      fontWeight: 800,
      marginBottom: 4
    }
  }, "Привет, ", name, "! 👋"), h("div", {
    style: {
      fontSize: 15,
      color: T.muted,
      marginBottom: 20
    }
  }, "Твоя цель?"), h("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 10,
      marginBottom: 20
    }
  }, [["strength", "💪 Сила"], ["muscle", "🏋️ Масса"], ["fat", "🔥 Похудение"], ["endurance", "🏃 Выносливость"]].map(([k, l]) => h("button", {
    key: k,
    onClick: () => setGoal(k),
    style: {
      padding: "16px",
      borderRadius: 16,
      border: `2px solid ${goal === k ? T.accent : T.border}`,
      background: goal === k ? T.accent + "22" : T.card,
      color: T.text,
      cursor: "pointer",
      fontFamily: "inherit",
      fontWeight: goal === k ? 700 : 400,
      textAlign: "center"
    }
  }, l))), h(Btn, {
    T: T,
    v: "accent",
    onClick: () => setStep(2)
  }, "Далее →")), step === 2 && h("div", {
    className: "pe",
    style: {
      width: "100%",
      maxWidth: 380
    }
  }, h("div", {
    style: {
      fontSize: 22,
      fontWeight: 800,
      marginBottom: 4
    }
  }, "Уровень подготовки"), h("div", {
    style: {
      fontSize: 15,
      color: T.muted,
      marginBottom: 20
    }
  }, "Для подбора программ"), h("div", {
    style: {
      display: "flex",
      flexDirection: "column",
      gap: 10,
      marginBottom: 20
    }
  }, [["beginner", "🌱 Новичок"], ["intermediate", "⚡ Средний"], ["advanced", "🔥 Продвинутый"]].map(([k, l]) => h("button", {
    key: k,
    onClick: () => setLevel(k),
    style: {
      padding: "16px",
      borderRadius: 16,
      border: `2px solid ${level === k ? T.accent : T.border}`,
      background: level === k ? T.accent + "22" : T.card,
      color: T.text,
      cursor: "pointer",
      fontFamily: "inherit",
      fontWeight: level === k ? 700 : 400,
      textAlign: "left"
    }
  }, l))), h(Btn, {
    T: T,
    v: "accent",
    onClick: () => onDone({
      name,
      sex,
      goal,
      level,
      unit: "кг",
      theme: sysPref()
    })
  }, "Поехали! 🚀")));
}
