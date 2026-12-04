/* ColBolívar · tablero-vivo.js — franja "Indicadores en vivo" de la portada.
   Lee datos/cifras-auto.json y datos/estado-enlaces.json (se actualizan solos cada noche).
   Si algo falla, la franja simplemente no aparece: nunca rompe la portada. */
(function () {
  'use strict';
  var host = document.getElementById('tc-vivo');
  if (!host) return;
  var RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var fmt = function (n) { return Number(n).toLocaleString('es-CO'); };
  function J(u) { return fetch(u, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); }

  function spark(sem) {
    var W = 220, H = 56, p = 4, m = Math.max.apply(null, sem.map(function (x) { return x.n; }).concat([1])), n = sem.length;
    var xs = function (i) { return p + i * (W - 2 * p) / Math.max(1, n - 1); };
    var ys = function (v) { return H - p - (v / m) * (H - 2 * p); };
    var d = sem.map(function (x, i) { return (i ? 'L' : 'M') + xs(i).toFixed(1) + ' ' + ys(x.n).toFixed(1); }).join(' ');
    return '<svg class="tv-spark" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" role="img" aria-label="Cambios publicados por semana">' +
      '<defs><linearGradient id="tvg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#00b8d9" stop-opacity=".45"/><stop offset="1" stop-color="#00b8d9" stop-opacity="0"/></linearGradient></defs>' +
      '<path class="a" d="' + d + ' L' + xs(n - 1).toFixed(1) + ' ' + H + ' L' + xs(0).toFixed(1) + ' ' + H + ' Z" fill="url(#tvg)"/>' +
      '<path class="l" d="' + d + '" pathLength="1"/></svg>';
  }
  function anillo(pc) {
    var R = 26, C = 2 * Math.PI * R, L = pc / 100 * C;
    return '<svg class="tv-ring" viewBox="0 0 64 64" role="img" aria-label="' + pc + '% de los enlaces funcionan"><g transform="rotate(-90 32 32)">' +
      '<circle cx="32" cy="32" r="' + R + '" class="t"/><circle cx="32" cy="32" r="' + R + '" class="v" stroke-dasharray="0 ' + C + '" data-d="' + L + ' ' + (C - L) + '"/></g>' +
      '<text x="32" y="37" text-anchor="middle">' + pc + '%</text></svg>';
  }
  function contar(el) {
    var n = +el.dataset.n, t0 = null;
    if (RM) { el.textContent = fmt(n); return; }
    requestAnimationFrame(function f(t) { t0 = t0 || t; var k = Math.min(1, (t - t0) / 1300); el.textContent = fmt(Math.round(n * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(f); });
  }
  function mostrar() {
    host.classList.add('on');
    [].forEach.call(host.querySelectorAll('[data-n]'), contar);
    [].forEach.call(host.querySelectorAll('circle[data-d]'), function (c) { c.setAttribute('stroke-dasharray', c.dataset.d); });
  }

  Promise.all([J('datos/cifras-auto.json'), J('datos/estado-enlaces.json')]).then(function (R) {
    var D = R[0], S = R[1];
    if (!D || !D.documentos || !D.aria) return;
    var k = function (n, l) { return '<div class="tv-k"><b data-n="' + n + '">0</b><span>' + l + '</span></div>'; };
    var h = '<div class="tv-head"><span class="tv-live">Indicadores en vivo</span><a href="cifras.html">Ver tablero completo →</a></div><div class="tv-body"><div class="tv-ks">' +
      k(D.documentos.total, 'documentos institucionales') + k(D.documentos.paginas, 'páginas consultables') + k(D.aria.temas, 'respuestas instantáneas de ARIA') + '</div>';
    var sem = D.actividad && D.actividad.semanas;
    if (sem && sem.length > 1) h += '<div class="tv-g"><small>Actividad del portal · últimas ' + sem.length + ' semanas</small>' + spark(sem) + '</div>';
    if (S && S.resumen && S.resumen.total) h += '<div class="tv-g tv-s">' + anillo(Math.round(S.resumen.ok / S.resumen.total * 100)) + '<small>de los enlaces del portal funcionan hoy</small></div>';
    host.innerHTML = h + '</div>';
    host.hidden = false;
    if ('IntersectionObserver' in window && !RM) {
      var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { mostrar(); io.disconnect(); } }, { threshold: .25 });
      io.observe(host);
    } else mostrar();
  });
})();
