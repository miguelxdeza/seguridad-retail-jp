/* Día 8 · interacciones propias: figura del mouse y práctica de clics */
(function () {
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  // Figura del mouse: al hacer clic en una parte se ilumina
  $$('.mouse-fig').forEach(m => m.addEventListener('click', e => {
    const p = e.target.closest('[data-a]'); if (!p) return;
    $$('[data-a]', m).forEach(x => x.classList.toggle('on', x === p));
  }));

  // Práctica: clic, doble clic y clic derecho
  $$('.practica-mouse').forEach(zona => {
    const slide = zona.closest('section'), n = slide.querySelector('.pm-n');
    const logra = r => { if (r.classList.contains('logrado')) return; r.classList.add('logrado'); n.textContent = $$('.pm-reto.logrado', zona).length; if (window.confetti) confetti({ particleCount: 60, spread: 60, origin: { y: .7 } }); };
    const [c, d, der] = ['clic', 'doble', 'derecho'].map(k => zona.querySelector(`[data-r="${k}"]`));
    c.addEventListener('click', e => { e.stopPropagation(); logra(c); });
    d.addEventListener('dblclick', e => { e.stopPropagation(); d.querySelector('i').className = 'fa-solid fa-folder-open'; logra(d); });
    der.addEventListener('contextmenu', e => { e.preventDefault(); e.stopPropagation(); der.classList.add('menu'); logra(der); });
  });
})();
