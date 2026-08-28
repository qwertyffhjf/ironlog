// IronLog — страница

// Одна строка мышцы: имя · шкала объёма (заливка до MRV, цвет по зоне) · подходы + зона.
function MuscleRow({ T, r }) {
  const col = ZONE_COLOR[r.zone] || T.muted;
  return h("div", {
    style: { display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }
  },
    h("div", {
      style: { width: 88, fontSize: 12, color: T.muted2, flexShrink: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }
    }, r.muscle),
    h("div", {
      style: { flex: 1, height: 8, borderRadius: 99, background: T.border, overflow: "hidden" }
    }, h("div", {
      style: { height: "100%", width: (r.fill * 100).toFixed(0) + "%", background: col, borderRadius: 99, transition: "width .5s" }
    })),
    h("div", { style: { width: 66, textAlign: "right", flexShrink: 0, fontSize: 12 } },
      h("span", { style: { color: col, fontWeight: 700 } }, r.sets),
      h("span", { style: { color: T.muted, fontSize: 10, marginLeft: 4 } }, ZONE_LABEL[r.zone])
    )
  );
}

// Мини-график скользящего объёма (линия), тянется на всю ширину.
function Sparkline({ T, values, max }) {
  const w = 280, hgt = 42, n = values.length;
  if (n < 2) return null;
  const step = w / (n - 1);
  const d = values.map((v, i) => {
    const x = i * step;
    const y = hgt - (v / max) * (hgt - 6) - 3;
    return (i ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
  }).join(" ");
  return h("svg", {
    viewBox: `0 0 ${w} ${hgt}`, width: "100%", height: hgt, preserveAspectRatio: "none", style: { display: "block" }
  }, h("path", {
    d, fill: "none", stroke: T.accent, strokeWidth: 2, strokeLinejoin: "round", strokeLinecap: "round"
  }));
}

// Карточка «Соотношения силы»: перекос между парными движениями.
function StrengthRatioCard({ T, workouts }) {
  const rows = useMemo(() => strengthRatios(workouts), [workouts]);
  if (!rows.length) return null;

  return h("div", {
    style: { background: T.card, borderRadius: 18, padding: 16, marginBottom: 20 }
  },
    h("div", { style: { fontWeight: 800, marginBottom: 2 } }, "Соотношения силы"),
    h("div", { style: { fontSize: 12, color: T.muted, marginBottom: 14 } }, "баланс между парными движениями, по оценке 1ПМ"),
    rows.map(r => {
      const col = r.status === "ok" ? T.green : T.orange;
      // шкала с запасом по краям; зелёная зона [lo..hi], маркер на ratio
      const s0 = r.lo * 0.6, s1 = r.hi * 1.4;
      const norm = x => Math.max(0, Math.min(1, (x - s0) / (s1 - s0)));
      const loX = norm(r.lo) * 100, hiX = norm(r.hi) * 100, mX = norm(r.ratio) * 100;
      return h("div", { key: r.id, style: { marginBottom: 16 } },
        h("div", {
          style: { display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 6 }
        },
          h("span", { style: { fontSize: 13, fontWeight: 700 } }, r.label),
          h("span", { style: { fontSize: 13, fontWeight: 800, color: col } }, r.ratio.toFixed(2))
        ),
        // трек со здоровой зоной и маркером
        h("div", { style: { position: "relative", height: 10, borderRadius: 99, background: T.border, marginBottom: 6 } },
          h("div", { style: { position: "absolute", left: loX + "%", width: (hiX - loX) + "%", top: 0, height: "100%", background: T.green + "44", borderRadius: 99 } }),
          h("div", { style: { position: "absolute", left: "calc(" + mX + "% - 2px)", top: -2, width: 4, height: 14, borderRadius: 2, background: col } })
        ),
        h("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 11, color: T.muted2, marginBottom: 4 } },
          h("span", null, r.aName, " ", r.aE1RM),
          h("span", null, r.bName, " ", r.bE1RM)
        ),
        r.status !== "ok" && h("div", { style: { fontSize: 12, color: T.muted2, lineHeight: 1.5 } }, "→ ", r.msg)
      );
    })
  );
}

// Карточка «Риск травмы»: ACWR — острая недельная нагрузка к хронической.
function InjuryRiskCard({ T, workouts, unit }) {
  const a = useMemo(() => acwr(workouts), [workouts]);
  if (a.status === "nodata") return null;
  const ui = ACWR_UI[a.status];
  // шкала 0..2, зоны: 0–0.8 · 0.8–1.3 · 1.3–1.5 · 1.5+
  const mX = Math.max(0, Math.min(1, a.ratio / 2)) * 100;
  const zones = [
    { to: 0.8, c: "#4488ff" }, { to: 1.3, c: "#44ff88" },
    { to: 1.5, c: "#ff8c00" }, { to: 2.0, c: "#ff4444" }
  ];
  let prev = 0;
  return h("div", {
    style: { background: T.card, borderRadius: 18, padding: 16, marginBottom: 20 }
  },
    h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 2 } },
      h("div", { style: { fontWeight: 800 } }, "Риск травмы"),
      h("div", { style: { fontSize: 20, fontWeight: 800, color: ui.color } }, a.ratio.toFixed(2))
    ),
    h("div", { style: { fontSize: 12, color: ui.color, fontWeight: 700, marginBottom: 12 } }, ui.label),
    h("div", { style: { position: "relative", height: 10, borderRadius: 99, overflow: "hidden", display: "flex", marginBottom: 6 } },
      zones.map((z, i) => {
        const w = (z.to - prev) / 2 * 100; prev = z.to;
        return h("div", { key: i, style: { width: w + "%", height: "100%", background: z.c + "55" } });
      })
    ),
    h("div", { style: { position: "relative", height: 0 } },
      h("div", { style: { position: "absolute", left: "calc(" + mX + "% - 2px)", top: -16, width: 4, height: 14, borderRadius: 2, background: ui.color } })
    ),
    h("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 11, color: T.muted, marginBottom: 10 } },
      h("span", null, "остр. ", a.acute, " ", unit),
      h("span", null, "хрон. ", a.chronic, " ", unit, "/нед")
    ),
    ACWR_ADVICE[a.status] && h("div", { style: { fontSize: 12, color: T.muted2, lineHeight: 1.5 } }, ACWR_ADVICE[a.status])
  );
}

