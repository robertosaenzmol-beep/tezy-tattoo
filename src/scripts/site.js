import { HOURS } from '../data/site.js';
import './chat.js';
import './gallery.js';

/* Cabecera: línea inferior al hacer scroll */
const hdr = document.getElementById('hdr');
const onScroll = () => hdr && hdr.classList.toggle('scrolled', scrollY > 8);
addEventListener('scroll', onScroll, { passive: true }); onScroll();

/* "Abierto ahora", calculado con el horario del estudio (hora de Madrid) */
(function openStatus() {
  const els = document.querySelectorAll('[data-open-status]'); if (!els.length) return;
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
  const get = (t) => parts.find((p) => p.type === t).value;
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
  const now = +get('hour') + +get('minute') / 60;
  const fmt = (h) => `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`;
  const DAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  let text, open = false;
  const today = HOURS[day] || [];
  const slot = today.find(([a, b]) => now >= a && now < b);
  if (slot) { open = true; text = `Abierto ahora · cierra a las ${fmt(slot[1])}`; }
  else {
    const later = today.find(([a]) => a > now);
    if (later) text = `Cerrado · abre hoy a las ${fmt(later[0])}`;
    else { for (let k = 1; k <= 7; k++) { const d = (day + k) % 7; if ((HOURS[d] || []).length) { text = `Cerrado · abre ${k === 1 ? 'mañana' : 'el ' + DAYS[d]} a las ${fmt(HOURS[d][0][0])}`; break; } } }
  }
  els.forEach((el) => { el.innerHTML = `<span class="dot ${open ? '' : 'off'}"></span> ${text}`; });
})();

/* Mapa: se carga solo cuando el visitante lo pide */
const map = document.getElementById('map');
const btn = document.querySelector('[data-load-map]');
if (map && btn) btn.addEventListener('click', () => {
  if (!map.dataset.embed) { window.open(btn.nextElementSibling.href, '_blank', 'noopener'); return; }
  const f = document.createElement('iframe'); f.src = map.dataset.embed; f.title = 'Mapa de Tezy Tattoo'; f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade';
  map.innerHTML = ''; map.append(f);
});

/* Ojos del chimpancé: el iris conserva su color sobre la foto en blanco y negro.
   Las coordenadas (0–1) van en data-eyes; la foto usa object-fit: cover y posición 50% 30%. */
(function heroEyes() {
  const fig = document.getElementById('hero-ph'); if (!fig) return;
  const img = fig.querySelector('img.base');
  const E = fig.dataset.eyes.split(' ').map((p) => p.split(',').map(Number));
  const place = () => {
    if (!img.naturalWidth) return;
    const fw = fig.clientWidth, fh = fig.clientHeight, s = Math.max(fw / img.naturalWidth, fh / img.naturalHeight);
    const [px, py] = getComputedStyle(img).objectPosition.split(' ').map((v) => parseFloat(v) / 100);
    const dw = img.naturalWidth * s, dh = img.naturalHeight * s, ox = (fw - dw) * px, oy = (fh - dh) * py;
    E.forEach(([x, y], i) => { fig.style.setProperty(`--e${i + 1}x`, `${ox + x * dw}px`); fig.style.setProperty(`--e${i + 1}y`, `${oy + y * dh}px`); });
    fig.style.setProperty('--er', `${0.05 * dw}px`);
    fig.classList.add('eyes-on');
  };
  if (img.complete) place(); else img.addEventListener('load', place);
  addEventListener('resize', place);
})();

/* Aparición suave de secciones al hacer scroll */
(function reveal() {
  const els = document.querySelectorAll('.rv'); if (!els.length) return;
  if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return; }
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12 });
  els.forEach((e) => io.observe(e));
})();

/* Línea de metro: marca la sección por la que vas */
(function metro() {
  const ol = document.getElementById('metro'); if (!ol) return;
  const lis = [...ol.children];
  const secs = lis.map((li) => document.querySelector(li.querySelector('a').getAttribute('href')));
  const tick = () => {
    const mid = innerHeight * 0.45; let idx = -1;
    secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < mid) idx = i; });
    ol.style.setProperty('--p', `${idx <= 0 ? 4 : (idx / (lis.length - 1)) * 100}%`);
    lis.forEach((li, i) => { li.classList.toggle('on', i <= idx); li.classList.toggle('cur', i === Math.max(0, idx)); });
  };
  addEventListener('scroll', tick, { passive: true }); addEventListener('resize', tick); tick();
})();

/* Menú: marca la sección en la que estás y menú móvil a pantalla completa */
(function nav() {
  const links = [...document.querySelectorAll('.mainnav a[data-spy]')];
  const targets = links.map((a) => [a, document.getElementById(a.dataset.spy === 'trabajos' ? 'trabajos' : a.dataset.spy)]).filter(([, s]) => s);
  if (targets.length && location.pathname === '/' || location.pathname.endsWith('/index.html')) {
    const spy = () => {
      let cur = null; const mid = innerHeight * 0.35;
      targets.forEach(([a, s]) => { const r = s.getBoundingClientRect(); if (r.top < mid && r.bottom > mid) cur = a; });
      links.forEach((a) => a.classList.toggle('on', a === cur));
    };
    addEventListener('scroll', spy, { passive: true }); spy();
  }
  const btn = document.querySelector('.menu-btn'), panel = document.getElementById('mnav');
  if (!btn || !panel) return;
  const set = (open) => { panel.hidden = !open; btn.setAttribute('aria-expanded', open); btn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú'); document.body.style.overflow = open ? 'hidden' : ''; };
  btn.addEventListener('click', () => set(panel.hidden));
  panel.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) set(false); });
})();

