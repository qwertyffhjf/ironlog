// IronLog — рендер карточек в PNG и шеринг (этап 6)
//
// Один рисовальщик drawShareCard: и превью в приложении (ShareCardCanvas),
// и картинка на экспорт (shareCard) рисуют одно и то же — превью = результат.
// Данные карточек готовит analysis/sharecards.js.

function _rgba(hex, a) {
  const h = (hex || "#000000").replace("#", "");
  const r = parseInt(h.substring(0, 2), 16), g = parseInt(h.substring(2, 4), 16), b = parseInt(h.substring(4, 6), 16);
  return `rgba(${r},${g},${b},${a})`;
}

function _roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Подобрать размер шрифта, чтобы текст влез в maxW (не мельче 12px).
function _fitFont(ctx, text, maxW, weight, px) {
  let size = px;
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  while (size > 12 && ctx.measureText(text).width > maxW) {
    size -= 2;
    ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  }
  return size;
}

function _clip(ctx, text, maxW, weight, px) {
  ctx.font = `${weight} ${px}px system-ui, sans-serif`;
  if (ctx.measureText(text).width <= maxW) return text;
  let t = text;
  while (t.length > 1 && ctx.measureText(t + "…").width > maxW) t = t.slice(0, -1);
  return t + "…";
}

// Рисует карточку spec в контекст ctx размером W×H. Чистая отрисовка,
// без DOM — годится и для превью, и для offscreen-экспорта.
function drawShareCard(ctx, W, H, spec, T) {
  const acc = (spec && spec.accent) || (T && T.accent) || "#e8ff47";
  const pad = Math.round(W * 0.08);
  const bodyW = W - 2 * pad;

  // фон + верхнее свечение акцентом
  ctx.fillStyle = "#0e0e0e";
  ctx.fillRect(0, 0, W, H);
  const g = ctx.createLinearGradient(0, 0, 0, H * 0.6);
  g.addColorStop(0, _rgba(acc, 0.16));
  g.addColorStop(1, _rgba(acc, 0));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H * 0.6);

  // рамка
  const m = Math.round(W * 0.03);
  ctx.strokeStyle = _rgba(acc, 0.5);
  ctx.lineWidth = Math.max(2, W * 0.006);
  _roundRect(ctx, m, m, W - 2 * m, H - 2 * m, W * 0.05);
  ctx.stroke();

  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";

  // вордмарк
  ctx.fillStyle = acc;
  ctx.font = `800 ${Math.round(W * 0.045)}px system-ui, sans-serif`;
  ctx.fillText("IRONLOG", pad, pad + W * 0.05);

  // заголовок
  ctx.fillStyle = "#eaeaea";
  const tSize = _fitFont(ctx, spec.title, bodyW, 700, Math.round(W * 0.065));
  ctx.fillText(spec.title, pad, pad + W * 0.19);

  // герой-число
  ctx.fillStyle = acc;
  const bSize = _fitFont(ctx, String(spec.big), bodyW, 800, Math.round(W * 0.22));
  ctx.fillText(String(spec.big), pad, pad + W * 0.42);

  // единица
  if (spec.bigUnit) {
    ctx.fillStyle = "#9a9a9a";
    ctx.font = `600 ${Math.round(W * 0.05)}px system-ui, sans-serif`;
    ctx.fillText(spec.bigUnit, pad, pad + W * 0.50);
  }

  // сабтайтл
  if (spec.subtitle) {
    ctx.fillStyle = "#c8c8c8";
    ctx.font = `600 ${Math.round(W * 0.046)}px system-ui, sans-serif`;
    ctx.fillText(_clip(ctx, spec.subtitle, bodyW, 600, Math.round(W * 0.046)), pad, pad + W * 0.57);
  }

  // строки
  let y = H * 0.66;
  const rowH = H * 0.06;
  (spec.rows || []).slice(0, 5).forEach(r => {
    const vFont = `700 ${Math.round(W * 0.044)}px system-ui, sans-serif`;
    const lFont = `500 ${Math.round(W * 0.044)}px system-ui, sans-serif`;
    // значение справа
    ctx.font = vFont;
    ctx.textAlign = "right";
    ctx.fillStyle = "#efefef";
    ctx.fillText(r.value, W - pad, y);
    const vw = ctx.measureText(r.value).width;
    // подпись слева, обрезаем под оставшееся место
    ctx.font = lFont;
    ctx.textAlign = "left";
    ctx.fillStyle = "#8a8a8a";
    ctx.fillText(_clip(ctx, r.label, bodyW - vw - W * 0.04, 500, Math.round(W * 0.044)), pad, y);
    // разделитель
    ctx.strokeStyle = "rgba(255,255,255,0.06)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pad, y + rowH * 0.32);
    ctx.lineTo(W - pad, y + rowH * 0.32);
    ctx.stroke();
    y += rowH;
  });

  // футер
  ctx.textAlign = "left";
  ctx.fillStyle = _rgba(acc, 0.85);
  ctx.font = `700 ${Math.round(W * 0.034)}px system-ui, sans-serif`;
  ctx.fillText("qwertyffhjf.github.io/ironlog", pad, H - pad);
}

// Превью-канвас: рисует spec во внутреннем разрешении 1080×1350, показывает
// масштабированно. useEffect не выполняется на сервере — SSR не падает.
function ShareCardCanvas({ spec, T, width = 340 }) {
  const ref = useRef(null);
  const W = 1080, H = 1350;
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext && c.getContext("2d");
    if (ctx) drawShareCard(ctx, W, H, spec, T);
  }, [spec, T, width]);
  return h("canvas", {
    ref: ref, width: W, height: H,
    style: { width: width, height: width * (H / W), maxWidth: "100%", borderRadius: 16, display: "block" }
  });
}

// Экспорт в PNG и шеринг: Web Share с файлом там, где поддерживается,
// иначе скачивание.
async function shareCard(spec, T) {
  const W = 1080, H = 1350;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const ctx = c.getContext("2d");
  drawShareCard(ctx, W, H, spec, T);
  const blob = await new Promise(res => c.toBlob(res, "image/png"));
  if (!blob) return { ok: false };
  try {
    const file = new File([blob], "ironlog.png", { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: "IronLog", text: spec.title });
      return { ok: true, method: "share" };
    }
  } catch (e) {
    if (e && e.name === "AbortError") return { ok: false, method: "abort" };
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "ironlog-" + (spec.id || "card") + ".png";
  if (document.body) document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(url); if (a.remove) a.remove(); }, 1000);
  return { ok: true, method: "download" };
}