// Карточка «Объём по мышцам»: тепловая карта тела + разбор по зонам + скользящий объём.
function MuscleVolumeCard({ T, workouts, sex, days }) {
  const win = days || 28;
  const load = useMemo(() => bodyLoad(workouts, win), [workouts, win]);
  const rows = useMemo(() => muscleBreakdown(workouts, win), [workouts, win]);
  const roll = useMemo(() => rollingVolume(workouts, { days: Math.min(365, Math.max(56, win)), window: 14 }), [workouts, win]);
  if (!rows.some(r => r.sets > 0)) return null;

  const groups = [];
  rows.forEach(r => {
    let g = groups.find(x => x.grp === r.grp);
    if (!g) groups.push(g = { grp: r.grp, items: [] });
    g.items.push(r);
  });

  const vals = roll.map(p => p.value);
  const vmax = Math.max(1, ...vals);

  return h("div", {
    style: { background: T.card, borderRadius: 18, padding: 16, marginBottom: 20 }
  },
    h("div", { style: { fontWeight: 800, marginBottom: 2 } }, "Объём по мышцам"),
    h("div", { style: { fontSize: 12, color: T.muted, marginBottom: 12 } }, "рабочих подходов в неделю · окно 28 дней"),
    h("div", { style: { display: "flex", justifyContent: "center", marginBottom: 6 } },
      h(BodyMap, { sex: sex || "male", load: load, size: 150 })
    ),
    groups.map(g => h(Frag, { key: g.grp },
      h("div", {
        style: { fontSize: 11, fontWeight: 700, color: GC[g.grp] || T.muted2, textTransform: "uppercase", letterSpacing: .4, margin: "12px 0 6px" }
      }, g.grp),
      g.items.map(r => h(MuscleRow, { key: r.muscle, T: T, r: r }))
    )),
    vals.length > 1 && h("div", { style: { marginTop: 16 } },
      h("div", { style: { fontSize: 12, color: T.muted2, marginBottom: 6 } }, "Скользящий объём, подх/нед"),
      h(Sparkline, { T: T, values: vals, max: vmax })
    )
  );
}

