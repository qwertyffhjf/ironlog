# Деплой IronLog на GitHub Pages

Содержимое этой папки кладётся в корень ветки, из которой публикуется Pages.

```
index.html
manifest.json
sw.js
icons/
js/
```

## При каждом обновлении кода

Поднять версию в двух местах — иначе браузер и service worker отдадут старые файлы:

1. `index.html` — все строки `?v=20260826` (заменяются разом поиском-заменой)
2. `sw.js` — константа `CACHE = 'ironlog-20260826'`

Одной командой:

```bash
OLD=20260826; NEW=$(date +%Y%m%d)
sed -i "s/$OLD/$NEW/g" index.html sw.js
```

После деплоя у пользователя внизу появится жёлтая плашка «Доступна новая версия» → нажимает «Обновить», страница перезагружается на новой версии.

## Проверка перед коммитом

```bash
for f in js/*.js js/pages/*.js sw.js; do node --check "$f" || echo "FAIL $f"; done
```

## Локальный запуск

Service worker и manifest требуют http, с `file://` работать не будут:

```bash
python3 -m http.server 8000
# открыть http://localhost:8000
```

## Порядок загрузки скриптов

Сборщика нет, модули общаются через глобальную область — порядок в `index.html` обязателен:

```
core → const → utils → db → ai → ui → bodymap → exicon → widgets → pages/* → app → boot
```

Новый файл добавляется в три места: `index.html`, массив `SHELL` в `sw.js` и (по желанию) в smoke-тест.
