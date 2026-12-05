/* ColBolívar · tema.js — modo claro/oscuro + barra de progreso de lectura.
   Se carga en <head> (sin defer) para aplicar el tema antes de pintar y evitar parpadeos. */
(function () {
  'use strict';
  var KEY = 'cbtema', root = document.documentElement;

  function guardado() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function guardar(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function aplicar(t) {
    root.setAttribute('data-theme', t);
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) { if (!m.dataset.orig) m.dataset.orig = m.content; m.content = t === 'oscuro' ? '#0a1424' : m.dataset.orig; }
  }

  /* 1. Tema inicial: solo "oscuro" si la persona lo eligió (por defecto, claro) */
  aplicar(guardado() === 'oscuro' ? 'oscuro' : 'claro');

  function listo() {
    /* 2. Botón de tema: dentro del dock inferior si existe; si no, flotante arriba a la derecha */
    var ICONOS =
      '<svg class="sol" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3l1.7 1.7M17 17l1.7 1.7M5.3 18.7 7 17M17 7l1.7-1.7"/></svg>' +
      '<svg class="luna" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7Z"/></svg>';
    var botones = [];
    function etiquetar() {
      var o = root.getAttribute('data-theme') === 'oscuro';
      botones.forEach(function (b) {
        b.setAttribute('aria-pressed', o ? 'true' : 'false');
        b.setAttribute('aria-label', o ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro');
        b.title = o ? 'Modo claro' : 'Modo oscuro';
        var s = b.querySelector('.tc-txt'); if (s) s.textContent = o ? 'Claro' : 'Oscuro';
      });
    }
    function alternar() {
      var nuevo = root.getAttribute('data-theme') === 'oscuro' ? 'claro' : 'oscuro';
      root.classList.add('tc-cambio');
      aplicar(nuevo); guardar(nuevo); etiquetar();
      setTimeout(function () { root.classList.remove('tc-cambio'); }, 400);
    }
    function montar() {
      if (botones.length) return;
      var dock = document.querySelector('.cbd'), b = document.createElement('button');
      b.type = 'button'; b.addEventListener('click', alternar);
      if (dock) {
        b.className = 'tc-dock-tema';
        b.innerHTML = '<span class="tc-ico">' + ICONOS + '</span><span class="tc-txt">Oscuro</span>';
        var menu = dock.querySelector('[data-a="menu"]');
        dock.insertBefore(b, menu || null);
      } else {
        b.className = 'tc-tema tc-keep';
        b.innerHTML = ICONOS;
        document.body.appendChild(b);
      }
      botones.push(b); etiquetar();
    }
    /* el dock lo inyecta nav.js: se espera a que exista (máx. ~2 s) y, si no aparece, va el botón flotante */
    var intentos = 0, espera = setInterval(function () {
      intentos++;
      if (document.querySelector('.cbd') || intentos > 8) { clearInterval(espera); montar(); }
    }, 250);

    /* 3. Barra de progreso de lectura (solo si la página no trae la suya: nav.js crea .cbp) */
    setTimeout(function () {
      if (document.querySelector('.cbp')) return;
    var p = document.createElement('div');
    p.className = 'tc-progreso tc-keep'; p.setAttribute('aria-hidden', 'true');
    document.body.appendChild(p);
    var ticking = false;
    function medir() {
      var h = root.scrollHeight - innerHeight;
      p.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, scrollY / h) : 0) + ')';
      ticking = false;
    }
    addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(medir); } }, { passive: true });
    medir();
    }, 2200);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', listo); else listo();
})();
