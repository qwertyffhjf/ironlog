// IronLog — виджеты аналитики
// TrendBadge   — компактный статус упражнения
// TrendCard    — статус с обоснованием и уверенностью
// PlateauAlert — блок проблемных упражнений на главной

function TrendBadge({ T, trend, compact = false }) {
  if (!trend) return null;
  const ui = TREND_UI[trend.status];
  if (!ui) return null;
  return h("span", {
    style: {
      display: "inline-flex",
      alignItems: "center",
      gap: 5,
      background: ui.color + "22",
      color: ui.color,
      borderRadius: 8,
      padding: compact ? "3px 7px" : "5px 10px",
      fontSize: compact ? 11 : 12,
      fontWeight: 700,
      whiteSpace: "nowrap"
    }
  }, h("span", null, ui.icon), h("span", null, ui.label));
}

// Полоска уверенности. Показываем именно её, а не голый вердикт:
// вывод на трёх сессиях и на двадцати — совсем разного веса.
function ConfidenceBar({ T, value, width = 44 }) {
  const v = Math.max(0, Math.min(1, value || 0));
  const color = v >= 0.7 ? T.green : v >= 0.45 ? T.orange : T.muted;
  return h("div", {
    style: { display: "flex", alignItems: "center", gap: 6 }
  }, h("div", {
    style: { width, height: 5, borderRadius: 99, background: T.border, overflow: "hidden", flexShrink: 0 }
  }, h("div", {
    style: { width: `${v * 100}%`, height: "100%", background: color, borderRadius: 99 }
  })), h("span", {
    style: { fontSize: 10, color: T.muted }
  }, "уверенность ", Math.round(v * 100), "%"));
}

function TrendCard({ T, name, trend, onClick }) {
  if (!trend) return null;
  const ui = TREND_UI[trend.status] || TREND_UI.NEW;
  const advice = trendAdvice(trend);
  return h("div", {
    onClick,
    style: {
      background: T.card2,
      borderRadius: 14,
      padding: "12px 14px",
      marginBottom: 10,
      borderLeft: `3px solid ${ui.color}`,
      cursor: onClick ? "pointer" : "default"
    }
  },
    h("div", {
      style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 6 }
    },
      h("span", { style: { fontWeight: 700, fontSize: 14 } }, name || ""),
      h(TrendBadge, { T, trend, compact: true })
    ),
    h("div", {
      style: { fontSize: 12, color: T.muted2, lineHeight: 1.5, marginBottom: 8 }
    }, trend.evidence),
    advice && h("div", {
      style: { fontSize: 12, color: T.muted, lineHeight: 1.5, marginBottom: 8 }
    }, "→ ", advice),
    h(ConfidenceBar, { T, value: trend.confidence })
  );
}

// Блок на главной. Молчит, если тревожить не о чем — это важнее,
// чем всегда что-то показывать.
function PlateauAlert({ T, workouts, go }) {
  const alerts = trendAlerts(workouts);
  if (!alerts.length) return null;

  return h("div", {
    style: { background: T.card, borderRadius: 18, padding: "16px", marginBottom: 12 }
  },
    h("div", {
      style: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }
    },
      h("div", { style: { fontWeight: 800 } }, "Требует внимания"),
      go && h("button", {
        onClick: () => go("progress"),
        style: {
          background: "none", border: "none", color: T.accent,
          fontSize: 12, cursor: "pointer", fontFamily: "inherit", padding: 0
        }
      }, "Прогресс →")
    ),
    alerts.map(a => h(TrendCard, {
      key: a.name,
      T,
      name: a.name,
      trend: a,
      onClick: go ? () => go("progress") : null
    }))
  );
}


// Баннер на главной — только при резком скачке объёма (ACWR > 1.5).
// Как и PlateauAlert, молчит, когда тревожить не о чем.
function InjuryAlert({ T, workouts, go }) {
  const a = acwr(workouts);
  if (a.status !== "high") return null;
  const ui = ACWR_UI.high;
  return h("div", {
    style: { background: T.card, borderRadius: 18, padding: "16px", marginBottom: 12, borderLeft: `3px solid ${ui.color}` }
  },
    h("div", {
      style: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }
    },
      h("div", { style: { fontWeight: 800, color: ui.color } }, "Резкий скачок объёма"),
      go && h("button", {
        onClick: () => go("progress"),
        style: { background: "none", border: "none", color: T.accent, fontSize: 12, cursor: "pointer", fontFamily: "inherit", padding: 0 }
      }, "Прогресс →")
    ),
    h("div", { style: { fontSize: 12, color: T.muted2, lineHeight: 1.5 } }, ACWR_ADVICE.high),
    h("div", { style: { fontSize: 11, color: T.muted, marginTop: 6 } }, "ACWR ", a.ratio.toFixed(2), " · норма до 1.3")
  );
}
