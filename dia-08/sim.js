/* Simuladores de computadora (Windows, Explorador, Word, navegador) con cursor paso a paso.
   Uso en el HTML:
   <div class="sim" data-tpl="win|login|pc|explorer|word|chrome"> ...capas extra... </div>
   Pasos: <li class="fragment paso" data-ir="selector" data-ver="sel, sel" data-ocultar="sel" data-add="sel:clase; sel:clase">
   Puntos para explorar: <span class="hot" data-en="selector" data-t="Título" data-d="Descripción"></span>
*/
(function () {
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  const TPL = {
    win: `
      <div class="w-fondo"></div>
      <div class="w-iconos">
        <div class="w-ico w-papelera"><i class="fa-solid fa-trash-can"></i><span>Papelera</span></div>
        <div class="w-ico w-equipo"><i class="fa-solid fa-desktop"></i><span>Este equipo</span></div>
        <div class="w-ico w-carpeta"><i class="fa-solid fa-folder"></i><span>Garita</span></div>
        <div class="w-ico w-word"><i class="fa-solid fa-file-word"></i><span>Word</span></div>
        <div class="w-ico w-chrome"><i class="fa-brands fa-chrome"></i><span>Chrome</span></div>
      </div>
      <div class="w-barra">
        <div class="w-centro">
          <span class="w-inicio"><i class="fa-brands fa-windows"></i></span>
          <span class="w-buscar"><i class="fa-solid fa-magnifying-glass"></i> Buscar</span>
          <span class="w-app w-b-explorer"><i class="fa-solid fa-folder"></i></span>
          <span class="w-app w-b-chrome"><i class="fa-brands fa-chrome"></i></span>
          <span class="w-app w-b-word"><i class="fa-solid fa-file-word"></i></span>
        </div>
        <div class="w-reloj">08:00<br>30/11/2026</div>
      </div>
      <div class="w-menu s-o">
        <div class="w-m-buscar"><i class="fa-solid fa-magnifying-glass"></i> <span class="w-m-ph">Escribe aquí para buscar</span><span class="w-m-txt tecleo s-o" style="--n:4">Word</span></div>
        <div class="w-m-titulo">Anclado</div>
        <div class="w-m-apps">
          <span class="w-m-word"><i class="fa-solid fa-file-word"></i>Word</span>
          <span class="w-m-excel"><i class="fa-solid fa-file-excel"></i>Excel</span>
          <span class="w-m-chrome"><i class="fa-brands fa-chrome"></i>Chrome</span>
          <span class="w-m-edge"><i class="fa-brands fa-edge"></i>Edge</span>
          <span class="w-m-explorer"><i class="fa-solid fa-folder"></i>Explorador</span>
          <span class="w-m-correo"><i class="fa-solid fa-envelope"></i>Correo</span>
          <span><i class="fa-solid fa-calculator"></i>Calculadora</span>
          <span><i class="fa-solid fa-gear"></i>Configuración</span>
        </div>
        <div class="w-m-pie"><span class="w-m-user"><i class="fa-solid fa-circle-user"></i> Agente01</span><span class="w-m-power"><i class="fa-solid fa-power-off"></i></span></div>
        <div class="w-power s-o">
          <span class="w-p-bloq"><i class="fa-solid fa-lock"></i> Bloquear</span>
          <span class="w-p-susp"><i class="fa-solid fa-moon"></i> Suspender</span>
          <span class="w-p-apagar"><i class="fa-solid fa-power-off"></i> Apagar</span>
          <span class="w-p-rein"><i class="fa-solid fa-rotate-right"></i> Reiniciar</span>
        </div>
      </div>
      <div class="w-resultado s-o"><i class="fa-solid fa-file-word"></i><div><b>Word</b><small>Aplicación</small></div><span class="w-abrir">Abrir</span></div>
      <div class="w-negro s-o"><div class="w-spin"></div><span>Apagando…</span></div>`,

    login: `
      <div class="w-fondo borroso"></div>
            <div class="l-caja">
        <div class="l-avatar"><i class="fa-solid fa-user"></i></div>
        <div class="l-nombre">Agente01</div>
        <div class="l-pass"><span class="l-ph">Contraseña</span><span class="l-dots tecleo s-o" style="--n:8">••••••••</span><span class="l-enter"><i class="fa-solid fa-arrow-right"></i></span></div>
        <div class="l-olvide">Olvidé mi contraseña</div>
      </div>
      <div class="l-bienv s-o"><div class="w-spin"></div><span>Bienvenido</span></div>`,

    pc: `
      <div class="pc-mesa"></div>
      <div class="pc-monitor">
        <div class="pc-pant">
          <div class="pc-logo s-o"><i class="fa-brands fa-windows"></i><div class="w-spin"></div></div>
          <div class="pc-escr s-o"><div class="w-fondo"></div><div class="pc-barra"><i class="fa-brands fa-windows"></i></div></div>
        </div>
        <div class="pc-mon-btn"><span class="pc-mon-led"></span></div>
        <div class="pc-pie"></div>
      </div>
      <div class="pc-torre">
        <div class="pc-cpu-btn"><i class="fa-solid fa-power-off"></i></div>
        <span class="pc-cpu-led"></span>
        <div class="pc-rejilla"></div>
      </div>
      <div class="pc-teclado"></div>
      <div class="pc-cable"></div>
      <div class="pc-enchufe"><i class="fa-solid fa-plug"></i></div>`,

    explorer: `
      <div class="v-barra"><span><i class="fa-solid fa-folder" style="color:#f4c430"></i> <span class="e-tit">Documentos</span></span><span class="v-ctrl"><i class="fa-solid fa-minus"></i><i class="fa-regular fa-square"></i><i class="fa-solid fa-xmark"></i></span></div>
      <div class="e-herr"><span class="e-nuevo"><i class="fa-solid fa-circle-plus"></i> Nuevo</span><i class="fa-solid fa-scissors"></i><i class="fa-regular fa-copy"></i><i class="fa-regular fa-paste"></i><i class="fa-solid fa-i-cursor"></i><i class="fa-regular fa-trash-can"></i></div>
      <div class="e-dir"><i class="fa-solid fa-arrow-left"></i><i class="fa-solid fa-arrow-up"></i><span class="e-ruta"><span>Este equipo</span> › <span class="e-ruta-doc">Documentos</span><span class="e-ruta-extra"></span></span></div>
      <div class="e-cuerpo">
        <div class="e-nav">
          <span><i class="fa-solid fa-house"></i> Inicio</span>
          <span class="e-n-escr"><i class="fa-solid fa-display" style="color:#3b82f6"></i> Escritorio</span>
          <span class="e-n-desc"><i class="fa-solid fa-download" style="color:#22a06b"></i> Descargas</span>
          <span class="e-n-doc activo"><i class="fa-solid fa-file-lines" style="color:#5b6380"></i> Documentos</span>
          <span class="e-n-img"><i class="fa-solid fa-image" style="color:#e67e22"></i> Imágenes</span>
          <span class="e-n-equipo"><i class="fa-solid fa-desktop" style="color:#28367F"></i> Este equipo</span>
          <span class="e-n-usb"><i class="fa-brands fa-usb" style="color:#5b6380"></i> USB (E:)</span>
        </div>
        <div class="e-area"><span class="e-libre"></span>
          <div class="e-item"><i class="fa-solid fa-folder"></i><span>Personal</span></div>
          <div class="e-item"><i class="fa-solid fa-folder"></i><span>Capacitación</span></div>
          <div class="e-item e-doc"><i class="fa-solid fa-file-word"></i><span>CV_Agente.docx</span></div>
          <div class="e-item e-pdf"><i class="fa-solid fa-file-pdf"></i><span>Reglamento.pdf</span></div>
          <div class="e-item e-nueva s-o"><i class="fa-solid fa-folder"></i><span class="e-nom-caja"><span class="e-nom-def">Nueva carpeta</span><span class="e-nom-new tecleo s-o" style="--n:17">AREQUIPA_TIENDA01</span></span><span class="e-nom-ok s-o">AREQUIPA_TIENDA01</span></div>
        </div>
      </div>
      <div class="e-ctx s-o">
        <span><i class="fa-solid fa-table-cells-large"></i> Ver ›</span>
        <span><i class="fa-solid fa-arrow-down-wide-short"></i> Ordenar por ›</span>
        <span><i class="fa-solid fa-rotate"></i> Actualizar</span>
        <hr>
        <span class="e-ctx-nuevo"><i class="fa-solid fa-circle-plus"></i> Nuevo ›</span>
        <hr>
        <span><i class="fa-solid fa-sliders"></i> Propiedades</span>
      </div>
      <div class="e-sub s-o">
        <span class="e-sub-carpeta"><i class="fa-solid fa-folder"></i> Carpeta</span>
        <span><i class="fa-solid fa-link"></i> Acceso directo</span>
        <span><i class="fa-solid fa-file-word" style="color:#2b579a"></i> Documento de Word</span>
        <span><i class="fa-solid fa-file-excel" style="color:#217346"></i> Hoja de Excel</span>
        <span><i class="fa-solid fa-file-lines"></i> Documento de texto</span>
      </div>`,

    word: `
      <div class="wd-tit"><span class="wd-guardar"><i class="fa-solid fa-floppy-disk"></i></span><span class="wd-nombre">Documento1 - Word</span><span class="v-ctrl"><i class="fa-solid fa-minus"></i><i class="fa-regular fa-square"></i><i class="fa-solid fa-xmark"></i></span></div>
      <div class="wd-tabs"><span class="wd-t-archivo">Archivo</span><span class="wd-t-inicio activa">Inicio</span><span class="wd-t-insertar">Insertar</span><span class="wd-t-diseno">Diseño</span><span class="wd-t-dispo">Disposición</span><span class="wd-t-ref">Referencias</span><span class="wd-t-revisar">Revisar</span><span class="wd-t-vista">Vista</span></div>
      <div class="wd-cinta">
        <div class="wd-r wd-r-inicio">
          <div class="wd-g"><div class="wd-btns"><span class="wd-pegar"><i class="fa-regular fa-paste"></i><small>Pegar</small></span></div><small>Portapapeles</small></div>
          <div class="wd-g"><div class="wd-btns col"><div><span class="wd-fuente">Calibri</span><span class="wd-tam">11</span></div><div><b class="wd-b">N</b><i class="wd-i">K</i><u class="wd-u">S</u><span class="wd-color">A</span></div></div><small>Fuente</small></div>
          <div class="wd-g"><div class="wd-btns col"><div><i class="fa-solid fa-list-ul"></i><i class="fa-solid fa-list-ol"></i></div><div><i class="fa-solid fa-align-left wd-al-izq"></i><i class="fa-solid fa-align-center wd-al-cen"></i><i class="fa-solid fa-align-right"></i><i class="fa-solid fa-align-justify wd-al-just"></i><i class="fa-solid fa-fill-drip wd-somb"></i><i class="fa-regular fa-square wd-bordes"></i></div></div><small>Párrafo</small></div>
          <div class="wd-g"><div class="wd-btns"><span class="wd-estilo">Normal</span><span class="wd-estilo">Título 1</span><span class="wd-estilo">Título 2</span></div><small>Estilos</small></div>
        </div>
        <div class="wd-r wd-r-insertar s-o">
          <div class="wd-g"><div class="wd-btns"><span class="wd-tabla"><i class="fa-solid fa-table"></i><small>Tabla</small></span></div><small>Tablas</small></div>
          <div class="wd-g"><div class="wd-btns"><span><i class="fa-regular fa-image"></i><small>Imágenes</small></span><span><i class="fa-solid fa-shapes"></i><small>Formas</small></span></div><small>Ilustraciones</small></div>
          <div class="wd-g"><div class="wd-btns"><span class="wd-encab"><i class="fa-solid fa-heading"></i><small>Encabezado</small></span><span><i class="fa-solid fa-hashtag"></i><small>N.º de página</small></span></div><small>Encabezado y pie</small></div>
        </div>
        <div class="wd-r wd-r-dispo s-o">
          <div class="wd-g"><div class="wd-btns"><span class="wd-margenes"><i class="fa-solid fa-border-none"></i><small>Márgenes</small></span><span class="wd-orient"><i class="fa-solid fa-rotate"></i><small>Orientación</small></span><span><i class="fa-regular fa-file"></i><small>Tamaño</small></span></div><small>Configurar página</small></div>
          <div class="wd-g"><div class="wd-btns col"><div><small>Sangría</small> 0 cm</div><div><small>Espaciado</small> 6 pto</div></div><small>Párrafo</small></div>
        </div>
      </div>
      <div class="wd-zona"><div class="wd-pagina"></div></div>
      <div class="wd-estado"><span>Página 1 de 1</span><span class="wd-palabras">0 palabras</span><span>Español (Perú)</span><span class="wd-zoom">— ● — 100 %</span></div>`,

    chrome: `
      <div class="c-tabs"><span class="c-tab"><i class="fa-brands fa-chrome"></i> <span class="c-tab-t">Nueva pestaña</span> ✕</span><span class="c-mas">+</span><span class="v-ctrl"><i class="fa-solid fa-minus"></i><i class="fa-regular fa-square"></i><i class="fa-solid fa-xmark"></i></span></div>
      <div class="c-barra"><i class="fa-solid fa-arrow-left"></i><i class="fa-solid fa-arrow-right"></i><i class="fa-solid fa-rotate-right"></i>
        <div class="c-dir"><span class="c-candado s-o"><i class="fa-solid fa-lock"></i></span><span class="c-ph">Busca con Google o escribe una URL</span><span class="c-url tecleo s-o" style="--n:18">consulta ruc sunat</span><span class="c-url2 s-o">e-consultaruc.sunat.gob.pe</span></div>
        <i class="fa-regular fa-star"></i><i class="fa-solid fa-ellipsis-vertical"></i></div>
      <div class="c-pag">
        <div class="c-inicio"><div class="c-logo"><b style="color:#4285f4">G</b><b style="color:#ea4335">o</b><b style="color:#fbbc05">o</b><b style="color:#4285f4">g</b><b style="color:#34a853">l</b><b style="color:#ea4335">e</b></div><div class="c-caja"><i class="fa-solid fa-magnifying-glass"></i> Buscar en Google</div></div>
        <div class="c-result s-o">
          <div class="c-r c-r1"><small><i class="fa-solid fa-lock"></i> e-consultaruc.sunat.gob.pe</small><b>SUNAT · Consulta RUC</b><p>Consulta de datos de contribuyentes con número de RUC, DNI o nombre…</p></div>
          <div class="c-r c-r2"><small><i class="fa-solid fa-triangle-exclamation"></i> consulta-ruc-gratis.xyz</small><b>Consulta RUC GRATIS al instante ¡Descarga aquí!</b><p>Descarga nuestra app para consultar RUC y ganar premios…</p></div>
          <div class="c-r"><small>www.gob.pe</small><b>Consultar RUC · Plataforma del Estado Peruano</b><p>Orientación oficial sobre el registro de contribuyentes…</p></div>
        </div>
        <div class="c-oficial s-o"><div class="c-of-top">SUNAT · Consulta RUC</div><div class="c-of-body"><label>Búsqueda por</label><div class="c-of-tabs"><span class="on">RUC</span><span>DNI</span><span>Nombre</span></div><div class="c-of-input">20100000001</div><span class="c-of-btn">Buscar</span></div></div>
      </div>`
  };

  // Plantillas
  $$('.sim[data-tpl]').forEach(s => {
    const extra = Array.from(s.childNodes);
    s.innerHTML = TPL[s.dataset.tpl] || '';
    s.classList.add('sim-' + s.dataset.tpl);
    const pag = s.querySelector('.wd-pagina');
    extra.forEach(n => {
      if (pag && n.nodeType === 1 && n.classList.contains('wd-contenido')) pag.appendChild(n);
      else s.appendChild(n);
    });
    if (!s.querySelector('.cursor')) s.insertAdjacentHTML('beforeend', '<div class="cursor"><svg viewBox="0 0 24 24"><path d="M3 2l7 19 2.6-7.6L20 11z" fill="#fff" stroke="#111" stroke-width="1.6" stroke-linejoin="round"/></svg></div>');
  });

  // Posición de un elemento dentro del simulador (en px sin escalar)
  function centro(el, sim) {
    const k = (window.Reveal && Reveal.getScale && Reveal.getScale()) || 1;
    const a = el.getBoundingClientRect(), b = sim.getBoundingClientRect();
    return { x: (a.left - b.left + a.width / 2) / k, y: (a.top - b.top + a.height / 2) / k, l: (a.left - b.left) / k, t: (a.top - b.top) / k };
  }
  const lista = s => (s || '').split(',').map(x => x.trim()).filter(Boolean);

  // Recalcula el estado del simulador según los pasos visibles
  function aplicar(slide) {
    const pasos = $$('.paso', slide);
    if (!pasos.length) return;
    const sims = $$('.sim', slide);
    const simDe = p => (p.dataset.sim ? slide.querySelector(p.dataset.sim) : sims[0]);
    // reiniciar
    pasos.forEach(p => {
      const sim = simDe(p); if (!sim) return;
      lista(p.dataset.ver).concat(lista(p.dataset.ocultar)).forEach(q => $$(q, sim).forEach(e => e.classList.remove('vis', 'esc')));
      (p.dataset.add || '').split(';').map(x => x.trim()).filter(Boolean).forEach(par => { const [q, c] = par.split(':'); $$(q.trim(), sim).forEach(e => e.classList.remove(c.trim())); });
      p.classList.remove('actual');
    });
    $$('.resalta', slide).forEach(e => e.classList.remove('resalta'));
    const visibles = pasos.filter(p => !p.classList.contains('fragment') || p.classList.contains('visible'));
    visibles.forEach(p => {
      const sim = simDe(p); if (!sim) return;
      lista(p.dataset.ver).forEach(q => $$(q, sim).forEach(e => { e.classList.add('vis'); e.classList.remove('esc'); }));
      lista(p.dataset.ocultar).forEach(q => $$(q, sim).forEach(e => { e.classList.add('esc'); e.classList.remove('vis'); }));
      (p.dataset.add || '').split(';').map(x => x.trim()).filter(Boolean).forEach(par => { const [q, c] = par.split(':'); $$(q.trim(), sim).forEach(e => e.classList.add(c.trim())); });
    });
    // cursor: va al objetivo del último paso visible de cada simulador
    sims.forEach(sim => {
      const cur = sim.querySelector('.cursor'); if (!cur) return;
      const propios = visibles.filter(p => simDe(p) === sim && p.dataset.ir);
      const ult = propios[propios.length - 1];
      if (!ult) { cur.style.left = '92%'; cur.style.top = '88%'; return; }
      const obj = sim.querySelector(ult.dataset.ir); if (!obj) return;
      requestAnimationFrame(() => {
        const c = centro(obj, sim);
        cur.style.left = c.x + 'px'; cur.style.top = c.y + 'px';
        obj.classList.add('resalta');
        cur.classList.remove('clic'); void cur.offsetWidth;
        setTimeout(() => cur.classList.add('clic'), 650);
      });
    });
    const ult = visibles[visibles.length - 1]; if (ult) ult.classList.add('actual');
  }

  // Puntos para explorar (hotspots)
  function ubicarHots(slide) {
    $$('.hot[data-en]', slide).forEach((h, i) => {
      const sim = h.closest('.sim'); const obj = sim && sim.querySelector(h.dataset.en);
      if (!obj) return;
      const c = centro(obj, sim);
      h.style.left = (c.x + (+h.dataset.dx || 0)) + 'px'; h.style.top = (c.y + (+h.dataset.dy || 0)) + 'px';
      if (!h.textContent) h.textContent = i + 1;
    });
  }
  $$('.hot').forEach(h => h.addEventListener('click', e => {
    e.stopPropagation();
    const slide = h.closest('section'), info = slide.querySelector('.sim-info');
    $$('.hot.activo', slide).forEach(x => { x.classList.remove('activo'); x.classList.add('visto'); });
    h.classList.add('activo');
    $$('.resalta', slide).forEach(x => x.classList.remove('resalta'));
    const sim = h.closest('.sim'); const obj = sim && sim.querySelector(h.dataset.en); if (obj) obj.classList.add('resalta');
    if (info) {
      info.classList.remove('anim'); void info.offsetWidth; info.classList.add('anim');
      info.innerHTML = `<span class="tipo">${h.textContent}</span><h4>${h.dataset.t}</h4><p>${h.dataset.d}</p>`;
    }
  }));

  // Teclado interactivo
  const ZONAS = {
    fn: ['Teclas de función (F1–F12)', 'Atajos especiales: F1 abre la ayuda, F5 actualiza una página, F2 cambia el nombre de un archivo.', '#7b2cbf'],
    alfa: ['Teclado alfanumérico', 'Letras, números de la fila superior y signos. Aquí escribirás nombres, placas y observaciones.', '#28367F'],
    esp: ['Teclas especiales', 'Enter (aceptar / nueva línea), Retroceso (borra a la izquierda), Tab (siguiente casilla), Mayús (mayúsculas), Ctrl y Alt (atajos), Esc (cancelar).', '#F39200'],
    win: ['Tecla Windows', 'Abre el menú Inicio. Con L (Windows + L) bloquea la pantalla al levantarte del puesto.', '#2a9d8f'],
    esp2: ['Barra espaciadora', 'Separa las palabras. Es la tecla más grande y se pulsa con el pulgar.', '#5b6380'],
    nav: ['Teclas de navegación', 'Flechas, Inicio, Fin, Re Pág y Av Pág: mueven el cursor sin usar el mouse. Supr borra a la derecha.', '#e63946'],
    num: ['Teclado numérico', 'Ideal para digitar rápido números de DNI, horas y cantidades. Activa Bloq Num si no responde.', '#6f9412']
  };
  const FILAS = [
    [['Esc', 'esp'], ['F1', 'fn'], ['F2', 'fn'], ['F3', 'fn'], ['F4', 'fn'], ['F5', 'fn'], ['F6', 'fn'], ['F7', 'fn'], ['F8', 'fn'], ['F9', 'fn'], ['F10', 'fn'], ['F11', 'fn'], ['F12', 'fn']],
    [['|', 'alfa'], ['1', 'alfa'], ['2', 'alfa'], ['3', 'alfa'], ['4', 'alfa'], ['5', 'alfa'], ['6', 'alfa'], ['7', 'alfa'], ['8', 'alfa'], ['9', 'alfa'], ['0', 'alfa'], ['?', 'alfa'], ['¿', 'alfa'], ['⌫ Retroceso', 'esp', 2]],
    [['Tab ⇥', 'esp', 1.5], ['Q', 'alfa'], ['W', 'alfa'], ['E', 'alfa'], ['R', 'alfa'], ['T', 'alfa'], ['Y', 'alfa'], ['U', 'alfa'], ['I', 'alfa'], ['O', 'alfa'], ['P', 'alfa'], ['´', 'alfa'], ['+', 'alfa'], ['Enter ↵', 'esp', 1.5]],
    [['Bloq Mayús', 'esp', 1.8], ['A', 'alfa'], ['S', 'alfa'], ['D', 'alfa'], ['F', 'alfa'], ['G', 'alfa'], ['H', 'alfa'], ['J', 'alfa'], ['K', 'alfa'], ['L', 'alfa'], ['Ñ', 'alfa'], ['{', 'alfa'], ['}', 'alfa'], ['', 'esp', 1.2]],
    [['⇧ Mayús', 'esp', 1.3], ['<', 'alfa'], ['Z', 'alfa'], ['X', 'alfa'], ['C', 'alfa'], ['V', 'alfa'], ['B', 'alfa'], ['N', 'alfa'], ['M', 'alfa'], [',', 'alfa'], ['.', 'alfa'], ['-', 'alfa'], ['⇧ Mayús', 'esp', 2.7]],
    [['Ctrl', 'esp', 1.4], ['⊞', 'win', 1.2], ['Alt', 'esp', 1.2], ['', 'esp2', 6.4], ['Alt Gr', 'esp', 1.2], ['Ctrl', 'esp', 1.4], ['←', 'nav'], ['↑↓', 'nav'], ['→', 'nav']]
  ];
  const NUM = [['Bloq Num', 'num'], ['/', 'num'], ['*', 'num'], ['-', 'num'], ['7', 'num'], ['8', 'num'], ['9', 'num'], ['+', 'num'], ['4', 'num'], ['5', 'num'], ['6', 'num'], ['', 'num'], ['1', 'num'], ['2', 'num'], ['3', 'num'], ['↵', 'num'], ['0', 'num'], ['', 'num'], ['.', 'num'], ['', 'num']];
  const NAV = [['Insert', 'nav'], ['Inicio', 'nav'], ['Re Pág', 'nav'], ['Supr', 'nav'], ['Fin', 'nav'], ['Av Pág', 'nav']];
  $$('.teclado-sim').forEach(t => {
    const k = ([txt, z, w]) => `<span class="k z-${z}" data-z="${z}" style="flex:${w || 1}">${txt}</span>`;
    t.innerHTML = `<div class="kb-main">${FILAS.map(f => `<div class="kb-fila">${f.map(k).join('')}</div>`).join('')}</div>` +
      `<div class="kb-nav">${NAV.map(k).join('')}</div><div class="kb-num">${NUM.map(k).join('')}</div>`;
    const info = t.closest('section').querySelector('.sim-info');
    t.addEventListener('click', e => {
      const key = e.target.closest('.k'); if (!key) return;
      const z = key.dataset.z, [tt, d, c] = ZONAS[z];
      t.dataset.zona = z;
      $$('.k', t).forEach(x => x.classList.toggle('on', x.dataset.z === z));
      if (info) { info.classList.remove('anim'); void info.offsetWidth; info.classList.add('anim'); info.innerHTML = `<span class="tipo" style="background:${c}">Zona</span><h4>${tt}</h4><p>${d}</p>`; }
    });
  });

  // Registro vivo con validación
  const REGLAS = {
    fecha: [/^\d{2}\/\d{2}\/\d{4}$/, 'DD/MM/AAAA'],
    hora: [/^([01]\d|2[0-3]):[0-5]\d$/, 'HH:MM (24 h)'],
    placa: [/^[A-Z][A-Z0-9]{2}-\d{3}$/, 'ABC-123'],
    dni: [/^\d{8}$/, '8 dígitos'],
    texto: [/\S{2,}/, 'obligatorio']
  };
  $$('.registro-vivo').forEach(r => {
    const tb = r.querySelector('tbody');
    const cols = $$('thead th', r).map(th => th.dataset.v || '');
    const fila = n => `<tr><td>${n}</td>${cols.slice(1).map(v => `<td><input data-v="${v}" placeholder="${(REGLAS[v] || ['', ''])[1]}"></td>`).join('')}</tr>`;
    const agregar = () => tb.insertAdjacentHTML('beforeend', fila(tb.rows.length + 1));
    agregar();
    r.addEventListener('input', e => {
      const i = e.target.closest('input'); if (!i) return;
      if (i.dataset.v === 'placa') i.value = i.value.toUpperCase();
      const re = (REGLAS[i.dataset.v] || [/.*/])[0];
      i.classList.toggle('ok', i.value !== '' && re.test(i.value.trim()));
      i.classList.toggle('mal', i.value !== '' && !re.test(i.value.trim()));
    });
    r.addEventListener('keydown', e => {
      const i = e.target.closest('input'); if (!i) return;
      e.stopPropagation();
      if (e.key === 'Enter') { const tr = i.closest('tr'); if (tr === tb.lastElementChild) agregar(); tb.lastElementChild.querySelector('input').focus(); }
    });
    const b = r.parentElement.querySelector('.reg-mas');
    if (b) b.addEventListener('click', () => { agregar(); tb.lastElementChild.querySelector('input').focus(); });
  });

  // Cuadrícula de 'Insertar tabla'
  $$('.wd-grid').forEach(g => {
    const c = +g.dataset.c || 10, f = +g.dataset.f || 8, [sc, sf] = (g.dataset.sel || '6x6').split('x').map(Number);
    let h = '';
    for (let y = 1; y <= f; y++) for (let x = 1; x <= c; x++) h += `<i class="${x <= sc && y <= sf ? 's' : ''}${x === sc && y === sf ? ' g-obj' : ''}"></i>`;
    g.innerHTML = h;
  });

  if (window.Reveal) {
    const todo = s => { ubicarHots(s); aplicar(s); };
    Reveal.on('ready', e => setTimeout(() => todo(e.currentSlide), 300));
    Reveal.on('slidechanged', e => setTimeout(() => todo(e.currentSlide), 50));
    Reveal.on('fragmentshown', () => aplicar(Reveal.getCurrentSlide()));
    Reveal.on('fragmenthidden', () => aplicar(Reveal.getCurrentSlide()));
    Reveal.on('resize', () => todo(Reveal.getCurrentSlide()));
  }
})();