/* Chat de presupuesto: se abre a pantalla completa en cuanto el visitante interactúa */
(function chatFull() {
  const chat = document.getElementById('chat'); if (!chat || chat.classList.contains('bot')) return;
  const ph = document.createElement('div'); // reserva el hueco para que la página no salte
  let opener = null; // botón que abrió el chat: recibe el foco al cerrarlo
  const open = () => {
    if (chat.classList.contains('full')) return;
    if (!chat.contains(document.activeElement)) opener = document.activeElement;
    ph.style.height = `${chat.offsetHeight}px`; chat.before(ph);
    chat.classList.add('full'); document.body.classList.add('chat-open'); chat.closest('.phone')?.classList.add('used');
    chat.setAttribute('role', 'dialog'); chat.setAttribute('aria-modal', 'true'); chat.setAttribute('aria-label', 'Presupuesto');
  };
  const close = () => {
    if (!chat.classList.contains('full')) return;
    chat.classList.remove('full'); document.body.classList.remove('chat-open'); ph.remove();
    chat.removeAttribute('role'); chat.removeAttribute('aria-modal');
    if (opener && opener !== document.body && opener.isConnected) opener.focus({ preventScroll: true });
    chat.scrollIntoView({ block: 'center' });
    opener = null;
  };
  // Foco al abrir: la primera respuesta o, si el bot aún escribe, el botón de cerrar
  const focusIn = () => (chat.querySelector('#chat-msgs .fopt, #chat-msgs .field, #chat-comp .fnext') || chat.querySelector('.chat-min')).focus({ preventScroll: true });
  chat.addEventListener('click', (e) => { if (!e.target.closest('.chat-min')) open(); }); // después de que el chat procese el clic
  chat.addEventListener('focusin', (e) => { if (!e.target.closest('.chat-min') && e.target.matches('textarea,input')) open(); });
  chat.querySelector('.chat-min').addEventListener('click', close);
  // Botones «Cuéntanos tu idea» / «Presupuesto» / «Tatúate con…»: abren el chat aquí mismo, sin salir de la web
  document.querySelectorAll('[data-open-chat], [data-artist]').forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); open(); focusIn(); }));
  addEventListener('keydown', (e) => {
    if (!chat.classList.contains('full')) return;
    if (e.key === 'Escape') return close();
    if (e.key !== 'Tab') return;
    // El foco no se escapa a la página que queda detrás
    const f = [...chat.querySelectorAll('button, a[href], input, textarea, [tabindex="0"]')].filter((x) => x.offsetParent !== null && !x.disabled);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (!chat.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
    else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  // Llega desde «Quiero algo así» o desde «Pide presupuesto» en otra página: el chat se abre directamente
  if (chat.dataset.autoOpen || location.hash === '#presupuesto') {
    open();
    history.replaceState(null, '', location.pathname + location.search);
  }
})();

/* Teclado del móvil: el chat a pantalla completa ocupa solo la parte visible, sin quedar tapado */
(function keyboardFit() {
  const vv = window.visualViewport; if (!vv) return;
  const root = document.documentElement, msgs = document.getElementById('chat-msgs');
  let h = 0;
  const fit = () => {
    root.style.setProperty('--vvh', `${vv.height}px`); root.style.setProperty('--vvt', `${vv.offsetTop}px`);
    if (msgs && vv.height < h) msgs.scrollTop = msgs.scrollHeight; // al abrirse el teclado, se ve el último mensaje
    h = vv.height;
  };
  vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); fit();
})();

/* Carrusel de reseñas: avanza solo, se pausa al pasar el ratón o tocarlo, y respeta «reducir movimiento» */
(function reviews() {
  const car = document.getElementById('rcar'); if (!car) return;
  const track = document.getElementById('rtrack'), slides = track.children, dots = [...car.querySelectorAll('.rdots button')];
  const n = slides.length; let i = 0, timer = null;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const go = (k) => {
    i = (k + n) % n; track.style.transform = `translateX(${-100 * i}%)`;
    dots.forEach((d, j) => d.setAttribute('aria-selected', j === i));
    [...slides].forEach((s, j) => s.setAttribute('aria-hidden', j !== i));
  };
  const play = () => { if (still || n < 2) return; stop(); timer = setInterval(() => go(i + 1), 6000); };
  const stop = () => { clearInterval(timer); timer = null; };
  car.querySelectorAll('.rnav').forEach((b) => b.addEventListener('click', () => { go(i + Number(b.dataset.dir)); play(); }));
  dots.forEach((d) => d.addEventListener('click', () => { go(Number(d.dataset.i)); play(); }));
  car.addEventListener('mouseenter', stop); car.addEventListener('mouseleave', play);
  car.addEventListener('focusin', stop); car.addEventListener('focusout', play);
  let x0 = null;
  track.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; stop(); }, { passive: true });
  track.addEventListener('touchend', (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1)); x0 = null; play(); });
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : play()));
  go(0); play();
})();
