/* Día 9 · interacciones propias: digitación cronometrada, teclado por dedos,
   medidor de contraseñas y bitácora digital en vivo */
(function () {
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const azar = a => a[Math.floor(Math.random() * a.length)];
  const fiesta = () => window.confetti && confetti({ particleCount: 90, spread: 70, origin: { y: .7 }, colors: ['#95C11F', '#28367F', '#F39200', '#ffffff'] });
  // Que las teclas escritas en los cuadros no muevan las diapositivas
  const aislar = el => el.addEventListener('keydown', e => e.stopPropagation());

  /* ── 1. Digitación cronometrada ──
     <div class="digita" data-set="guia|manual|mixto|dni|placa" data-min="1" data-meta="25"></div> */
  const LETRAS = 'ABCDEFGHJKLMNPRSTUVWXYZ';
  const NOMBRES = ['Juan Pérez', 'María Gómez', 'Carlos Ríos', 'Ana Torres', 'Luis Quispe', 'Rosa Mamani', 'Jorge Huamán', 'Lucía Flores', 'Pedro Condori', 'Elena Vargas', 'Diego Salas', 'Sofía Chávez', 'Miguel Apaza', 'Carmen Ccama', 'José Núñez'];
  const GEN = {
    dni: () => String(Math.floor(10000000 + Math.random() * 89999999)),
    placa: () => Array.from({ length: 3 }, () => azar(LETRAS)).join('') + '-' + String(Math.floor(Math.random() * 1000)).padStart(3, '0'),
    nombre: () => azar(NOMBRES)
  };
  const SETS = {
    guia: () => azar(['asdf', 'ñlkj', 'fdsa', 'jklñ', 'asdf ñlkj', 'fff jjj', 'ddd kkk', 'sss lll', 'aaa ñññ', 'sala', 'falda', 'dalas', 'llka', 'ajas', 'fajas', 'jala']),
    manual: (i) => ['42817710', '45678901', '78901234', 'ABC-123', 'XYZ-789', 'DEF-456', 'GHI-012', 'Juan Pérez', 'María Gómez', 'Carlos Ríos', 'Ana Torres'][i % 11],
    dni: GEN.dni, placa: GEN.placa,
    mixto: () => GEN[azar(['dni', 'dni', 'placa', 'placa', 'nombre'])]()
  };
  const tipoDe = c => /^\d{8}$/.test(c) ? 'DNI' : /^[A-Z0-9]{3}-\d{3}$/.test(c) ? 'PLACA' : /^[a-zñ ]+$/.test(c) ? 'FILA GUÍA' : 'NOMBRE';

  $$('.digita').forEach(z => {
    const set = SETS[z.dataset.set || 'mixto'], min = +(z.dataset.min || 1), meta = +(z.dataset.meta || 0);
    z.innerHTML = `
      <div class="dg-izq">
        <div class="dg-tarjeta"><span class="dg-tipo">LISTO</span><b class="dg-cod">Presiona Iniciar</b><small class="dg-n"></small></div>
        <input class="dg-in" placeholder="Escribe aquí y presiona Enter" autocomplete="off" spellcheck="false" disabled>
        <div class="dg-hist"></div>
      </div>
      <div class="dg-der">
        <div class="dg-reloj">${min}:00</div>
        <div class="dg-stats">
          <div><span class="dg-ok">0</span><small>correctos</small></div>
          <div class="r"><span class="dg-mal">0</span><small>errores</small></div>
          <div class="a"><span class="dg-cpm">0</span><small>códigos / min</small></div>
          <div class="v"><span class="dg-pre">100</span><small>% precisión</small></div>
        </div>
        ${meta ? `<p class="dg-meta"><i class="fa-solid fa-flag-checkered"></i> Meta: <b>${meta}</b> códigos sin errores</p>` : ''}
        <button class="dg-btn" type="button"><i class="fa-solid fa-play"></i> Iniciar</button>
      </div>`;
    const q = s => z.querySelector(s);
    const inp = q('.dg-in'), cod = q('.dg-cod'), tipo = q('.dg-tipo'), num = q('.dg-n'), btn = q('.dg-btn'), reloj = q('.dg-reloj');
    let actual = '', i = 0, ok = 0, mal = 0, rest = 0, id = null, t0 = 0;
    aislar(inp);
    const pintar = () => {
      q('.dg-ok').textContent = ok; q('.dg-mal').textContent = mal;
      const mins = Math.max((Date.now() - t0) / 60000, 1 / 60);
      q('.dg-cpm').textContent = t0 ? (ok / mins).toFixed(1) : 0;
      q('.dg-pre').textContent = ok + mal ? Math.round(ok * 100 / (ok + mal)) : 100;
      reloj.textContent = `${Math.floor(rest / 60)}:${String(rest % 60).padStart(2, '0')}`;
      reloj.style.setProperty('--p', rest / (min * 60));
    };
    const siguiente = () => {
      actual = set(i); i++;
      cod.textContent = actual; tipo.textContent = tipoDe(actual); num.textContent = `Tarjeta ${i}`;
      cod.parentElement.classList.remove('entra'); void cod.offsetWidth; cod.parentElement.classList.add('entra');
      inp.value = ''; inp.focus();
    };
    const terminar = () => {
      clearInterval(id); id = null; inp.disabled = true; z.classList.remove('corriendo'); z.classList.add('fin');
      tipo.textContent = 'TIEMPO'; cod.textContent = meta ? (ok >= meta && !mal ? '¡Aprobado!' : 'Sigue practicando') : `${ok} correctos`;
      num.textContent = `${mal} errores · ${q('.dg-cpm').textContent} códigos/min`;
      btn.innerHTML = '<i class="fa-solid fa-rotate-right"></i> De nuevo';
      if (ok && !mal) fiesta();
    };
    btn.addEventListener('click', e => {
      e.stopPropagation();
      if (id) { terminar(); return; }
      i = ok = mal = 0; rest = min * 60; t0 = Date.now(); q('.dg-hist').innerHTML = '';
      z.classList.remove('fin'); z.classList.add('corriendo'); inp.disabled = false;
      btn.innerHTML = '<i class="fa-solid fa-stop"></i> Terminar';
      siguiente(); pintar();
      id = setInterval(() => { rest--; pintar(); if (rest <= 0) terminar(); }, 1000);
    });
    inp.addEventListener('keydown', e => {
      if (e.key !== 'Enter' || !id) return;
      const v = inp.value.trim(), bien = v === actual;
      bien ? ok++ : mal++;
      const h = document.createElement('span'); h.className = bien ? 'ok' : 'mal';
      h.innerHTML = bien ? `<i class="fa-solid fa-check"></i> ${actual}` : `<i class="fa-solid fa-xmark"></i> <s>${v || '(vacío)'}</s> → ${actual}`;
      const hist = q('.dg-hist'); hist.prepend(h); while (hist.children.length > 3) hist.lastChild.remove();
      inp.classList.remove('sacude', 'bien'); void inp.offsetWidth; inp.classList.add(bien ? 'bien' : 'sacude');
      pintar(); siguiente();
    });
  });

  /* ── 2. Teclado por dedos ── */
  const DEDOS = {
    mi: ['Meñique izquierdo', '#e63946'], ai: ['Anular izquierdo', '#F39200'], mei: ['Medio izquierdo', '#f4c430'], ii: ['Índice izquierdo', '#95C11F'],
    id: ['Índice derecho', '#2a9d8f'], med: ['Medio derecho', '#3b82f6'], ad: ['Anular derecho', '#7b2cbf'], md: ['Meñique derecho', '#d63384'], p: ['Pulgares', '#5b6380']
  };
  const FILAS = [
    [['|', 'mi'], ['1', 'mi'], ['2', 'ai'], ['3', 'mei'], ['4', 'ii'], ['5', 'ii'], ['6', 'id'], ['7', 'id'], ['8', 'med'], ['9', 'ad'], ['0', 'md'], ['?', 'md'], ['¿', 'md'], ['⌫', 'md', 1.8]],
    [['Tab', 'mi', 1.5], ['Q', 'mi'], ['W', 'ai'], ['E', 'mei'], ['R', 'ii'], ['T', 'ii'], ['Y', 'id'], ['U', 'id'], ['I', 'med'], ['O', 'ad'], ['P', 'md'], ['´', 'md'], ['+', 'md'], ['Enter', 'md', 1.3]],
    [['Bloq Mayús', 'mi', 1.8], ['A', 'mi', 1, 1], ['S', 'ai', 1, 1], ['D', 'mei', 1, 1], ['F', 'ii', 1, 2], ['G', 'ii'], ['H', 'id'], ['J', 'id', 1, 2], ['K', 'med', 1, 1], ['L', 'ad', 1, 1], ['Ñ', 'md', 1, 1], ['{', 'md'], ['}', 'md'], ['', 'md', 1]],
    [['⇧ Mayús', 'mi', 1.3], ['<', 'mi'], ['Z', 'mi'], ['X', 'ai'], ['C', 'mei'], ['V', 'ii'], ['B', 'ii'], ['N', 'id'], ['M', 'id'], [',', 'med'], ['.', 'ad'], ['-', 'md'], ['⇧ Mayús', 'md', 2.5]],
    [['Ctrl', 'mi', 1.4], ['⊞', 'mi', 1.1], ['Alt', 'p', 1.1], ['espacio', 'p', 6.2], ['Alt Gr', 'p', 1.1], ['Ctrl', 'md', 1.4]]
  ];
  $$('.teclado-dedos').forEach(t => {
    const k = ([txt, d, w, base]) => `<span class="kd${base ? ' base' : ''}${base === 2 ? ' relieve' : ''}" data-d="${d}" style="flex:${w || 1};--c:${DEDOS[d][1]}">${txt}</span>`;
    t.innerHTML = `<div class="kd-teclas">${FILAS.map(f => `<div class="kd-fila">${f.map(k).join('')}</div>`).join('')}</div>` +
      `<div class="kd-leyenda">${Object.entries(DEDOS).map(([d, [n, c]]) => `<button type="button" data-d="${d}" style="--c:${c}">${n}</button>`).join('')}</div>`;
    t.addEventListener('click', e => {
      const b = e.target.closest('[data-d]'); if (!b) return;
      const d = b.dataset.d, ya = t.dataset.sel === d;
      t.dataset.sel = ya ? '' : d;
      $$('[data-d]', t).forEach(x => x.classList.toggle('on', !ya && x.dataset.d === d));
      t.classList.toggle('filtrando', !ya);
    });
  });

  /* ── 3. Medidor de contraseñas ── */
  const COMUNES = ['123456', '12345678', 'password', 'contraseña', 'qwerty', 'admin', '000000', '111111', 'abc123', 'iloveyou', 'tequiero'];
  $$('.fuerza').forEach(f => {
    f.innerHTML = `
      <div class="fz-caja"><i class="fa-solid fa-key"></i><input class="fz-in" placeholder="Escribe una contraseña de ejemplo" autocomplete="off" spellcheck="false"><button type="button" class="fz-ojo" title="Mostrar / ocultar"><i class="fa-solid fa-eye"></i></button></div>
      <div class="fz-barra"><span></span></div>
      <p class="fz-txt">Esperando…</p>
      <ul class="fz-reglas">
        <li data-r="len">Mínimo 8 caracteres</li><li data-r="may">Una MAYÚSCULA</li><li data-r="min">Una minúscula</li>
        <li data-r="num">Un número</li><li data-r="sim">Un símbolo (# $ % & * @ !)</li><li data-r="com">No es una clave común ni tu nombre</li>
      </ul>
      <p class="fz-tiempo"></p>`;
    const inp = f.querySelector('.fz-in'), barra = f.querySelector('.fz-barra span'), txt = f.querySelector('.fz-txt'), tiempo = f.querySelector('.fz-tiempo');
    aislar(inp);
    f.querySelector('.fz-ojo').addEventListener('click', () => { inp.type = inp.type === 'password' ? 'text' : 'password'; });
    inp.addEventListener('input', () => {
      const v = inp.value, low = v.toLowerCase();
      const r = { len: v.length >= 8, may: /[A-ZÑ]/.test(v), min: /[a-zñ]/.test(v), num: /\d/.test(v), sim: /[^A-Za-zÑñ0-9\s]/.test(v), com: v.length > 0 && !COMUNES.some(c => low.includes(c)) };
      $$('li', f).forEach(li => li.classList.toggle('si', r[li.dataset.r]));
      let p = Object.values(r).filter(Boolean).length + (v.length >= 12 ? 1 : 0) + (v.length >= 16 ? 1 : 0);
      if (!r.com) p = Math.min(p, 2);
      if (v.length < 6) p = Math.min(p, 1);
      const niv = [['Muy débil', '#e63946'], ['Muy débil', '#e63946'], ['Débil', '#F39200'], ['Débil', '#F39200'], ['Aceptable', '#f4c430'], ['Buena', '#95C11F'], ['Fuerte', '#6f9412'], ['Muy fuerte', '#2a9d8f'], ['Muy fuerte', '#2a9d8f']][p];
      barra.style.width = v ? Math.max(8, p / 8 * 100) + '%' : 0; barra.style.background = niv[1];
      txt.textContent = v ? niv[0] : 'Esperando…'; txt.style.color = niv[1];
      // Estimación educativa: combinaciones posibles a 10 mil millones de intentos por segundo
      const N = (r.min ? 27 : 0) + (r.may ? 27 : 0) + (r.num ? 10 : 0) + (r.sim ? 32 : 0) || 10;
      const seg = r.com ? Math.pow(N, v.length) / 1e10 : 0.001;
      const fmt = s => s < 1 ? 'menos de 1 segundo' : s < 60 ? Math.round(s) + ' segundos' : s < 3600 ? Math.round(s / 60) + ' minutos' : s < 86400 ? Math.round(s / 3600) + ' horas' : s < 31536000 ? Math.round(s / 86400) + ' días' : s < 31536000 * 1e6 ? Math.round(s / 31536000).toLocaleString('es-PE') + ' años' : 'millones de años';
      tiempo.innerHTML = v ? `<i class="fa-solid fa-user-secret"></i> Un programa “adivinador” tardaría aprox.: <b>${fmt(seg)}</b>` : '';
    });
  });

  /* ── 4. Bitácora digital en vivo ── */
  const SUBJ = ['sospechoso', 'ladrón', 'ladron', 'creo', 'parece', 'seguramente', 'mala pinta', 'raro', 'feo', 'pinta de', 'flojo', 'loco', 'borracho', 'choro', 'malandro', 'cara de'];
  $$('.bitacora-viva').forEach(b => {
    const fecha = b.dataset.fecha || '01/12/2026';
    b.innerHTML = `
      <div class="bv-form">
        <label>Hora<input name="hora" placeholder="08:30"></label>
        <label>Área<select name="area"><option>Acceso principal</option><option>Pasillo 4</option><option>Almacén</option><option>Sala de vigilancia</option><option>Cajas</option><option>Estacionamiento</option><option>Probadores</option></select></label>
        <label>Tipo<select name="tipo"><option>Ingreso</option><option>Ronda</option><option>Incidencia</option><option>Alerta</option><option>Equipos</option><option>Emergencia</option></select></label>
        <label class="ancho">Descripción objetiva<input name="desc" placeholder="Qué pasó, sin opiniones"></label>
        <label class="ancho">Acción realizada<input name="acc" placeholder="Qué hiciste y a quién comunicaste"></label>
        <label>Estado<select name="estado"><option>Atendido</option><option>Pendiente</option><option>Derivado</option><option>Cerrado</option></select></label>
        <button type="button" class="bv-btn"><i class="fa-solid fa-floppy-disk"></i> Guardar</button>
      </div>
      <p class="bv-aviso"></p>
      <table class="bv-tabla"><thead><tr><th>Fecha</th><th>Hora</th><th>Área</th><th>Tipo</th><th>Novedad</th><th>Acción realizada</th><th>Estado</th></tr></thead><tbody></tbody></table>`;
    const val = n => b.querySelector(`[name=${n}]`).value.trim(), aviso = b.querySelector('.bv-aviso');
    $$('input,select', b).forEach(aislar);
    const guardar = () => {
      const hora = val('hora'), desc = val('desc'), acc = val('acc');
      const avisa = (m, ok) => { aviso.className = 'bv-aviso ' + (ok ? 'ok' : 'mal'); aviso.innerHTML = m; };
      if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(hora)) return avisa('<i class="fa-solid fa-clock"></i> La hora debe ir en formato 24 h: <b>HH:MM</b> (ej. 15:30).');
      if (desc.length < 8) return avisa('<i class="fa-solid fa-pen"></i> Describe la novedad con más detalle.');
      if (acc.length < 5) return avisa('<i class="fa-solid fa-person-running"></i> Falta la <b>acción realizada</b>: ¿qué hiciste y a quién comunicaste?');
      const malas = SUBJ.filter(w => (desc + ' ' + acc).toLowerCase().includes(w));
      if (malas.length) return avisa(`<i class="fa-solid fa-scale-unbalanced"></i> “<b>${malas.join('”, “')}</b>” es una opinión. Escribe solo lo que viste: ropa, hora, lugar, acción.`);
      const est = val('estado');
      b.querySelector('tbody').insertAdjacentHTML('beforeend', `<tr class="nueva"><td>${fecha}</td><td>${hora}</td><td>${val('area')}</td><td>${val('tipo')}</td><td>${desc}</td><td>${acc}</td><td><span class="est est-${est.toLowerCase()}">${est}</span></td></tr>`);
      avisa('<i class="fa-solid fa-circle-check"></i> Registro guardado. El sistema confirmó el almacenamiento.', true);
      ['hora', 'desc', 'acc'].forEach(n => b.querySelector(`[name=${n}]`).value = '');
      b.querySelector('[name=hora]').focus();
    };
    b.querySelector('.bv-btn').addEventListener('click', guardar);
    b.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input')) guardar(); });
  });

  /* ── 5. Señales del correo falso: resaltar al mostrar cada pista ── */
  const marcar = () => {
    const sl = window.Reveal && Reveal.getCurrentSlide(); if (!sl) return;
    $$('[data-marca]', sl).forEach(li => $$(li.dataset.marca, sl).forEach(e => e.classList.toggle('marca-roja', li.classList.contains('visible') || !li.classList.contains('fragment') || !Reveal.getConfig().fragments)));
  };
  if (window.Reveal) ['fragmentshown', 'fragmenthidden', 'slidechanged', 'ready'].forEach(ev => Reveal.on(ev, marcar));
})();
