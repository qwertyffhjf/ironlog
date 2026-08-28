// IronLog — импорт/экспорт данных (этап 8)
//
// Чистые функции. Импорт CSV из Hevy/Strong с семантическим определением
// колонок (поддержка , и ; и заголовков вида "Weight (kg)") и текстовая
// сводка для вставки в любой чат-бот.

// Разбор строки CSV с учётом кавычек и заданного разделителя.
function _splitCSVLine(line, delim) {
  const out = [];
  let cur = "", q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) {
      if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (c === '"') q = false;
      else cur += c;
    } else {
      if (c === '"') q = true;
      else if (c === delim) { out.push(cur); cur = ""; }
      else cur += c;
    }
  }
  out.push(cur);
  return out;
}

// Разделитель: ; если его больше, иначе ,
function _detectDelim(headerLine) {
  const comma = (headerLine.match(/,/g) || []).length;
  const semi = (headerLine.match(/;/g) || []).length;
  return semi > comma ? ";" : ",";
}

// Сопоставление заголовков полям по ключевым словам (рус/англ).
function _mapColumns(headers) {
  const idx = { date: -1, exercise: -1, weight: -1, reps: -1, workout: -1 };
  headers.forEach((h, i) => {
    const k = h.toLowerCase().replace(/[_\s]+/g, " ").trim();
    if (idx.exercise < 0 && /exercise|упражнени/.test(k)) idx.exercise = i;
    else if (idx.date < 0 && /(^|[^a-z])date|дата|start ?time/.test(k)) idx.date = i;
    else if (idx.weight < 0 && /weight|вес|\bkg\b|\blbs\b/.test(k)) idx.weight = i;
    else if (idx.reps < 0 && /reps|повтор/.test(k)) idx.reps = i;
    if (idx.workout < 0 && /workout|тренировк|title|session/.test(k)) idx.workout = i;
  });
  return idx;
}

function _num(x) {
  const n = parseFloat(String(x == null ? "" : x).replace(",", "."));
  return isFinite(n) ? n : 0;
}

function _dayKey(dateStr) {
  const t = Date.parse(dateStr);
  if (!isFinite(t)) return null;
  return new Date(t).setHours(0, 0, 0, 0);
}

// CSV → тренировки IronLog. Строки группируются по дню (+ названию тренировки,
// если колонка есть). Возвращает [] если формат не распознан.
function csvToWorkouts(text) {
  if (!text) return [];
  const lines = text.replace(/\r/g, "").split("\n").filter(l => l.trim().length);
  if (lines.length < 2) return [];
  const delim = _detectDelim(lines[0]);
  const headers = _splitCSVLine(lines[0], delim);
  const c = _mapColumns(headers);
  if (c.exercise < 0 || c.reps < 0) return [];
  const byKey = {};
  for (let i = 1; i < lines.length; i++) {
    const row = _splitCSVLine(lines[i], delim);
    const name = (row[c.exercise] || "").trim();
    if (!name) continue;
    const reps = Math.round(_num(row[c.reps]));
    if (reps <= 0) continue;
    const w = c.weight >= 0 ? _num(row[c.weight]) : 0;
    const day = c.date >= 0 ? _dayKey(row[c.date]) : null;
    const title = c.workout >= 0 ? (row[c.workout] || "").trim() : "";
    const key = (day == null ? "nd" : day) + "|" + title;
    if (!byKey[key]) byKey[key] = { date: day, note: title, ex: {} };
    if (!byKey[key].ex[name]) byKey[key].ex[name] = [];
    byKey[key].ex[name].push({ w: w, r: reps });
  }
  return Object.keys(byKey).map(k => {
    const d = byKey[k];
    return {
      date: d.date || Date.now(),
      duration: 0,
      note: d.note || "",
      exercises: Object.keys(d.ex).map(n => ({ name: n, sets: d.ex[n], plan: null }))
    };
  }).sort((a, b) => b.date - a.date);
}

// Текстовая сводка для вставки в чат-бот: период, итоги, рекорды, последнее.
function summaryText(workouts, settings, prs) {
  const ws = workouts || [];
  const unit = (settings && settings.unit) || "кг";
  if (!ws.length) return "IronLog: нет данных о тренировках.";
  const s = analysis.summary(ws);
  const out = [];
  out.push("Данные тренировок (IronLog)");
  out.push("Период: " + (s.firstDate ? fmtDateShort(s.firstDate) : "?") + " — " + fmtDateShort(Date.now()));
  out.push("Итого: тренировок " + s.workouts + ", подходов " + s.sets + ", объём " + Math.round(s.vol) + " " + unit + ".");
  out.push("");

  const p = analysis.prs(ws);
  const top = Object.keys(p).map(k => [k, p[k]]).filter(e => e[1].w > 0)
    .sort((a, b) => b[1].e1rm - a[1].e1rm).slice(0, 10);
  if (top.length) {
    out.push("Рекорды (оценка 1ПМ):");
    top.forEach(e => out.push("- " + e[0] + ": " + e[1].w + " " + unit + " × " + e[1].wReps + " (1ПМ≈" + Math.round(e[1].e1rm) + ")"));
    out.push("");
  }

  out.push("Последние тренировки:");
  ws.slice(0, 5).forEach(w => {
    const items = (w.exercises || []).map(ex => {
      const best = (ex.sets || []).reduce((m, st) => (st.w > m.w || (st.w === m.w && st.r > m.r)) ? st : m, { w: 0, r: 0 });
      return ex.name + " " + best.w + "×" + best.r + "×" + (ex.sets || []).length;
    }).join("; ");
    out.push("- " + fmtDateShort(w.date) + ": " + items);
  });
  return out.join("\n");
}
