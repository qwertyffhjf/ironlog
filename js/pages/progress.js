// IronLog — страница

function ProgressPage({
  T,
  workouts,
  prs,
  go
}) {
  const [sel, setSel] = useState(null);
  const [search, setSearch] = useState("");
  const data = {};
  [...workouts].reverse().forEach(w => w.exercises?.forEach(ex => {
    if (!data[ex.name]) data[ex.name] = [];
    const mx = Math.max(...(ex.sets || []).map(s => s.w), 0);
    if (mx > 0) data[ex.name].push({
      date: w.date,
      max: mx
    });
  }));
  const allKeys = Object.keys(data);
  const keys = search ? allKeys.filter(k => k.toLowerCase().includes(search.toLowerCase())) : allKeys;
  const cur = sel && keys.includes(sel) ? sel : keys[0] || null;
  const pts = cur ? data[cur]?.slice(-10) : [];
  const balance = {};
  Object.keys(GROUPS).forEach(g => {
    balance[g] = 0;
  });
  workouts.slice(0, 30).forEach(w => w.exercises?.forEach(ex => {
    const g = exByName[ex.name]?.g;
    if (g && balance[g] !== undefined) balance[g] += (ex.sets || []).length;
  }));
  const maxBal = Math.max(...Object.values(balance), 1);
  const trends = allTrends(workouts);
  const prMap = analysis.prs(workouts);
  const curTrend = cur ? trends[cur] : null;
  const curPR = cur ? prMap[cur] : null;
  const unit = settingsUnitHint();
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
  }, "Прогресс")), h("div", {
    style: {
      background: T.card,
      borderRadius: 18,
      padding: "16px",
      marginBottom: 20
    }
  }, h("div", {
    style: {
      fontWeight: 800,
      marginBottom: 12
    }
  }, "Баланс нагрузки"), Object.entries(balance).map(([g, v]) => h("div", {
    key: g,
    style: {
      marginBottom: 8
    }
  }, h("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      fontSize: 13,
      marginBottom: 3
    }
  }, h("span", {
    style: {
      color: T.muted2
    }
  }, g), h("span", {
    style: {
      color: GC[g],
      fontWeight: 700
    }
  }, v, " подх")), h("div", {
    style: {
      height: 7,
      borderRadius: 99,
      background: T.border
    }
  }, h("div", {
    style: {
      height: "100%",
      width: `${v / maxBal * 100}%`,
      background: GC[g],
      borderRadius: 99,
      transition: "width .5s"
    }
  }))))), allKeys.length === 0 ? h("div", {
    style: {
      textAlign: "center",
      color: T.muted,
      padding: "40px 0"
    }
  }, "Нет данных") : h(Frag, null, h("input", {
    type: "text",
    placeholder: "Поиск упражнения...",
    value: search,
    onChange: e => {
      setSearch(e.target.value);
      setSel(null);
    },
    style: {
      marginBottom: 12
    }
  }), h("div", {
    style: {
      display: "flex",
      gap: 8,
      flexWrap: "wrap",
      marginBottom: 16
    }
  }, keys.map(k => h("button", {
    key: k,
    onClick: () => setSel(k),
    style: {
      padding: "7px 13px",
      borderRadius: 12,
      fontSize: 13,
      cursor: "pointer",
      border: "none",
      fontFamily: "inherit",
      background: k === cur ? T.accent : T.card,
      color: k === cur ? "#000" : T.muted2,
      fontWeight: k === cur ? 700 : 400,
      display: "inline-flex",
      alignItems: "center",
      gap: 6
    }
  }, trends[k] && TREND_UI[trends[k].status] && h("span", {
    style: {
      width: 6,
      height: 6,
      borderRadius: 99,
      background: TREND_UI[trends[k].status].color,
      flexShrink: 0
    }
  }), k))), cur && pts.length > 0 && h("div", {
    style: {
      background: T.card,
      borderRadius: 18,
      padding: "18px"
    }
  }, h("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 14
    }
  }, h("span", {
    style: {
      fontWeight: 800,
      fontSize: 15
    }
  }, cur), curTrend && h(TrendBadge, {
    T: T,
    trend: curTrend
  })), curTrend && curTrend.evidence && h("div", {
    style: {
      background: T.card2,
      borderRadius: 12,
      padding: "10px 12px",
      marginBottom: 14
    }
  }, h("div", {
    style: {
      fontSize: 12,
      color: T.muted2,
      lineHeight: 1.5,
      marginBottom: 8
    }
  }, curTrend.evidence), h(ConfidenceBar, {
    T: T,
    value: curTrend.confidence
  })), h(LineChart, {
    T: T,
    points: pts
  }), curPR && h("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 10,
      marginTop: 14
    }
  }, [["★ Рекорд веса", curPR.w ? `${curPR.w} ${unit}` : "—", curPR.wReps ? `× ${curPR.wReps} повт` : ""], ["◆ Рекорд объёма", curPR.vol ? `${Math.round(curPR.vol)} ${unit}` : "—", curPR.volW ? `${curPR.volW} × ${curPR.volR}` : ""]].map(([l, v, sub]) => h("div", {
    key: l,
    style: {
      background: T.card2,
      borderRadius: 12,
      padding: "10px",
      textAlign: "center"
    }
  }, h("div", {
    style: {
      fontSize: 17,
      fontWeight: 800,
      color: T.accent
    }
  }, v), sub && h("div", {
    style: {
      fontSize: 11,
      color: T.muted2,
      marginTop: 1
    }
  }, sub), h("div", {
    style: {
      fontSize: 11,
      color: T.muted,
      marginTop: 2
    }
  }, l)))), h("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "repeat(3,1fr)",
      gap: 10,
      marginTop: 14
    }
  }, [["Старт", pts[0]?.max + " " + unit], ["Сейчас", pts[pts.length - 1]?.max + " " + unit], ["Прирост", (pts[pts.length - 1]?.max - pts[0]?.max >= 0 ? "+" : "") + (pts[pts.length - 1]?.max - pts[0]?.max).toFixed(1) + " " + unit]].map(([l, v]) => h("div", {
    key: l,
    style: {
      background: T.card2,
      borderRadius: 12,
      padding: "10px",
      textAlign: "center"
    }
  }, h("div", {
    style: {
      fontSize: 17,
      fontWeight: 800,
      color: T.accent
    }
  }, v), h("div", {
    style: {
      fontSize: 11,
      color: T.muted,
      marginTop: 2
    }
  }, l)))))));
}
