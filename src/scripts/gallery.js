/* Página de trabajos: filtros por tema + visor con ficha y "Quiero algo así". */
const grid = document.getElementById('grid');
if (grid) {
  const items = [...grid.querySelectorAll('button')];
  const lb = document.getElementById('lb');
  let shown = items, cur = 0, lastFocus = null;
  function filter(t) {
    document.querySelectorAll('#filters button').forEach((b) => b.classList.toggle('on', b.dataset.t === t));
    shown = items.filter((b) => t === 'todos' || b.dataset.themes.split(' ').includes(t));
    items.forEach((b) => { b.hidden = !shown.includes(b); });
  }
  document.getElementById('filters').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { filter(b.dataset.t); history.replaceState(null, '', b.dataset.t === 'todos' ? location.pathname : `#${b.dataset.t}`); } });
  function show(i) {
    cur = (i + shown.length) % shown.length; const b = shown[cur];
    document.getElementById('lb-img').src = b.dataset.big; document.getElementById('lb-img').alt = b.querySelector('img').alt;
    document.getElementById('lb-t').textContent = b.dataset.title; document.getElementById('lb-z').textContent = b.dataset.zone;
    document.getElementById('lb-th').textContent = b.dataset.themeNames; document.getElementById('lb-n').textContent = `${cur + 1} de ${shown.length}`;
  }
  function open(b) { lastFocus = b; show(shown.indexOf(b)); lb.classList.add('on'); document.body.style.overflow = 'hidden'; lb.querySelector('.x').focus(); }
  function close() { lb.classList.remove('on'); document.body.style.overflow = ''; lastFocus?.focus(); }
  grid.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) open(b); });
  lb.addEventListener('click', (e) => {
    const c = e.target.closest('[data-lb]'); if (!c) { if (e.target === lb || e.target.classList.contains('pic')) close(); return; }
    if (c.dataset.lb === 'close') close(); else show(cur + +c.dataset.lb);
  });
  document.addEventListener('keydown', (e) => {
    if (!lb.classList.contains('on')) return;
    if (e.key === 'Tab') { // el foco se queda dentro del visor
      const f = [...lb.querySelectorAll('a[href], button')]; const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && (i === -1 || i === f.length - 1)) { e.preventDefault(); f[0].focus(); }
    }
    if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') show(cur + 1); if (e.key === 'ArrowLeft') show(cur - 1); });
  let x0 = null; lb.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1)); x0 = null; });
  document.getElementById('lb-want').addEventListener('click', () => {
    const b = shown[cur];
    try { sessionStorage.setItem('tezy-ref', JSON.stringify({ file: b.id, title: b.dataset.title, src: b.querySelector('img').currentSrc || b.querySelector('img').src })); } catch (e) { /* sin almacenamiento */ }
  });
  // Abrir con #tema o #número desde la home
  const h = decodeURIComponent(location.hash.slice(1));
  if (h && document.querySelector(`#filters [data-t="${CSS.escape(h)}"]`)) filter(h);
  else if (h && document.getElementById(h)) { filter('todos'); setTimeout(() => open(document.getElementById(h)), 50); }
}
