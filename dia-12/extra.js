/* Día 12 · interacciones propias: alarma, señales, plano de la tienda (capas, obstáculos y barrido), triángulo del fuego,
   extintor, sismo, voz de mando, conteo, ¿qué emergencia es?, manos en el pecho, ritmo de RCP, DEA, botiquín,
   clasificador, diálogos por radio, tarjeta al azar y cronología */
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
  // Sirena de dos tonos y retumbo de sismo (se detienen al cambiar de diapositiva)
  let sirena = null, retumbo = null;
  const sirenaOn = () => {
    const a = audio(); if (!a || sirena) return;
    const o = a.createOscillator(), g = a.createGain(); o.type = 'square'; g.gain.value = .035; o.connect(g); g.connect(a.destination); o.start();
    let alto = false; const t = setInterval(() => { alto = !alto; o.frequency.setValueAtTime(alto ? 960 : 700, a.currentTime); }, 420);
    sirena = { o, t };
  };
  const sirenaOff = () => { if (!sirena) return; clearInterval(sirena.t); try { sirena.o.stop(); } catch (_) {} sirena = null; };
  const retumboOn = () => {
    const a = audio(); if (!a || retumbo) return;
    const n = a.sampleRate * 2, b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = b; s.loop = true; f.type = 'lowpass'; f.frequency.value = 90; g.gain.value = .9;
    s.connect(f); f.connect(g); g.connect(a.destination); s.start(); retumbo = s;
  };
  const retumboOff = () => { if (!retumbo) return; try { retumbo.stop(); } catch (_) {} retumbo = null; };
  // Voz sintetizada en español
  const habla = (txt, o = {}) => {
    if (!window.speechSynthesis) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(txt);
    const v = speechSynthesis.getVoices().find(x => /^es[-_](PE|MX|US|419)/i.test(x.lang)) || speechSynthesis.getVoices().find(x => /^es/i.test(x.lang));
    if (v) u.voice = v; u.lang = v ? v.lang : 'es-ES';
    u.rate = o.rate || 1; u.pitch = o.pitch || 1; u.volume = o.volume ?? 1;
    if (o.fin) u.onend = o.fin;
    speechSynthesis.speak(u);
  };
  const silencio = () => { sirenaOff(); retumboOff(); window.speechSynthesis && speechSynthesis.cancel(); };
  if (window.Reveal) Reveal.on('slidechanged', silencio);

  /* ── 1. Partes señaladas: <li data-marca=".sel"> resalta al mostrarse ── */
  const marcar = () => {
    const sl = window.Reveal && Reveal.getCurrentSlide(); if (!sl) return;
    $$('.marca', sl).forEach(e => e.classList.remove('marca'));
    const vis = $$('[data-marca]', sl).filter(li => li.classList.contains('visible') || !li.classList.contains('fragment'));
    const ult = Reveal.getConfig().fragments ? vis.slice(-1) : [];
    ult.forEach(li => $$(li.dataset.marca, sl).forEach(e => e.classList.add('marca')));
  };
  if (window.Reveal) ['fragmentshown', 'fragmenthidden', 'slidechanged', 'ready'].forEach(ev => Reveal.on(ev, marcar));
  if (window.Reveal) Reveal.on('fragmentshown', e => { if (e.fragment.classList.contains('rc')) { chasquido(); setTimeout(() => pitido(1400, .06), 120); } });

  /* ── 2. Pulsador manual de alarma ── */
  $$('.pulsador-wrap').forEach(w => {
    const p = w.querySelector('.pulsador'), pasos = $$('.paso-p', w); let tid = [];
    const apaga = () => { tid.forEach(clearTimeout); tid = []; p.classList.remove('on'); sirenaOff(); };
    p.querySelector('button').addEventListener('click', () => {
      apaga(); pasos.forEach(x => x.classList.remove('on'));
      p.classList.add('on'); sirenaOn();
      pasos.forEach((x, i) => tid.push(setTimeout(() => x.classList.add('on'), 600 + i * 1300)));
      tid.push(setTimeout(sirenaOff, 9000));
    });
    w.querySelector('.parar').addEventListener('click', apaga);
    if (window.Reveal) Reveal.on('slidechanged', apaga);
  });

  /* ── 3. Señales de seguridad ── */
  $$('.senales').forEach(s => {
    const info = s.parentElement.querySelector('.sen-info');
    $$('.sen', s).forEach(b => b.addEventListener('click', () => {
      $$('.sen', s).forEach(x => x.classList.toggle('on', x === b));
      info.innerHTML = `<b>${b.querySelector('span').textContent}:</b> ${b.dataset.t}<br><i class="fa-solid fa-person-walking-arrow-right"></i> <b>Acción:</b> ${b.dataset.a}`;
      info.style.borderLeftColor = getComputedStyle(b.querySelector('.placa')).backgroundColor;
      pitido(1100, .05, .05);
    }));
  });

  /* ── 4. Plano de la tienda: capas (Actividades 1 y 4), obstáculos (4.2) y barrido (instrumento SD 15) ── */
  const ZONAS = {
    alm: ['Almacén', 1, 1.5, 22, 30, 'alm'], ban: ['Baños', 24, 1.5, 12, 18, 'sh'], pro: ['Probadores', 37, 1.5, 16, 18, 'sh'], ofi: ['Oficina', 54, 1.5, 14, 18, 'sh'],
    e1: ['', 28, 26, 6, 38, 'est'], e2: ['', 42, 26, 6, 38, 'est'], e3: ['', 56, 26, 6, 38, 'est'], e4: ['', 70, 26, 6, 38, 'est'],
    c1: ['Caja 1', 6, 74, 7, 8, 'cj'], c2: ['Caja 2', 16, 74, 7, 8, 'cj'], c3: ['Caja 3', 26, 74, 7, 8, 'cj']
  };
  const BARRIDO = {
    alm: ['Almacén', 1, 1.5, 22, 30, 'cerrada', 'Almacén revisado: no hay personal. Cierras la puerta (sin llave) al salir.'],
    ban: ['Baños', 24, 1.5, 12, 18, 'cerrada', 'Tocaste la puerta y llamaste en voz alta: “¿Hay alguien?”. Baños vacíos.'],
    pro: ['Probadores', 37, 1.5, 16, 18, 'cerrada', '<b>¡Había una clienta en el probador 2!</b> No escuchó la alarma por sus audífonos. La orientas a la salida.'],
    ofi: ['Oficina', 54, 1.5, 14, 18, 'cerrada', 'Oficina vacía. Verificas que nadie se quedó guardando documentos.'],
    p1: ['Pasillo 1', 34, 22, 8, 46, 'abierta', 'Pasillo 1 despejado.'], p2: ['Pasillo 2', 48, 22, 8, 46, 'abierta', 'Pasillo 2 despejado.'],
    p3: ['Pasillo 3', 62, 22, 8, 46, 'abierta', 'Pasillo 3 despejado.'], ven: ['Zona de ventas', 77, 22, 19, 50, 'abierta', 'Zona de ventas despejada.'],
    caj: ['Cajas', 4, 72, 32, 12, 'abierta', 'Cajeros y clientes de cajas ya salieron por la salida principal.']
  };
  const OBST = [
    [52, 46, 'fa-boxes-stacked', '#a0703a', 1, 'Cajas de mercadería en el pasillo 2: obstruyen la ruta. Reportar y despejar.'],
    [80, 20, 'fa-fire-extinguisher', '#d62828', 1, 'Extintor tapado por una exhibición: debe estar siempre visible y accesible.'],
    [94, 37, 'fa-lock', '#3b4566', 1, 'Salida de emergencia con candado en horario de atención: ¡nunca!'],
    [19, 50, 'fa-lightbulb', '#9aa3c0', 1, 'Luz del pasillo y luz de emergencia apagadas: la ruta debe estar iluminada.'],
    [46, 80, 'fa-cart-flatbed', '#7b2cbf', 1, 'Carro con mercadería frente a la salida principal: bloquea la evacuación.'],
    [22, 64, 'fa-signs-post', '#1e8c45', 1, 'Señal de “Ruta de evacuación” caída: reportar señalización deteriorada.'],
    [66, 50, 'fa-user', '#28367F', 0, 'Un cliente comprando: no es un obstáculo.'],
    [16, 70, 'fa-cash-register', '#28367F', 0, 'La caja funciona con normalidad: está fuera de la ruta.'],
    [88, 74, 'fa-seedling', '#6f9412', 0, 'Planta decorativa pegada a la pared: no estorba el paso.']
  ];
  const caja = (l, x, y, w, h, c, extra = '') => `<div class="pz ${c}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%" ${extra}>${l}</div>`;
  const icoCapa = (c, x, y, ico, bg, t) => `<div class="capa ico" data-c="${c}" title="${t}" style="left:calc(${x}% - 17px);top:calc(${y}% - 17px);background:${bg}"><i class="fa-solid ${ico}"></i></div>`;
  const basePlano = () =>
    `<div class="pz muro"></div><div class="pz ext">Exterior · vereda</div>` +
    Object.values(ZONAS).map(z => caja(...z)).join('') +
    caja('SALIDA', 44, 85.5, 12, 4, 'puerta') + caja('S.E.', 97.2, 30, 2.6, 14, 'puerta') +
    `<svg class="capa" data-c="rutas" viewBox="0 0 100 100" preserveAspectRatio="none"><g fill="none" stroke="#1e8c45" stroke-width="5" stroke-dasharray="10 7" vector-effect="non-scaling-stroke" stroke-linecap="round">
      <polyline vector-effect="non-scaling-stroke" points="12,32 12,69 50,69 50,96 78,96"/><polyline vector-effect="non-scaling-stroke" points="45,20 45,69"/>
      <polyline vector-effect="non-scaling-stroke" points="31,20 31,69"/><polyline vector-effect="non-scaling-stroke" points="59,20 59,69"/>
      <polyline vector-effect="non-scaling-stroke" points="73,20 86,20 86,37 98,37"/><polyline vector-effect="non-scaling-stroke" points="86,37 86,66"/></g></svg>` +
    [[12, 50, 'fa-arrow-down'], [30, 69, 'fa-arrow-right'], [50, 79, 'fa-arrow-down'], [66, 96, 'fa-arrow-right'], [92, 37, 'fa-arrow-right'], [86, 52, 'fa-arrow-up']]
      .map(([x, y, i]) => icoCapa('rutas', x, y, i, '#1e8c45', 'Ruta de evacuación')).join('') +
    icoCapa('salidas', 50, 81, 'fa-person-running', '#1e8c45', 'Salida') + icoCapa('salidas', 93, 27, 'fa-person-running', '#1e8c45', 'Salida de emergencia') +
    icoCapa('reunion', 84, 94, 'fa-people-group', '#1e8c45', 'Punto de reunión') +
    icoCapa('equipos', 25, 34, 'fa-fire-extinguisher', '#d62828', 'Extintor') + icoCapa('equipos', 80, 20, 'fa-fire-extinguisher', '#d62828', 'Extintor') +
    icoCapa('equipos', 40, 81, 'fa-fire-extinguisher', '#d62828', 'Extintor') + icoCapa('equipos', 62, 81, 'fa-bell', '#d62828', 'Pulsador de alarma') +
    icoCapa('equipos', 93, 50, 'fa-bell', '#d62828', 'Pulsador de alarma') + icoCapa('equipos', 70, 81, 'fa-kit-medical', '#1e8c45', 'Botiquín') +
    icoCapa('equipos', 20, 20, 'fa-lightbulb', '#e0a800', 'Luz de emergencia');
  $$('.plano').forEach(pl => {
    pl.innerHTML = basePlano();
    const modo = pl.dataset.modo, lado = pl.parentElement.querySelector('.plano-lado');
    if (modo === 'capas') {
      const CAP = [['salidas', 'Salidas', 'fa-person-running', '#1e8c45', 'Salida principal y <b>salida de emergencia</b> (S.E.) en el lado derecho.'],
        ['rutas', 'Rutas de evacuación', 'fa-route', '#1e8c45', 'Desde cada zona hacia la salida <b>más cercana</b>, por pasillos libres.'],
        ['reunion', 'Punto de reunión', 'fa-people-group', '#1e8c45', 'Afuera, en zona segura y <b>lejos de la fachada</b>, sin bloquear el ingreso de bomberos.'],
        ['equipos', 'Equipos de emergencia', 'fa-fire-extinguisher', '#d62828', '<b>Extintores</b>, <b>pulsadores</b> de alarma, <b>botiquín</b> y <b>luces de emergencia</b>.']];
      lado.innerHTML = `<div class="plano-btns">${CAP.map(c => `<button type="button" data-c="${c[0]}"><i class="fa-solid ${c[2]}" style="background:${c[3]}"></i>${c[1]}</button>`).join('')}</div><div class="plano-info">Activa cada capa para ver dónde está cada elemento.</div>`;
      const info = lado.querySelector('.plano-info');
      $$('button', lado).forEach((b, i) => b.addEventListener('click', () => {
        b.classList.toggle('on');
        pl.dataset.ver = $$('button.on', lado).map(x => x.dataset.c).join(' ');
        info.innerHTML = b.classList.contains('on') ? CAP[i][4] : 'Activa cada capa para ver dónde está cada elemento.';
        pitido(1100, .04, .05);
      }));
    }
    if (modo === 'obst') {
      pl.dataset.ver = 'salidas rutas';
      pl.insertAdjacentHTML('beforeend', OBST.map((o, i) => `<button type="button" class="ob" data-i="${i}" style="left:calc(${o[0]}% - 20px);top:calc(${o[1]}% - 20px);color:${o[3]}"><i class="fa-solid ${o[2]}"></i></button>`).join(''));
      const tot = OBST.filter(o => o[4]).length; let hall = 0;
      lado.innerHTML = `<p class="cont-ob">Encontrados: <span>0</span> de ${tot}</p><div class="plano-info">Haz clic en lo que <b>impide una evacuación segura</b>.</div>`;
      const info = lado.querySelector('.plano-info'), cnt = lado.querySelector('span');
      $$('.ob', pl).forEach(b => b.addEventListener('click', () => {
        const o = OBST[b.dataset.i];
        if (o[4]) { if (!b.classList.contains('si')) { b.classList.add('si'); hall++; cnt.textContent = hall; pitido(1400, .06, .06); if (hall === tot) fiesta(); } info.innerHTML = '<i class="fa-solid fa-triangle-exclamation" style="color:var(--rojo)"></i> ' + o[5]; info.style.borderLeftColor = 'var(--rojo)'; }
        else { b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); info.innerHTML = '<i class="fa-solid fa-circle-check" style="color:var(--verde2)"></i> ' + o[5]; info.style.borderLeftColor = 'var(--verde2)'; }
      }));
    }
    if (modo === 'barrido') {
      pl.dataset.ver = 'salidas reunion';
      pl.insertAdjacentHTML('beforeend', Object.entries(BARRIDO).map(([k, z]) => `<button type="button" class="bz" data-k="${k}" style="left:${z[1]}%;top:${z[2]}%;width:${z[3]}%;height:${z[4]}%">${z[0]}</button>`).join('') + '<div class="agente" style="left:50%;top:80%"><i class="fa-solid fa-user-shield"></i></div>');
      lado.innerHTML = `<div class="plano-info">Suena la alarma. Eres el agente del <b>sector A</b> (toda la tienda). Haz clic en cada zona para revisarla y luego sal.</div><button type="button" class="btn-acc verde"><i class="fa-solid fa-people-group"></i> Salir al punto de reunión</button><button type="button" class="btn-acc gris"><i class="fa-solid fa-rotate-left"></i> Reiniciar</button><div class="barrido-res" style="display:none"></div>`;
      const info = lado.querySelector('.plano-info'), res = lado.querySelector('.barrido-res'), ag = pl.querySelector('.agente');
      const [salir, reini] = $$('.btn-acc', lado);
      $$('.bz', pl).forEach(b => b.addEventListener('click', () => {
        const z = BARRIDO[b.dataset.k]; b.classList.add('ok');
        ag.style.left = (z[1] + z[3] / 2) + '%'; ag.style.top = (z[2] + z[4] / 2) + '%';
        info.innerHTML = z[6]; pitido(1200, .05, .05);
      }));
      salir.addEventListener('click', () => {
        const hechos = $$('.bz.ok', pl).map(b => b.dataset.k), falta = Object.keys(BARRIDO).filter(k => !hechos.includes(k));
        const faltaC = falta.filter(k => BARRIDO[k][5] === 'cerrada');
        ag.style.left = '84%'; ag.style.top = '94%'; res.style.display = 'block';
        let t, ok = false;
        if (!hechos.length) t = '<b>En inicio (1):</b> abandonaste la tienda sin revisar nada.';
        else if (hechos.length <= 2) t = '<b>En proceso (2):</b> revisaste solo una parte y saliste.';
        else if (falta.length) t = `<b>Logrado (3):</b> buen barrido, pero olvidaste: <b>${falta.map(k => BARRIDO[k][0]).join(', ')}</b>.` + (faltaC.includes('pro') ? ' ¡La clienta del probador sigue adentro!' : '');
        else { ok = true; t = '<b>Destacado (4/5):</b> barrido completo de pasillos, probadores y baños. Reporta por radio: <i>“Central, de Agente 01. Sector A despejado. Me encuentro en el punto de reunión.”</i>'; }
        res.className = 'barrido-res ' + (ok ? 'bien' : 'mal'); res.innerHTML = t;
        chasquido(); if (ok) { fiesta(); setTimeout(() => habla('Central, de Agente cero uno. Sector A despejado. Me encuentro en el punto de reunión.'), 300); }
      });
      reini.addEventListener('click', () => { $$('.bz', pl).forEach(b => b.classList.remove('ok')); ag.style.left = '50%'; ag.style.top = '80%'; res.style.display = 'none'; info.innerHTML = 'Suena la alarma. Haz clic en cada zona para revisarla y luego sal.'; });
    }
  });

  /* ── 5. Triángulo del fuego ── */
  $$('.tri').forEach(tr => {
    const info = tr.closest('.triangulo').querySelector('.tri-info');
    $$('.lado', tr).forEach(b => b.addEventListener('click', () => {
      const ya = b.classList.contains('off');
      $$('.lado', tr).forEach(x => x.classList.remove('off'));
      if (!ya) b.classList.add('off');
      tr.classList.toggle('apagado', !ya);
      info.innerHTML = ya ? 'Haz clic en un lado para <b>quitarlo</b>.' : `<b>Sin ${b.textContent.trim().toLowerCase()} no hay fuego.</b> ${b.dataset.x}`;
      pitido(ya ? 900 : 600, .08, .06);
    }));
  });

  /* ── 6. ¿Puedo usar el extintor? (las 5 condiciones del manual) ── */
  $$('.cuando-ext').forEach(c => {
    const v = c.nextElementSibling, cks = $$('input', c);
    const pinta = () => {
      const n = cks.filter(x => x.checked).length;
      v.className = 'ext-veredicto' + (n === cks.length ? ' ok' : '');
      v.innerHTML = n === cks.length ? '<i class="fa-solid fa-circle-check"></i> Se cumplen las 5: puedes intervenir… <b>después</b> de dar la alerta.' : `<i class="fa-solid fa-person-running"></i> Faltan ${cks.length - n} condición(es): NO intervengas. Da la alerta y evacúa.`;
    };
    cks.forEach(x => x.addEventListener('change', pinta)); pinta();
  });

  /* ── 7. Simulador de sismo: durante y después ── */
  $$('.sismo').forEach(s => {
    const esc = s.querySelector('.sis-esc'), pan = s.querySelector('.sis-panel');
    const FASES = JSON.parse(s.querySelector('script').textContent);
    let i = 0, bien = 0, tFin = null;
    const fin = () => { esc.classList.remove('tiembla'); retumboOff(); esc.querySelector('.mag').textContent = 'Terminó el movimiento'; };
    const pinta = () => {
      if (i >= FASES.length) {
        pan.innerHTML = `<span class="sis-fase des">RESULTADO</span><p class="sis-q">${bien} de ${FASES.length} decisiones correctas</p><p class="sis-x">${bien === FASES.length ? '¡Excelente! Protegiste a las personas y seguiste el protocolo.' : 'Revisa la explicación de cada decisión y vuelve a intentarlo.'}</p><button type="button" class="btn-acc"><i class="fa-solid fa-rotate-left"></i> Repetir</button>`;
        pan.querySelector('button').onclick = inicio; if (bien === FASES.length) fiesta(); return;
      }
      const f = FASES[i];
      if (f.fase === 'DESPUÉS' && esc.classList.contains('tiembla')) fin();
      pan.innerHTML = `<span class="sis-fase ${f.fase === 'DURANTE' ? 'dur' : 'des'}">${f.fase}</span><p class="sis-q">${f.q}</p><div class="sis-ops">${mezcla(f.ops.map((o, k) => [o, k])).map(([o, k]) => `<button type="button" data-k="${k}">${o}</button>`).join('')}</div><p class="sis-x" style="display:none"></p>`;
      $$('.sis-ops button', pan).forEach(b => b.addEventListener('click', () => {
        if (pan.dataset.r) return; pan.dataset.r = 1;
        const ok = +b.dataset.k === f.ok; bien += ok;
        b.classList.add(ok ? 'bien' : 'mal'); if (!ok) pan.querySelector(`[data-k="${f.ok}"]`).classList.add('bien');
        const x = pan.querySelector('.sis-x'); x.style.display = 'block'; x.innerHTML = f.x;
        x.insertAdjacentHTML('afterend', '<button type="button" class="btn-acc" style="align-self:flex-end">Siguiente <i class="fa-solid fa-arrow-right"></i></button>');
        pan.querySelector('.btn-acc').onclick = () => { delete pan.dataset.r; i++; pinta(); };
      }));
    };
    const inicio = () => {
      i = 0; bien = 0; clearTimeout(tFin);
      esc.innerHTML = esc.dataset.html; esc.classList.add('tiembla'); retumboOn();
      tFin = setTimeout(() => { if (FASES[i] && FASES[i].fase === 'DURANTE') return; fin(); }, 30000);
      pinta();
    };
    esc.dataset.html = esc.innerHTML;
    pan.innerHTML = '<span class="sis-fase">SIMULACIÓN</span><p class="sis-q">Son las 6 p. m., la tienda está llena y hay clientes en cajas.</p><button type="button" class="btn-acc rojo"><i class="fa-solid fa-house-crack"></i> Iniciar sismo</button>';
    pan.querySelector('button').onclick = inicio;
    if (window.Reveal) Reveal.on('slidechanged', () => { esc.classList.remove('tiembla'); clearTimeout(tFin); });
  });

  /* ── 8. Megáfono: escuchar la voz de mando ── */
  $$('.megafono button').forEach(b => b.addEventListener('click', () => {
    $$('.megafono button').forEach(x => x.classList.remove('hablando'));
    b.classList.add('hablando');
    const m = { firme: { rate: .95, pitch: .75 }, panico: { rate: 1.6, pitch: 1.8 }, baja: { rate: .85, pitch: 1, volume: .25 } }[b.dataset.modo || 'firme'];
    habla(b.textContent.trim().replace(/[“”"]/g, ''), Object.assign({ fin: () => b.classList.remove('hablando') }, m));
  }));

  /* ── 9. Conteo en el punto de reunión ── */
  $$('.conteo').forEach(c => {
    const cks = $$('.lista-p input', c), num = c.querySelector('.cont-num'), msg = c.querySelector('.cont-msg');
    const pinta = () => {
      const pres = cks.filter(x => x.checked).length; num.innerHTML = `${pres} <small>de ${cks.length} en el punto</small>`;
      msg.innerHTML = '<i class="fa-solid fa-walkie-talkie"></i> Marca quién está presente y pulsa <b>Reportar</b>.';
    };
    cks.forEach(x => x.addEventListener('change', pinta));
    c.querySelector('.btn-acc').addEventListener('click', () => {
      const fal = cks.filter(x => !x.checked).map(x => x.closest('label'));
      const pres = cks.length - fal.length;
      const t = fal.length
        ? `“Central, de Agente 01. En el punto de reunión: <b>${pres} de ${cks.length}</b>. No localizado: <b>${fal.map(l => l.querySelector('b').textContent + ' (última vez: ' + l.dataset.donde + ')').join('; ')}</b>. No reingresamos; solicito apoyo de la brigada.”`
        : `“Central, de Agente 01. Personal completo: <b>${pres} de ${cks.length}</b>. <b>Sector despejado</b>. Quedo en el punto de reunión.”`;
      msg.innerHTML = t; chasquido(); setTimeout(() => pitido(1400, .06), 120);
      if (!fal.length) fiesta();
    });
    pinta();
  });

  /* ── 10. ¿Qué emergencia es? (una situación a la vez) ── */
  $$('.adivina').forEach(a => {
    const ops = a.dataset.ops.split('|').map(x => x.split(':')), casos = mezcla($$('.adv', a));
    const cajaT = a.querySelector('.adv-caja'), bs = a.querySelector('.adv-ops'), x = a.querySelector('.adv-x'), cnt = a.querySelector('.cont-ob'), sig = a.querySelector('.adv-sig');
    let i = 0, bien = 0, resp = false;
    bs.innerHTML = ops.map(([k, t, ic]) => `<button type="button" data-k="${k}"><i class="fa-solid ${ic}"></i> ${t}</button>`).join('');
    const pinta = () => {
      resp = false; const c = casos[i];
      cajaT.innerHTML = `<i class="fa-solid ${c.dataset.i || 'fa-circle-question'}"></i><p>${c.innerHTML}</p>`;
      $$('button', bs).forEach(b => b.className = ''); x.textContent = '¿Qué emergencia es? Elige una opción.';
      cnt.textContent = `Caso ${i + 1} de ${casos.length} · Aciertos: ${bien}`; sig.disabled = true;
    };
    $$('button', bs).forEach(b => b.addEventListener('click', () => {
      if (resp) return; resp = true; const c = casos[i], ok = b.dataset.k === c.dataset.ok; bien += ok;
      b.classList.add(ok ? 'bien' : 'mal'); if (!ok) bs.querySelector(`[data-k="${c.dataset.ok}"]`).classList.add('bien');
      x.innerHTML = (ok ? '✅ ' : '❌ ') + c.dataset.x; cnt.textContent = `Caso ${i + 1} de ${casos.length} · Aciertos: ${bien}`;
      sig.disabled = false; sig.innerHTML = i === casos.length - 1 ? 'Ver resultado' : 'Siguiente <i class="fa-solid fa-arrow-right"></i>';
    }));
    let acabado = false;
    sig.addEventListener('click', () => {
      if (acabado) { acabado = false; i = 0; bien = 0; pinta(); return; }
      if (i < casos.length - 1) { i++; pinta(); return; }
      acabado = true;
      cajaT.innerHTML = `<i class="fa-solid fa-trophy"></i><p><b>${bien} de ${casos.length}</b> emergencias reconocidas. ${bien === casos.length ? '¡Excelente!' : 'Repasemos las que fallaron.'}</p>`;
      x.textContent = ''; sig.innerHTML = '<i class="fa-solid fa-rotate-left"></i> Repetir'; if (bien === casos.length) fiesta();
    });
    pinta();
  });

  /* ── 11. ¿Dónde van las manos? ── */
  $$('.torso').forEach(t => {
    const res = t.parentElement.querySelector('.torso-res');
    t.addEventListener('click', e => {
      const r = t.getBoundingClientRect(), k = 420 / r.width;
      const x = (e.clientX - r.left) * k, y = (e.clientY - r.top) * k;
      const dx = Math.abs(x - 210);
      let ok = false, m;
      if (dx <= 32 && y >= 182 && y <= 256) { ok = true; m = '<b>¡Correcto!</b> Centro del pecho, sobre la <b>mitad inferior del esternón</b>. Talón de una mano, la otra encima, dedos entrelazados.'; }
      else if (dx > 32 && y < 300) m = '<b>Muy a un lado:</b> estás sobre las costillas. Se pueden fracturar y la compresión no es eficaz. Busca la línea del centro.';
      else if (y < 182) m = '<b>Muy arriba:</b> estás en la parte alta del esternón. Baja hacia la mitad inferior, entre las tetillas.';
      else m = '<b>Muy abajo:</b> estás sobre el abdomen (punta del esternón). Puedes dañar órganos: sube un poco.';
      $$('.mano', t).forEach(h => h.remove());
      t.insertAdjacentHTML('beforeend', `<i class="fa-solid fa-hand mano ${ok ? 'ok' : 'no'}" style="left:${(e.clientX - r.left) / r.width * 100}%;top:${(e.clientY - r.top) / r.height * 100}%"></i>`);
      t.querySelector('.meta-ok').style.opacity = ok ? 1 : 0;
      res.className = 'torso-res ' + (ok ? 'ok' : 'no'); res.innerHTML = m; ok ? fiesta() : pitido(300, .15, .08);
    });
  });

  /* ── 12. Ritmo de compresiones (100–120 por minuto) ── */
  $$('.rcp-ritmo').forEach(rr => {
    const pecho = rr.querySelector('.pecho'), num = rr.querySelector('.ritmo-num'), ag = rr.querySelector('.aguja'), msg = rr.querySelector('.ritmo-msg'), barra = rr.querySelector('.ciclo30');
    const [guia, reini] = $$('.ritmo-btns button', rr);
    barra.innerHTML = '<span></span>'.repeat(30) + '<span class="vent"></span><span class="vent"></span>';
    let ts = [], n = 0, metro = null, tOcio = null;
    const pinta = () => {
      const sp = $$('span', barra); sp.forEach((s, i) => { s.className = i < 30 ? (i < n ? 'on' : '') : (n >= 30 ? 'v' : 'vent'); });
    };
    const reset = () => { ts = []; n = 0; num.innerHTML = '0 <small>/min</small>'; ag.style.left = '0%'; msg.className = 'ritmo-msg'; msg.textContent = 'Haz clic en el pecho al ritmo. Mide tus últimas compresiones.'; pinta(); };
    const press = () => {
      pecho.classList.add('baja'); setTimeout(() => pecho.classList.remove('baja'), 90); pitido(220, .05, .05);
      if (n >= 30) { n = 0; ts = []; }
      const ahora = performance.now(); ts.push(ahora); ts = ts.slice(-7); n++;
      clearTimeout(tOcio); tOcio = setTimeout(() => { msg.className = 'ritmo-msg no'; msg.textContent = '¡No te detengas! Las pausas deben ser mínimas.'; ts = []; }, 2200);
      if (ts.length >= 3) {
        const iv = []; for (let i = 1; i < ts.length; i++) iv.push(ts[i] - ts[i - 1]);
        const bpm = Math.round(60000 / (iv.reduce((a, b) => a + b, 0) / iv.length));
        num.innerHTML = `${bpm} <small>/min</small>`;
        ag.style.left = Math.max(0, Math.min(100, (bpm - 60) / 100 * 100)) + '%';
        if (bpm < 100) { msg.className = 'ritmo-msg no'; msg.textContent = 'Más rápido ⬆'; }
        else if (bpm > 120) { msg.className = 'ritmo-msg no'; msg.textContent = 'Más lento ⬇'; }
        else { msg.className = 'ritmo-msg ok'; msg.textContent = '¡Buen ritmo! Mantén así 💪'; }
      }
      if (n === 30) { clearTimeout(tOcio); msg.className = 'ritmo-msg'; msg.innerHTML = '<b>30 compresiones.</b> Si estás capacitado: 2 ventilaciones. Si no: sigue solo con las manos.'; }
      pinta();
    };
    pecho.addEventListener('mousedown', e => { e.preventDefault(); press(); });
    pecho.addEventListener('touchstart', e => { e.preventDefault(); press(); }, { passive: false });
    const paraMetro = () => { clearInterval(metro); metro = null; guia.innerHTML = '<i class="fa-solid fa-music"></i> Guía sonora 110/min'; };
    guia.addEventListener('click', () => { if (metro) return paraMetro(); metro = setInterval(() => pitido(880, .05, .08), 60000 / 110); guia.innerHTML = '<i class="fa-solid fa-stop"></i> Detener guía'; });
    reini.addEventListener('click', reset);
    if (window.Reveal) Reveal.on('slidechanged', () => { paraMetro(); clearTimeout(tOcio); });
    reset();
  });

  /* ── 13. Simulador de DEA ── */
  $$('.dea-wrap').forEach(w => {
    const dea = w.querySelector('.dea'), pant = dea.querySelector('.pantalla'), on = dea.querySelector('.on-btn'), sh = dea.querySelector('.shock');
    const torso = w.querySelector('.dea-torso'), zonas = $$('.zona', torso), pasos = $$('.dea-pasos div', w);
    let tid = [];
    const paso = (k, txt) => { pasos.forEach((p, i) => p.classList.toggle('on', i <= k)); pant.textContent = txt; habla(txt, { rate: .95 }); };
    const reset = () => {
      tid.forEach(clearTimeout); tid = []; torso.classList.remove('ver', 'aleja'); zonas.forEach(z => z.classList.remove('puesto'));
      sh.disabled = true; sh.classList.remove('listo'); on.disabled = false; pasos.forEach(p => p.classList.remove('on'));
      pant.textContent = 'Pulse ENCENDIDO';
    };
    on.addEventListener('click', () => { reset(); on.disabled = true; pitido(1000, .2, .08); paso(0, 'Coloque los parches en el pecho descubierto del paciente.'); torso.classList.add('ver'); });
    zonas.forEach(z => z.addEventListener('click', () => {
      if (!torso.classList.contains('ver')) return;
      z.classList.add('puesto'); z.textContent = 'PARCHE'; pitido(1300, .04, .05);
      if (zonas.every(x => x.classList.contains('puesto'))) {
        torso.classList.add('aleja'); paso(1, 'Analizando el ritmo cardíaco. No toque al paciente.');
        tid.push(setTimeout(() => { paso(2, 'Descarga recomendada. Aléjense del paciente. Pulse el botón naranja.'); sh.disabled = false; sh.classList.add('listo'); }, 4200));
      }
    }));
    sh.addEventListener('click', () => {
      sh.disabled = true; sh.classList.remove('listo'); chasquido(); pitido(90, .35, .2);
      w.style.filter = 'brightness(1.8)'; setTimeout(() => w.style.filter = '', 160);
      torso.classList.remove('aleja');
      tid.push(setTimeout(() => { paso(3, 'Descarga administrada. Inicie la reanimación ahora: compresiones fuertes y rápidas.'); on.disabled = false; fiesta(); }, 700));
    });
    zonas.forEach(z => z.dataset.t = z.textContent);
    const resetTodo = () => { reset(); zonas.forEach(z => z.textContent = z.dataset.t); };
    on.addEventListener('dblclick', resetTodo);
    w.querySelector('.dea-reini').addEventListener('click', resetTodo);
    if (window.Reveal) Reveal.on('slidechanged', () => { tid.forEach(clearTimeout); });
    reset();
  });

  /* ── 14. Arma el botiquín ── */
  $$('.botiquin').forEach(bq => {
    const lista = bq.querySelector('.bq-lista'), msg = bq.querySelector('.bq-msg'), its = $$('.bq-items button', bq);
    const tot = its.filter(b => b.dataset.ok === '1').length; let n = 0;
    const cab = bq.querySelector('.bq-caja h4');
    its.forEach(b => b.addEventListener('click', () => {
      if (b.dataset.ok === '1') {
        b.classList.add('usado'); n++; lista.insertAdjacentHTML('beforeend', `<div><b>${b.textContent.trim()}:</b> ${b.dataset.u}</div>`);
        msg.className = 'bq-msg'; msg.textContent = `¡Bien! ${n} de ${tot} materiales.`; cab.textContent = `Botiquín (${n}/${tot})`; pitido(1300, .05, .05);
        if (n === tot) { fiesta(); msg.textContent = '¡Botiquín completo! Recuerda: revisar vencimientos y reponer lo usado.'; }
      } else {
        b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); msg.className = 'bq-msg no'; msg.innerHTML = `<b>${b.textContent.trim()}:</b> ${b.dataset.u}`; pitido(300, .15, .08);
      }
    }));
  });

  /* ── 15. Clasificador genérico: <div class="decide" data-ops="s:Sí|n:No"> ── */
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

  /* ── 16. Diálogos por radio con pestañas (se reproducen solos) ── */
  $$('.rc-casos').forEach(rcs => {
    const casos = $$('.rc-caso', rcs), tabs = rcs.querySelector('.rc-tabs'), esc = rcs.querySelector('.rc-escena');
    let tid = [];
    const para = () => { tid.forEach(clearTimeout); tid = []; };
    const play = i => {
      para(); $$('button', tabs).forEach((b, j) => b.classList.toggle('on', i === j));
      const c = casos[i];
      esc.innerHTML = `<div class="rc-sit"><i class="fa-solid fa-location-dot"></i> ${c.dataset.sit}</div>`;
      $$('.rc', c).forEach((r, k) => tid.push(setTimeout(() => { esc.appendChild(r.cloneNode(true)); chasquido(); setTimeout(() => pitido(1400, .06), 120); }, 400 + k * 2100)));
    };
    tabs.innerHTML = casos.map(c => `<button type="button">${c.dataset.t}</button>`).join('');
    $$('button', tabs).forEach((b, i) => b.addEventListener('click', () => play(i)));
    esc.innerHTML = '<div class="rc-sit"><i class="fa-solid fa-hand-pointer"></i> Elige un caso para escuchar el diálogo.</div>';
    if (window.Reveal) Reveal.on('slidechanged', para);
  });

  /* ── 17. Tarjeta al azar: <div class="azar"> con <div class="az-data"><div data-i data-t>texto</div></div> ── */
  $$('.azar').forEach(az => {
    const INC = $$('.az-data > div', az).map(d => [d.dataset.i, d.dataset.t, d.innerHTML]);
    const carta = az.querySelector('.azar-carta'); let ult = -1;
    az.querySelector('button').addEventListener('click', () => {
      let i; do { i = Math.floor(Math.random() * INC.length); } while (i === ult && INC.length > 1); ult = i;
      carta.classList.remove('gira'); void carta.offsetWidth; carta.classList.add('gira'); chasquido();
      setTimeout(() => { carta.innerHTML = `<i class="fa-solid ${INC[i][0]} big"></i><div><h3>${INC[i][1]}</h3><p>${INC[i][2]}</p></div>`; }, 250);
    });
  });

  /* ── 18. Ordenar los pasos (cronología) ── */
  $$('.ordena').forEach(o => {
    const btns = $$('.or-items button', o), linea = o.querySelector('.or-linea');
    const caja = linea.querySelector('.or-pasos');
    let sig = 1;
    const reinicia = () => { sig = 1; caja.innerHTML = '<p class="vacio">Haz clic en los pasos en el orden correcto…</p>'; btns.forEach(b => b.classList.remove('usado')); };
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
