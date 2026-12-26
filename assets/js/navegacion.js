/* ColBolívar · navegacion.js — navegación inteligente para todas las páginas
   1) Paleta de comandos (Ctrl/⌘ + K): saltar a cualquier sección del portal desde el teclado o el menú.
   2) Migas de pan: "Portada › Sección" en las páginas interiores.
   Sin dependencias; si algo falla, la página sigue funcionando igual. */
(function () {
  'use strict';
  var WIX = 'https://gestionaczdemicaco.wixsite.com/colbolivar1/'.replace('gestionaczdemicaco', 'gestionacademicaco');
  /* [título, descripción, destino, palabras clave, opciones] — mismos destinos que la portada */
  var SITIO = [
    ['Portada', 'Inicio del portal', './', 'inicio home principal'],
    ['Documentos institucionales', 'Manuales y formatos', 'DOCUMENTOS%20INSTITUCIONALES.html', 'pei siee manual de convivencia reglamento formatos resignificacion piar pegrd dua documentos'],
    ['Calidad', 'Gestión de calidad', 'CALIDAD.html', 'calidad gestion mapa politica'],
    ['Procesos', 'Gestiones y evidencias', 'PROCESOS.html', 'procesos mapa subprocesos evidencias'],
    ['Autoevaluación 2026', 'Guía 34 · anónima y con informe', 'autoevaluacion.html', 'autoevaluacion guia 34 men gestion evaluar'],
    ['Colegio en cifras', 'Datos y gráficas vivas', 'cifras.html', 'cifras estadisticas indicadores tablero datos graficas'],
    ['Pruebas Saber 2026', 'Resultados 3° y 5° en tablero', 'pruebas-saber.html', 'saber icfes resultados tercero quinto puntaje'],
    ['Estado del portal', 'Semáforo de enlaces', 'estado.html', 'estado enlaces semaforo caidos'],
    ['Calendario', 'Fechas y suscripción', 'calendario.html', 'calendario fechas eventos agenda suscripcion'],
    ['Cartelera', 'Eventos y fechas del colegio', 'cartelera.html', 'cartelera avisos eventos noticias'],
    ['Cumpleaños', 'Celebramos contigo', 'cumpleanos.html', 'cumpleanos cumple fiesta celebracion'],
    ['Modo estudio', 'Practica con preguntas de los documentos', 'estudio.html', 'estudio practica preguntas quiz jugar aprender'],
    ['Proyectos transversales', 'Proyectos del año', 'PROYECTOS_TRANSVERSALES.html', 'proyectos transversales praes sexualidad democracia'],
    ['Orientación escolar', 'Apoyo psicosocial', 'ORIENTACION_ESCOLAR.html', 'orientacion psicologia apoyo psicosocial convivencia'],
    ['¿Qué hago si…?', 'Rutas de atención paso a paso', 'rutas.html', 'rutas atencion que hago si protocolo ayuda'],
    ['Planes de área 2026', 'Planes por área', 'PLANES_DE_AREA.html', 'planes area plan de area malla curricular', { lock: 1 }],
    ['Documentos docentes', 'Planeación docente en Drive', 'DRIVE_PLANEACION_DOCENTE.html', 'planeacion docente drive planeador', { lock: 1 }],
    ['Planeador 2027', 'Crea tu planeación en Word o PDF', 'planeador.html', 'planeador planeacion planear clase periodo examen docente word pdf'],
    ['Pruebas en línea', 'Pruebas con QR y calificación automática', 'pruebas.html', 'pruebas en linea qr examen evaluacion automatica'],
    ['ColBolívar Radio', 'Música y podcast', 'colbolivar-radio/', 'radio musica podcast emisora'],
    ['Notas y planillas', 'Plataforma WebColegios', 'https://www.webcolegios.com/simon/', 'notas boletin planillas webcolegios calificaciones'],
    ['Biblioteca', 'Libros y lecturas', WIX + 'biblioteca', 'biblioteca libros lectura'],
    ['Circulares', 'Comunicados oficiales', WIX + 'circulares', 'circulares comunicados oficiales'],
    ['ICFES', 'Preparación pruebas Saber', WIX + 'icfes2024', 'icfes preparacion saber 11']
  ].map(function (r) { return { t: r[0], d: r[1], u: r[2], k: r[3], o: r[4] || {}, ext: /^https?:/.test(r[2]) }; });

  var norm = function (s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var path = decodeURIComponent((location.pathname.split('/').pop() || 'index.html'));
  var isHome = /^(index\.html)?$/.test(path);
  var RM = matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* ================= 1. PALETA DE COMANDOS ================= */
  var pal, input, list, items = [], sel = 0, lastFocus = null;

  function recientes() { try { return JSON.parse(localStorage.getItem('cbrec') || '[]'); } catch (e) { return []; } }
  function recordar(t) { try { var r = recientes().filter(function (x) { return x !== t; }); r.unshift(t); localStorage.setItem('cbrec', JSON.stringify(r.slice(0, 4))); } catch (e) {} }

  function acciones() {
    var a = [
      { t: 'Cambiar tema claro / oscuro', d: 'Alterna el modo de color', act: function () { var b = document.querySelector('.tc-dock-tema,.tc-tema'); b && b.click(); }, k: 'tema oscuro claro modo noche dark' },
      { t: 'Ir al inicio de la página', d: 'Subir arriba', act: function () { scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }); }, k: 'arriba subir inicio top' }
    ];
    if (navigator.share) a.push({ t: 'Compartir esta página', d: 'Enviar el enlace', act: function () { navigator.share({ title: document.title, url: location.href.split('#')[0] }).catch(function () {}); }, k: 'compartir enviar enlace whatsapp' });
    return a.map(function (x) { x.accion = true; x.o = {}; return x; });
  }

  function puntuar(it, qs) {
    var t = norm(it.t), d = norm(it.d), k = norm(it.k), s = 0;
    for (var i = 0; i < qs.length; i++) {
      var w = qs[i], hit = 0;
      if (t.indexOf(w) === 0) hit = 100; else if (t.indexOf(' ' + w) > -1) hit = 80; else if (t.indexOf(w) > -1) hit = 60;
      else if (k.indexOf(w) > -1) hit = 40; else if (d.indexOf(w) > -1) hit = 25;
      if (!hit) return 0;
      s += hit;
    }
    return s;
  }

  function calcular(q) {
    var todo = SITIO.concat(acciones()), qs = norm(q).replace(/[¿?¡!.,;:]/g, ' ').split(/\s+/).filter(Boolean), out;
    /* lenguaje natural: "quiero ver las notas de mi hijo" → "notas hijo" */
    var utiles = qs.filter(function (w) { return !/^(quiero|necesito|deseo|ver|abrir|ir|consultar|buscar|donde|esta|estan|como|que|cuando|cual|puedo|hago|el|la|los|las|un|una|de|del|al|a|en|mi|mis|para|por|y|o|me|se|es|son)$/.test(w); });
    if (utiles.length) qs = utiles;
    if (!qs.length) {
      var rec = recientes().map(function (t) { return SITIO.filter(function (x) { return x.t === t; })[0]; }).filter(Boolean);
      var sug = ['Documentos institucionales', 'Calendario', 'Cartelera', 'Modo estudio', 'Colegio en cifras'].map(function (t) { return SITIO.filter(function (x) { return x.t === t; })[0]; });
      out = [];
      rec.forEach(function (x) { out.push({ it: x, g: 'Recientes' }); });
      sug.forEach(function (x) { if (rec.indexOf(x) < 0) out.push({ it: x, g: 'Sugeridos' }); });
      acciones().forEach(function (x) { out.push({ it: x, g: 'Acciones' }); });
      return out;
    }
    out = todo.map(function (it) { return { it: it, s: puntuar(it, qs) }; }).filter(function (x) { return x.s > 0; })
      .sort(function (a, b) { return b.s - a.s; }).slice(0, 8).map(function (x) { return { it: x.it, g: x.it.accion ? 'Acciones' : 'Páginas' }; });
    if (!out.length) { /* ninguna página tiene todas las palabras: mostrar las que tengan alguna */
      out = SITIO.map(function (it) { return { it: it, s: qs.reduce(function (n, w) { return n + (w.length > 2 ? puntuar(it, [w]) : 0); }, 0) }; })
        .filter(function (x) { return x.s > 0; }).sort(function (a, b) { return b.s - a.s; }).slice(0, 5).map(function (x) { return { it: x.it, g: 'Quizá buscas' }; });
    }
    if (window.ariaPreguntar) {
      var txt = q.trim(), aria = { it: { t: 'Preguntar a ARIA: «' + txt + '»', d: 'La asistente virtual te responde', o: {}, accion: true, act: function () { window.ariaPreguntar(txt); } }, g: 'Asistente' };
      /* si es una pregunta, ARIA va de primera */
      if (/\?|^\s*(como|que|cuando|cual|cuanto|donde|quien|puedo|por que)\b/.test(norm(txt))) out.unshift(aria); else out.push(aria);
    }
    out.push({ it: { t: 'Buscar «' + q.trim() + '» en documentos y servicios', d: 'Abre el buscador completo de la portada', u: 'index.html?q=' + encodeURIComponent(q.trim()) + '#servicios', o: {}, buscar: 1 }, g: 'Más resultados' });
    return out;
  }

  function pintar() {
    items = calcular(input.value);
    var h = '', g = '', n = 0;
    items.forEach(function (x, i) {
      if (x.g !== g) { g = x.g; h += '<li class="tc-pg" role="presentation">' + esc(g) + '</li>'; }
      var it = x.it, mark = it.accion ? '⚡' : it.buscar ? '🔎' : it.ext ? '↗' : '→';
      h += '<li role="option" id="tcp' + i + '" data-i="' + i + '" aria-selected="' + (i === sel) + '"><span class="tc-pt"><b>' + esc(it.t) + '</b>' + (it.o.lock ? '<em>Solo docentes</em>' : '') + '<small>' + esc(it.d) + '</small></span><span class="tc-pk" aria-hidden="true">' + mark + '</span></li>';
      n++;
    });
    list.innerHTML = h || '<li class="tc-pv">Sin resultados</li>';
    input.setAttribute('aria-activedescendant', n ? 'tcp' + sel : '');
  }
  function marcar(i, scroll) {
    sel = Math.max(0, Math.min(items.length - 1, i));
    [].forEach.call(list.querySelectorAll('[role=option]'), function (li) {
      var on = +li.dataset.i === sel; li.setAttribute('aria-selected', on);
      if (on && scroll) li.scrollIntoView({ block: 'nearest' });
    });
    input.setAttribute('aria-activedescendant', 'tcp' + sel);
  }
  function ir(i) {
    var x = items[i]; if (!x) return; var it = x.it;
    cerrar(true);
    if (it.act) { it.act(); return; }
    if (!it.buscar) recordar(it.t);
    var rel = it.u;
    if (/^https?:/.test(rel)) { window.open(rel, '_blank', 'noopener'); return; }
    /* destino igual a esta página: solo subir */
    if (!it.buscar && ((rel === './' && isHome) || decodeURIComponent(rel) === path)) { scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }); return; }
    if (it.buscar && isHome) { var q = document.getElementById('q'); if (q) { q.value = input.value.trim(); q.dispatchEvent(new Event('input')); q.scrollIntoView({ block: 'center', behavior: RM ? 'auto' : 'smooth' }); return; } }
    location.href = rel;
  }
  function crear() {
    pal = document.createElement('div'); pal.className = 'tc-pal tc-keep'; pal.hidden = true;
    pal.innerHTML = '<div class="tc-pc" role="dialog" aria-modal="true" aria-label="Buscar en el portal">' +
      '<div class="tc-pi"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>' +
      '<input type="text" role="combobox" aria-expanded="true" aria-controls="tcpl" aria-autocomplete="list" autocomplete="off" spellcheck="false" placeholder="¿A dónde quieres ir?  Ej: manual de convivencia, calendario…" aria-label="Buscar en el portal"><button type="button" class="tc-voz" hidden aria-label="Buscar hablando" style="background:none;border:0;cursor:pointer;font-size:20px;min-width:40px;min-height:40px">🎤</button><kbd>Esc</kbd></div>' +
      '<ul id="tcpl" role="listbox" aria-label="Resultados"></ul>' +
      '<div class="tc-pf"><span><kbd>↑</kbd><kbd>↓</kbd> navegar</span><span><kbd>↵</kbd> abrir</span><span><kbd>Esc</kbd> cerrar</span></div></div>';
    document.body.appendChild(pal);
    input = pal.querySelector('input'); list = pal.querySelector('ul');
    input.addEventListener('input', function () { sel = 0; pintar(); });
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition, voz = pal.querySelector('.tc-voz');
    if (SR) {
      voz.hidden = false;
      voz.addEventListener('click', function () {
        var r = new SR(); r.lang = 'es-CO';
        r.onresult = function (e) { input.value = e.results[0][0].transcript; sel = 0; pintar(); input.focus(); };
        r.onerror = function () { voz.textContent = '🎤'; input.placeholder = 'No pude escucharte. Escribe tu búsqueda.'; };
        r.onend = function () { voz.textContent = '🎤'; };
        voz.textContent = '🔴'; try { r.start(); } catch (e) { voz.textContent = '🎤'; }
      });
    }
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); marcar(sel + 1, true); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); marcar(sel - 1, true); }
      else if (e.key === 'Home') { e.preventDefault(); marcar(0, true); }
      else if (e.key === 'End') { e.preventDefault(); marcar(items.length - 1, true); }
      else if (e.key === 'Enter') { e.preventDefault(); ir(sel); }
      else if (e.key === 'Tab') { e.preventDefault(); }
    });
    list.addEventListener('click', function (e) { var li = e.target.closest('[role=option]'); if (li) ir(+li.dataset.i); });
    list.addEventListener('mousemove', function (e) { var li = e.target.closest('[role=option]'); if (li && +li.dataset.i !== sel) marcar(+li.dataset.i); });
    pal.addEventListener('mousedown', function (e) { if (e.target === pal) cerrar(); });
  }
  function abrir() {
    if (!pal) crear();
    lastFocus = document.activeElement; sel = 0; input.value = '';
    pal.hidden = false; document.documentElement.classList.add('tc-pal-on');
    pintar(); requestAnimationFrame(function () { pal.classList.add('on'); input.focus(); });
  }
  function cerrar(sinFoco) {
    if (!pal || pal.hidden) return;
    pal.classList.remove('on'); document.documentElement.classList.remove('tc-pal-on');
    setTimeout(function () { pal.hidden = true; }, 160);
    if (!sinFoco && lastFocus && lastFocus.focus) lastFocus.focus();
  }
  addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && !e.altKey && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); pal && !pal.hidden ? cerrar() : abrir(); }
    else if (e.key === 'Escape' && pal && !pal.hidden) { e.preventDefault(); cerrar(); }
  });
  document.addEventListener('click', function (e) { var a = e.target.closest('a[href="#paleta"]'); if (a) { e.preventDefault(); abrir(); } });

  /* entrada en el menú rápido del dock (lo crea nav.js; se espera a que exista) */
  function enMenu() {
    var tries = 0, t = setInterval(function () {
      var g = document.querySelector('#cbm .cbg');
      if (g || ++tries > 12) {
        clearInterval(t);
        if (g && !g.querySelector('a[href="#paleta"]')) {
          var a = document.createElement('a'); a.href = '#paleta';
          a.innerHTML = '<i class="uix" style="--c:2;--r:1" aria-hidden="true"></i><span>Buscar en todo el sitio<small>Atajo: Ctrl + K</small></span>';
          g.insertBefore(a, g.firstChild);
          a.addEventListener('click', function () { var m = document.getElementById('cbm'); if (m && !m.hidden) { var c = m.querySelector('[data-a=close]'); c && c.click(); } });
        }
      }
    }, 250);
  }

  /* ================= 2. MIGAS DE PAN ================= */
  var NOMBRES = {
    'CALIDAD.html': 'Calidad', 'DOCUMENTOS INSTITUCIONALES.html': 'Documentos institucionales', 'PROCESOS.html': 'Procesos',
    'PLANES_DE_AREA.html': 'Planes de área', 'PROYECTOS_TRANSVERSALES.html': 'Proyectos transversales', 'ORIENTACION_ESCOLAR.html': 'Orientación escolar',
    'DRIVE_PLANEACION_DOCENTE.html': 'Documentos docentes', 'autoevaluacion.html': 'Autoevaluación 2026', 'cartelera.html': 'Cartelera',
    'calendario.html': 'Calendario', 'cumpleanos.html': 'Cumpleaños', 'cifras.html': 'Colegio en cifras', 'estado.html': 'Estado del portal',
    'estudio.html': 'Modo estudio', 'rutas.html': '¿Qué hago si…?', 'pruebas-saber.html': 'Pruebas Saber 2026', 'pruebas.html': 'Pruebas en línea'
  };
  var PADRE = { 'pruebas.html': null };
  function migas() {
    var nombre = NOMBRES[path]; if (!nombre || isHome) return;
    var main = document.querySelector('main'); if (!main || !main.parentNode || document.querySelector('.tc-migas')) return;
    var nav = document.createElement('nav'); nav.className = 'tc-migas'; nav.setAttribute('aria-label', 'Ruta de navegación');
    nav.innerHTML = '<ol><li><a href="./">Portada</a></li><li aria-current="page">' + esc(nombre) + '</li></ol>';
    main.parentNode.insertBefore(nav, main);
  }

  function iniciar() { enMenu(); migas(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
