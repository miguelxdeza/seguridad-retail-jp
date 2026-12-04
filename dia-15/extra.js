/* Días 14 y 15 · interacciones: clasificador, diálogos por radio, tarjeta al azar, orden, plano con puntos,
   simulacro con hoja de observación (S/AV/N o Sí/No), simulador de rúbrica, cotejo documento vs. realidad,
   ronda con registro, cliente molesto (termómetro), respiración en caja y frase asertiva */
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

  /* ── 22. Esclusa: 6 pasos = 6 conductas de la guía de observación SD 17 (S / AV / N) ── */
  $$('.esclusa').forEach(es => {
    const P = dato(es), filas = $$('.es-hoja tbody tr', es);
    const paso = es.querySelector('.es-paso'), sit = es.querySelector('.es-sit'), ops = es.querySelector('.es-ops'), msg = es.querySelector('.msg'), nota = es.querySelector('.es-nota');
    let i = 0, errores = 0, res = []; const sn = es.dataset.escala === 'sn';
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
          const nivel = errores === 0 ? 's' : (sn || errores > 1) ? 'n' : 'av'; res[i] = nivel; marca(i, nivel);
          msg.className = 'msg ok'; msg.innerHTML = `<b>${(sn ? { s: 'Sí cumple', n: 'No cumple (falló al primer intento)' } : { s: 'Siempre (S)', av: 'A veces (AV)', n: 'Nunca (N)' })[nivel]}.</b> ${p.ok}`;
          setTimeout(() => { delete ops.dataset.lock; i++; pinta(); }, 3200);
        } else {
          errores++; b.classList.add('mal'); pitido(300, .15, .08);
          msg.className = 'msg no'; msg.innerHTML = '<b>No.</b> ' + b.dataset.x;
        }
      }));
    };
    pinta();
  });

  /* ── 26. Simulador de rúbrica: cada paso califica un criterio (niveles 1, 2, 3 y 5) ── */
  $$('.rsim').forEach(w => {
    const D = dato(w), hoja = w.querySelector('.rs-hoja tbody'), paso = w.querySelector('.es-paso'), sit = w.querySelector('.es-sit');
    const ops = w.querySelector('.es-ops'), msg = w.querySelector('.msg'), nota = w.querySelector('.es-nota'), sig = w.querySelector('.rs-sig');
    const NIV = [1, 2, 3, 5], NOM = { 1: 'En inicio (1)', 2: 'En proceso (2)', 3: 'Logrado (3)', 5: 'Destacado (5)' };
    hoja.innerHTML = D.crit.map((c, k) => `<tr><td>${k + 1}</td><td>${c}</td>${NIV.map(n => `<td class="mk n${n}">${n}</td>`).join('')}</tr>`).join('');
    const filas = $$('tr', hoja);
    let i = 0, res = [];
    const pinta = () => {
      sig.style.visibility = 'hidden';
      if (i >= D.pasos.length) {
        const tot = res.reduce((a, v) => a + v, 0);
        paso.textContent = 'FIN DE LA SIMULACIÓN'; sit.textContent = 'Revisa tu rúbrica: cada fila muestra el nivel que alcanzaste.';
        ops.innerHTML = '<button type="button" style="color:#fff;border:0;background:var(--azul);text-align:center;font-weight:700">↺ Repetir la simulación</button>';
        ops.firstChild.addEventListener('click', () => { i = 0; res = []; $$('td.mk', hoja).forEach(td => td.classList.remove('on')); nota.textContent = ''; pinta(); });
        msg.className = 'msg ' + (tot >= 16 ? 'ok' : tot >= 12 ? 'av' : 'no');
        msg.innerHTML = tot === 20 ? '<b>¡Nivel destacado en todo!</b>' : tot >= 12 ? '<b>Vas bien.</b> Repite y busca el nivel destacado en cada criterio.' : '<b>Hay que practicar más.</b> Repasa la rúbrica y vuelve a intentarlo.';
        nota.textContent = `Puntaje estimado: ${tot} / 20`;
        if (tot === 20) fiesta();
        return;
      }
      const p = D.pasos[i];
      paso.textContent = `PASO ${i + 1} DE ${D.pasos.length} · ${D.crit[p.c].toUpperCase()}`; sit.innerHTML = p.s;
      ops.innerHTML = mezcla(p.o).map(o => `<button type="button" data-n="${o[1]}" data-x="${(o[2] || '').replace(/"/g, '&quot;')}">${o[0]}</button>`).join('');
      msg.className = 'msg'; msg.textContent = 'Elige lo que harías tú. Solo hay una oportunidad.';
      $$('button', ops).forEach(b => b.addEventListener('click', () => {
        if (ops.dataset.lock) return; ops.dataset.lock = 1;
        const n = +b.dataset.n; res[i] = n;
        $$('button', ops).forEach(x => { if (+x.dataset.n === 5) x.classList.add('bien'); else if (x !== b) x.classList.add('apagado'); });
        if (n !== 5) b.classList.add(n === 3 ? 'medio' : 'mal');
        $$('td.mk', filas[p.c]).forEach(td => td.classList.toggle('on', td.classList.contains('n' + n)));
        msg.className = 'msg ' + (n === 5 ? 'ok' : n === 3 ? 'av' : 'no');
        msg.innerHTML = `<b>${NOM[n]}.</b> ${b.dataset.x}`;
        n === 5 ? pitido(1400, .06) : pitido(300, .15, .08);
        sig.style.visibility = 'visible'; sig.textContent = i < D.pasos.length - 1 ? 'Siguiente paso ›' : 'Ver resultado ›';
      }));
      delete ops.dataset.lock;
    };
    sig.addEventListener('click', () => { i++; pinta(); });
    pinta();
  });

  /* ── 27. Cotejo: documento vs. realidad (marca lo que no coincide) ── */
  $$('.coteja').forEach(w => {
    const C = dato(w), tabs = w.querySelector('.cj-tabs'), doc = w.querySelector('.cj-doc'), real = w.querySelector('.cj-real');
    const acc = w.querySelector('.cj-acc'), msg = w.querySelector('.msg');
    tabs.innerHTML = C.map(c => `<button type="button">${c.t}</button>`).join('');
    const tb = $$('button', tabs);
    let c, fase;
    const abre = k => {
      c = C[k]; fase = 1; tb.forEach((b, j) => b.classList.toggle('on', j === k));
      doc.innerHTML = `<h4><i class="fa-solid ${c.di || 'fa-file-lines'}"></i> ${c.dt}</h4>` + c.doc.map(f => `<div class="cj-f"><span>${f[0]}</span><b>${f[1]}</b></div>`).join('');
      real.innerHTML = `<h4><i class="fa-solid ${c.ri || 'fa-eye'}"></i> ${c.rt}</h4>` + c.real.map((f, j) => `<div class="cj-f clic" data-j="${j}"><span>${f[0]}</span><b>${f[1]}</b></div>`).join('');
      $$('.cj-f.clic', real).forEach(f => f.addEventListener('click', () => { if (fase === 1) { f.classList.toggle('marcado'); chasquido(); } }));
      msg.className = 'msg'; msg.innerHTML = c.intro;
      acc.innerHTML = '<button type="button" class="btn-acc"><i class="fa-solid fa-magnifying-glass"></i> Terminé de cotejar</button>';
      acc.firstChild.addEventListener('click', revisa);
    };
    const revisa = () => {
      fase = 2; let om = 0, fa = 0;
      $$('.cj-f.clic', real).forEach(f => {
        const malo = !!c.real[f.dataset.j][2], m = f.classList.contains('marcado'); f.classList.remove('marcado');
        if (malo && m) f.classList.add('acierto'); else if (malo) { f.classList.add('omit'); om++; } else if (m) { f.classList.add('falla'); fa++; }
      });
      const ok = !om && !fa;
      msg.className = 'msg ' + (ok ? 'ok' : 'no');
      msg.innerHTML = (ok ? '<b>¡Cotejo perfecto!</b> ' : '<b>Revisa los marcos:</b> verde = acierto, rojo = marcado sin motivo, punteado = se te pasó. ') + c.explica;
      ok ? pitido(1400, .06) : pitido(300, .15, .08);
      if (!c.frases) { if (ok) fiesta(); acc.innerHTML = ''; return; }
      acc.innerHTML = `<p class="cj-q">${c.q || '¿Qué haces ahora?'}</p><div class="cj-frases">` + mezcla(c.frases).map(f => `<button type="button" data-ok="${f[1] ? 1 : 0}">${f[0]}</button>`).join('') + '</div>';
      $$('.cj-frases button', acc).forEach(b => b.addEventListener('click', () => {
        if (acc.dataset.done === String(C.indexOf(c))) return; acc.dataset.done = C.indexOf(c);
        const bien = b.dataset.ok === '1'; b.classList.add(bien ? 'bien' : 'mal'); acc.querySelector('[data-ok="1"]').classList.add('bien');
        if (bien && ok) { fiesta(); tb[C.indexOf(c)].classList.add('hecho'); }
      }));
    };
    tb.forEach((b, k) => b.addEventListener('click', () => { delete acc.dataset.done; abre(k); }));
    abre(0);
  });

  /* ── 28. Ronda simulada: encontrar novedades y llenar el registro ── */
  $$('.ronda-sim').forEach(w => {
    const hs = $$('.rd-h', w), buenos = hs.filter(h => h.dataset.ok !== '0'), body = w.querySelector('.rd-reg tbody');
    const cont = w.querySelector('.rd-cont'), msg = w.querySelector('.msg');
    let hallados = 0, falsas = 0, min = 9 * 60;
    const pinta = () => { cont.innerHTML = `<i class="fa-solid fa-flashlight"></i> Novedades: <b>${hallados}</b> de ${buenos.length} · Sin novedad revisados: ${falsas}`; };
    const hhmm = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
    hs.forEach(h => h.addEventListener('click', () => {
      if (h.classList.contains('visto')) return;
      h.classList.add('visto'); min += 6;
      if (h.dataset.ok === '0') {
        falsas++; h.classList.add('nada'); pitido(900, .05, .05);
        msg.className = 'msg'; msg.innerHTML = `<b>${h.dataset.a}:</b> ${h.dataset.n}`;
      } else {
        hallados++; h.classList.add('hallado'); chasquido(); setTimeout(() => pitido(1400, .06), 120);
        msg.className = 'msg av'; msg.innerHTML = `<b>¡Novedad en ${h.dataset.a}!</b> ${h.dataset.n} <br><i class="fa-solid fa-arrow-right"></i> ${h.dataset.acc}`;
        body.insertAdjacentHTML('beforeend', `<tr class="nueva"><td>${hhmm(min)}</td><td>${h.dataset.a}</td><td>${h.dataset.n}</td><td>${h.dataset.acc}</td></tr>`);
        body.parentElement.parentElement.scrollTop = 1e4;
        if (hallados === buenos.length) { msg.className = 'msg ok'; msg.innerHTML = '<b>¡Ronda completa!</b> Encontraste todas las novedades. Ahora informa al supervisor y comunica los riesgos que requieren seguimiento (manual 4.4, “Al finalizar”).'; fiesta(); }
      }
      pinta();
    }));
    w.querySelector('.rd-reset')?.addEventListener('click', () => {
      hs.forEach(h => h.classList.remove('visto', 'nada', 'hallado')); body.innerHTML = ''; hallados = falsas = 0; min = 9 * 60; pinta();
      msg.className = 'msg'; msg.innerHTML = 'Recorre el plano: haz clic en lo que te llame la atención.';
    });
    pinta();
  });

  /* ── 29. Cliente molesto: termómetro del enojo ── */
  $$('.calma').forEach(w => {
    const D = dato(w), cara = w.querySelector('.ca-cara'), bur = w.querySelector('.ca-burbuja'), bar = w.querySelector('.ca-medidor i');
    const lbl = w.querySelector('.ca-lbl'), ops = w.querySelector('.es-ops'), msg = w.querySelector('.msg'), sig = w.querySelector('.ca-sig'), oir = w.querySelector('.ca-oir');
    let i, ira;
    const CARAS = [[85, '🤬', 'Fuera de control'], [65, '😡', 'Furioso'], [45, '😠', 'Molesto'], [25, '😒', 'Incómodo'], [0, '🙂', 'Calmado']];
    const pintaIra = () => {
      const [, e, t] = CARAS.find(x => ira >= x[0]);
      cara.textContent = e; bar.style.width = ira + '%';
      bar.style.background = ira >= 65 ? '#e63946' : ira >= 35 ? '#F39200' : '#95C11F';
      lbl.textContent = `Nivel de enojo: ${ira} % · ${t}`;
      cara.classList.remove('late'); void cara.offsetWidth; cara.classList.add('late');
    };
    const turno = () => {
      sig.style.visibility = 'hidden';
      const t = D.turnos[i];
      bur.innerHTML = `<b>${D.quien || 'Cliente'}:</b> “${t.c}”`;
      ops.innerHTML = mezcla(t.o).map(o => `<button type="button" data-d="${o[1]}" data-x="${(o[2] || '').replace(/"/g, '&quot;')}">${o[0]}</button>`).join('');
      msg.className = 'msg'; msg.textContent = `Turno ${i + 1} de ${D.turnos.length}. ¿Qué respondes?`;
      $$('button', ops).forEach(b => b.addEventListener('click', () => {
        if (ops.dataset.lock) return; ops.dataset.lock = 1;
        const d = +b.dataset.d; ira = Math.max(0, Math.min(100, ira + d));
        const mejor = Math.min(...t.o.map(o => o[1]));
        $$('button', ops).forEach(x => { if (+x.dataset.d === mejor) x.classList.add('bien'); else if (x !== b) x.classList.add('apagado'); });
        if (d !== mejor) b.classList.add(d <= 0 ? 'medio' : 'mal');
        msg.className = 'msg ' + (d === mejor ? 'ok' : d <= 0 ? 'av' : 'no');
        msg.innerHTML = `<b>${d > 0 ? `El enojo sube +${d}` : `El enojo baja ${d}`}.</b> ${b.dataset.x}`;
        d === mejor ? pitido(1400, .06) : pitido(300, .15, .08);
        pintaIra();
        if (ira >= 95) { fin(false); return; }
        sig.style.visibility = 'visible'; sig.textContent = i < D.turnos.length - 1 ? 'Siguiente turno ›' : 'Ver resultado ›';
      }));
      delete ops.dataset.lock;
      if (w.dataset.voz !== '0') habla(t.c, { rate: 1.12, pitch: .8 });
    };
    const fin = gano => {
      sig.style.visibility = 'visible'; sig.textContent = '↺ Empezar de nuevo';
      const ok = gano ?? ira <= 30;
      bur.innerHTML = `<b>${D.quien || 'Cliente'}:</b> “${ok ? D.finBien : D.finMal}”`;
      msg.className = 'msg ' + (ok ? 'ok' : 'no');
      msg.innerHTML = ok ? `<b>¡Lo lograste!</b> Bajaste el enojo de ${D.ini} % a ${ira} % sin romper la política de la tienda.` : `<b>La situación escaló.</b> Pide apoyo al supervisor por radio y vuelve a intentarlo: escucha, parafrasea, ofrece alternativas y mantén el límite con calma.`;
      if (ok) fiesta();
      ops.innerHTML = ''; i = D.turnos.length;
    };
    const ini = () => { i = 0; ira = D.ini; pintaIra(); turno(); };
    sig.addEventListener('click', () => { if (i >= D.turnos.length) { ini(); return; } i++; if (i >= D.turnos.length) fin(); else turno(); });
    oir?.addEventListener('click', () => { const t = D.turnos[Math.min(i, D.turnos.length - 1)]; habla(t.c, { rate: 1.12, pitch: .8 }); });
    w.dataset.voz = '0'; ini(); delete w.dataset.voz;
    if (window.Reveal) Reveal.on('slidechanged', e => { if (e.currentSlide.contains(w)) habla(D.turnos[Math.min(i, D.turnos.length - 1)].c, { rate: 1.12, pitch: .8 }); });
  });

  /* ── 30. Respiración en caja (4-4-4-4) ── */
  $$('.respira').forEach(w => {
    const circ = w.querySelector('.rp-circ'), txt = circ.querySelector('span'), num = circ.querySelector('b'), btn = w.querySelector('button'), vueltas = w.querySelector('.rp-v');
    const F = [['Inhala', 1.6], ['Sostén', 1.6], ['Exhala', 1], ['Sostén', 1]];
    const SEG = +w.dataset.seg || 4, CICLOS = +w.dataset.ciclos || 4;
    let tid = null;
    const para = () => { clearInterval(tid); tid = null; btn.innerHTML = '<i class="fa-solid fa-play"></i> Iniciar'; txt.textContent = 'Listo'; num.textContent = ''; circ.style.transform = 'scale(1)'; };
    btn.addEventListener('click', () => {
      if (tid) { para(); return; }
      let f = 0, s = SEG, c = 1;
      const fase = () => { txt.textContent = F[f][0]; circ.style.transitionDuration = SEG + 's'; circ.style.transform = `scale(${F[f][1]})`; circ.dataset.f = f; num.textContent = s; vueltas.textContent = `Ciclo ${c} de ${CICLOS}`; pitido(f === 0 ? 660 : f === 2 ? 440 : 550, .12, .06); };
      fase();
      btn.innerHTML = '<i class="fa-solid fa-stop"></i> Detener';
      tid = setInterval(() => {
        s--;
        if (s > 0) { num.textContent = s; return; }
        s = SEG; f = (f + 1) % 4; if (f === 0) c++;
        if (c > CICLOS) { para(); vueltas.textContent = '¡Bien! ¿Cómo te sientes ahora?'; fiesta(); return; }
        fase();
      }, 1000);
    });
    if (window.Reveal) Reveal.on('slidechanged', () => tid && para());
  });

  /* ── 31. Arma la frase (una pieza por columna) y escúchala ── */
  $$('.arma').forEach(w => {
    const cols = $$('.ar-col', w), res = w.querySelector('.ar-res'), msg = w.querySelector('.msg');
    const sel = () => cols.map(c => c.querySelector('button.sel'));
    const pinta = () => { const s = sel(); res.innerHTML = s.map((b, k) => b ? `<span>${b.textContent}</span>` : `<em>[${cols[k].dataset.t}]</em>`).join(' '); };
    cols.forEach(c => {
      c.insertAdjacentHTML('afterbegin', `<h5>${c.dataset.t}</h5>`);
      $$('button', c).forEach(b => b.addEventListener('click', () => { $$('button', c).forEach(x => x.classList.remove('sel', 'bien', 'mal')); b.classList.add('sel'); chasquido(); msg.className = 'msg'; msg.textContent = 'Cuando completes las piezas, pulsa “Escuchar y revisar”.'; pinta(); }));
    });
    w.querySelector('.ar-oir').addEventListener('click', () => {
      const s = sel();
      if (s.some(x => !x)) { msg.className = 'msg av'; msg.textContent = 'Te falta elegir una pieza en cada columna.'; return; }
      const malos = s.filter(b => b.dataset.ok !== '1');
      s.forEach(b => b.classList.add(b.dataset.ok === '1' ? 'bien' : 'mal'));
      habla(s.map(b => b.textContent).join(' '), { rate: 1 });
      msg.className = 'msg ' + (malos.length ? 'no' : 'ok');
      msg.innerHTML = malos.length ? '<b>Revisa las piezas en rojo:</b> ' + malos.map(b => b.dataset.x).join(' ') : '<b>¡Frase asertiva!</b> ' + (w.dataset.x || 'Describe el hecho, reconoce a la persona, mantiene el límite y ofrece una salida.');
      if (!malos.length) fiesta();
    });
    pinta();
  });
})();
