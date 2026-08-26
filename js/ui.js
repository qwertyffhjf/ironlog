// IronLog — базовые UI-примитивы

function Btn({
  T,
  children,
  onClick,
  v = "dark",
  style = {},
  disabled = false
}) {
  const vs = {
    accent: {
      background: T.accent,
      color: "#000"
    },
    dark: {
      background: T.card,
      color: T.text
    },
    ghost: {
      background: "none",
      color: T.muted,
      border: `1px solid ${T.border}`
    },
    danger: {
      background: "none",
      color: T.red,
      border: `1px solid ${T.red}`
    }
  };
  return h("button", {
    onClick: disabled ? undefined : onClick,
    style: {
      width: "100%",
      padding: "15px",
      fontSize: 15,
      fontWeight: 600,
      borderRadius: 16,
      border: "none",
      cursor: disabled ? "not-allowed" : "pointer",
      display: "block",
      fontFamily: "inherit",
      textAlign: "center",
      ...(vs[v] || vs.dark),
      ...style,
      opacity: disabled ? .4 : 1
    }
  }, children);
}
function SmBtn({
  T,
  onClick,
  children,
  accent = false,
  danger = false,
  style = {}
}) {
  return h("button", {
    onClick: onClick,
    style: {
      background: danger ? T.red : accent ? T.accent : T.card2,
      color: danger ? "#fff" : accent ? "#000" : T.text,
      border: accent || danger ? "none" : `1px solid ${T.border}`,
      borderRadius: 10,
      padding: "8px 13px",
      fontWeight: 700,
      fontSize: 13,
      cursor: "pointer",
      whiteSpace: "nowrap",
      fontFamily: "inherit",
      ...style
    }
  }, children);
}
function PmBtn({
  T,
  onClick,
  ch
}) {
  return h("button", {
    onClick: onClick,
    style: {
      background: T.card2,
      color: T.text,
      border: `1px solid ${T.border}`,
      borderRadius: 10,
      width: 42,
      height: 46,
      fontSize: 20,
      cursor: "pointer",
      flexShrink: 0,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "inherit"
    }
  }, ch);
}
function GStyle({
  T
}) {
  return h("style", null, `*{box-sizing:border-box;-webkit-tap-highlight-color:transparent;}input[type=number],input[type=text],textarea{background:${T.card2};color:${T.text};border:1px solid ${T.border};border-radius:12px;padding:12px 14px;font-size:16px;width:100%;outline:none;-moz-appearance:textfield;font-family:inherit;}input::-webkit-outer-spin-button,input::-webkit-inner-spin-button{-webkit-appearance:none;}input:focus,textarea:focus{border-color:${T.accent};}textarea{resize:none;line-height:1.5;}.pe{animation:fu .2s ease both;}@keyframes fu{from{opacity:0;transform:translateY(10px);}to{opacity:1;transform:none;}}@keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}`);
}
function AppIcon({
  size = 48
}) {
  return h("svg", {
    width: size,
    height: size,
    viewBox: "0 0 100 100",
    style: {
      borderRadius: size * 0.22,
      flexShrink: 0
    }
  }, h("rect", {
    width: "100",
    height: "100",
    fill: "#111",
    rx: "22"
  }), h("defs", null, h("linearGradient", {
    id: "fgrad",
    x1: "0",
    y1: "0",
    x2: "0",
    y2: "1"
  }, h("stop", {
    offset: "0%",
    stopColor: "#FFD700"
  }), h("stop", {
    offset: "100%",
    stopColor: "#B8860B"
  }))), h("text", {
    x: "50",
    y: "75",
    textAnchor: "middle",
    fontFamily: "Georgia,serif",
    fontWeight: "bold",
    fontSize: "72",
    fill: "url(#fgrad)"
  }, "F"));
}