// Годовая карта активности — контриб-граф: недели-столбцы, дни пн→вс, цвет по объёму.
function ActivityHeatmap({ T, workouts }) {
  const cal = useMemo(() => activityCalendar(workouts, { weeks: 53 }), [workouts]);
  if (!cal.activeDays) return null;
  const levelColor = lv => lv === 0 ? T.border : T.accent + _a2([0, .30, .5, .72, 1][lv]);
  const cell = 11, gap = 3;
  return h("div", {
    style: { background: T.card, borderRadius: 18, padding: 16, marginBottom: 20 }
  },
    h("div", {
      style: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }
    },
      h("div", { style: { fontWeight: 800 } }, "Активность за год"),
      h("div", { style: { fontSize: 12, color: T.muted2 } }, cal.activeDays, " дн · ", cal.totalSets, " подх")
    ),
    h("div", { style: { overflowX: "auto", paddingBottom: 4 } },
      h("div", { style: { display: "flex", gap: gap } },
        cal.weeks.map((col, wi) => h("div", {
          key: wi, style: { display: "flex", flexDirection: "column", gap: gap }
        }, col.map((c, di) => h("div", {
          key: di,
          title: fmtDateShort(c.day) + ": " + c.sets + " подх",
          style: { width: cell, height: cell, borderRadius: 3, background: c.future ? "transparent" : levelColor(c.level) }
        }))))
      )
    ),
    h("div", {
      style: { display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 5, marginTop: 8, fontSize: 10, color: T.muted }
    },
      "меньше",
      [0, 1, 2, 3, 4].map(lv => h("div", { key: lv, style: { width: 9, height: 9, borderRadius: 2, background: levelColor(lv) } })),
      "больше"
    )
  );
}

// Календарный фильтр: пресеты + произвольный диапазон. Влияет на всю
// аналитику страницы (кроме годовой карты активности).
function CalendarFilter({ T, range, setRange }) {
  const isCustom = range && typeof range === "object";
  const [open, setOpen] = useState(isCustom);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const chip = (active, label, on, key) => h("button", {
    key: key,
    onClick: on,
    style: {
      background: active ? T.accent : (T.card2 || T.card), color: active ? "#000" : T.muted2,
      border: "none", borderRadius: 99, padding: "6px 12px", fontSize: 12, fontWeight: 700,
      cursor: "pointer", fontFamily: "inherit", whiteSpace: "nowrap"
    }
  }, label);
  const apply = (f, t) => {
    const ff = Date.parse(f), tt = Date.parse(t);
    if (isFinite(ff) && isFinite(tt)) setRange({ from: ff, to: tt + 86399000 });
  };
  return h("div", { style: { marginBottom: 18 } },
    h("div", { style: { display: "flex", gap: 6, flexWrap: "wrap" } },
      RANGE_PRESETS.map(pp => chip(!isCustom && range === pp.id, pp.label, () => { setOpen(false); setRange(pp.id); }, pp.id)),
      chip(isCustom, "Диапазон", () => setOpen(true), "custom")
    ),
    open && h("div", { style: { display: "flex", gap: 8, marginTop: 8, alignItems: "center" } },
      h("input", { type: "date", value: from, onChange: e => { setFrom(e.target.value); apply(e.target.value, to); }, style: { flex: 1 } }),
      h("span", { style: { color: T.muted } }, "—"),
      h("input", { type: "date", value: to, onChange: e => { setTo(e.target.value); apply(from, e.target.value); }, style: { flex: 1 } })
    )
  );
}

function ProgressPage({
  T,
  workouts,
  prs,
  settings,
  go
}) {
  const [sel, setSel] = useState(null);
  const [search, setSearch] = useState("");
  const [range, setRange] = useState("all");
  const filtered = useMemo(() => filterByRange(workouts, range), [workouts, range]);
  const rDays = useMemo(() => rangeDays(range, workouts), [range, workouts]);
  const data = {};
  [...filtered].reverse().forEach(w => w.exercises?.forEach(ex => {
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
  const trends = allTrends(filtered);
  const prMap = analysis.prs(filtered);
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
  }, "Прогресс")), h(CalendarFilter, { T: T, range: range, setRange: setRange }), h(StrengthRatioCard, { T: T, workouts: filtered }), h(InjuryRiskCard, { T: T, workouts: filtered, unit: unit }), h(MuscleVolumeCard, { T: T, workouts: filtered, sex: settings && settings.sex, days: rDays }), h(ActivityHeatmap, { T: T, workouts: workouts }), allKeys.length === 0 ? h("div", {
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
