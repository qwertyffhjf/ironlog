// IronLog — страница

function HistoryPage({
  T,
  workouts,
  volOf,
  go,
  exportData
}) {
  const [filter, setFilter] = useState("");
  const filtered = filter ? workouts.filter(w => w.exercises?.some(e => e.name.toLowerCase().includes(filter.toLowerCase()))) : workouts;
  const grouped = {};
  filtered.forEach(w => {
    const k = weekOf(w.date);
    if (!grouped[k]) grouped[k] = [];
    grouped[k].push(w);
  });
  const weeks = Object.keys(grouped).sort((a, b) => b - a);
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
      marginBottom: 16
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
      fontWeight: 800,
      flex: 1
    }
  }, "История"), h("button", {
    onClick: exportData,
    style: {
      background: "none",
      border: "none",
      color: T.muted,
      fontSize: 13,
      cursor: "pointer",
      fontFamily: "inherit"
    }
  }, "⬇ JSON")), h("input", {
    type: "text",
    placeholder: "Фильтр по упражнению...",
    value: filter,
    onChange: e => setFilter(e.target.value),
    style: {
      marginBottom: 16
    }
  }), weeks.length === 0 ? h("div", {
    style: {
      textAlign: "center",
      color: T.muted,
      padding: "60px 0"
    }
  }, "Нет записей") : weeks.map(wk => h("div", {
    key: wk
  }, h("div", {
    style: {
      fontSize: 12,
      color: T.accent,
      fontWeight: 700,
      letterSpacing: 1,
      textTransform: "uppercase",
      marginBottom: 8,
      marginTop: 8
    }
  }, weekLbl(+wk)), grouped[wk].map((w, i) => h("div", {
    key: i,
    style: {
      background: T.card,
      borderRadius: 18,
      padding: "14px 16px",
      marginBottom: 10
    }
  }, h("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "flex-start",
      marginBottom: 8
    }
  }, h("div", null, h("div", {
    style: {
      fontWeight: 700,
      fontSize: 15
    }
  }, fmtDate(w.date)), h("div", {
    style: {
      fontSize: 12,
      color: T.muted,
      marginTop: 2
    }
  }, new Date(w.date).toLocaleDateString("ru-RU", {
    weekday: "long"
  }))), h("div", {
    style: {
      display: "flex",
      gap: 10,
      alignItems: "center"
    }
  }, w.duration && h("span", {
    style: {
      fontSize: 12,
      color: T.muted
    }
  }, "⏱", fmtDur(w.duration)), h("span", {
    style: {
      color: T.accent,
      fontWeight: 700
    }
  }, Math.round(volOf(w)), " кг"))), w.exercises?.map((ex, j) => h("div", {
    key: j,
    style: {
      display: "flex",
      alignItems: "center",
      gap: 8,
      marginBottom: 6
    }
  }, exByName[ex.name] && h(ExIcon, {
    ic: exByName[ex.name].ic,
    grp: exByName[ex.name].g,
    size: 32
  }), h("div", {
    style: {
      minWidth: 0
    }
  }, h("div", {
    style: {
      fontSize: 13,
      fontWeight: 600
    }
  }, ex.name), h("div", {
    style: {
      fontSize: 12,
      color: T.muted
    }
  }, ex.sets?.map(s => `${s.w}×${s.r}`).join(" · "))))), w.note && h("div", {
    style: {
      marginTop: 8,
      fontSize: 12,
      color: T.muted2,
      borderTop: `1px solid ${T.border}`,
      paddingTop: 8
    }
  }, "💬 ", w.note))))));
}
