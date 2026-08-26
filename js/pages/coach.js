// IronLog — страница

function CoachPage({
  T,
  workouts,
  prs,
  settings,
  chat,
  setChat,
  go
}) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const ctx = `Ты профессиональный персональный тренер. Отвечай на русском, кратко и по делу. Имя: ${settings.name}. Тренировок: ${workouts.length}. ЛР: ${Object.entries(prs).slice(0, 5).map(([n, v]) => `${n} ${v}кг`).join(", ") || "нет"}.`;
  const msgs = chat.length ? chat : [{
    role: "bot",
    text: aiConfigured(settings) ? `Привет, ${settings.name}! 💪 Я твой ИИ-тренер. Спроси про технику, программу или питание.` : "ИИ-тренер пока не настроен. Открой Настройки → ИИ-тренер и укажи свой API-ключ или адрес прокси."
  }];
  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth"
    });
  }, [msgs, loading]);
  const send = async () => {
    if (!input.trim() || loading) return;
    const q = input.trim();
    setInput("");
    const newMsgs = [...msgs, {
      role: "user",
      text: q
    }];
    setChat(newMsgs);
    setLoading(true);
    try {
      const hist = newMsgs.slice(-8).map(m => ({
        role: m.role === "user" ? "user" : "assistant",
        content: m.text
      }));
      const answer = await aiAsk(ctx, hist);
      setChat(m => [...m, {
        role: "bot",
        text: answer
      }]);
    } catch (e) {
      setChat(m => [...m, {
        role: "bot",
        text: e.message || "Ошибка соединения."
      }]);
    }
    setLoading(false);
  };
  const quick = ["Составь программу на 3 дня", "Техника приседа", "Сколько белка?", "Как восстановиться?"];
  return h("div", {
    style: {
      display: "flex",
      flexDirection: "column",
      height: "100vh"
    }
  }, h("div", {
    style: {
      padding: "12px 16px",
      borderBottom: `1px solid ${T.border}`,
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between"
    }
  }, h("div", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: 12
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
  }, "🤖 ИИ-тренер")), chat.length > 0 && h("button", {
    onClick: () => setChat([]),
    style: {
      background: "none",
      border: "none",
      color: T.muted,
      fontSize: 12,
      cursor: "pointer",
      fontFamily: "inherit"
    }
  }, "Очистить")), h("div", {
    style: {
      flex: 1,
      overflowY: "auto",
      padding: "16px"
    }
  }, msgs.map((m, i) => h("div", {
    key: i,
    style: {
      display: "flex",
      justifyContent: m.role === "user" ? "flex-end" : "flex-start",
      marginBottom: 12
    }
  }, h("div", {
    style: {
      maxWidth: "82%",
      background: m.role === "user" ? T.accent : T.card,
      color: m.role === "user" ? "#000" : T.text,
      borderRadius: m.role === "user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
      padding: "12px 16px",
      fontSize: 14,
      lineHeight: 1.6,
      whiteSpace: "pre-wrap"
    }
  }, m.text))), loading && h("div", {
    style: {
      display: "flex",
      justifyContent: "flex-start",
      marginBottom: 12
    }
  }, h("div", {
    style: {
      background: T.card,
      borderRadius: "18px 18px 18px 4px",
      padding: "12px 16px",
      color: T.muted,
      fontSize: 14
    }
  }, "Думаю...")), msgs.length <= 1 && h("div", {
    style: {
      display: "flex",
      flexWrap: "wrap",
      gap: 8,
      marginTop: 8
    }
  }, quick.map(q => h("button", {
    key: q,
    onClick: () => setInput(q),
    style: {
      padding: "8px 14px",
      borderRadius: 12,
      border: `1px solid ${T.border}`,
      background: T.card2,
      color: T.muted2,
      fontSize: 13,
      cursor: "pointer",
      fontFamily: "inherit"
    }
  }, q))), h("div", {
    ref: bottomRef
  })), h("div", {
    style: {
      padding: "12px 16px",
      borderTop: `1px solid ${T.border}`,
      display: "flex",
      gap: 10
    }
  }, h("input", {
    type: "text",
    placeholder: "Задай вопрос...",
    value: input,
    onChange: e => setInput(e.target.value),
    onKeyDown: e => e.key === "Enter" && send(),
    style: {
      flex: 1
    }
  }), h("button", {
    onClick: send,
    disabled: loading || !input.trim(),
    style: {
      background: T.accent,
      color: "#000",
      border: "none",
      borderRadius: 12,
      padding: "12px 18px",
      fontWeight: 800,
      fontSize: 15,
      cursor: "pointer",
      fontFamily: "inherit",
      opacity: !input.trim() || loading ? .5 : 1
    }
  }, "→")));
}
