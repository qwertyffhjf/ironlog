// IronLog — страница

function SharePage({
  T,
  workouts,
  settings,
  go
}) {
  const cards = useMemo(() => shareCards(workouts, settings), [workouts, settings]);
  const [busy, setBusy] = useState(null);
  const doShare = async spec => {
    setBusy(spec.id);
    try { await shareCard(spec, T); } catch (e) {}
    setBusy(null);
  };
  return h("div", {
    className: "pe",
    style: { padding: "16px 16px 40px" }
  }, h("div", {
    style: { display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }
  }, h("button", {
    onClick: () => go("home"),
    style: { background: "none", border: "none", color: T.accent, fontSize: 15, cursor: "pointer", padding: 0 }
  }, "← Назад"), h("span", {
    style: { fontSize: 18, fontWeight: 800 }
  }, "Поделиться")), h("div", {
    style: { fontSize: 13, color: T.muted, marginBottom: 20 }
  }, "Карточки статистики для сторис и чатов. На телефоне откроется системное «Поделиться», на компьютере — сохранится картинкой."),
    cards.length === 0
      ? h("div", { style: { textAlign: "center", color: T.muted, padding: "48px 0" } }, "Нет данных для карточек — сначала запиши тренировку.")
      : cards.map(spec => h("div", {
          key: spec.id,
          style: { marginBottom: 26, display: "flex", flexDirection: "column", alignItems: "center" }
        },
          h(ShareCardCanvas, { spec: spec, T: T, width: 340 }),
          h(Btn, {
            T: T, v: "accent",
            onClick: () => doShare(spec),
            style: { marginTop: 12, maxWidth: 340 }
          }, busy === spec.id ? "Готовим…" : "📤 Поделиться")
        )));
}
