/* Día 10 · interacciones propias: partes señaladas, correo con rúbrica en vivo,
   constructor de alertas, semáforo, cronología, cámara CCTV e informe 5W1H */
(function () {
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const fiesta = () => window.confetti && confetti({ particleCount: 100, spread: 75, origin: { y: .7 }, colors: ['#95C11F', '#28367F', '#F39200', '#ffffff'] });
  const aislar = el => el.addEventListener('keydown', e => e.stopPropagation());
  const NIVEL = ['', 'En inicio', 'En proceso', 'Logrado', 'Destacado'];
  const SUBJ = ['sospechos', 'ladrón', 'ladron', 'ratero', 'delincuente', 'malandro', 'loco', 'loca', 'creo que', 'parece', 'parecía', 'seguramente', 'quizás', 'quizas', 'tal vez', 'mala pinta', 'raro', 'rara', 'cara de', 'portó mal', 'porto mal', 'malograd', 'desordenad', 'borracho', 'drogad', 'choro', 'robando'];

  /* ── 1. Partes señaladas: <li data-marca=".sel"> resalta al mostrarse ── */
  const marcar = () => {
    const sl = window.Reveal && Reveal.getCurrentSlide(); if (!sl) return;
    $$('.marca', sl).forEach(e => e.classList.remove('marca'));
    const vis = $$('[data-marca]', sl).filter(li => li.classList.contains('visible') || !li.classList.contains('fragment'));
    const ult = Reveal.getConfig().fragments ? vis.slice(-1) : [];
    ult.forEach(li => $$(li.dataset.marca, sl).forEach(e => e.classList.add('marca')));
  };
  if (window.Reveal) ['fragmentshown', 'fragmenthidden', 'slidechanged', 'ready'].forEach(ev => Reveal.on(ev, marcar));

  /* ── 2. Correo en vivo con la rúbrica SD 11 ── */
  const EMAIL = /^[\w.+-]+@[\w-]+(\.[\w-]+)+$/;
  const INFORMAL = /\b(hola|holi|chau|bro|causa|pe|oe|xq|q|tqm|jaja|ok)\b/i;
  $$('.correo-vivo').forEach(c => {
    c.innerHTML = `
      <div class="cv-form">
        <div class="cv-top"><i class="fa-solid fa-envelope"></i> Mensaje nuevo · correo corporativo</div>
        <label><b>Para</b><input name="para" placeholder="supervisor.seguridad@empresa.com"></label>
        <label><b>CC</b><input name="cc" placeholder="central.control@empresa.com"></label>
        <label><b>Asunto</b><input name="asunto" placeholder="[TIPO] - Tienda - DD/MM/AAAA"></label>
        <label style="align-items:flex-start"><b>Cuerpo</b><textarea name="cuerpo" placeholder="Saludo, hechos (qué, dónde, cuándo), acción y despedida"></textarea></label>
        <label style="align-items:flex-start"><b>Firma</b><textarea class="cv-firma" name="firma" placeholder="Nombre completo · cargo · sede · teléfono"></textarea></label>
      </div>
      <div class="cv-rub">
        <div class="cv-cri" data-k="asunto"><div class="t">1. Asunto <span>—</span></div><p>Escribe el asunto.</p></div>
        <div class="cv-cri" data-k="dest"><div class="t">2. Destinatarios <span>—</span></div><p>¿A quién va y quién va en copia?</p></div>
        <div class="cv-cri" data-k="cuerpo"><div class="t">3. Cuerpo (formalidad) <span>—</span></div><p>Saludo, hechos y despedida.</p></div>
        <div class="cv-cri" data-k="firma"><div class="t">4. Firma <span>—</span></div><p>Nombre, cargo, sede y contacto.</p></div>
        <div class="cv-total">Puntaje <b class="cv-pts">0 / 16</b></div>
        <div class="cv-btns"><button type="button" class="cv-ej">Ver ejemplo destacado</button><button type="button" class="cv-mal">Ejemplo con errores</button><button type="button" class="cv-limpia">Limpiar</button></div>
      </div>`;
    const f = n => c.querySelector(`[name=${n}]`);
    $$('input,textarea', c).forEach(aislar);
    const pon = (k, n, msg) => { const d = c.querySelector(`[data-k=${k}]`); d.dataset.n = n; d.querySelector('span').textContent = n ? `${NIVEL[n]} · ${n}` : '—'; d.querySelector('p').textContent = msg; return n; };
    const evalua = () => {
      const as = f('asunto').value.trim(), pa = f('para').value.trim(), cc = f('cc').value.trim(), cu = f('cuerpo').value.trim(), fi = f('firma').value.trim();
      let t = 0;
      // Asunto
      if (!as) t += pon('asunto', 0, 'Escribe el asunto.');
      else if (/^urgente!*$/i.test(as) || as.length < 8) t += pon('asunto', 1, '“Urgente” o un asunto vacío no dice nada. ¿Qué pasó?');
      else if (!/\d{1,2}\/\d{1,2}\/\d{2,4}/.test(as) || !/tienda|sede|local|sucursal/i.test(as)) t += pon('asunto', 2, 'Falta la tienda o la fecha (DD/MM/AAAA).');
      else if (!/^\[[^\]]+\]/.test(as)) t += pon('asunto', 3, 'Claro. Para “Destacado”: empieza con el tipo entre corchetes, ej. [ALERTA].');
      else t += pon('asunto', 4, '¡Formato corporativo impecable!');
      // Destinatarios
      const lista = s => s.split(/[;,\s]+/).filter(Boolean);
      if (!pa) t += pon('dest', 0, 'Falta el destinatario (Para).');
      else if (!lista(pa).every(x => EMAIL.test(x))) t += pon('dest', 1, 'Dirección incorrecta: debe ser nombre@empresa.com.');
      else if (!cc) t += pon('dest', 2, 'Olvidaste las copias (CC): central de control o gerencia.');
      else if (!lista(cc).every(x => EMAIL.test(x))) t += pon('dest', 2, 'Revisa la dirección del CC.');
      else if (lista(pa).length > 1) t += pon('dest', 3, 'En “Para” va solo el jefe directo; los demás, en CC.');
      else t += pon('dest', 4, 'Para: jefe directo · CC: central/gerencia. ¡Correcto!');
      // Cuerpo
      const saludo = /^(estimad|señor|sr\.|buen[oa]s|de mi consideraci)/i.test(cu);
      const despedida = /(atentamente|cordialmente|saludos cordiales|quedo atento|quedo a la espera)/i.test(cu);
      const letras = cu.replace(/[^a-záéíóúñ]/gi, ''), mayus = cu.replace(/[^A-ZÁÉÍÓÚÑ]/g, '');
      const gritos = letras.length > 20 && mayus.length / letras.length > .5;
      if (!cu) t += pon('cuerpo', 0, 'Escribe el mensaje.');
      else if (!saludo || INFORMAL.test(cu)) t += pon('cuerpo', 1, 'Lenguaje coloquial o sin saludo formal (Estimado supervisor:).');
      else if (gritos || cu.length < 60) t += pon('cuerpo', 2, gritos ? 'Demasiadas MAYÚSCULAS: se lee como un grito.' : 'Muy corto: falta explicar qué, dónde y cuándo.');
      else if (!despedida) t += pon('cuerpo', 3, 'Falta la despedida (Atentamente,).');
      else t += pon('cuerpo', 4, 'Formal, directo, con saludo y despedida.');
      // Firma
      const pal = fi.split(/\s+/).filter(Boolean);
      if (!fi) t += pon('firma', 1, 'No firmó el correo.');
      else if (pal.length < 2) t += pon('firma', 2, 'Solo el nombre de pila: agrega apellidos.');
      else if (!/agente|seguridad|vigilante/i.test(fi)) t += pon('firma', 3, 'Falta el cargo (Agente de Seguridad Retail).');
      else if (!/\d{6,}/.test(fi.replace(/\s/g, '')) || !/tienda|sede|sucursal|local/i.test(fi)) t += pon('firma', 3, 'Para “Destacado”: agrega la sede y un número de contacto.');
      else t += pon('firma', 4, 'Firma corporativa completa.');
      c.querySelector('.cv-pts').textContent = `${t} / 16`;
      if (t === 16 && !c.dataset.fiesta) { c.dataset.fiesta = 1; fiesta(); }
      if (t < 16) delete c.dataset.fiesta;
    };
    c.addEventListener('input', evalua);
    const llena = o => { Object.entries(o).forEach(([k, v]) => f(k).value = v); evalua(); };
    c.querySelector('.cv-ej').addEventListener('click', () => llena({
      para: 'supervisor.seguridad@tiendaretail.pe', cc: 'central.control@tiendaretail.pe',
      asunto: '[INCIDENCIA] Cámara pasillo electrónicos sin imagen - Tienda Centro - 02/12/2026',
      cuerpo: 'Estimado supervisor:\nInformo que hoy, 02/12/2026, a las 10:15 horas, durante la ronda se verificó que la cámara del pasillo de electrónicos no muestra imagen en el monitor de control. Se comunicó por radio al responsable del servicio a las 10:18 horas.\nSolicito la revisión del equipo por el área técnica.\nAtentamente,',
      firma: 'Juan Carlos Pérez Quispe\nAgente de Seguridad Retail · Tienda Centro\nCel. 987 654 321'
    }));
    c.querySelector('.cv-mal').addEventListener('click', () => llena({
      para: 'supervisor', cc: '', asunto: 'URGENTE',
      cuerpo: 'HOLA JEFE LA CAMARA ESTA MALOGRADA OTRA VEZ PE, VEALO',
      firma: 'Juan'
    }));
    c.querySelector('.cv-limpia').addEventListener('click', () => llena({ para: '', cc: '', asunto: '', cuerpo: '', firma: '' }));
    evalua();
  });

  /* ── 3. Constructor de alertas (6 elementos del manual) ── */
  $$('.alerta-viva').forEach(a => {
    const C = [
      ['que', 'Qué sucede', ['', 'Cajas bloquean parcialmente la salida de emergencia', 'Hay algo raro en el almacén', 'Se observa humo saliendo de una toma eléctrica', 'Derrame de líquido en el piso']],
      ['donde', 'Dónde', ['', 'Salida de emergencia N.° 2, junto al almacén', 'Por ahí atrás', 'Pasillo 4, área de limpieza', 'Zona de cajas, caja 3']],
      ['cuando', 'Cuándo', 'hora'],
      ['quien', 'Riesgo / quiénes', ['', 'Puede impedir la evacuación de clientes y trabajadores', 'No sé, puede pasar algo', 'Riesgo de caídas para clientes', 'Sin personas involucradas por ahora']],
      ['accion', 'Acción realizada', ['', 'Se restringió el paso y se colocó señalización', 'Nada todavía', 'Se retiraron las cajas que se podían mover sin riesgo', 'Se informó al jefe de almacén']],
      ['apoyo', 'Apoyo que necesita', ['', 'Solicito personal de almacén para despejar la salida', 'Vengan rápido', 'Solicito apoyo de limpieza', 'Solicito presencia del supervisor']]
    ];
    const VAGO = ['Hay algo raro en el almacén', 'Por ahí atrás', 'No sé, puede pasar algo', 'Nada todavía', 'Vengan rápido'];
    a.innerHTML = `<div class="av-campos">${C.map(([k, t, o], i) => `<label data-k="${k}"><span>${i + 1}</span><b>${t}</b>${o === 'hora' ? `<input name="${k}" placeholder="HH:MM">` : `<select name="${k}">${o.map(x => `<option value="${x}">${x || '— elige —'}</option>`).join('')}</select>`}</label>`).join('')}</div>
      <div class="av-radio"><div class="rh"><i class="fa-solid fa-walkie-talkie"></i> Mensaje por radio al supervisor</div><div class="av-msg"></div><div class="av-barra"><i></i></div><div class="av-estado"></div><button type="button" class="av-ptt"><i class="fa-solid fa-tower-broadcast"></i> Transmitir</button></div>`;
    $$('input,select', a).forEach(aislar);
    const v = k => a.querySelector(`[name=${k}]`).value.trim();
    const pinta = () => {
      let ok = 0, vagos = 0;
      C.forEach(([k]) => {
        const l = a.querySelector(`[data-k=${k}]`), x = v(k);
        const bien = k === 'cuando' ? /^([01]\d|2[0-3]):[0-5]\d$/.test(x) : !!x && !VAGO.includes(x);
        l.classList.toggle('ok', bien); l.classList.toggle('vago', !!x && !bien);
        ok += bien; vagos += !!x && !bien;
      });
      const e = (k, txt) => v(k) ? `<em>${txt || v(k).charAt(0).toLowerCase() + v(k).slice(1)}</em>` : '<span class="falta">[falta]</span>';
      a.querySelector('.av-msg').innerHTML = `«Atención, supervisor. Se reporta una alerta: ${e('que')}, en ${e('donde')}, detectada a las ${e('cuando')} horas. Riesgo: ${e('quien')}. Acción: ${e('accion')}. ${e('apoyo', v('apoyo'))}. Cambio.»`;
      a.querySelector('.av-barra i').style.width = (ok / 6 * 100) + '%';
      a.querySelector('.av-estado').innerHTML = vagos ? `<i class="fa-solid fa-triangle-exclamation" style="color:#ffd166"></i> ${vagos} dato(s) impreciso(s): el supervisor no sabría qué hacer.` : ok === 6 ? '<i class="fa-solid fa-circle-check" style="color:#95C11F"></i> Alerta breve, clara, precisa y objetiva.' : `${ok} de 6 elementos completos`;
      a.querySelector('.av-ptt').disabled = ok < 6;
    };
    a.addEventListener('input', pinta); a.addEventListener('change', pinta);
    a.querySelector('.av-ptt').addEventListener('click', () => { a.querySelector('.av-estado').innerHTML = '<i class="fa-solid fa-tower-broadcast"></i> “Recibido, agente. Envío personal de almacén. Cambio.”'; fiesta(); });
    pinta();
  });

  /* ── 4. Semáforo: alerta, incidencia o emergencia ── */
  $$('.semaforo').forEach(s => {
    const items = $$('.sem-item', s); let bien = 0, hechos = 0;
    const score = s.parentElement.querySelector('.sem-score');
    items.forEach(it => {
      it.insertAdjacentHTML('beforeend', '<div class="bs"><button data-r="a">Alerta</button><button data-r="i">Incidencia</button><button data-r="e">Emergencia</button></div>');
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

  /* ── 5. Ordenar la cronología ── */
  $$('.ordena').forEach(o => {
    const btns = $$('.or-items button', o), linea = o.querySelector('.or-linea');
    const caja = linea.querySelector('.or-pasos');
    let sig = 1;
    const reinicia = () => { sig = 1; caja.innerHTML = '<p class="vacio">Haz clic en los hechos en el orden en que ocurrieron…</p>'; btns.forEach(b => b.classList.remove('usado')); };
    btns.forEach(b => b.addEventListener('click', () => {
      if (+b.dataset.o !== sig) { b.classList.remove('sacude'); void b.offsetWidth; b.classList.add('sacude'); return; }
      if (sig === 1) caja.innerHTML = '';
      b.classList.add('usado');
      caja.insertAdjacentHTML('beforeend', `<div class="paso-or"><span>${sig}</span><div>${b.innerHTML}</div></div>`);
      sig++;
      if (sig > btns.length) fiesta();
    }));
    linea.querySelector('.or-reset').addEventListener('click', reinicia);
    reinicia();
  });

  /* ── 6. Cámara CCTV: reproduce la escena del caso ── */
  $$('.cctv').forEach(cv => {
    const esc = $$('.cc-f', cv).map(f => ({ t: f.dataset.t, html: f.innerHTML }));
    cv.innerHTML = `<div class="cc-top"><span>${cv.dataset.cam || 'CAM 01'}</span><span class="cc-rec"><i class="fa-solid fa-circle"></i> REC</span><span class="cc-hora">${cv.dataset.fecha || ''} ${esc[0].t}</span></div>
      <div class="cc-escena"></div>
      <div class="cc-bar"><button type="button" class="cc-play"><i class="fa-solid fa-play"></i> Reproducir</button><button type="button" class="cc-ant"><i class="fa-solid fa-backward-step"></i></button><button type="button" class="cc-sig"><i class="fa-solid fa-forward-step"></i></button><div class="cc-prog"><i></i></div><span class="cc-n"></span></div>`;
    let i = 0, id = null;
    const muestra = n => {
      i = Math.max(0, Math.min(esc.length - 1, n));
      const e = cv.querySelector('.cc-escena'); e.classList.remove('cambia-esc'); void e.offsetWidth; e.classList.add('cambia-esc');
      e.innerHTML = esc[i].html;
      cv.querySelector('.cc-hora').textContent = `${cv.dataset.fecha || ''} ${esc[i].t}`;
      cv.querySelector('.cc-prog i').style.width = ((i + 1) / esc.length * 100) + '%';
      cv.querySelector('.cc-n').textContent = `${i + 1}/${esc.length}`;
    };
    const para = () => { clearInterval(id); id = null; cv.querySelector('.cc-play').innerHTML = '<i class="fa-solid fa-play"></i> Reproducir'; };
    cv.querySelector('.cc-play').addEventListener('click', e => {
      e.stopPropagation();
      if (id) return para();
      if (i >= esc.length - 1) muestra(0);
      cv.querySelector('.cc-play').innerHTML = '<i class="fa-solid fa-pause"></i> Pausa';
      id = setInterval(() => { if (i >= esc.length - 1) return para(); muestra(i + 1); }, +(cv.dataset.seg || 6) * 1000);
    });
    cv.querySelector('.cc-ant').addEventListener('click', e => { e.stopPropagation(); para(); muestra(i - 1); });
    cv.querySelector('.cc-sig').addEventListener('click', e => { e.stopPropagation(); para(); muestra(i + 1); });
    muestra(0);
    if (window.Reveal) Reveal.on('slidechanged', para);
  });

  /* ── 7. Informe en vivo con la rúbrica SD 12 (5W1H) ── */
  $$('.informe-vivo').forEach(iv => {
    const F = [
      ['h', 'Encabezado'], ['num', 'N.° de informe', '003-2026', 'iw2'], ['fecha', 'Fecha', 'DD/MM/AAAA', 'iw2'], ['turno', 'Turno', 'Tarde', 'iw2'], ['cierre', 'Hora de cierre', 'HH:MM', 'iw2'],
      ['resp', 'Responsable (nombre y cargo)', '', 'iw6'], ['dni', 'DNI', '8 dígitos', 'iw2'],
      ['h', 'Técnica 5W1H'], ['que', '¿Qué pasó?', '', 'iw4', 1], ['quien', '¿Quién? (descripción física)', '', 'iw4', 1],
      ['cuando', '¿Cuándo? (horas exactas)', '15:02 ...', 'iw4', 1], ['donde', '¿Dónde? (lugar exacto)', '', 'iw4', 1],
      ['como', '¿Cómo? (secuencia de hechos)', 'A las 15:02… a las 15:03…', 'iwall', 1], ['porque', '¿Por qué? (motivo conocido, sin suponer)', '', 'iw4', 1],
      ['acc', 'Acciones y a quién se comunicó', '', 'iw4', 1]
    ];
    iv.innerHTML = `<div class="iv-form">${F.map(([k, t, ph, c, ta]) => k === 'h' ? `<h5>${t}</h5>` : `<label class="${c || ''}">${t}${ta ? `<textarea name="${k}" placeholder="${ph || ''}"></textarea>` : `<input name="${k}" placeholder="${ph || ''}">`}</label>`).join('')}</div>
      <div class="iv-lado">
        <div class="cv-cri" data-k="w"><div class="t">1. Cumplimiento 5W1H <span>—</span></div><p></p></div>
        <div class="cv-cri" data-k="o"><div class="t">2. Objetividad <span>—</span></div><p></p></div>
        <div class="cv-cri" data-k="c"><div class="t">3. Cronología <span>—</span></div><p></p></div>
        <div class="cv-cri" data-k="f"><div class="t">4. Formalidad <span>—</span></div><p></p></div>
        <div class="cv-total">Puntaje <b class="cv-pts">0 / 16</b></div>
        <div class="cv-btns"><button type="button" class="iv-ver"><i class="fa-solid fa-file-lines"></i> Ver informe</button><button type="button" class="iv-ej">Ejemplo</button><button type="button" class="iv-limpia">Limpiar</button></div>
      </div>
      <div class="iv-doc doc-informe"><button type="button" class="cerrar">✕ Cerrar</button><div class="iv-doc-c"></div></div>`;
    const f = k => iv.querySelector(`[name=${k}]`), v = k => f(k).value.trim();
    $$('input,textarea', iv).forEach(aislar);
    const pon = (k, n, msg) => { const d = iv.querySelector(`[data-k=${k}]`); d.dataset.n = n; d.querySelector('span').textContent = n ? `${NIVEL[n]} · ${n}` : '—'; d.querySelector('p').innerHTML = msg; return n; };
    const W = ['que', 'quien', 'cuando', 'donde', 'como', 'porque'];
    const evalua = () => {
      let t = 0;
      const llenos = W.filter(k => v(k).length >= 4).length;
      t += pon('w', llenos <= 2 ? (llenos ? 1 : 0) : llenos <= 4 ? 2 : llenos === 5 ? 3 : 4, `${llenos} de 6 preguntas respondidas.`);
      const texto = W.concat('acc').map(v).join(' ').toLowerCase();
      $$('textarea', iv).forEach(x => x.classList.toggle('subj', SUBJ.some(w => x.value.toLowerCase().includes(w))));
      const malas = SUBJ.filter(w => texto.includes(w));
      t += pon('o', !texto.trim() ? 0 : malas.length >= 3 ? 1 : malas.length === 2 ? 2 : malas.length === 1 ? 3 : 4,
        !texto.trim() ? 'Escribe los hechos.' : malas.length ? `Opinión detectada: <b>${malas.join(', ')}</b>. Describe solo lo que viste.` : 'Solo hechos observables. ¡Bien!');
      const horas = v('como').match(/\b([01]\d|2[0-3])[:.][0-5]\d\b/g) || [];
      const mins = horas.map(h => +h.slice(0, 2) * 60 + +h.slice(3, 5));
      const orden = mins.every((m, i) => !i || m >= mins[i - 1]);
      t += pon('c', !v('como') ? 0 : !horas.length ? 2 : !orden ? 2 : horas.length < 3 ? 3 : 4,
        !v('como') ? 'Narra la secuencia en “¿Cómo?”.' : !horas.length ? 'Relato sin horas exactas (usa HH:MM).' : !orden ? 'Las horas no van en orden: ¡revisa la secuencia!' : horas.length < 3 ? `${horas.length} hora(s). Para “Destacado”, pon hora a cada hecho de inicio a fin.` : `${horas.length} horas en orden. Cronología estricta.`);
      const cab = [/^\d{3}-\d{4}$/.test(v('num')), /^\d{2}\/\d{2}\/\d{4}$/.test(v('fecha')), v('turno').length > 2, v('resp').split(/\s+/).length >= 2, /^\d{8}$/.test(v('dni')), /^([01]\d|2[0-3]):[0-5]\d$/.test(v('cierre'))].filter(Boolean).length;
      t += pon('f', cab === 6 ? 4 : cab === 5 ? 3 : cab >= 3 ? 2 : cab ? 1 : 0, `${cab} de 6 datos de cabecera (N.°, fecha, turno, responsable, DNI, hora de cierre).`);
      iv.querySelector('.cv-pts').textContent = `${t} / 16`;
      if (t === 16 && !iv.dataset.fiesta) { iv.dataset.fiesta = 1; fiesta(); }
      if (t < 16) delete iv.dataset.fiesta;
    };
    iv.addEventListener('input', evalua);
    const llena = o => { Object.entries(o).forEach(([k, x]) => f(k).value = x); evalua(); };
    iv.querySelector('.iv-ej').addEventListener('click', () => llena({
      num: '003-2026', fecha: '02/12/2026', turno: 'Tarde', resp: 'Juan Carlos Pérez Quispe, Agente de Seguridad', dni: '45678912', cierre: '15:40',
      que: 'Ingreso no autorizado al almacén y ocultamiento de un producto.', quien: 'Varón de aprox. 30 años, casaca roja, gorra negra, sin fotocheck.',
      cuando: '02/12/2026, de 15:02 a 15:12 horas.', donde: 'Almacén de la Tienda Centro, estante B-3 (CAM 07).',
      como: 'A las 15:02 ingresó por la puerta “Solo personal autorizado”. A las 15:03 tomó una caja de audífonos del estante B-3 y la guardó dentro de su casaca. A las 15:04 el agente lo abordó en la puerta y comunicó por radio al supervisor. A las 15:05 la persona entregó la caja. A las 15:12 llegó el supervisor.',
      porque: 'Motivo no determinado. La persona no indicó la razón de su ingreso.', acc: 'Se aplicó el control de acceso, se comunicó al supervisor Sr. Rojas por radio a las 15:04 y se registró en la bitácora.'
    }));
    iv.querySelector('.iv-limpia').addEventListener('click', () => { $$('input,textarea', iv).forEach(x => x.value = ''); evalua(); });
    const doc = iv.querySelector('.iv-doc');
    iv.querySelector('.iv-ver').addEventListener('click', () => {
      const x = k => v(k) || '<span style="color:#c00">[falta]</span>';
      doc.querySelector('.iv-doc-c').innerHTML = `<h4>INFORME DE OCURRENCIA N.° ${x('num')}</h4><p class="sub">SERVICIO DE SEGURIDAD · TIENDA RETAIL</p>
        <h5>1. Datos generales</h5><p>Fecha: ${x('fecha')} · Turno: ${x('turno')} · Responsable: ${x('resp')}</p>
        <h5>2. Asunto</h5><p>${x('que')}</p>
        <h5>3. Descripción de los hechos</h5><p><b>Lugar:</b> ${x('donde')}. <b>Hora:</b> ${x('cuando')}. <b>Persona(s):</b> ${x('quien')}</p><p>${x('como')}</p><p><b>Motivo:</b> ${x('porque')}</p>
        <h5>4. Acciones realizadas y comunicación</h5><p>${x('acc')}</p>
        <h5>5. Cierre</h5><p>Hora de cierre del parte: ${x('cierre')} horas.</p>
        <p class="fir">${x('resp')}<br>DNI ${x('dni')}</p>`;
      doc.classList.add('on');
    });
    doc.querySelector('.cerrar').addEventListener('click', () => doc.classList.remove('on'));
    evalua();
  });
})();
