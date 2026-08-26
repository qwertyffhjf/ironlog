// IronLog — страница

function AchievementsPage({
  T,
  workouts,
  prs,
  streak,
  go
}) {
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
  }, "Достижения")), h("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 12
    }
  }, ACHIEVEMENTS.map(a => {
    const ok = a.check(workouts, streak, prs);
    return h("div", {
      key: a.id,
      style: {
        background: T.card,
        borderRadius: 18,
        padding: "16px",
        textAlign: "center",
        border: `1px solid ${ok ? T.accent : T.border}`,
        opacity: ok ? 1 : 0.4
      }
    }, h("div", {
      style: {
        fontSize: 32,
        marginBottom: 8
      }
    }, a.icon), h("div", {
      style: {
        fontSize: 13,
        fontWeight: 700,
        color: ok ? T.accent : T.muted
      }
    }, a.name), ok && h("div", {
      style: {
        fontSize: 11,
        color: T.green,
        marginTop: 4
      }
    }, "✓ Выполнено!"));
  })));
}
