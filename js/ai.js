// IronLog — доступ к ИИ-тренеру
// Два режима:
//   key   — свой ключ Anthropic, запрос идёт прямо из браузера
//   proxy — свой сервер-посредник (ключ лежит на сервере, браузер его не видит)
// Без настройки CoachPage работать не будет: на GitHub Pages прямой запрос
// без ключа даёт CORS + 401.

const AI_MODEL = "claude-sonnet-4-6";

async function aiConfig() {
  const s = (await db.get("settings")) || {};
  const mode = s.aiMode || (s.aiProxy ? "proxy" : s.aiKey ? "key" : null);
  return { mode, key: s.aiKey || "", proxy: s.aiProxy || "" };
}

function aiConfigured(settings) {
  if (!settings) return false;
  const mode = settings.aiMode || (settings.aiProxy ? "proxy" : settings.aiKey ? "key" : null);
  if (mode === "proxy") return !!settings.aiProxy;
  if (mode === "key") return !!settings.aiKey;
  return false;
}

// Возвращает текст ответа. Кидает Error с понятным сообщением.
async function aiAsk(system, history) {
  const cfg = await aiConfig();
  if (!cfg.mode) throw new Error("ИИ не настроен. Открой Настройки → ИИ-тренер.");

  const url = cfg.mode === "proxy" ? cfg.proxy : "https://api.anthropic.com/v1/messages";
  const headers = { "Content-Type": "application/json" };
  if (cfg.mode === "key") {
    headers["x-api-key"] = cfg.key;
    headers["anthropic-version"] = "2023-06-01";
    // без этого заголовка браузерный запрос блокируется
    headers["anthropic-dangerous-direct-browser-access"] = "true";
  }

  let res;
  try {
    res = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify({
        model: AI_MODEL,
        max_tokens: 1000,
        system,
        messages: history
      })
    });
  } catch (e) {
    throw new Error("Нет соединения с сервером ИИ.");
  }

  if (res.status === 401 || res.status === 403) throw new Error("Ключ отклонён. Проверь его в настройках.");
  if (res.status === 429) throw new Error("Слишком много запросов. Подожди немного.");
  if (!res.ok) throw new Error("Сервер ИИ вернул ошибку " + res.status + ".");

  const d = await res.json();
  const text = d?.content?.find?.(c => c.type === "text")?.text;
  if (!text) throw new Error("Пустой ответ от ИИ.");
  return text;
}
