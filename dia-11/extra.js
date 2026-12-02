/* Día 11 · interacciones propias: consulta del sistema con retos, videowall, estados de alerta,
   clasificador, partes de la radio, PTT, armador de mensaje, alfabeto fonético, memoria de claves,
   diálogos por radio, tarjeta de incidente al azar y cronología */
(function () {
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const fiesta = () => window.confetti && confetti({ particleCount: 100, spread: 75, origin: { y: .7 }, colors: ['#95C11F', '#28367F', '#F39200', '#ffffff'] });
  const aislar = el => el.addEventListener('keydown', e => e.stopPropagation());
  const mezcla = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(p => p[1]);

  /* ── Sonidos de radio (pitido y chasquido) ── */
  let ctx = null;
  const audio = () => { try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); return ctx; } catch (_) { return null; } };
  const pitido = (f = 1200, d = .08, v = .12) => {
    const a = audio(); if (!a) return;
    const o = a.createOscillator(), g = a.createGain(); o.frequency.value = f; o.connect(g); g.connect(a.destination);
    g.gain.setValueAtTime(v, a.currentTime); g.gain.exponentialRampToValueAtTime(.001, a.currentTime + d); o.start(); o.stop(a.currentTime + d);
  };
  const chasquido = () => {
    const a = audio(); if (!a) return;
    const n = a.sampleRate * .12, b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = a.createBufferSource(), g = a.createGain(); s.buffer = b; g.gain.value = .08; s.connect(g); g.connect(a.destination); s.start();
  };

  /* ── 1. Partes señaladas: <li data-marca=".sel"> resalta al mostrarse ── */
  const marcar = () => {
    const sl = window.Reveal && Reveal.getCurrentSlide(); if (!sl) return;
    $$('.marca', sl).forEach(e => e.classList.remove('marca'));
    const vis = $$('[data-marca]', sl).filter(li => li.classList.contains('visible') || !li.classList.contains('fragment'));
    const ult = Reveal.getConfig().fragments ? vis.slice(-1) : [];
    ult.forEach(li => $$(li.dataset.marca, sl).forEach(e => e.classList.add('marca')));
  };
  if (window.Reveal) ['fragmentshown', 'fragmenthidden', 'slidechanged', 'ready'].forEach(ev => Reveal.on(ev, marcar));
  // Burbujas de radio que aparecen como fragmento: chasquido + pitido
  if (window.Reveal) Reveal.on('fragmentshown', e => { if (e.fragment.classList.contains('rc')) { chasquido(); setTimeout(() => pitido(1400, .06), 120); } });

  /* ── 2. Consulta en vivo del sistema de monitoreo (retos del manual y del instrumento SD 13) ── */
  const REG = [
    [1, '01/12/2026', '08:05', 'Puerta principal', 'Acceso', 'Ingreso del personal del turno mañana (12 personas)', 'Cerrada', 'A01'],
    [2, '01/12/2026', '10:20', 'Almacén', 'Acceso', 'Proveedor Distribuidora Andina: ingreso 10:20 · salida 11:05', 'Cerrada', 'A03'],
    [3, '01/12/2026', '14:30', 'Cajas', 'Incidencia', 'Discusión entre dos clientes en caja 2; se calmó la situación', 'Cerrada', 'A02'],
    [4, '01/12/2026', '18:00', 'Rondas', 'Ronda', 'Ronda perimetral: 8 de 8 puntos de control', 'Cerrada', 'A04'],
    [5, '01/12/2026', '21:05', 'Almacén', 'Alerta', 'Apertura de puerta fuera del horario habitual', 'Atendida', 'Sistema'],
    [6, '02/12/2026', '08:02', 'Puerta principal', 'Acceso', 'Ingreso del personal del turno mañana (11 personas)', 'Cerrada', 'A01'],
    [7, '02/12/2026', '09:40', 'Almacén', 'Acceso', 'Proveedor Distribuidora Sur: ingreso 09:40 · salida 10:25', 'Cerrada', 'A03'],
    [8, '02/12/2026', '10:05', 'Almacén', 'Acceso', 'Técnico de mantenimiento: ingreso 10:05 · salida 11:20', 'Cerrada', 'A03'],
    [9, '02/12/2026', '11:15', 'Pasillo 5', 'Incidencia', 'Producto derramado; área señalizada y limpieza avisada', 'Atendida', 'A04'],
    [10, '02/12/2026', '13:50', 'Puerta principal', 'Alerta', 'Antena EAS activada: etiqueta sin desactivar en caja', 'Atendida', 'A01'],
    [11, '02/12/2026', '15:10', 'Cámaras', 'Alerta', 'CAM 05 · Pasillo electrónicos sin señal', 'En atención', 'Sistema'],
    [12, '02/12/2026', '16:40', 'Cajas', 'Incidencia', 'Billete con señales de falsedad en caja 4', 'Derivada', 'A02'],
    [13, '02/12/2026', '18:00', 'Rondas', 'Ronda', 'Ronda perimetral: 8 de 8 puntos de control', 'Cerrada', 'A04'],
    [14, '02/12/2026', '19:32', 'Puerta principal', 'Alerta', 'Alarma de salida activada; cliente atendido en módulo', 'Derivada', 'A01'],
    [15, '02/12/2026', '20:15', 'Almacén', 'Alerta', 'Apertura de puerta', 'Atendida', 'Sistema'],
    [16, '02/12/2026', '21:40', 'Almacén', 'Alerta', 'Apertura de puerta', 'Pendiente', 'Sistema'],
    [17, '02/12/2026', '22:10', 'Almacén', 'Alerta', 'Apertura de puerta', 'Atendida', 'Sistema'],
    [18, '02/12/2026', '23:00', 'Rondas', 'Ronda', 'Ronda nocturna: 6 de 8 puntos (faltan 7 y 8)', 'Pendiente', 'A05']
  ];
  const EST = { 'Nueva': 'n', 'Pendiente': 'p', 'En atención': 'at', 'Derivada': 'd', 'Atendida': 'a', 'Cerrada': 'c' };
  const RETOS = [
    { t: 'Actividad 1 · Accesos', q: '¿El proveedor <b>Distribuidora Sur</b> ingresó ayer al <b>almacén</b> en el turno mañana?', ok: 7, pista: 'Filtra Área = Almacén y Tipo = Acceso, con la fecha de ayer.', bien: 'Correcto: ingresó a las 09:40 y salió a las 10:25, según el registro del sistema.' },
    { t: 'Actividad 3 · Alertas', q: 'Anoche hubo <b>tres aperturas</b> de la puerta del almacén. <b>¿Cuál sigue pendiente?</b>', ok: 16, pista: 'Filtra Área = Almacén y Tipo = Alerta. Mira la columna Estado.', bien: 'Correcto: la de las 21:40 sigue pendiente. Se comunica al supervisor para su verificación.' },
    { t: 'Instrumento SD 13', q: 'Filtra <b>FECHA = ayer</b> y <b>ZONA = Puerta principal</b>. Ubica la <b>alarma de la noche</b> y genera el reporte.', ok: 14, filtros: { fecha: '02/12/2026', area: 'Puerta principal' }, pista: 'Usa dos filtros: Fecha = 02/12/2026 y Área = Puerta principal.', bien: '¡Bien! Alarma de las 19:32, estado Derivada. Ahora pulsa <b>Generar reporte</b> (criterio 6).' }
  ];
  $$('.consulta-viva').forEach(cv => {
    const uniq = i => [...new Set(REG.map(r => r[i]))];
    const sel = (k, lab, ops) => `<label>${lab}<select name="${k}"><option value="">Todas</option>${ops.map(o => `<option>${o}</option>`).join('')}</select></label>`;
    cv.innerHTML = `
      <div class="cq-app">
        <div class="cq-top"><i class="fa-solid fa-shield-halved lg"></i> SEGURIDAD+ · Reportes / Historial <span style="margin-left:auto;opacity:.8">Usuario: A01 · Tienda Centro</span></div>
        <div class="cq-fil">${sel('fecha', 'Fecha', uniq(1))}${sel('area', 'Área / zona', uniq(3))}${sel('tipo', 'Tipo', uniq(4))}${sel('estado', 'Estado', Object.keys(EST).filter(e => REG.some(r => r[6] === e)))}<span class="cq-n"></span></div>
        <div class="cq-tabla"><table><thead><tr><th>N.°</th><th>Fecha</th><th>Hora</th><th>Área</th><th>Tipo</th><th>Descripción</th><th>Estado</th></tr></thead><tbody></tbody></table></div>
      </div>
      <div class="cq-lado">
        ${RETOS.map((r, i) => `<div class="cq-reto" data-i="${i}"><span class="rt">${r.t}</span>${r.q}</div>`).join('')}
        <div class="cq-msg">Elige un reto, usa los filtros y haz clic en el registro correcto.</div>
        <div class="cq-btns"><button type="button" class="exp"><i class="fa-solid fa-file-pdf"></i> Generar reporte</button><button type="button" class="lim">Limpiar filtros</button></div>
      </div>`;
    const doc = document.createElement('div'); doc.className = 'cq-doc'; cv.closest('section').appendChild(doc);
    const f = k => cv.querySelector(`[name=${k}]`).value;
    const msg = (h, c = '') => { const m = cv.querySelector('.cq-msg'); m.className = 'cq-msg ' + c; m.innerHTML = h; };
    let reto = null, filas = [];
    const pinta = () => {
      filas = REG.filter(r => (!f('fecha') || r[1] === f('fecha')) && (!f('area') || r[3] === f('area')) && (!f('tipo') || r[4] === f('tipo')) && (!f('estado') || r[6] === f('estado')))
        .sort((a, b) => (a[1].split('/').reverse().join() + a[2]).localeCompare(b[1].split('/').reverse().join() + b[2]));
      cv.querySelector('tbody').innerHTML = filas.map(r => `<tr data-id="${r[0]}"><td>${String(r[0]).padStart(3, '0')}</td><td>${r[1].slice(0, 5)}</td><td>${r[2]}</td><td>${r[3]}</td><td>${r[4]}</td><td>${r[5]}</td><td><span class="est ${EST[r[6]]}">${r[6]}</span></td></tr>`).join('') || '<tr><td colspan="7" style="text-align:center;color:#888">Sin resultados con esos filtros</td></tr>';
      cv.querySelector('.cq-n').textContent = `${filas.length} registro(s)`;
      $$('select', cv).forEach(s => s.classList.toggle('activo', !!s.value));
    };
    $$('select', cv).forEach(s => { aislar(s); s.addEventListener('change', pinta); });
    $$('.cq-reto', cv).forEach(d => d.addEventListener('click', () => {
      reto = +d.dataset.i; $$('.cq-reto', cv).forEach(x => x.classList.toggle('on', x === d));
      msg('<i class="fa-solid fa-magnifying-glass"></i> Usa los filtros y haz clic en el registro que responde al reto.');
    }));
    cv.querySelector('tbody').addEventListener('click', e => {
      const tr = e.target.closest('tr[data-id]'); if (!tr) return;
      $$('tr', cv).forEach(x => x.classList.remove('sel', 'bien', 'mal'));
      tr.classList.add('sel');
      if (reto === null) return msg('Registro seleccionado. Elige un reto de la derecha para practicar.');
      const R = RETOS[reto];
      if (+tr.dataset.id !== R.ok) { tr.classList.remove('sel'); void tr.offsetWidth; tr.classList.add('mal'); return msg(`<i class="fa-solid fa-xmark"></i> Ese registro no responde al reto. <b>Pista:</b> ${R.pista}`, 'mal'); }
      if (R.filtros && Object.entries(R.filtros).some(([k, v]) => f(k) !== v)) return msg(`<i class="fa-solid fa-filter"></i> Es el registro correcto, pero el instrumento pide <b>aplicar los filtros</b>. ${R.pista}`, 'mal');
      tr.classList.add('bien'); msg(`<i class="fa-solid fa-circle-check"></i> ${R.bien}`, 'ok');
      cv.querySelector(`.cq-reto[data-i="${reto}"]`).classList.add('ok');
      if ($$('.cq-reto.ok', cv).length === RETOS.length) fiesta();
    });
    cv.querySelector('.lim').addEventListener('click', () => { $$('select', cv).forEach(s => s.value = ''); pinta(); });
    cv.querySelector('.exp').addEventListener('click', () => {
      const tipo = f('tipo'), cuenta = {};
      filas.forEach(r => cuenta[r[6]] = (cuenta[r[6]] || 0) + 1);
      const h = new Date(), hh = `${String(h.getHours()).padStart(2, '0')}:${String(h.getMinutes()).padStart(2, '0')}`;
      doc.innerHTML = `<button type="button" class="cerrar">Cerrar ✕</button>
        <h4>REPORTE ${tipo ? 'DE ' + (tipo === 'Acceso' ? 'ACCESOS' : tipo.toUpperCase() + 'S') : 'GENERAL DE SEGURIDAD'}</h4>
        <div class="cq-meta">
          <span><b>Sistema:</b> SEGURIDAD+ (ejemplo didáctico) · Tienda Centro</span>
          <span><b>Período consultado:</b> ${f('fecha') || '01/12/2026 al 02/12/2026'}</span>
          <span><b>Área o módulo:</b> ${f('area') || 'Todas'} · ${tipo || 'Todos los tipos'}</span>
          <span><b>Generado:</b> 03/12/2026 a las ${hh}</span>
          <span><b>Cantidad de registros:</b> ${filas.length}</span>
          <span><b>Responsable de la consulta:</b> Agente de seguridad · usuario A01</span>
        </div>
        <table><thead><tr><th>N.°</th><th>Fecha</th><th>Hora</th><th>Área</th><th>Descripción</th><th>Estado</th></tr></thead>
        <tbody>${filas.map(r => `<tr><td>${String(r[0]).padStart(3, '0')}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td><td>${r[5]}</td><td>${r[6]}</td></tr>`).join('')}</tbody></table>
        <div class="res">${Object.entries(cuenta).map(([k, v]) => `<span><span class="est ${EST[k]}">${k}</span> ${v}</span>`).join('')}</div>
        <p class="pie-doc">Datos ficticios. Descargar, imprimir o enviar el reporte solo con autorización (manual, punto 5.4).</p>`;
      doc.classList.add('on');
      doc.querySelector('.cerrar').addEventListener('click', () => doc.classList.remove('on'));
      if (reto === 2 && cv.querySelector('.cq-reto[data-i="2"]').classList.contains('ok')) { msg('<i class="fa-solid fa-file-pdf"></i> Reporte generado: los 6 criterios de la lista de cotejo SD 13 se cumplieron.', 'ok'); fiesta(); }
    });
    if (window.Reveal) Reveal.on('slidechanged', () => doc.classList.remove('on'));
    pinta();
  });

  /* ── 3. Videowall: encontrar la cámara sin señal ── */
  const CAMS = [
    ['CAM 01', 'Ingreso principal', ['fa-person-walking m', 'fa-door-open', 'fa-person-walking m2']],
    ['CAM 02', 'Cajas 1–4', ['fa-cash-register', 'fa-person m', 'fa-cash-register']],
    ['CAM 03', 'Pasillo 3', ['fa-cart-shopping m', 'fa-person-walking m2']],
    ['CAM 04', 'Probadores (exterior)', ['fa-shirt', 'fa-person-walking m']],
    ['CAM 05', 'Pasillo electrónicos', null],
    ['CAM 06', 'Patio de carga', ['fa-truck m', 'fa-boxes-stacked']],
    ['CAM 07', 'Almacén', ['fa-boxes-stacked', 'fa-person m2', 'fa-dolly']],
    ['CAM 08', 'Estacionamiento', ['fa-car m', 'fa-car-side m2']],
    ['CAM 09', 'Salida de emergencia', ['fa-person-running', 'fa-door-closed']]
  ];
  $$('.videowall').forEach(vw => {
    const panel = vw.closest('section').querySelector('.vw-panel ol'), plantilla = panel ? panel.innerHTML : '';
    if (panel) panel.innerHTML = '<p class="bloq">Revisa el monitor: una cámara tiene una falla. Haz clic en ella.</p>';
    vw.innerHTML = CAMS.map(([c, l, ic]) => `<div class="vw-cam${ic ? '' : ' falla'}" data-c="${c}"><span class="et">${c} · ${l}</span>${ic ? `<div class="esc2">${ic.map(x => `<i class="fa-solid ${x}"></i>`).join('')}</div>` : '<div class="sin"><span><i class="fa-solid fa-video-slash"></i> SIN SEÑAL</span></div>'}<span class="hr"></span></div>`).join('');
    let s = 15 * 3600 + 10 * 60;
    const reloj = () => { s++; const t = `${String(Math.floor(s / 3600)).padStart(2, '0')}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; $$('.vw-cam:not(.falla) .hr', vw).forEach(h => h.textContent = '02/12/2026 ' + t); $$('.vw-cam.falla .hr', vw).forEach(h => h.textContent = '02/12/2026 15:09:58'); };
    reloj(); setInterval(reloj, 1000);
    vw.addEventListener('click', e => {
      const c = e.target.closest('.vw-cam'); if (!c) return;
      if (!c.classList.contains('falla')) { c.classList.remove('ok-flash'); void c.offsetWidth; c.classList.add('ok-flash'); setTimeout(() => c.classList.remove('ok-flash'), 900); return; }
      if (c.classList.contains('encontrada')) return;
      c.classList.add('encontrada'); fiesta();
      if (panel) { panel.innerHTML = plantilla; $$('li', panel).forEach((li, i) => li.style.animationDelay = (i * .25) + 's'); }
    });
  });

  /* ── 4. Estados de una alerta ── */
  $$('.estados').forEach(es => {
    const info = es.parentElement.querySelector('.es-info');
    $$('.es', es).forEach(b => b.addEventListener('click', () => {
      $$('.es', es).forEach(x => x.classList.toggle('on', x === b));
      if (info) { info.innerHTML = `<b>${b.textContent.trim()}:</b> ${b.dataset.d}`; info.style.borderLeftColor = getComputedStyle(b).backgroundColor; }
    }));
  });

  /* ── 5. Clasificador genérico: <div class="decide" data-ops="d:Dato|c:Conclusión"> ── */
  $$('.decide').forEach(dc => {
    const ops = dc.dataset.ops.split('|').map(x => x.split(':'));
    const items = $$('.dc-item', dc); let bien = 0, hechos = 0;
    const score = dc.parentElement.querySelector('.dc-score');
    items.forEach(it => {
      const x = it.dataset.x ? `<div class="x">${it.dataset.x}</div>` : '';
      it.insertAdjacentHTML('beforeend', `<div class="bs">${ops.map(([k, t]) => `<button type="button" data-r="${k}">${t}</button>`).join('')}</div>${x}`);
      it.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b || it.dataset.hecho) return;
        it.dataset.hecho = 1; hechos++;
        const ok = b.dataset.r === it.dataset.ok;
        b.classList.add(ok ? 'bien' : 'mal'); if (!ok) it.querySelector(`[data-r=${it.dataset.ok}]`).classList.add('bien');
        it.classList.add(ok ? 'ok' : 'no'); bien += ok;
        if (score) score.textContent = `Aciertos: ${bien} de ${hechos}`;
        if (hechos === items.length && bien === items.length) fiesta();
      });
    });
  });

  /* ── 6. Partes de la radio portátil ── */
  const PARTES = {
    antena: ['fa-tower-broadcast', 'Antena', 'Permite transmitir y recibir las señales de radio. Debe estar bien colocada y sin daños.'],
    vol: ['fa-power-off', 'Encendido y volumen', 'Enciende el equipo y regula el sonido. Ajústalo para escuchar sin molestar a los clientes.'],
    canal: ['fa-sliders', 'Selector de canales', 'Permite elegir el canal autorizado por la empresa. Un canal equivocado = nadie te escucha.'],
    pantalla: ['fa-display', 'Pantalla o indicadores', 'Muestra el canal, la batería y el estado del equipo, según el modelo.'],
    ptt: ['fa-hand-pointer', 'Botón PTT', '“Push To Talk”: se presiona para hablar y se suelta para escuchar.'],
    parlante: ['fa-volume-high', 'Parlante', 'Reproduce los mensajes que recibes.'],
    mic: ['fa-microphone', 'Micrófono', 'Capta tu voz. Habla a unos 5 cm, de frente y sin gritar.'],
    bateria: ['fa-battery-three-quarters', 'Batería', 'Suministra energía. Verifica la carga al iniciar el turno.']
  };
  $$('.radio-wrap').forEach(rw => {
    const fig = rw.querySelector('.radio-fig'), info = rw.querySelector('.rf-info'), lista = rw.querySelector('.rf-lista');
    const claves = Object.keys(PARTES);
    lista.innerHTML = claves.map((k, i) => `<button type="button" data-k="${k}"><span class="np">${i + 1}</span>${PARTES[k][1]}</button>`).join('');
    claves.forEach((k, i) => {
      const el = fig.querySelector(`[data-p=${k}]`); if (!el) return;
      const n = document.createElement('span'); n.className = 'rf-n'; n.textContent = i + 1;
      const cs = getComputedStyle(el), L = parseFloat(cs.left), T = parseFloat(cs.top), W = parseFloat(cs.width);
      const izq = ['ptt', 'antena'].includes(k);
      n.style.left = (izq ? L - 30 : L + W - 4) + 'px';
      n.style.top = (T + (k === 'antena' ? 30 : -8)) + 'px';
      fig.appendChild(n);
    });
    const muestra = k => {
      const [ic, t, d] = PARTES[k];
      $$('[data-p]', fig).forEach(x => x.classList.toggle('on', x.dataset.p === k));
      lista.querySelector(`[data-k=${k}]`).classList.add('visto');
      info.innerHTML = `<h3><i class="fa-solid ${ic}"></i> ${t}</h3><p>${d}</p>`;
      if ($$('.visto', lista).length === claves.length && !rw.dataset.fin) { rw.dataset.fin = 1; fiesta(); }
    };
    fig.addEventListener('click', e => { const p = e.target.closest('[data-p]'); if (p) muestra(p.dataset.p); });
    lista.addEventListener('click', e => { const b = e.target.closest('button'); if (b) muestra(b.dataset.k); });
  });

  /* ── 7. Simulador PTT: presionar, esperar 1 s, hablar y soltar antes de 5 s ── */
  $$('.ptt-sim').forEach(ps => {
    const palabras = ps.dataset.msg.split(' '), WPS = 3; // palabras por segundo
    const durMsg = palabras.length / WPS;
    ps.innerHTML = `
      <div class="ptt-radio">
        <div class="ptt-lcd">CH 02 · SEGURIDAD <span class="tx">TX</span><br><small><i class="fa-solid fa-battery-three-quarters"></i> Canal libre</small></div>
        <button type="button" class="ptt-btn">PTT<small>mantén presionado</small></button>
      </div>
      <div class="ptt-panel">
        <div class="ptt-reglas"><div class="a"><b>1 s</b>Presiona y espera</div><div class="b"><b>Habla</b>claro y pausado</div><div class="c"><b>&lt; 5 s</b>Suelta a tiempo</div></div>
        <div class="ptt-barra"><i></i><span style="left:8.3%">espera</span><span style="left:50%">habla</span><span style="left:91.6%">largo</span></div>
        <div class="ptt-msg">${palabras.map(p => `<span class="d">${p}</span>`).join(' ')}</div>
        <div class="ptt-res">Mantén presionado el botón naranja. Suéltalo cuando termine el mensaje.</div>
        <div class="ptt-cont">Intentos: 0 · Correctos: 0</div>
      </div>`;
    const btn = ps.querySelector('.ptt-btn'), barra = ps.querySelector('.ptt-barra i'), spans = $$('.ptt-msg span', ps), res = ps.querySelector('.ptt-res'), tx = ps.querySelector('.tx');
    let t0 = 0, raf = 0, inten = 0, ok = 0;
    const MAX = 6;
    const loop = () => {
      const t = (performance.now() - t0) / 1000;
      barra.style.width = Math.min(100, t / MAX * 100) + '%';
      const hab = Math.max(0, t - 1), n = Math.floor(hab * WPS);
      spans.forEach((s, i) => s.classList.toggle('d', i >= n));
      res.className = 'ptt-res'; res.textContent = t < 1 ? 'Espera… (el equipo abre el canal)' : t < 5 ? '¡Habla! Voz clara y pausada…' : 'Ya pasaste los 5 segundos: ¡suelta!';
      raf = requestAnimationFrame(loop);
    };
    const baja = e => { e.preventDefault(); e.stopPropagation(); if (t0) return; t0 = performance.now(); btn.classList.add('pres'); tx.classList.add('on'); pitido(900, .05); raf = requestAnimationFrame(loop); };
    const sube = e => {
      if (!t0) return; e.preventDefault();
      cancelAnimationFrame(raf); const t = (performance.now() - t0) / 1000; t0 = 0;
      btn.classList.remove('pres'); tx.classList.remove('on'); chasquido(); inten++;
      let m, c = 'mal';
      if (t < 1.05 && t > 0) m = 'Mensaje cortado: hablaste sin esperar 1 segundo. La primera palabra no se escucha.';
      else if (t - 1 < durMsg - .2) m = `Soltaste antes de terminar (${t.toFixed(1)} s): el mensaje quedó incompleto.`;
      else if (t > 5.5) m = `Modulación de ${t.toFixed(1)} s: demasiado larga. Mantén cada transmisión por debajo de 5 s.`;
      else { m = `¡Correcto! ${t.toFixed(1)} s: esperaste 1 s, completaste el mensaje y soltaste a tiempo.`; c = 'ok'; ok++; fiesta(); }
      res.className = 'ptt-res ' + c; res.textContent = m;
      ps.querySelector('.ptt-cont').textContent = `Intentos: ${inten} · Correctos: ${ok}`;
    };
    btn.addEventListener('pointerdown', baja);
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => btn.addEventListener(ev, sube));
    btn.addEventListener('click', e => e.stopPropagation());
  });

  /* ── 8. Armador de mensaje radial ── */
  $$('.arma-radio').forEach(ar => {
    const F = [
      ['Central, de Agente 04.', 'id'], ['Oe, ¿alguien me escucha?', 'x', 'No se identifica ni dice a quién llama.'],
      ['Producto derramado', 'que'], ['Algo raro pasó', 'x', 'Vago: no dice qué sucede.'],
      ['en el pasillo 5.', 'donde'], ['por ahí atrás.', 'x', 'Impreciso: “por ahí” no es una ubicación.'],
      ['Solicito apoyo de limpieza y señalización.', 'apoyo'], ['¡Vengan todos rápido!', 'x', 'Genera alarma y no dice qué apoyo se necesita.'],
      ['Cambio.', 'fin'], ['Código 99, causa.', 'x', 'Código inventado y lenguaje informal.'], ['Creo que fue un niño malcriado.', 'x', 'Opinión no verificada.']
    ];
    const ORD = ['id', 'que', 'donde', 'apoyo', 'fin'];
    ar.innerHTML = `<div><p class="lead" style="font-size:18px;margin-bottom:10px">Caso: ves <b>líquido derramado</b> en el <b>pasillo 5</b>. Arma el mensaje haciendo clic en las fichas, en orden.</p><div class="ar-fichas">${mezcla(F.map((x, i) => i)).map(i => `<button type="button" data-i="${i}">${F[i][0]}</button>`).join('')}</div></div>
      <div class="ar-radio"><div class="rh"><i class="fa-solid fa-walkie-talkie"></i> Tu mensaje (clic en una ficha para quitarla)</div><div class="ar-msg"></div>
      <div class="ar-q"><div data-q="id">¿Quién y a quién?</div><div data-q="que">¿Qué sucede?</div><div data-q="donde">¿Dónde?</div><div data-q="apoyo">¿Qué apoyo?</div></div>
      <div class="ar-seg"><span>Duración ≈ <b class="sg">0,0</b> s</span><div class="bar"><i></i></div></div>
      <div class="ar-estado"></div><div class="ar-btns"><button type="button" class="tx" disabled><i class="fa-solid fa-tower-broadcast"></i> Transmitir</button><button type="button" class="rs">Reiniciar</button></div></div>`;
    let msg = [];
    const pinta = () => {
      const caja = ar.querySelector('.ar-msg');
      caja.innerHTML = msg.length ? msg.map(i => `<span data-i="${i}" class="${F[i][1] === 'x' ? 'malo' : ''}">${F[i][0]}</span>`).join('') : '<span class="vacio">Aún no hay mensaje…</span>';
      $$('.ar-fichas button', ar).forEach(b => b.classList.toggle('usada', msg.includes(+b.dataset.i)));
      const ks = msg.map(i => F[i][1]);
      $$('.ar-q div', ar).forEach(d => d.classList.toggle('ok', ks.includes(d.dataset.q)));
      const pal = msg.reduce((n, i) => n + F[i][0].split(' ').length, 0), seg = pal / 2.6;
      ar.querySelector('.sg').textContent = seg.toFixed(1).replace('.', ',');
      const bar = ar.querySelector('.bar i'); bar.style.width = Math.min(100, seg / 10 * 100) + '%'; bar.style.background = seg <= 5 ? '#95C11F' : seg <= 8 ? '#F39200' : '#e63946';
      const malos = msg.filter(i => F[i][1] === 'x'), buenos = ks.filter(k => k !== 'x');
      const orden = buenos.every((k, i) => i === 0 || ORD.indexOf(k) > ORD.indexOf(buenos[i - 1]));
      const est = ar.querySelector('.ar-estado'); let listo = false;
      if (malos.length) est.innerHTML = `<i class="fa-solid fa-triangle-exclamation" style="color:#ffd166"></i> ${F[malos[malos.length - 1]][2]}`;
      else if (!orden) est.innerHTML = '<i class="fa-solid fa-shuffle" style="color:#ffd166"></i> Revisa el orden: primero quién llama, luego qué, dónde, apoyo y “Cambio”.';
      else if (buenos.length < ORD.length) est.textContent = `${buenos.length} de ${ORD.length} partes. Sigue armando…`;
      else { listo = true; est.innerHTML = `<i class="fa-solid fa-circle-check" style="color:#95C11F"></i> Mensaje completo, breve y claro (${seg.toFixed(1).replace('.', ',')} s). ${seg > 5 ? 'Consejo: primero llama (“Central, de Agente 04”), espera el “Adelante” y luego da el resto: así cada modulación dura menos de 5 s.' : ''}`; }
      ar.querySelector('.tx').disabled = !listo;
    };
    ar.querySelector('.ar-fichas').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { msg.push(+b.dataset.i); pitido(1500, .03, .05); pinta(); } });
    ar.querySelector('.ar-msg').addEventListener('click', e => { const s = e.target.closest('span[data-i]'); if (s) { msg = msg.filter(i => i !== +s.dataset.i); pinta(); } });
    ar.querySelector('.rs').addEventListener('click', () => { msg = []; pinta(); });
    ar.querySelector('.tx').addEventListener('click', () => { chasquido(); ar.querySelector('.ar-estado').innerHTML = '<i class="fa-solid fa-tower-broadcast"></i> Central: “Recibido, Agente 04. Se comunica a limpieza.” → Tú: “Copiado.”'; fiesta(); });
    pinta();
  });

  /* ── 9. Deletreo con el alfabeto fonético ── */
  const FON = { A: 'Alfa', B: 'Bravo', C: 'Charlie', D: 'Delta', E: 'Echo', F: 'Foxtrot', G: 'Golf', H: 'Hotel', I: 'India', J: 'Juliett', K: 'Kilo', L: 'Lima', M: 'Mike', N: 'November', O: 'Oscar', P: 'Papa', Q: 'Quebec', R: 'Romeo', S: 'Sierra', T: 'Tango', U: 'Uniform', V: 'Victor', W: 'Whiskey', X: 'X-ray', Y: 'Yankee', Z: 'Zulu', 'Ñ': 'Eñe' };
  const NUM = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve'];
  const EJ = ['ABX-482', 'C4M-937', 'V2K-815', 'QUISPE', 'HUAMANÍ', 'YUPANQUI', 'VILCHEZ', 'AB-27', 'F7Z-306', 'JIMÉNEZ'];
  $$('.deletrea').forEach(dl => {
    dl.innerHTML = `<div class="dl-in"><input maxlength="12" placeholder="Escribe: ABX-482" spellcheck="false"><button type="button" class="az"><i class="fa-solid fa-dice"></i> Al azar</button><button type="button" class="oc"><i class="fa-solid fa-eye-slash"></i> Modo reto</button></div>
      <div class="dl-out"></div><div class="dl-frase"><i class="fa-solid fa-walkie-talkie"></i><span></span></div>`;
    const inp = dl.querySelector('input'); aislar(inp);
    let reto = false;
    const pinta = () => {
      const t = inp.value.toUpperCase().normalize('NFD').replace(/[̀-́̈]/g, '').replace(/Ñ/g, 'Ñ');
      const ps = [...t].map(ch => FON[ch] ? [ch, FON[ch], ''] : /\d/.test(ch) ? [ch, NUM[+ch], 'n'] : ch === '-' ? ['–', 'guion', 'g'] : ch === ' ' ? null : [ch, ch, 'g']).filter(Boolean);
      dl.querySelector('.dl-out').innerHTML = ps.map(([c, w, k], i) => `<div class="${k}" style="animation-delay:${i * .05}s"><b>${c}</b><span>${reto ? '¿…?' : w}</span></div>`).join('');
      dl.querySelector('.dl-frase span').textContent = ps.length ? (reto ? 'Modo reto: deletréalo en voz alta y luego desactiva el reto para comprobar.' : `“Código: ${ps.map(p => p[1]).join(', ')}”`) : 'Escribe una placa, un código o un apellido.';
    };
    inp.addEventListener('input', pinta);
    dl.querySelector('.az').addEventListener('click', () => { inp.value = EJ[Math.floor(Math.random() * EJ.length)]; pinta(); });
    dl.querySelector('.oc').addEventListener('click', e => { reto = !reto; e.currentTarget.classList.toggle('az', reto); pinta(); });
    pinta();
  });

  /* ── 10. Memoria de claves: <div class="memoria" data-pares="10-4=Recibido|..."> ── */
  $$('.memoria').forEach(mm => {
    const pares = mm.dataset.pares.split('|').map(p => p.split('='));
    const info = document.createElement('div'); info.className = 'mem-info'; mm.after(info);
    let abiertas = [], hechos = 0, intentos = 0, bloq = false;
    const arma = () => {
      const cartas = mezcla(pares.flatMap(([a, b], i) => [[a, i, 'cod'], [b, i, 'sig']]));
      mm.innerHTML = cartas.map(([t, i, k]) => `<button type="button" class="${k}" data-i="${i}"><span>${t}</span></button>`).join('');
      abiertas = []; hechos = 0; intentos = 0; pintaInfo();
    };
    const pintaInfo = () => { info.innerHTML = `<span>Parejas: ${hechos} de ${pares.length} · Intentos: ${intentos}</span><button type="button">Reiniciar</button>`; info.querySelector('button').onclick = arma; };
    mm.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b || bloq || b.classList.contains('ab') || b.classList.contains('par')) return;
      b.classList.add('ab'); abiertas.push(b); pitido(1300, .03, .05);
      if (abiertas.length < 2) return;
      intentos++;
      const [x, y] = abiertas; abiertas = [];
      if (x.dataset.i === y.dataset.i) { x.classList.add('par'); y.classList.add('par'); hechos++; if (hechos === pares.length) fiesta(); }
      else { bloq = true; setTimeout(() => { x.classList.remove('ab'); y.classList.remove('ab'); bloq = false; }, 900); }
      pintaInfo();
    });
    arma();
  });

  /* ── 11. Diálogos por radio con pestañas (se reproducen solos) ── */
  $$('.rc-casos').forEach(rcs => {
    const casos = $$('.rc-caso', rcs), tabs = rcs.querySelector('.rc-tabs'), esc = rcs.querySelector('.rc-escena');
    let tid = [];
    const para = () => { tid.forEach(clearTimeout); tid = []; };
    const play = i => {
      para(); $$('button', tabs).forEach((b, j) => b.classList.toggle('on', i === j));
      const c = casos[i];
      esc.innerHTML = `<div class="rc-sit"><i class="fa-solid fa-location-dot"></i> ${c.dataset.sit}</div>`;
      $$('.rc', c).forEach((r, k) => tid.push(setTimeout(() => { esc.appendChild(r.cloneNode(true)); chasquido(); setTimeout(() => pitido(1400, .06), 120); }, 400 + k * 1900)));
    };
    tabs.innerHTML = casos.map((c, i) => `<button type="button">${c.dataset.t}</button>`).join('');
    $$('button', tabs).forEach((b, i) => b.addEventListener('click', () => play(i)));
    esc.innerHTML = '<div class="rc-sit"><i class="fa-solid fa-hand-pointer"></i> Elige un caso para escuchar el diálogo.</div>';
    if (window.Reveal) Reveal.on('slidechanged', para);
  });

  /* ── 12. Tarjeta de incidente al azar (role-play por parejas) ── */
  const INC = [
    ['fa-person-falling', 'Caída de un cliente', 'Un cliente resbaló cerca de la entrada principal y se queja de dolor en el tobillo.'],
    ['fa-bell', 'Alarma en la salida', 'Suena la antena de seguridad cuando sale una señora con dos bolsas.'],
    ['fa-smog', 'Humo en el almacén', 'Ves humo saliendo por debajo de la puerta del almacén. No ingresas.'],
    ['fa-people-group', 'Aglomeración en cajas', 'Hay largas colas en cajas y dos clientes empiezan a discutir.'],
    ['fa-child', 'Niño perdido', 'Una madre angustiada dice que no encuentra a su hijo de 5 años con polo rojo.'],
    ['fa-walkie-talkie', 'Falla del equipo', 'Tu radio se escucha entrecortada y la central no te recibe bien.'],
    ['fa-truck', 'Proveedor sin autorización', 'Un proveedor quiere descargar en el patio sin orden de ingreso.'],
    ['fa-droplet', 'Derrame en pasillo', 'Se rompió una botella de aceite en el pasillo 7 y hay clientes cerca.'],
    ['fa-suitcase', 'Mochila abandonada', 'Una mochila lleva 20 minutos sola junto a la caja 4.'],
    ['fa-video-slash', 'Cámara sin señal', 'En el monitor, la CAM 07 del almacén aparece sin imagen.']
  ];
  $$('.azar').forEach(az => {
    const carta = az.querySelector('.azar-carta'); let ult = -1;
    az.querySelector('button').addEventListener('click', () => {
      let i; do { i = Math.floor(Math.random() * INC.length); } while (i === ult); ult = i;
      carta.classList.remove('gira'); void carta.offsetWidth; carta.classList.add('gira'); chasquido();
      setTimeout(() => { carta.innerHTML = `<i class="fa-solid ${INC[i][0]} big"></i><div><h3>${INC[i][1]}</h3><p>${INC[i][2]}</p></div>`; }, 250);
    });
  });

  /* ── 13. Ordenar la comunicación (cronología) ── */
  $$('.ordena').forEach(o => {
    const btns = $$('.or-items button', o), linea = o.querySelector('.or-linea');
    const caja = linea.querySelector('.or-pasos');
    let sig = 1;
    const reinicia = () => { sig = 1; caja.innerHTML = '<p class="vacio">Haz clic en las frases en el orden correcto…</p>'; btns.forEach(b => b.classList.remove('usado')); };
    btns.forEach(b => b.addEventListener('click', () => {
      if (+b.dataset.o !== sig) { b.classList.remove('sacude'); void b.offsetWidth; b.classList.add('sacude'); return; }
      if (sig === 1) caja.innerHTML = '';
      b.classList.add('usado'); pitido(1400, .05, .06);
      caja.insertAdjacentHTML('beforeend', `<div class="paso-or"><span>${sig}</span><div>${b.innerHTML}</div></div>`);
      sig++;
      if (sig > btns.length) fiesta();
    }));
    linea.querySelector('.or-reset').addEventListener('click', reinicia);
    reinicia();
  });
})();
