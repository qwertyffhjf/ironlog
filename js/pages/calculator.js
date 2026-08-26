// IronLog — страница

function CalculatorPage({
  T,
  go
}) {
  const [tab, setTab] = useState("1rm");
  const [w, setW] = useState("");
  const [r, setR] = useState("");
  const [ww, setWW] = useState("");
  const orm = w && r ? calc1RM(parseFloat(w), parseInt(r)) : null;
  const warmup = ww ? [.4, .6, .8].map((p, i) => ({
    pct: Math.round(p * 100),
    w: Math.round(parseFloat(ww) * p / 2.5) * 2.5,
    reps: [8, 5, 3][i]
  })) : null;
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
  }, "Калькулятор")), h("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 8,
      marginBottom: 20
    }
  }, [["1rm", "1RM"], ["warmup", "Разминка"]].map(([k, l]) => h("button", {
    key: k,
    onClick: () => setTab(k),
    style: {
      padding: "11px",
      borderRadius: 12,
      border: "none",
      cursor: "pointer",
      fontWeight: 700,
      fontSize: 14,
      fontFamily: "inherit",
      background: tab === k ? T.accent : T.card,
      color: tab === k ? "#000" : T.muted
    }
  }, l))), tab === "1rm" && h("div", null, h("div", {
    style: {
      background: T.card,
      borderRadius: 18,
      padding: "16px",
      marginBottom: 14
    }
  }, h("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 10
    }
  }, h("div", null, h("div", {
    style: {
      fontSize: 11,
      color: T.muted,
      marginBottom: 6
    }
  }, "Вес (кг)"), h("input", {
    type: "number",
    placeholder: "80",
    value: w,
    onChange: e => setW(e.target.value)
  })), h("div", null, h("div", {
    style: {
      fontSize: 11,
      color: T.muted,
      marginBottom: 6
    }
  }, "Повторения"), h("input", {
    type: "number",
    placeholder: "8",
    value: r,
    onChange: e => setR(e.target.value)
  })))), orm && h("div", {
    style: {
      background: T.card,
      borderRadius: 18,
      padding: "20px",
      textAlign: "center"
    }
  }, h("div", {
    style: {
      fontSize: 13,
      color: T.muted,
      marginBottom: 8
    }
  }, "Расчётный 1RM"), h("div", {
    style: {
      fontSize: 48,
      fontWeight: 800,
      color: T.accent
    }
  }, orm, " кг"), h("div", {
    style: {
      fontSize: 12,
      color: T.muted,
      marginTop: 4,
      marginBottom: 16
    }
  }, "Формула Эпли"), h("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "repeat(4,1fr)",
      gap: 8
    }
  }, [["60%", .6], ["70%", .7], ["80%", .8], ["90%", .9]].map(([p, k]) => h("div", {
    key: p,
    style: {
      background: T.card2,
      borderRadius: 12,
      padding: "10px 6px",
      textAlign: "center"
    }
  }, h("div", {
    style: {
      fontSize: 16,
      fontWeight: 700,
      color: T.accent
    }
  }, Math.round(orm * k), " кг"), h("div", {
    style: {
      fontSize: 11,
      color: T.muted
    }
  }, p)))))), tab === "warmup" && h("div", null, h("div", {
    style: {
      background: T.card,
      borderRadius: 18,
      padding: "16px",
      marginBottom: 14
    }
  }, h("div", null, h("div", {
    style: {
      fontSize: 11,
      color: T.muted,
      marginBottom: 6
    }
  }, "Рабочий вес (кг)"), h("input", {
    type: "number",
    placeholder: "100",
    value: ww,
    onChange: e => setWW(e.target.value)
  }))), warmup && h("div", {
    style: {
      background: T.card,
      borderRadius: 18,
      padding: "16px"
    }
  }, h("div", {
    style: {
      fontWeight: 800,
      marginBottom: 14
    }
  }, "Разминочные подходы"), warmup.map((p, i) => h("div", {
    key: i,
    style: {
      display: "flex",
      alignItems: "center",
      background: T.card2,
      borderRadius: 14,
      padding: "14px 16px",
      marginBottom: 10
    }
  }, h("div", {
    style: {
      background: T.accent + "22",
      color: T.accent,
      borderRadius: 10,
      padding: "6px 12px",
      fontWeight: 800,
      fontSize: 15,
      marginRight: 14
    }
  }, p.pct, "%"), h("div", null, h("div", {
    style: {
      fontSize: 20,
      fontWeight: 800
    }
  }, p.w, " кг"), h("div", {
    style: {
      fontSize: 12,
      color: T.muted
    }
  }, "× ", p.reps, " повт")))), h("div", {
    style: {
      display: "flex",
      alignItems: "center",
      background: T.card2,
      borderRadius: 14,
      padding: "14px 16px",
      border: `1px solid ${T.accent}44`
    }
  }, h("div", {
    style: {
      background: T.accent,
      color: "#000",
      borderRadius: 10,
      padding: "6px 12px",
      fontWeight: 800,
      fontSize: 15,
      marginRight: 14
    }
  }, "100%"), h("div", null, h("div", {
    style: {
      fontSize: 20,
      fontWeight: 800
    }
  }, parseFloat(ww), " кг"), h("div", {
    style: {
      fontSize: 12,
      color: T.muted
    }
  }, "Рабочий вес"))))));
}
