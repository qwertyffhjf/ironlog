// IronLog — иконки упражнений и строка упражнения

function ExIcon({
  ic,
  grp,
  size = 52
}) {
  const col = GC[grp] || "#888";
  const def = h("g", null, h("ellipse", {
    cx: "24",
    cy: "10",
    rx: "5",
    ry: "5",
    fill: "#666"
  }), h("line", {
    x1: "24",
    y1: "15",
    x2: "24",
    y2: "30",
    stroke: "#666",
    strokeWidth: "3",
    strokeLinecap: "round"
  }), h("line", {
    x1: "14",
    y1: "20",
    x2: "34",
    y2: "20",
    stroke: "#666",
    strokeWidth: "2.5",
    strokeLinecap: "round"
  }), h("circle", {
    cx: "24",
    cy: "22",
    r: "7",
    fill: col,
    opacity: ".35"
  }));
  const icons = {
    bench: h("g", null, h("rect", {
      x: "4",
      y: "30",
      width: "40",
      height: "3",
      rx: "1.5",
      fill: "#555"
    }), h("ellipse", {
      cx: "24",
      cy: "22",
      rx: "5",
      ry: "5",
      fill: "#666"
    }), h("line", {
      x1: "10",
      y1: "28",
      x2: "38",
      y2: "28",
      stroke: "#888",
      strokeWidth: "2.5",
      strokeLinecap: "round"
    }), h("rect", {
      x: "6",
      y: "26",
      width: "4",
      height: "4",
      rx: "1",
      fill: col
    }), h("rect", {
      x: "38",
      y: "26",
      width: "4",
      height: "4",
      rx: "1",
      fill: col
    })),
    dead: h("g", null, h("ellipse", {
      cx: "24",
      cy: "8",
      rx: "5",
      ry: "5",
      fill: "#666"
    }), h("line", {
      x1: "24",
      y1: "13",
      x2: "24",
      y2: "28",
      stroke: "#666",
      strokeWidth: "3",
      strokeLinecap: "round"
    }), h("line", {
      x1: "10",
      y1: "38",
      x2: "38",
      y2: "38",
      stroke: "#888",
      strokeWidth: "2.5",
      strokeLinecap: "round"
    }), h("rect", {
      x: "6",
      y: "36",
      width: "5",
      height: "4",
      rx: "1",
      fill: col
    }), h("rect", {
      x: "37",
      y: "36",
      width: "5",
      height: "4",
      rx: "1",
      fill: col
    })),
    squat: h("g", null, h("ellipse", {
      cx: "24",
      cy: "8",
      rx: "5",
      ry: "5",
      fill: "#666"
    }), h("line", {
      x1: "10",
      y1: "18",
      x2: "38",
      y2: "18",
      stroke: "#888",
      strokeWidth: "2.5",
      strokeLinecap: "round"
    }), h("rect", {
      x: "6",
      y: "16",
      width: "5",
      height: "4",
      rx: "1",
      fill: col
    }), h("rect", {
      x: "37",
      y: "16",
      width: "5",
      height: "4",
      rx: "1",
      fill: col
    }), h("line", {
      x1: "24",
      y1: "22",
      x2: "16",
      y2: "38",
      stroke: "#666",
      strokeWidth: "3",
      strokeLinecap: "round"
    }), h("line", {
      x1: "24",
      y1: "22",
      x2: "32",
      y2: "38",
      stroke: "#666",
      strokeWidth: "3",
      strokeLinecap: "round"
    })),
    pullup: h("g", null, h("rect", {
      x: "4",
      y: "4",
      width: "40",
      height: "4",
      rx: "2",
      fill: "#555"
    }), h("ellipse", {
      cx: "24",
      cy: "17",
      rx: "5",
      ry: "5",
      fill: "#666"
    }), h("line", {
      x1: "24",
      y1: "22",
      x2: "24",
      y2: "34",
      stroke: "#666",
      strokeWidth: "3",
      strokeLinecap: "round"
    }), h("line", {
      x1: "24",
      y1: "34",
      x2: "18",
      y2: "44",
      stroke: "#666",
      strokeWidth: "2.5",
      strokeLinecap: "round"
    }), h("line", {
      x1: "24",
      y1: "34",
      x2: "30",
      y2: "44",
      stroke: "#666",
      strokeWidth: "2.5",
      strokeLinecap: "round"
    })),
    ohp: h("g", null, h("ellipse", {
      cx: "24",
      cy: "10",
      rx: "5",
      ry: "5",
      fill: "#666"
    }), h("line", {
      x1: "8",
      y1: "20",
      x2: "40",
      y2: "20",
      stroke: "#888",
      strokeWidth: "2.5",
      strokeLinecap: "round"
    }), h("rect", {
      x: "4",
      y: "18",
      width: "5",
      height: "4",
      rx: "1",
      fill: col
    }), h("rect", {
      x: "39",
      y: "18",
      width: "5",
      height: "4",
      rx: "1",
      fill: col
    }), h("line", {
      x1: "24",
      y1: "28",
      x2: "16",
      y2: "40",
      stroke: "#666",
      strokeWidth: "2.5",
      strokeLinecap: "round"
    }), h("line", {
      x1: "24",
      y1: "28",
      x2: "32",
      y2: "40",
      stroke: "#666",
      strokeWidth: "2.5",
      strokeLinecap: "round"
    })),
    curl: h("g", null, h("ellipse", {
      cx: "24",
      cy: "8",
      rx: "5",
      ry: "5",
      fill: "#666"
    }), h("line", {
      x1: "10",
      y1: "32",
      x2: "38",
      y2: "32",
      stroke: "#888",
      strokeWidth: "2.5",
      strokeLinecap: "round"
    }), h("rect", {
      x: "6",
      y: "30",
      width: "5",
      height: "4",
      rx: "1",
      fill: col
    }), h("rect", {
      x: "37",
      y: "30",
      width: "5",
      height: "4",
      rx: "1",
      fill: col
    })),
    plank: h("g", null, h("ellipse", {
      cx: "10",
      cy: "20",
      rx: "5",
      ry: "5",
      fill: "#666"
    }), h("line", {
      x1: "10",
      y1: "25",
      x2: "40",
      y2: "25",
      stroke: "#666",
      strokeWidth: "4",
      strokeLinecap: "round"
    }), h("rect", {
      x: "14",
      y: "22",
      width: "20",
      height: "5",
      rx: "2",
      fill: col,
      opacity: ".85"
    })),
    lunge: h("g", null, h("ellipse", {
      cx: "20",
      cy: "8",
      rx: "5",
      ry: "5",
      fill: "#666"
    }), h("line", {
      x1: "20",
      y1: "13",
      x2: "22",
      y2: "26",
      stroke: "#666",
      strokeWidth: "3",
      strokeLinecap: "round"
    }), h("line", {
      x1: "22",
      y1: "26",
      x2: "12",
      y2: "40",
      stroke: "#666",
      strokeWidth: "2.5",
      strokeLinecap: "round"
    }), h("line", {
      x1: "22",
      y1: "26",
      x2: "34",
      y2: "32",
      stroke: "#666",
      strokeWidth: "2.5",
      strokeLinecap: "round"
    }))
  };
  return h("div", {
    style: {
      width: size,
      height: size,
      borderRadius: 12,
      background: col + "18",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
      border: `1px solid ${col}33`
    }
  }, h("svg", {
    viewBox: "0 0 48 48",
    width: size - 8,
    height: size - 8
  }, icons[ic] || def));
}
function ExRow({
  ex,
  selected,
  onToggle,
  T
}) {
  const col = GC[ex.g] || "#888";
  const eqIco = {
    "Штанга": "🏋️",
    "Гантели": "💪",
    "Тренажёр": "⚙️",
    "Без веса": "🤸"
  };
  return h("div", {
    onClick: onToggle,
    style: {
      display: "flex",
      alignItems: "center",
      gap: 12,
      padding: "10px 16px",
      cursor: "pointer",
      background: selected ? col + "15" : "transparent",
      borderBottom: `1px solid ${T.border}`
    }
  }, h(ExIcon, {
    ic: ex.ic,
    grp: ex.g,
    size: 52
  }), h("div", {
    style: {
      flex: 1,
      minWidth: 0
    }
  }, h("div", {
    style: {
      fontSize: 15,
      fontWeight: selected ? 700 : 500,
      color: selected ? col : T.text,
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap"
    }
  }, ex.n), h("div", {
    style: {
      fontSize: 12,
      color: T.muted,
      marginTop: 2
    }
  }, ex.g, " · ", eqIco[ex.e] || "", " ", ex.e)), h("div", {
    style: {
      width: 26,
      height: 26,
      borderRadius: "50%",
      border: `2px solid ${selected ? col : T.border}`,
      background: selected ? col : "transparent",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0
    }
  }, selected && h("span", {
    style: {
      color: "#000",
      fontSize: 12,
      fontWeight: 800
    }
  }, "✓")));
}
