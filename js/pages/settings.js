// IronLog — страница

function SettingsPage({
  T,
  settings,
  saveSettings,
  go,
  exportData
}) {
  const [name, setName] = useState(settings.name || "Атлет");
  const [unit, setUnit] = useState(settings.unit || "кг");
  const [theme, setTheme] = useState(settings.theme || "dark");
  const [confirm, setConfirm] = useState(false);
  const [aiMode, setAiMode] = useState(settings.aiMode || "off");
  const [aiKey, setAiKey] = useState(settings.aiKey || "");
  const [aiProxy, setAiProxy] = useState(settings.aiProxy || "");
  const save = () => saveSettings({
    ...settings,
    name,
    unit,
    theme,
    aiMode,
    aiKey,
    aiProxy
  });
  return h("div", {
    className: "pe",
    style: {
      padding: "16px 16px 40px"
    }
  }, h("div", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: 12,
      marginBottom: 24
    }
  }, h("button", {
    onClick: () => {
      save();
      go("home");
    },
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
  }, "Настройки")), h("div", {
    style: {
      background: T.card,
      borderRadius: 18,
      padding: "16px",
      marginBottom: 14
    }
  }, h("div", {
    style: {
      fontSize: 12,
      color: T.muted,
      marginBottom: 8
    }
  }, "Имя"), h("input", {
    type: "text",
    value: name,
    onChange: e => setName(e.target.value)
  })), h("div", {
    style: {
      background: T.card,
      borderRadius: 18,
      padding: "16px",
      marginBottom: 14
    }
  }, h("div", {
    style: {
      fontSize: 12,
      color: T.muted,
      marginBottom: 10
    }
  }, "Единицы"), h("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 10
    }
  }, ["кг", "фунты"].map(u => h("button", {
    key: u,
    onClick: () => setUnit(u),
    style: {
      padding: "12px",
      borderRadius: 12,
      border: "none",
      cursor: "pointer",
      fontWeight: 700,
      fontFamily: "inherit",
      background: unit === u ? T.accent : T.card2,
      color: unit === u ? "#000" : T.muted
    }
  }, u)))), h("div", {
    style: {
      background: T.card,
      borderRadius: 18,
      padding: "16px",
      marginBottom: 14
    }
  }, h("div", {
    style: {
      fontSize: 12,
      color: T.muted,
      marginBottom: 10
    }
  }, "Тема"), h("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 10
    }
  }, [["dark", "🌙 Тёмная"], ["light", "☀️ Светлая"]].map(([k, l]) => h("button", {
    key: k,
    onClick: () => setTheme(k),
    style: {
      padding: "12px",
      borderRadius: 12,
      border: "none",
      cursor: "pointer",
      fontWeight: 700,
      fontFamily: "inherit",
      background: theme === k ? T.accent : T.card2,
      color: theme === k ? "#000" : T.muted
    }
  }, l)))), h("div", {
    style: {
      background: T.card,
      borderRadius: 18,
      padding: "16px",
      marginBottom: 14
    }
  }, h("div", {
    style: {
      fontSize: 12,
      color: T.muted,
      marginBottom: 10
    }
  }, "ИИ-тренер"), h("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr 1fr",
      gap: 8,
      marginBottom: aiMode === "off" ? 0 : 12
    }
  }, [["off", "Выкл"], ["key", "Свой ключ"], ["proxy", "Прокси"]].map(([k, l]) => h("button", {
    key: k,
    onClick: () => setAiMode(k),
    style: {
      padding: "11px 4px",
      borderRadius: 12,
      border: "none",
      cursor: "pointer",
      fontWeight: 700,
      fontSize: 13,
      fontFamily: "inherit",
      background: aiMode === k ? T.accent : T.card2,
      color: aiMode === k ? "#000" : T.muted
    }
  }, l))), aiMode === "key" && h("div", null, h("input", {
    type: "text",
    placeholder: "sk-ant-...",
    value: aiKey,
    onChange: e => setAiKey(e.target.value),
    autoComplete: "off",
    spellCheck: false
  }), h("div", {
    style: {
      fontSize: 11,
      color: T.muted,
      marginTop: 8,
      lineHeight: 1.5
    }
  }, "Ключ хранится только в этом браузере и уходит напрямую в Anthropic. На общем устройстве лучше использовать прокси.")), aiMode === "proxy" && h("div", null, h("input", {
    type: "text",
    placeholder: "https://ваш-прокси/messages",
    value: aiProxy,
    onChange: e => setAiProxy(e.target.value),
    autoComplete: "off",
    spellCheck: false
  }), h("div", {
    style: {
      fontSize: 11,
      color: T.muted,
      marginTop: 8,
      lineHeight: 1.5
    }
  }, "Адрес своего сервера-посредника. Ключ лежит там, браузер его не видит."))), h(Btn, {
    T: T,
    v: "accent",
    onClick: () => {
      save();
      go("home");
    },
    style: {
      marginBottom: 10
    }
  }, "Сохранить"), h(Btn, {
    T: T,
    v: "ghost",
    onClick: exportData,
    style: {
      marginBottom: 10
    }
  }, "⬇ Экспорт данных"), !confirm ? h(Btn, {
    T: T,
    v: "danger",
    onClick: () => setConfirm(true)
  }, "🗑 Сбросить всё") : h("div", {
    style: {
      background: T.card,
      borderRadius: 16,
      padding: "14px",
      textAlign: "center"
    }
  }, h("div", {
    style: {
      fontSize: 14,
      color: T.muted,
      marginBottom: 12
    }
  }, "Удалить все данные?"), h("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 10
    }
  }, h("button", {
    onClick: () => {
      localStorage.clear();
      window.location.reload();
    },
    style: {
      padding: "12px",
      borderRadius: 12,
      border: "none",
      background: T.red,
      color: "#fff",
      fontWeight: 700,
      cursor: "pointer",
      fontFamily: "inherit"
    }
  }, "Удалить"), h("button", {
    onClick: () => setConfirm(false),
    style: {
      padding: "12px",
      borderRadius: 12,
      border: `1px solid ${T.border}`,
      background: "none",
      color: T.text,
      cursor: "pointer",
      fontFamily: "inherit"
    }
  }, "Отмена"))));
}
