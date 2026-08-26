// IronLog — точка входа модульной сборки
// h() вместо JSX: сборщика нет, файлы грузятся браузером напрямую.
const h = React.createElement;
const Frag = React.Fragment;
const { useState, useEffect, useRef, useMemo, useCallback } = React;
