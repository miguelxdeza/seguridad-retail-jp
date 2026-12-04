/* Día 13 · interacciones propias: plano de accesos, juego del fotocheck, mochila, esclusa (guía SD 17),
   tickets y carritos (rúbrica SD 18), aforo en vivo, cálculo de aforo, clasificador, diálogos por radio, tarjeta al azar y orden */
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
  if (window.Reveal) Reveal.on('slidechanged', () => window.speechSynthesis && speechSynthesis.cancel());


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

  const dato = el => JSON.parse(el.querySelector('script[type="application/json"]').textContent);

  /* ── 19. Plano de accesos (Actividad 1) ── */
  $$('.pa-wrap').forEach(w => {
    const pins = $$('.pa-pin', w), info = w.querySelector('.msg'), ops = w.querySelector('.pa-ops'), sc = w.querySelector('.pa-score');
    let act = null, bien = 0, hechos = 0;
    const btns = $$('button', ops);
    btns.forEach(b => b.disabled = true);
    pins.forEach(p => p.addEventListener('click', () => {
      if (p.dataset.hecho) { info.className = 'msg ' + (p.classList.contains('ok') ? 'ok' : 'no'); info.innerHTML = p.dataset.x; return; }
      pins.forEach(x => x.classList.remove('sel')); p.classList.add('sel'); act = p;
      info.className = 'msg'; info.innerHTML = `<b>Punto ${p.textContent}:</b> ¿qué es? Elige una opción.`;
      btns.forEach(b => b.disabled = false);
    }));
    btns.forEach(b => b.addEventListener('click', () => {
      if (!act) return;
      const ok = b.dataset.r === act.dataset.ok; hechos++; bien += ok;
      act.dataset.hecho = 1; act.classList.remove('sel'); act.classList.add(ok ? 'ok' : 'no');
      info.className = 'msg ' + (ok ? 'ok' : 'no');
      info.innerHTML = (ok ? '<b>¡Correcto!</b> ' : `<b>No.</b> Era: <b>${btns.find(x => x.dataset.r === act.dataset.ok).textContent.trim()}</b>. `) + act.dataset.x;
      ok ? pitido(1400, .06) : pitido(300, .15, .08);
      sc.textContent = `Aciertos: ${bien} de ${hechos} (total ${pins.length})`;
      act = null; btns.forEach(x => x.disabled = true);
      if (hechos === pins.length && bien === pins.length) fiesta();
    }));
  });

  /* ── 20. Juego del fotocheck: triangulación rostro → foto → identidad ── */
  $$('.fc-game').forEach(g => {
    const P = dato(g); let i = 0, bien = 0;
    const cara = g.querySelector('.cara'), dice = g.querySelector('.dice'), card = g.querySelector('.fc-card');
    const cont = g.querySelector('.fc-cont'), msg = g.querySelector('.msg'), bs = $$('.fc-bs button', g), sig = g.querySelector('.fc-sig');
    const pinta = () => {
      const p = P[i];
      cara.textContent = p.cara; dice.textContent = '“' + p.dice + '”';
      card.innerHTML = p.foto ? `<div class="fotocheck"><div class="fc-top">SUPERAHORRO <small>PERSONAL</small></div><div class="fc-foto">${p.foto}</div>
        <div class="fc-nom">${p.nombre}</div><div class="fc-car">${p.cargo}</div>
        <div class="fc-dat"><span>Código:</span><span>${p.cod}</span><span>Sede:</span><span>${p.sede}</span><span>Vigente hasta:</span><span>${p.vence}</span></div><div class="fc-pie"></div></div>`
        : `<div class="fc-sin"><div><i class="fa-solid fa-id-card" style="font-size:60px;opacity:.3"></i><br>No presenta fotocheck</div></div>`;
      cont.textContent = `Persona ${i + 1} de ${P.length} · Aciertos: ${bien}`;
      msg.className = 'msg'; msg.innerHTML = 'Compara el <b>rostro</b> con la <b>foto</b> y revisa los <b>datos</b>. ¿Qué haces?';
      bs.forEach(b => { b.disabled = false; b.classList.remove('elegido'); }); sig.style.visibility = 'hidden';
    };
    bs.forEach(b => b.addEventListener('click', () => {
      const p = P[i], ok = b.dataset.r === p.ok; bien += ok;
      bs.forEach(x => x.disabled = true); b.classList.add('elegido');
      msg.className = 'msg ' + (ok ? 'ok' : 'no'); msg.innerHTML = (ok ? '<b>¡Bien!</b> ' : '<b>Cuidado.</b> ') + p.x;
      ok ? pitido(1400, .06) : pitido(300, .15, .08);
      cont.textContent = `Persona ${i + 1} de ${P.length} · Aciertos: ${bien}`;
      sig.style.visibility = 'visible'; sig.textContent = i < P.length - 1 ? 'Siguiente persona ›' : 'Volver a empezar ↺';
      if (i === P.length - 1 && bien === P.length) fiesta();
    }));
    sig.addEventListener('click', () => { if (i < P.length - 1) i++; else { i = 0; bien = 0; } pinta(); });
    pinta();
  });

  /* ── 21. Mochila: el trabajador abre cada compartimento ── */
  $$('.moch-wrap').forEach(w => {
    const cont = w.querySelector('.mo-contenido'), msg = w.querySelector('.msg'), dec = w.querySelector('.mo-decision');
    const comps = $$('.mochila button', w); let vistos = 0;
    comps.forEach(b => b.addEventListener('click', () => {
      if (b.classList.contains('visto') || b.classList.contains('hallazgo')) return;
      vistos++; chasquido();
      const items = b.dataset.c.split('|');
      b.classList.add(b.dataset.alerta ? 'hallazgo' : 'visto');
      cont.innerHTML = items.map(t => `<span class="${t.startsWith('!') ? 'alerta' : ''}">${t.replace(/^!/, '')}</span>`).join('');
      msg.className = 'msg ' + (b.dataset.alerta ? 'av' : 'ok');
      msg.innerHTML = `<b>${b.dataset.n}:</b> ${b.dataset.alerta ? 'el trabajador lo muestra. Hay un producto de la tienda con etiqueta y sin comprobante a la vista.' : 'el trabajador lo abre y lo muestra. Tú solo miras: <b>no metes la mano</b>.'}`;
      if (b.dataset.alerta) dec.classList.add('on');
      else if (vistos === comps.length) msg.innerHTML += ' Revisión completa.';
    }));
    $$('button', dec).forEach(b => b.addEventListener('click', () => {
      if (dec.dataset.done) return; dec.dataset.done = 1;
      const ok = dec.querySelector('.ok'); ok.classList.add('bien');
      if (b !== ok) b.classList.add('mal'); else fiesta();
      msg.className = 'msg ' + (b === ok ? 'ok' : 'no'); msg.innerHTML = dec.dataset.x;
    }));
  });

  /* ── 22. Esclusa: 6 pasos = 6 conductas de la guía de observación SD 17 (S / AV / N) ── */
  $$('.esclusa').forEach(es => {
    const P = dato(es), filas = $$('.es-hoja tbody tr', es);
    const paso = es.querySelector('.es-paso'), sit = es.querySelector('.es-sit'), ops = es.querySelector('.es-ops'), msg = es.querySelector('.msg'), nota = es.querySelector('.es-nota');
    let i = 0, errores = 0, res = [];
    const marca = (k, v) => { $$('td.mk', filas[k]).forEach(td => td.classList.toggle('on', td.classList.contains(v))); };
    const pinta = () => {
      if (i >= P.length) {
        const pts = res.reduce((a, v) => a + (v === 's' ? 2 : v === 'av' ? 1 : 0), 0);
        paso.textContent = 'FIN DEL SIMULACRO'; sit.textContent = 'Revisa tu hoja de observación.';
        ops.innerHTML = '<button type="button" class="btn-acc" style="color:#fff;border:0;background:var(--azul);text-align:center">↺ Repetir el simulacro</button>';
        ops.firstChild.addEventListener('click', () => { i = 0; res = []; filas.forEach((_, k) => marca(k, 'x')); nota.textContent = ''; pinta(); });
        nota.textContent = `Puntaje estimado: ${Math.round(pts / (P.length * 2) * 20)} / 20`;
        if (pts === P.length * 2) fiesta();
        return;
      }
      const p = P[i]; errores = 0;
      paso.textContent = `PASO ${i + 1} DE ${P.length}`; sit.textContent = p.s;
      ops.innerHTML = mezcla(p.o).map(o => `<button type="button" data-ok="${o[1] ? 1 : 0}" data-x="${o[2] || ''}">${o[0]}</button>`).join('');
      msg.className = 'msg'; msg.textContent = 'Elige lo que haría un agente profesional.';
      $$('button', ops).forEach(b => b.addEventListener('click', () => {
        if (b.classList.contains('mal') || ops.dataset.lock) return;
        if (b.dataset.ok === '1') {
          ops.dataset.lock = 1; b.classList.add('bien'); pitido(1400, .06);
          const nivel = errores === 0 ? 's' : errores === 1 ? 'av' : 'n'; res[i] = nivel; marca(i, nivel);
          msg.className = 'msg ok'; msg.innerHTML = `<b>${{ s: 'Siempre (S)', av: 'A veces (AV)', n: 'Nunca (N)' }[nivel]}.</b> ${p.ok}`;
          setTimeout(() => { delete ops.dataset.lock; i++; pinta(); }, 3200);
        } else {
          errores++; b.classList.add('mal'); pitido(300, .15, .08);
          msg.className = 'msg no'; msg.innerHTML = '<b>No.</b> ' + b.dataset.x;
        }
      }));
    };
    pinta();
  });

  /* ── 23. Tickets y carritos (rúbrica SD 18) ── */
  const hoy = new Date();
  const f2 = n => String(n).padStart(2, '0');
  const fecha = d => `${f2(d.getDate())}/${f2(d.getMonth() + 1)}/${d.getFullYear()}`;
  const hora = d => `${f2(d.getHours())}:${f2(d.getMinutes())}`;
  const menos = (min) => new Date(hoy.getTime() - min * 60000);
  $$('.tk-game').forEach(g => {
    const C = dato(g), tabs = g.querySelector('.tk-tabs'), tk = g.querySelector('.ticket'), car = g.querySelector('.carrito');
    const fase = g.querySelector('.tk-fase'), acc = g.querySelector('.tk-acc'), msg = g.querySelector('.msg'), crono = g.querySelector('.tk-crono');
    let c, t0, tid, estado;
    tabs.innerHTML = C.map((x, k) => `<button type="button">Carrito ${k + 1}</button>`).join('');
    const tb = $$('button', tabs);
    const reloj = () => { crono.textContent = `⏱ ${Math.round((Date.now() - t0) / 1000)} s`; };
    function abre(k) {
      c = C[k]; estado = { k, fase: 1 }; tb.forEach((b, j) => b.classList.toggle('on', j === k));
      const d = menos(c.min || 12);
      const fch = c.fecha === 'vieja' ? fecha(new Date(hoy.getTime() - 6 * 864e5)) : fecha(hoy);
      const billed = c.items.filter(x => !x.nf);
      const total = billed.reduce((a, x) => a + x.p, 0);
      tk.className = 'ticket';
      tk.innerHTML = `<div class="c" style="font-weight:800">SUPERAHORRO S.A.C.</div><div class="c">RUC 20600000001</div>
        <div class="ln clic c" data-k="tienda" style="justify-content:center">${c.tienda || 'Tienda Arequipa Centro'}</div><hr>
        <div class="ln clic" data-k="fecha"><span>Fecha:</span><span>${fch}</span></div>
        <div class="ln clic" data-k="hora"><span>Hora:</span><span>${hora(d)}</span></div>
        <div class="ln"><span>Caja 04 · Cajero 112</span></div><hr>
        ${billed.map(x => `<div class="ln"><span>${x.t.toUpperCase()}</span><span>${x.p.toFixed(2)}</span></div>`).join('')}<hr>
        <div class="ln tot"><span>TOTAL S/</span><span>${total.toFixed(2)}</span></div><div class="c">Ítems: ${billed.length}</div>
        <div class="c" style="margin-top:4px">¡Gracias por su compra!</div><div class="sello">VERIFICADO</div>`;
      car.innerHTML = c.items.map((x, j) => `<div class="prod ${x.g ? 'grande' : ''} ${x.b ? 'base' : ''}" data-j="${j}"><span class="e">${x.e}</span><div>${x.t}<small>S/ ${x.p.toFixed(2)}</small></div></div>`).join('');
      fase.textContent = '1 · Revisa: haz clic en lo sospechoso del ticket (tienda, fecha, hora) y en los productos que no figuran.';
      msg.className = 'msg'; msg.innerHTML = c.intro;
      acc.innerHTML = '<button type="button" class="btn-acc">Terminé de revisar</button>';
      acc.firstChild.addEventListener('click', evalua);
      $$('.clic', tk).forEach(l => l.addEventListener('click', () => { if (estado.fase === 1) l.classList.toggle('marcado'); }));
      $$('.prod', car).forEach(p => p.addEventListener('click', () => {
        if (estado.fase === 1) p.classList.toggle('marcado');
        else if (estado.fase === 3 && p.classList.contains('grande')) { p.classList.add('sellada'); chasquido(); }
      }));
      t0 = Date.now(); clearInterval(tid); tid = setInterval(reloj, 500); reloj();
    }
    function evalua() {
      clearInterval(tid); estado.fase = 2; estado.seg = Math.round((Date.now() - t0) / 1000);
      const malos = c.malos || [];
      let fallasT = 0, omitT = 0, fallasP = 0, omitP = 0;
      $$('.clic', tk).forEach(l => {
        const debe = malos.includes(l.dataset.k), m = l.classList.contains('marcado'); l.classList.remove('marcado');
        if (debe && m) l.classList.add('acierto'); else if (debe) { l.classList.add('omit'); omitT++; } else if (m) { l.classList.add('falla'); fallasT++; }
      });
      $$('.prod', car).forEach(p => {
        const debe = !!c.items[p.dataset.j].nf, m = p.classList.contains('marcado'); p.classList.remove('marcado');
        if (debe && m) p.classList.add('acierto'); else if (debe) { p.classList.add('omit'); omitP++; } else if (m) { p.classList.add('falla'); fallasP++; }
      });
      estado.c1 = !omitT && !fallasT; estado.c2 = !omitP && !fallasP;
      const hay = malos.length || c.items.some(x => x.nf);
      msg.className = 'msg ' + (estado.c1 && estado.c2 ? 'ok' : 'no');
      msg.innerHTML = (estado.c1 && estado.c2 ? '<b>¡Detección completa!</b> ' : '<b>Revisa los marcos:</b> verde = acierto, rojo = marcado sin motivo, punteado = lo que se te pasó. ') + c.explica;
      if (hay) {
        fase.textContent = '2 · ¿Qué le dices al cliente?';
        acc.innerHTML = '<div class="tk-frases">' + mezcla(c.frases).map(f => `<button type="button" data-ok="${f[1] ? 1 : 0}">${f[0]}</button>`).join('') + '</div>';
        $$('.tk-frases button', acc).forEach(b => b.addEventListener('click', () => {
          if (estado.c3 !== undefined) return;
          estado.c3 = b.dataset.ok === '1'; b.classList.add(estado.c3 ? 'bien' : 'mal');
          acc.querySelector('[data-ok="1"]').classList.add('bien');
          setTimeout(selloFase, 1600);
        }));
      } else { estado.c3 = true; selloFase(); }
    }
    function selloFase() {
      estado.fase = 3;
      fase.textContent = '3 · Ya está regularizado: sella el ticket' + (c.items.some(x => x.g) ? ' y haz clic en la caja voluminosa para sellarla.' : '.');
      acc.innerHTML = '<button type="button" class="btn-acc verde"><i class="fa-solid fa-stamp"></i> Sellar ticket</button> <button type="button" class="btn-acc">Despachar al cliente ›</button>';
      const [bs, bd] = $$('button', acc);
      bs.addEventListener('click', () => { tk.classList.add('sellado'); chasquido(); });
      bd.addEventListener('click', () => {
        const grandes = $$('.prod.grande', car);
        estado.c4 = tk.classList.contains('sellado') && grandes.every(p => p.classList.contains('sellada'));
        resumen();
      });
    }
    function resumen() {
      estado.fase = 4; tb[estado.k].classList.add('hecho');
      const r = [['1 · Autenticidad del ticket', estado.c1], ['2 · Cruce ticket vs. productos', estado.c2], ['3 · Derivación asertiva', estado.c3], ['4 · Sellado y despacho', estado.c4]];
      fase.textContent = `Resultado del carrito ${estado.k + 1} · tiempo: ${estado.seg} s`;
      acc.innerHTML = '<div class="tk-res" style="width:100%">' + r.map(([t, v]) => `<div class="${v ? 'ok' : 'no'}"><b>${t}</b>${v ? '✔ Logrado' : '✘ Por mejorar'}</div>`).join('') + '</div>';
      msg.className = 'msg'; msg.innerHTML = r.every(x => x[1]) ? '<b>¡Excelente!</b> Pasa al siguiente carrito.' : 'Repasa los criterios marcados en rojo. Puedes repetir el carrito con la pestaña.';
      if (r.every(x => x[1])) fiesta();
    }
    tb.forEach((b, k) => b.addEventListener('click', () => abre(k)));
    if (window.Reveal) Reveal.on('slidechanged', () => clearInterval(tid));
    abre(0);
  });

  /* ── 24. Aforo en vivo ── */
  $$('.aforo-sim').forEach(w => {
    const MAX = +w.dataset.max || 200, num = w.querySelector('.af-num b'), bar = w.querySelector('.af-barra i'), pct = w.querySelector('.af-pct');
    const luz = $$('.af-luz span', w), fila = w.querySelector('.af-fila'), msg = w.querySelector('.msg');
    const [bIni, bCom, bReg, bLib] = $$('.af-ctrl .btn-acc', w);
    let n, tid = null, com, reg, enFila, fin;
    const reset = () => { n = 150; com = false; reg = false; enFila = 0; fin = false; pinta(); msg.className = 'msg'; msg.innerHTML = 'Pulsa <b>Iniciar</b>. Los clientes entran y salen solos.'; bIni.innerHTML = '<i class="fa-solid fa-play"></i> Iniciar'; };
    const pinta = () => {
      const p = n / MAX; num.textContent = n; bar.style.width = Math.min(p, 1) * 100 + '%';
      bar.style.background = p >= .95 ? '#e63946' : p >= .8 ? '#f4c430' : '#95C11F';
      pct.textContent = `${(p * 100).toFixed(1)} % del aforo`;
      luz[0].classList.toggle('on', p < .8); luz[1].classList.toggle('on', p >= .8 && p < .95); luz[2].classList.toggle('on', p >= .95);
      fila.textContent = enFila ? `🧍 ${enFila} personas esperando afuera en fila ordenada` : '';
    };
    const para = () => { clearInterval(tid); tid = null; bIni.innerHTML = '<i class="fa-solid fa-play"></i> Continuar'; };
    const tick = () => {
      const entran = reg ? 0 : Math.floor(Math.random() * 4), salen = Math.floor(Math.random() * (reg ? 4 : 2));
      if (reg) enFila += Math.floor(Math.random() * 3);
      n = Math.max(0, n + entran - salen); pinta();
      if (n > MAX) { fin = true; para(); msg.className = 'msg no'; msg.innerHTML = `<b>¡Se superó el aforo!</b> Hay ${n} personas para un máximo de ${MAX}. El agente no debe permitir que se supere la capacidad. Pulsa ↺ y vuelve a intentarlo.`; pitido(220, .5, .15); }
    };
    bIni.addEventListener('click', () => { if (fin) return; if (tid) para(); else { tid = setInterval(tick, 900); bIni.innerHTML = '<i class="fa-solid fa-pause"></i> Pausa'; } });
    w.querySelector('.af-reset').addEventListener('click', () => { para(); reset(); });
    bCom.addEventListener('click', () => {
      if (fin) return;
      if (n < MAX * .9) { msg.className = 'msg av'; msg.innerHTML = `<b>Aún es pronto</b> (${n} de ${MAX}). En esta tienda se comunica al llegar al 90 % (${MAX * .9}).`; return; }
      com = true; chasquido(); msg.className = 'msg ok';
      msg.innerHTML = `<b>Bien comunicado.</b> “Central, de Agente 01. El sistema registra ${n} personas de un aforo máximo de ${MAX}. Informo para coordinar las medidas de control de ingreso.”`;
      habla(`Central, de Agente cero uno. El sistema registra ${n} personas de un aforo máximo de ${MAX}. Informo para coordinar las medidas de control de ingreso.`, { rate: 1.05 });
    });
    bReg.addEventListener('click', () => {
      if (fin) return;
      if (!com) { msg.className = 'msg no'; msg.innerHTML = '<b>Primero comunica al supervisor.</b> El agente aplica las instrucciones del responsable; no decide solo.'; return; }
      if (n < MAX * .95) { msg.className = 'msg av'; msg.innerHTML = `Todavía hay espacio (${n} de ${MAX}). En esta tienda se regula desde el 95 % (${MAX * .95}).`; return; }
      reg = true; msg.className = 'msg ok'; msg.innerHTML = '<b>Ingreso regulado</b> por indicación del supervisor: <b>sale uno, entra uno</b>. Mantén la fila ordenada y sin bloquear la salida.';
    });
    bLib.addEventListener('click', () => {
      if (fin) return;
      if (!reg) { msg.className = 'msg av'; msg.textContent = 'No hay un ingreso regulado todavía.'; return; }
      if (n > MAX * .85) { msg.className = 'msg av'; msg.innerHTML = `Aún no se liberó suficiente capacidad (${n}). Espera a que bajen más personas.`; return; }
      reg = false; chasquido(); msg.className = 'msg ok';
      msg.innerHTML = `<b>Perfecto.</b> “Central, de Agente 01. Se liberó capacidad: ${n} de ${MAX}. Se reanuda el ingreso de forma ordenada.” Las ${enFila} personas en fila empiezan a entrar.`;
      n += Math.min(enFila, 10); enFila = Math.max(0, enFila - 10); pinta(); fiesta();
    });
    if (window.Reveal) Reveal.on('slidechanged', para);
    reset();
  });

  /* ── 25. Cálculo de ocupación (Actividad 5) ── */
  $$('.calc-aforo').forEach(ca => {
    const MAX = +ca.dataset.max, ins = $$('input', ca);
    ins.forEach(aislar);
    ca.querySelector('.calc-rev').addEventListener('click', () => {
      let ok = 0;
      ins.forEach(i => { const bien = +i.value === +i.dataset.ok && i.value !== ''; i.classList.toggle('ok', bien); i.classList.toggle('no', !bien); ok += bien; });
      ca.classList.add('revisado');
      ca.querySelector('.fm').textContent = `Aciertos: ${ok} de ${ins.length}`;
      if (ok === ins.length) fiesta();
    });
    ca.querySelector('.calc-sol').addEventListener('click', () => { ins.forEach(i => { i.value = i.dataset.ok; i.classList.add('ok'); i.classList.remove('no'); }); ca.classList.add('revisado'); });
  });
})();
