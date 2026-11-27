/* Día 7 · Agente de Seguridad para Tiendas Retail */
(function () {
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  // ── Reto final: construir preguntas ──
  const quizzes = $$('section.quiz');
  quizzes.forEach((s, i) => {
    const ops = $$('button', s);
    s.innerHTML = '';
    const head = document.createElement('div');
    head.className = 'q-head';
    head.innerHTML = `<span class="q-num">Pregunta ${i + 1} de ${quizzes.length}</span><span class="chip">Reto final</span>`;
    const q = document.createElement('p'); q.className = 'q-txt'; q.textContent = s.dataset.q;
    const box = document.createElement('div'); box.className = 'q-ops opciones';
    ops.forEach(o => box.appendChild(o));
    s.append(head, q, box);
  });

  // ── Encabezado institucional en cada diapositiva ──
  $$('.reveal .slides > section:not(.sin-header)').forEach(s => {
    const h = document.createElement('div');
    h.className = 'hdr';
    h.innerHTML = '<div class="izq"><span class="cuadro"></span><img class="mtpe" src="assets/logos/mtpe.jpg" alt=""></div>' +
                  '<img class="jp" src="assets/logos/jovenes-productivos.png" alt="">';
    s.prepend(h);
  });

  // ── Opciones (casos y quiz) ──
  $$('.opciones').forEach(g => {
    g.addEventListener('click', e => {
      const b = e.target.closest('button.op'); if (!b || g.dataset.done) return;
      g.dataset.done = 1;
      const ok = g.querySelector('button.op.ok');
      ok?.classList.add('bien');
      if (b === ok) {
        if (window.confetti) confetti({ particleCount: 120, spread: 80, origin: { y: .7 }, colors: ['#95C11F', '#28367F', '#F39200', '#ffffff'] });
      } else b.classList.add('mal');
      $$('button.op', g).forEach(x => { if (x !== b && x !== ok) x.classList.add('apagada'); });
    });
  });

  // ── Tarjetas volteables ──
  $$('.tarjeta-volteo').forEach(t => t.addEventListener('click', () => t.classList.toggle('volteada')));

  // ── Videos de YouTube (carga al hacer clic) ──
  const watch = id => `https://www.youtube.com/watch?v=${id}`;
  function cargar(v) {
    if (v.classList.contains('on')) return;
    const id = v.dataset.yt;
    v.classList.add('on');
    v.querySelector('.play').style.display = 'none';
    const f = document.createElement('iframe');
    f.src = `https://www.youtube.com/embed/${id}?autoplay=1&rel=0&playsinline=1`;
    f.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
    f.setAttribute('allowfullscreen', '');
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    v.appendChild(f);
  }
  $$('.video[data-yt]').forEach(v => {
    const id = v.dataset.yt;
    v.style.backgroundImage = `url(https://img.youtube.com/vi/${id}/hqdefault.jpg)`;
    v.innerHTML = `<button class="play" type="button" aria-label="Reproducir video"><i class="fa-solid fa-play"></i></button>` +
      `<a class="yt-link" href="${watch(id)}" target="_blank" rel="noopener"><i class="fa-brands fa-youtube"></i> Ver en YouTube</a>`;
    v.addEventListener('click', e => { if (e.target.closest('.yt-link')) return; e.preventDefault(); e.stopPropagation(); cargar(v); });
  });
  function pararVideos(slide) {
    $$('.video.on', slide).forEach(v => { v.classList.remove('on'); v.querySelector('iframe')?.remove(); v.querySelector('.play').style.display = ''; });
  }

  // ── Cronómetros ──
  $$('.timer').forEach(t => {
    const total = (+t.dataset.min || 5) * 60;
    let rest = total, id = null;
    const span = document.createElement('span'); t.appendChild(span);
    const pinta = () => {
      const m = Math.floor(rest / 60), s = rest % 60;
      span.textContent = `${m}:${String(s).padStart(2, '0')}`;
      t.style.setProperty('--p', rest / total);
    };
    pinta();
    t.title = 'Clic: iniciar / pausar · Doble clic: reiniciar';
    t.addEventListener('click', e => {
      e.stopPropagation();
      if (t.classList.contains('fin')) { rest = total; t.classList.remove('fin'); pinta(); return; }
      if (id) { clearInterval(id); id = null; t.classList.remove('corriendo'); return; }
      t.classList.add('corriendo');
      id = setInterval(() => {
        rest--; pinta();
        if (rest <= 0) { clearInterval(id); id = null; t.classList.remove('corriendo'); t.classList.add('fin'); beep(); }
      }, 1000);
    });
    t.addEventListener('dblclick', e => { e.stopPropagation(); clearInterval(id); id = null; rest = total; t.className = t.className.replace(/ ?(corriendo|fin)/g, ''); pinta(); });
  });
  function beep() {
    try {
      const a = new (window.AudioContext || window.webkitAudioContext)();
      [0, .35, .7].forEach(d => { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = 880; o.connect(g); g.connect(a.destination); g.gain.setValueAtTime(.25, a.currentTime + d); g.gain.exponentialRampToValueAtTime(.001, a.currentTime + d + .3); o.start(a.currentTime + d); o.stop(a.currentTime + d + .3); });
    } catch (_) {}
  }

  // ── Contadores animados ──
  function contar(slide) {
    $$('.num[data-count]', slide).forEach(n => {
      const fin = +n.dataset.count, dec = +(n.dataset.dec || 0), t0 = performance.now(), dur = 1600;
      const paso = now => {
        const k = Math.min(1, (now - t0) / dur), v = fin * (1 - Math.pow(1 - k, 3));
        n.textContent = v.toFixed(dec);
        if (k < 1) requestAnimationFrame(paso);
      };
      requestAnimationFrame(paso);
    });
  }

  // ── Mapa interactivo ──
  const HS = [
    { t: 'Vulnerabilidad', c: '#F39200', h: 'Puerta del almacén abierta', d: 'Queda abierta y nadie controla quién entra al almacén.', m: 'Cierre automático, acceso solo con autorización y registro de ingresos. Reportar al supervisor.' },
    { t: 'Vulnerabilidad · punto ciego', c: '#e63946', h: 'Cámara inoperativa en tecnología', d: 'La zona de celulares quedó sin cobertura de CCTV justo donde hay productos caros.', m: 'Reportar de inmediato la falla, reforzar con rondas y ubicar un agente mientras se repara.' },
    { t: 'Vulnerabilidad · evacuación', c: '#2a9d8f', h: 'Salida de emergencia bloqueada', d: 'Hay cajas apiladas delante de la salida: en un sismo o incendio nadie podría salir.', m: 'Despejar de inmediato, comunicar y registrar en la bitácora. Rutas de evacuación siempre libres.' },
    { t: 'Vulnerabilidad · punto ciego', c: '#e63946', h: 'Zona sin luz al fondo', d: 'Un área oscura detrás de las góndolas, sin cámara y lejos de las cajas.', m: 'Reparar la iluminación, incluirla en las rondas y considerar un espejo o cámara.' },
    { t: 'Zona caliente', c: '#F39200', h: 'Perfumería', d: 'Productos pequeños, caros y fáciles de revender: alta merma.', m: 'Vitrinas cerradas, etiquetas EAS, cámara dedicada y atención personalizada.' },
    { t: 'Zona caliente', c: '#F39200', h: 'Tecnología y celulares', d: 'Equipos de alto valor; además la cámara está malograda (punto 2).', m: 'Exhibidores con alarma o anclaje, productos “dummy” en vitrina y vigilancia cercana.' },
    { t: 'Punto ciego por privacidad', c: '#7b2cbf', h: 'Probadores', d: 'Por ley no se graba dentro de los probadores: es un lugar usado para ocultar prendas.', m: 'Control de prendas al entrar y salir (fichas numeradas), sin vulnerar la intimidad.' },
    { t: 'Anillo 2 · accesos', c: '#2a9d8f', h: 'Ingreso con antenas EAS', d: 'Punto de control de clientes: saludo, observación y alarma antihurto.', m: 'Agente atento en el ingreso, cortesía institucional y protocolo ante alarma (sin acusar).' },
    { t: 'Zona de dinero', c: '#28367F', h: 'Cajas', d: 'Manejo de efectivo y punto de discusiones con clientes.', m: 'Cámara sobre las cajas, retiros de efectivo programados y apoyo ante conflictos.' },
    { t: 'Vulnerabilidad', c: '#F39200', h: 'Puerta de proveedores sin registro', d: 'Los proveedores entran y salen por el almacén sin anotarse.', m: 'Registro de ingreso y salida, verificación de guías y revisión de lo que sale.' }
  ];
  const info = document.getElementById('hs-info');
  $$('#mapa .hs').forEach(g => g.addEventListener('click', () => {
    const d = HS[+g.dataset.i];
    $$('#mapa .hs.activo').forEach(x => { x.classList.remove('activo'); x.classList.add('visto'); });
    g.classList.add('activo');
    info.classList.remove('anim'); void info.offsetWidth; info.classList.add('anim');
    info.innerHTML = `<span class="tipo" style="background:${d.c}">${d.t}</span><h4>${+g.dataset.i + 1}. ${d.h}</h4><p>${d.d}</p><div class="medida"><b>Medida:</b> ${d.m}</div>`;
  }));
  $$('.mapa-botones button').forEach(b => b.addEventListener('click', () => {
    const capa = document.getElementById(b.dataset.capa);
    b.classList.toggle('on'); capa.classList.toggle('visible');
  }));

  // ── GIF animado (emoji Noto, Lottie) por diapositiva ──
  const gifs = new Map();
  $$('.reveal .slides > section[data-gif]').forEach(s => {
    const d = document.createElement('div'); d.className = 'gif'; s.appendChild(d);
    if (!window.lottie) return;
    gifs.set(s, lottie.loadAnimation({ container: d, renderer: 'svg', loop: true, autoplay: false, path: `assets/gif/${s.dataset.gif}.json` }));
  });
  // Busca un rincón libre: prueba posiciones (x, y, tamaño en px del lienzo 1200×675) y usa la primera sin choques
  const SPOTS = [[1012, 470, 150], [1062, 530, 110], [1088, 74, 76], [20, 545, 110], [1100, 300, 90], [1104, 548, 80], [20, 580, 72]];
  function obstaculos(slide) {
    const sr = slide.getBoundingClientRect(), k = Reveal.getScale(), rs = [];
    const add = b => { if (b.width > 2 && b.height > 2) rs.push([(b.left - sr.left) / k, (b.top - sr.top) / k, (b.right - sr.left) / k, (b.bottom - sr.top) / k]); };
    const w = document.createTreeWalker(slide, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) {
      const n = w.currentNode; if (!n.textContent.trim() || n.parentElement.closest('.gif, aside, .hdr')) continue;
      const r = document.createRange(); r.selectNodeContents(n); [...r.getClientRects()].forEach(add);
    }
    slide.querySelectorAll('*').forEach(el => {
      if (el.closest('.gif, aside, .hdr')) return;
      const cs = getComputedStyle(el), b = el.getBoundingClientRect();
      const caja = cs.backgroundColor !== 'rgba(0, 0, 0, 0)' || cs.backgroundImage !== 'none' || parseFloat(cs.borderTopWidth) > 0 || parseFloat(cs.borderLeftWidth) > 0 || cs.boxShadow !== 'none';
      if (/^(IMG|svg|BUTTON|IFRAME|CANVAS|I)$/.test(el.tagName) || el.matches('.timer, .video, figure') || (caja && b.width * b.height < sr.width * sr.height * .6)) add(b);
    });
    return rs;
  }
  function ubicar(slide) {
    const g = slide.querySelector(':scope > .gif'); if (!g || g.dataset.ok) return;
    const obs = obstaculos(slide), m = 6;
    const libre = ([x, y, t]) => obs.every(([a, b, c, d]) => x + t - m <= a || x + m >= c || y + t - m <= b || y + m >= d);
    const sp = SPOTS.find(libre);
    if (!sp) { g.style.display = 'none'; return; }
    Object.assign(g.style, { left: sp[0] + 'px', top: sp[1] + 'px', width: sp[2] + 'px', height: sp[2] + 'px', right: 'auto', bottom: 'auto' });
    g.dataset.ok = 1;
  }
  function animar(slide) { ubicar(slide); gifs.forEach((a, s) => s === slide ? a.play() : a.pause()); }

  // ── Botones fijos: volver al menú de días y ver todas las diapositivas ──
  const nav = document.createElement('nav'); nav.className = 'menu-fijo';
  nav.innerHTML = '<a href="../" title="Volver al menú de clases"><i class="fa-solid fa-house"></i><span>Menú</span></a>' +
    '<button type="button" title="Ver todas las diapositivas (Esc)"><i class="fa-solid fa-table-cells"></i><span>Diapositivas</span></button>';
  nav.querySelector('button').addEventListener('click', () => Reveal.toggleOverview());
  document.body.appendChild(nav);

  // ── Reveal ──
  Reveal.initialize({
    width: 1200, height: 675, margin: 0.02, center: false, hash: true,
    slideNumber: 'c/t', transition: 'slide', backgroundTransition: 'fade',
    plugins: [RevealNotes], fragments: !/[?&]todo/.test(location.search)
  });
  Reveal.on('slidechanged', e => { contar(e.currentSlide); animar(e.currentSlide); if (e.previousSlide) pararVideos(e.previousSlide); });
  Reveal.on('ready', e => { contar(e.currentSlide); animar(e.currentSlide); });
})();
