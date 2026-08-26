// IronLog — запуск приложения и регистрация service worker

(function () {
  var boot = document.getElementById('boot');

  function fail(msg) {
    if (boot) {
      boot.style.color = '#ff4444';
      boot.textContent = msg;
    }
  }

  if (typeof App !== 'function') {
    fail('Ошибка загрузки модулей');
    return;
  }

  try {
    ReactDOM.createRoot(document.getElementById('root')).render(h(App));
    if (boot) boot.remove();
  } catch (e) {
    fail('Ошибка запуска: ' + e.message);
    console.error(e);
    return;
  }

  // --- Service worker ---
  if (!('serviceWorker' in navigator)) return;

  window.addEventListener('load', function () {
    navigator.serviceWorker.register('sw.js').then(function (reg) {
      var bar = document.getElementById('update-bar');

      function offerUpdate(worker) {
        window.__ironlogUpdate = function () {
          worker.postMessage({ type: 'SKIP_WAITING' });
        };
        if (bar) bar.style.display = 'flex';
      }

      if (reg.waiting) offerUpdate(reg.waiting);

      reg.addEventListener('updatefound', function () {
        var nw = reg.installing;
        if (!nw) return;
        nw.addEventListener('statechange', function () {
          // controller существует => это обновление, а не первая установка
          if (nw.state === 'installed' && navigator.serviceWorker.controller) {
            offerUpdate(nw);
          }
        });
      });
    }).catch(function (e) {
      console.warn('SW не зарегистрирован:', e);
    });

    var reloading = false;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (reloading) return;
      reloading = true;
      location.reload();
    });
  });
})();
