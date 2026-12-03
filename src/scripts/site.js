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
