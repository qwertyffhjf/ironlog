// IronLog — страница

function ProgramsPage({
  T,
  startWorkout,
  startActiveProg,
  activeProg,
  saveAP,
  go
}) {
  const [tab, setTab] = useState("programs");
  const [cat, setCat] = useState("Силовые");
  const [open, setOpen] = useState(null);
  const [about, setAbout] = useState(null);
  const [selGrp, setSelGrp] = useState(null);
  const CATS = ["Силовые", "Масса", "Всё тело", "Интенсивные"];
  const filtered = PROGRAMS.filter(p => p.cat === cat);
  const curAP = activeProg ? PROGRAMS.find(p => p.id === activeProg.progId) : null;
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
  }, "Программы")), curAP && !activeProg.done && h("div", {
    style: {
      background: T.card,
      border: `1px solid ${T.accent}44`,
      borderRadius: 18,
      padding: "14px 16px",
      marginBottom: 16
    }
  }, h("div", {
    style: {
      fontSize: 11,
      color: T.accent,
      fontWeight: 700,
      textTransform: "uppercase",
      letterSpacing: 1,
      marginBottom: 6
    }
  }, "Активная программа"), h("div", {
    style: {
      fontWeight: 800,
      fontSize: 15,
      marginBottom: 2
    }
  }, curAP.name), h("div", {
    style: {
      fontSize: 12,
      color: T.muted,
      marginBottom: 8
    }
  }, "Неделя ", activeProg.week, " из ", curAP.weeks), h("button", {
    onClick: () => saveAP(null),
    style: {
      background: "none",
      border: "none",
      color: T.red,
      fontSize: 12,
      cursor: "pointer",
      fontFamily: "inherit",
      padding: 0
    }
  }, "Остановить")), h("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 8,
      marginBottom: 16
    }
  }, [["programs", "📋 Программы"], ["muscles", "💪 По мышцам"]].map(([k, l]) => h("button", {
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
  }, l))), tab === "programs" && h(Frag, null, h("div", {
    style: {
      display: "flex",
      gap: 8,
      marginBottom: 12,
      overflowX: "auto",
      paddingBottom: 4
    }
  }, CATS.map(c => h("button", {
    key: c,
    onClick: () => {
      setCat(c);
      setOpen(null);
    },
    style: {
      padding: "8px 14px",
      borderRadius: 12,
      border: `1px solid ${cat === c ? T.accent : T.border}`,
      cursor: "pointer",
      fontSize: 13,
      fontFamily: "inherit",
      background: cat === c ? T.accent + "22" : T.card,
      color: cat === c ? T.accent : T.muted,
      fontWeight: cat === c ? 700 : 400,
      whiteSpace: "nowrap",
      flexShrink: 0
    }
  }, c))), filtered.map(p => {
    const isActive = activeProg?.progId === p.id && !activeProg?.done;
    return h("div", {
      key: p.id,
      style: {
        background: T.card,
        borderRadius: 18,
        marginBottom: 12,
        overflow: "hidden",
        border: `1px solid ${isActive ? T.accent + "55" : T.border}`
      }
    }, h("button", {
      onClick: () => setOpen(open === p.id ? null : p.id),
      style: {
        width: "100%",
        background: "none",
        border: "none",
        padding: "16px",
        cursor: "pointer",
        textAlign: "left",
        color: T.text,
        fontFamily: "inherit"
      }
    }, h("div", {
      style: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start"
      }
    }, h("div", {
      style: {
        flex: 1
      }
    }, h("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 8,
        marginBottom: 2
      }
    }, h("span", {
      style: {
        fontWeight: 800,
        fontSize: 15
      }
    }, p.name), isActive && h("span", {
      style: {
        background: T.accent,
        color: "#000",
        fontSize: 10,
        fontWeight: 800,
        padding: "2px 7px",
        borderRadius: 99
      }
    }, "Активна")), h("div", {
      style: {
        fontSize: 12,
        color: T.muted
      }
    }, p.desc, " · ", p.weeks, " нед.")), h("span", {
      style: {
        color: T.accent,
        marginLeft: 8
      }
    }, open === p.id ? "▲" : "▼"))), open === p.id && h("div", {
      style: {
        borderTop: `1px solid ${T.border}`,
        padding: "12px 16px"
      }
    }, h("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: 8,
        marginBottom: 14
      }
    }, h("button", {
      onClick: () => setAbout(p),
      style: {
        padding: "10px",
        borderRadius: 12,
        border: `1px solid ${T.border}`,
        background: T.card2,
        color: T.muted2,
        fontSize: 13,
        cursor: "pointer",
        fontFamily: "inherit",
        fontWeight: 600
      }
    }, "📖 О программе"), isActive ? h("button", {
      onClick: () => saveAP(null),
      style: {
        padding: "10px",
        borderRadius: 12,
        border: `1px solid ${T.red}`,
        background: "none",
        color: T.red,
        fontSize: 13,
        cursor: "pointer",
        fontFamily: "inherit",
        fontWeight: 600
      }
    }, "Остановить") : h("button", {
      onClick: () => startActiveProg(p.id),
      style: {
        padding: "10px",
        borderRadius: 12,
        border: "none",
        background: T.accent + "22",
        color: T.accent,
        fontSize: 13,
        cursor: "pointer",
        fontFamily: "inherit",
        fontWeight: 700
      }
    }, "🚀 Начать курс")), p.days.map((d, di) => {
      const isCur = isActive && activeProg.dayIdx === di;
      return h("div", {
        key: di,
        style: {
          background: isCur ? T.accent + "15" : T.card2,
          borderRadius: 14,
          padding: "12px",
          marginBottom: 10,
          border: `1px solid ${isCur ? T.accent + "44" : "transparent"}`
        }
      }, h("div", {
        style: {
          display: "flex",
          alignItems: "center",
          gap: 8,
          marginBottom: 4
        }
      }, h("span", {
        style: {
          fontWeight: 700
        }
      }, d.name), isCur && h("span", {
        style: {
          background: T.accent,
          color: "#000",
          fontSize: 10,
          fontWeight: 800,
          padding: "2px 7px",
          borderRadius: 99
        }
      }, "Сейчас")), h("div", {
        style: {
          fontSize: 12,
          color: T.muted,
          marginBottom: 8
        }
      }, d.sets, "×", d.reps, " · ", d.exercises.length, " упр"), d.note && h("div", {
        style: {
          fontSize: 12,
          color: T.accent,
          marginBottom: 8,
          padding: "4px 8px",
          background: T.accent + "18",
          borderRadius: 8
        }
      }, "💡 ", d.note), h("div", {
        style: {
          display: "flex",
          flexWrap: "wrap",
          gap: 6,
          marginBottom: 10
        }
      }, d.exercises.map(e => h("span", {
        key: e,
        style: {
          background: T.card3,
          color: T.muted2,
          fontSize: 12,
          padding: "4px 10px",
          borderRadius: 8
        }
      }, e))), h(Btn, {
        T: T,
        v: isCur ? "accent" : "dark",
        onClick: () => startWorkout(d, isCur),
        style: {
          padding: "10px",
          fontSize: 14
        }
      }, isCur ? "Начать (по программе)" : "Разовая тренировка"));
    })));
  })), tab === "muscles" && h("div", null, h("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 10,
      marginBottom: 16
    }
  }, Object.entries(GROUPS).map(([g, exs]) => h("button", {
    key: g,
    onClick: () => setSelGrp(selGrp === g ? null : g),
    style: {
      background: selGrp === g ? GC[g] + "22" : T.card,
      border: `2px solid ${selGrp === g ? GC[g] : T.border}`,
      borderRadius: 16,
      padding: "16px 12px",
      cursor: "pointer",
      textAlign: "left",
      color: T.text,
      fontFamily: "inherit"
    }
  }, h("div", {
    style: {
      fontWeight: 800,
      fontSize: 14,
      color: selGrp === g ? GC[g] : T.text
    }
  }, g), h("div", {
    style: {
      fontSize: 11,
      color: T.muted
    }
  }, exs.length, " упр")))), selGrp && h("div", {
    style: {
      background: T.card,
      borderRadius: 18,
      padding: "16px"
    }
  }, h("div", {
    style: {
      fontWeight: 800,
      fontSize: 15,
      color: GC[selGrp],
      marginBottom: 12
    }
  }, selGrp), h(MuscleBuilder, {
    T: T,
    group: selGrp,
    exercises: GROUPS[selGrp],
    onStart: startWorkout
  }))), about && h("div", {
    style: {
      position: "fixed",
      inset: 0,
      background: "rgba(0,0,0,.85)",
      zIndex: 100,
      display: "flex",
      alignItems: "flex-end"
    }
  }, h("div", {
    style: {
      background: T.card,
      borderRadius: "20px 20px 0 0",
      padding: "20px 20px 36px",
      width: "100%",
      maxHeight: "80vh",
      overflowY: "auto"
    }
  }, h("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 14
    }
  }, h("div", {
    style: {
      fontSize: 18,
      fontWeight: 800
    }
  }, about.name), h("button", {
    onClick: () => setAbout(null),
    style: {
      background: "none",
      border: "none",
      color: T.muted,
      fontSize: 22,
      cursor: "pointer",
      lineHeight: 1
    }
  }, "×")), h("div", {
    style: {
      fontSize: 14,
      color: T.text,
      lineHeight: 1.7,
      marginBottom: 16
    }
  }, about.about), about.calc531 && h(Calc531, {
    T: T
  }), h("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 10
    }
  }, h(Btn, {
    T: T,
    v: "accent",
    onClick: () => {
      startActiveProg(about.id);
      setAbout(null);
    }
  }, "🚀 Начать курс"), h(Btn, {
    T: T,
    v: "ghost",
    onClick: () => setAbout(null)
  }, "Закрыть")))));
}
