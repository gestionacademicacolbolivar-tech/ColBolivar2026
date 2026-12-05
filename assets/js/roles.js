/* ColBolívar · roles.js — "¿Cómo podemos ayudarte hoy?" (portada)
   Atajos por tipo de persona. Reutiliza los mismos destinos de la portada; los que tienen
   contraseña (Solo docentes) disparan la tarjeta original para conservar su candado. */
(function () {
  'use strict';
  var host = document.getElementById('tc-roles'); if (!host) return;
  var WIX = 'https://gestionaczdemicaco.wixsite.com/colbolivar1/'.replace('gestionaczdemicaco', 'gestionacademicaco');
  var I = {
    est: '<svg viewBox="0 0 24 24"><path d="M2.5 9 12 4.5 21.5 9 12 13.5 2.5 9Z"/><path d="M6.5 11.3v4.4c0 1.4 2.5 2.8 5.5 2.8s5.5-1.4 5.5-2.8v-4.4M21.5 9v5.5"/></svg>',
    doc: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="12" rx="1.8"/><path d="M8 20h8M12 16v4M7 9h6M7 12h9"/></svg>',
    acu: '<svg viewBox="0 0 24 24"><circle cx="8.5" cy="7.5" r="2.8"/><circle cx="16.5" cy="9" r="2.2"/><path d="M3.5 19c0-3 2.3-5 5-5s5 2 5 5M14.5 14.6c.7-.3 1.4-.4 2-.4 2.3 0 4 1.7 4 4.3"/></svg>',
    dir: '<svg viewBox="0 0 24 24"><path d="M12 3 4.5 6v5.5c0 4.4 3.1 7.8 7.5 9.5 4.4-1.7 7.5-5.1 7.5-9.5V6L12 3Z"/><path d="m8.8 12.2 2.3 2.3 4.2-4.6"/></svg>'
  };
  /* [título, descripción, destino, ¿solo docentes?] */
  var R = [
    { id: 'estudiante', n: 'Estudiante', i: I.est, d: 'Aprende, practica y entérate de lo que pasa.', l: [
      ['Modo estudio', 'Practica con preguntas', 'estudio.html'], ['Biblioteca', 'Libros y lecturas', WIX + 'biblioteca'],
      ['ICFES', 'Preparación pruebas Saber', WIX + 'icfes2024'], ['Calendario', 'Fechas importantes', 'calendario.html'],
      ['Cartelera', 'Eventos del colegio', 'cartelera.html'], ['ColBolívar Radio', 'Música y podcast', 'colbolivar-radio/']] },
    { id: 'docente', n: 'Docente', i: I.doc, d: 'Planeación, evaluación y documentos de trabajo.', l: [
      ['Documentos docentes', 'Planeación en Drive', 'DRIVE_PLANEACION_DOCENTE.html', 1], ['Planes de área 2026', 'Planes por área', 'PLANES_DE_AREA.html', 1],
      ['Pruebas en línea', 'QR y calificación automática', 'pruebas.html'], ['Documentos institucionales', 'Manuales y formatos', 'DOCUMENTOS%20INSTITUCIONALES.html'],
      ['Proyectos transversales', 'Proyectos del año', 'PROYECTOS_TRANSVERSALES.html'], ['Procesos', 'Gestiones y evidencias', 'PROCESOS.html']] },
    { id: 'acudiente', n: 'Acudiente', i: I.acu, d: 'Notas, comunicados y cómo resolver trámites.', l: [
      ['Notas y planillas', 'Plataforma WebColegios', 'https://www.webcolegios.com/simon/'], ['Circulares', 'Comunicados oficiales', WIX + 'circulares'],
      ['Calendario', 'Fechas y suscripción', 'calendario.html'], ['¿Qué hago si…?', 'Rutas de atención', 'rutas.html'],
      ['Documentos institucionales', 'Manual de convivencia, SIEE', 'DOCUMENTOS%20INSTITUCIONALES.html'], ['Orientación escolar', 'Apoyo psicosocial', 'ORIENTACION_ESCOLAR.html']] },
    { id: 'directivo', n: 'Directivo', i: I.dir, d: 'Calidad, indicadores y seguimiento institucional.', l: [
      ['Calidad', 'Gestión de calidad', 'CALIDAD.html'], ['Procesos', 'Gestiones y evidencias', 'PROCESOS.html'],
      ['Autoevaluación 2026', 'Guía 34 · anónima', 'autoevaluacion.html'], ['Colegio en cifras', 'Datos y gráficas vivas', 'cifras.html'],
      ['Pruebas Saber 2026', 'Resultados 3° y 5°', 'pruebas-saber.html'], ['Estado del portal', 'Semáforo de enlaces', 'estado.html']] }
  ];
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var get = function () { try { return localStorage.getItem('cbrol'); } catch (e) { return null; } };
  var set = function (v) { try { localStorage.setItem('cbrol', v); } catch (e) {} };
  var cur = get(); if (!R.some(function (r) { return r.id === cur; })) cur = 'estudiante';

  host.innerHTML = '<div class="tc-rh"><h2 id="tc-rt">¿Cómo podemos ayudarte hoy?</h2><p>Elige quién eres y te mostramos lo que más usas.</p></div>' +
    '<div class="tc-rtabs" role="tablist" aria-labelledby="tc-rt">' + R.map(function (r) {
      return '<button type="button" role="tab" id="rt-' + r.id + '" aria-controls="rp-' + r.id + '" data-r="' + r.id + '">' + r.i + '<span>' + r.n + '</span></button>';
    }).join('') + '</div>' + R.map(function (r) {
      return '<div class="tc-rp" role="tabpanel" id="rp-' + r.id + '" aria-labelledby="rt-' + r.id + '" hidden><p class="tc-rd">' + esc(r.d) + '</p><div class="tc-rg">' + r.l.map(function (x) {
        var ext = /^https?:/.test(x[2]);
        return '<a href="' + x[2] + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + (x[3] ? ' data-lock="1"' : '') + '><b>' + esc(x[0]) + (x[3] ? '<em>Solo docentes</em>' : '') + '</b><small>' + esc(x[1]) + '</small><i aria-hidden="true">' + (ext ? '↗' : '→') + '</i></a>';
      }).join('') + '</div></div>';
    }).join('');

  var tabs = [].slice.call(host.querySelectorAll('[role=tab]'));
  function mostrar(id, foco) {
    cur = id; set(id);
    tabs.forEach(function (t) { var on = t.dataset.r === id; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; if (on && foco) t.focus(); });
    [].forEach.call(host.querySelectorAll('[role=tabpanel]'), function (p) { p.hidden = p.id !== 'rp-' + id; });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { mostrar(t.dataset.r); });
    t.addEventListener('keydown', function (e) {
      var k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!k) return;
      e.preventDefault(); mostrar(tabs[(i + k + tabs.length) % tabs.length].dataset.r, true);
    });
  });
  /* los enlaces con candado reutilizan la tarjeta original de la portada (pide la contraseña) */
  host.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-lock]'); if (!a) return;
    var orig = document.querySelector('.svc.lock[href="' + a.getAttribute('href') + '"]');
    if (orig) { e.preventDefault(); orig.click(); }
  });
  mostrar(cur);
  host.hidden = false;
})();
