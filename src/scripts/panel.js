import { USERS as DEMO_USERS, STAGES, ORIGINS, CLIENTS } from '../data/demo.js';
import { ARTISTS } from '../data/site.js';
import { DB_ENABLED } from '../lib/db.js';

// LIVE: datos reales de Firebase (login de verdad). Si no, demo con datos de ejemplo en memoria.
const LIVE = DB_ENABLED;
const USERS = LIVE
  ? [...ARTISTS.map((a) => ({ id: a.id, name: a.name, role: 'artist' })), { id: 'admin', name: 'Estudio', role: 'admin' }]
  : DEMO_USERS;
const NOBODY = { id: null, name: 'Sin asignar', role: 'artist' };

/* ---------- Utilidades ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const VIEWS = [
  ['resumen', 'Resumen', 'Inicio'], ['solicitudes', 'Solicitudes', 'Bandeja'], ['presupuestos', 'Presupuestos', 'Precios'],
  ['agenda', 'Agenda', 'Agenda'], ['clientes', 'Clientes', 'Clientes'], ['recordatorios', 'Recordatorios', 'Avisos'],
];
const COLOR = { a1: 'var(--c-a1)', a2: 'var(--c-a2)', a3: 'var(--c-a3)' };
const col = (id) => COLOR[id] || 'var(--line, #555)';
const ICON = {
  resumen: '<path d="M3 13h8V3H3zM13 21h8V11h-8zM3 21h8v-6H3zM13 3v6h8V3z"/>',
  solicitudes: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.7 4H7.3a2 2 0 0 0-1.8 1.1z"/>',
  presupuestos: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  agenda: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  clientes: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
  recordatorios: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
};
const icon = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;

const userById = (id) => USERS.find((u) => u.id === id) || NOBODY;
const first = (n) => n.split(' ')[0];
const hiFrom = (c) => (c.artist ? `Soy ${userById(c.artist).name}, de Tezy Tattoo.` : 'Te escribimos de Tezy Tattoo.');
const initials = (n) => n.split(' ').map((p) => p[0]).slice(0, 2).join('');
const stageOf = (id) => STAGES.find((s) => s.id === id);
const stageIdx = (id) => STAGES.findIndex((s) => s.id === id);

/* ---------- Fechas (todo relativo a hoy) ---------- */
const NOW = new Date();
const MONDAY = (() => { const d = new Date(NOW); const k = (d.getDay() + 6) % 7; d.setDate(d.getDate() - k); d.setHours(0, 0, 0, 0); return d; })();
const TODAY_IDX = Math.floor((new Date(NOW).setHours(0, 0, 0, 0) - MONDAY) / 864e5);
const dayDate = (d) => { const x = new Date(MONDAY); x.setDate(x.getDate() + d); return x; };
const apptDate = (a) => { const x = dayDate(a.d); x.setHours(a.hour, 0, 0, 0); return x; };
const fDay = (dt) => dt.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' });
const fLong = (dt) => dt.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
const fHour = (h) => `${String(h).padStart(2, '0')}:00`;
const ago = (h) => { if (h < 1) return 'hace un momento'; if (h < 24) return `hace ${h} h`; const d = Math.round(h / 24); return d === 1 ? 'ayer' : `hace ${d} días`; };

/* ---------- Estado (en memoria: se reinicia al recargar) ---------- */
const state = {
  user: null,
  clients: LIVE ? [] : CLIENTS.map((c) => ({ ...c, quote: c.quote ? { ...c.quote } : null, appt: c.appt ? { ...c.appt } : null, notes: '' })),
  unread: new Set(LIVE ? [] : CLIENTS.filter((c) => c.stage === 'nueva' && c.h < 30).map((c) => c.id)),
  profile: null,
  reqFilter: 'todas', reqOrigin: 'todos', cliQuery: '', cliOrigin: 'todos', week: 0, autoRem: true, open: null,
};
const me = () => userById(state.user);
const isAdmin = () => me().role === 'admin';
const mine = () => state.clients.filter((c) => isAdmin() || c.artist === state.user);
const view = () => { const h = location.hash.slice(1); return VIEWS.some(([v]) => v === h) ? h : 'resumen'; };

/* ---------- Piezas ---------- */
const av = (c) => `<span class="av" style="background:${col(c.artist)}">${esc(initials(c.name))}</span>`;
const st = (c) => `<span class="st ${c.stage}">${esc(stageOf(c.stage).short)}</span>`;
const OICON = {
  Web: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  Instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6" fill="currentColor"/>',
  WhatsApp: '<path d="M20 11.6a8 8 0 0 1-11.8 7L4 20l1.4-4.1A8 8 0 1 1 20 11.6z"/>',
};
const oicon = (o) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${OICON[o] || ''}</svg>`;
const otag = (o) => `<span class="tag ot o-${esc(o)}">${oicon(o)}${esc(o)}</span>`;
const ftag = (c) => (c.first ? '<span class="tag first">1.er tatuaje</span>' : '');
const photosTxt = (c) => (c.photos ? `${c.photos} foto${c.photos > 1 ? 's' : ''}` : c.ref ? `Ref.: ${c.ref}` : 'Sin fotos');
const prefTxt = (c) => (c.pref ? userById(c.pref).name : 'Me da igual');
const waNum = (p) => `34${String(p).replace(/\D/g, '').slice(-9)}`;
const waHref = (c, text) => `https://wa.me/${waNum(c.phone)}?text=${encodeURIComponent(text)}`;
const mailHref = (c, subject, body) => `mailto:${c.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
const WA_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + OICON.WhatsApp + '</svg>';
const MAIL_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>';
const recent = (list) => list.filter((c) => c.h < 168);
const originSplit = (list) => ORIGINS.map((o) => [o, list.filter((c) => c.origin === o).length]);
const artTag = (c) => (isAdmin() ? `<span class="tag" style="border-color:${col(c.artist)}">${esc(userById(c.artist).name)}</span>` : '');
const reminderDate = (c) => { const x = apptDate(c.appt); x.setDate(x.getDate() - 7); return x; };
const reminderSent = (c) => reminderDate(c) <= NOW;

function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2600); }

/* ---------- Menú ---------- */
function renderMenu() {
  const v = view(), my = mine();
  const unread = my.filter((c) => state.unread.has(c.id)).length;
  const toQuote = my.filter((c) => c.stage === 'nueva').length;
  $('#menu').innerHTML = VIEWS.map(([id, label, short]) => {
    const b = id === 'solicitudes' && unread ? `<span class="badge">${unread}</span>` : id === 'presupuestos' && toQuote ? `<span class="badge">${toQuote}</span>` : '';
    return `<a href="#${id}" class="${v === id ? 'on' : ''}"${v === id ? ' aria-current="page"' : ''}><span class="ic">${icon(id)}</span><span class="lb">${label}</span><span class="lbs">${short}</span>${b}</a>`;
  }).join('');
}

/* ---------- Vistas ---------- */
function vResumen() {
  const my = mine(), u = me();
  const unread = my.filter((c) => state.unread.has(c.id));
  const toQuote = my.filter((c) => c.stage === 'nueva');
  const waiting = my.filter((c) => c.stage === 'presupuestada' || c.stage === 'senal');
  const appts = my.filter((c) => c.stage === 'cita' && c.appt && c.appt.d >= TODAY_IDX).sort((a, b) => apptDate(a.appt) - apptDate(b.appt));
  const weekAll = my.filter((c) => c.stage === 'cita' && c.appt && c.appt.d >= 0 && c.appt.d <= 6);
  const thisWeek = weekAll;
  const week = recent(my);
  const counts = originSplit(week);
  const max = Math.max(...counts.map((x) => x[1]), 1);
  const firsts = week.filter((c) => c.first).length;
  const smalls = week.filter((c) => c.type === 'Pequeño').length;
  const remWeek = appts.filter((c) => { const r = reminderDate(c); const end = dayDate(7); return r >= dayDate(0) && r < end; });
  const perArtist = USERS.filter((x) => x.role === 'artist').map((a) => {
    const cs = state.clients.filter((c) => c.artist === a.id);
    const prev = cs.filter((c) => c.stage === 'cita').reduce((s, c) => s + (c.quote?.price || 0), 0);
    return `<tr><td><span class="tag" style="border-color:${col(a.id)}">${esc(a.name)}</span></td><td class="r">${cs.filter((c) => c.stage === 'nueva').length}</td><td class="r">${cs.filter((c) => c.stage === 'presupuestada' || c.stage === 'senal').length}</td><td class="r">${cs.filter((c) => c.stage === 'cita').length}</td><td class="r">${prev.toLocaleString('es-ES')} €</td></tr>`;
  }).join('');
  return `
  <div class="top"><div><h1 class="hello">Hola, <em>${esc(isAdmin() ? 'equipo' : u.name)}</em></h1>
    <p class="sub">${esc(fLong(NOW))} · ${unread.length ? `${unread.length} solicitud${unread.length > 1 ? 'es' : ''} sin leer` : 'todo al día'}${isAdmin() ? ' · viendo todo el estudio' : ''}</p></div>
    ${LIVE ? '' : '<span class="demo-tag">Demo con datos de ejemplo</span>'}</div>
  <div class="kpis">
    <button class="kpi ${unread.length ? 'hot' : ''}" data-go="solicitudes"><small>Solicitudes sin leer</small><span class="num">${unread.length}</span><small>${unread.length ? esc(originSplit(unread).filter(([, n]) => n).map(([o, n]) => `${n} ${o}`).join(' · ')) : 'web, Instagram y WhatsApp'}</small></button>
    <button class="kpi ${toQuote.length ? 'hot' : ''}" data-go="presupuestos"><small>Por presupuestar</small><span class="num">${toQuote.length}</span><small>con toda la info del cliente</small></button>
    <button class="kpi" data-go="clientes"><small>Esperando al cliente</small><span class="num">${waiting.length}</span><small>presupuesto enviado o falta señal</small></button>
    <button class="kpi" data-go="agenda"><small>Citas esta semana</small><span class="num">${thisWeek.length}</span><small>${thisWeek.reduce((s, c) => s + c.appt.dur, 0)} h de tatuaje</small></button>
  </div>
  <div class="cols">
    <div class="stack">
      <section class="card"><h3>Próximas citas <a class="link" href="#agenda">Ver agenda</a></h3><div class="list">
        ${appts.slice(0, 5).map((c) => `<button class="item" data-open="${c.id}">${av(c)}<span><span class="nm">${esc(c.name)}</span><span class="ex">${esc(c.idea)}</span></span><span class="when">${esc(fDay(apptDate(c.appt)))}<br>${fHour(c.appt.hour)} · ${c.appt.dur} h</span></button>`).join('') || '<p class="empty">No hay citas próximas.</p>'}
      </div></section>
      <section class="card"><h3>Por presupuestar <a class="link" href="#presupuestos">Ver todas</a></h3><div class="list">
        ${toQuote.map((c) => `<button class="item" data-open="${c.id}">${av(c)}<span><span class="nm">${esc(c.name)}${c.first ? ' <span class="tag first sm">1.º</span>' : ''}</span><span class="ex">${esc(c.type)} · ${esc(c.zone)}${c.type === 'A medida' ? ` · ${esc(c.size)}` : ''}</span></span><span class="when">${esc(ago(c.h))}<br>${otag(c.origin)}</span></button>`).join('') || '<p class="empty">Nada pendiente. Bien.</p>'}
      </div></section>
    </div>
    <div class="stack">
      <section class="card"><h3>Solicitudes · últimos 7 días <a class="link" href="#solicitudes">Ver</a></h3>
        <p class="osum"><b>Esta semana:</b> ${counts.map(([o, n]) => `<span class="oc o-${esc(o)}">${n} ${esc(o)}</span>`).join('<span class="dot">·</span>')}</p>
        <div class="bars">
        ${counts.map(([o, n]) => `<div class="bar o-${esc(o)}"><span>${otag(o)}</span><i><b style="width:${(n / max) * 100}%"></b></i><span>${n} · ${week.length ? Math.round((n / week.length) * 100) : 0}%</span></div>`).join('')}
        </div>
        <p class="muted osub">${week.length} en total · ${firsts} primer${firsts === 1 ? '' : 'os'} tatuaje${firsts === 1 ? '' : 's'} · ${smalls} pequeño${smalls === 1 ? '' : 's'}, ${week.length - smalls} a medida</p>
      </section>
      <section class="card"><h3>Recordatorios de esta semana <a class="link" href="#recordatorios">Ver</a></h3><div class="list">
        ${remWeek.map((c) => `<button class="item" data-open="${c.id}">${av(c)}<span><span class="nm">${esc(c.name)}</span><span class="ex">cita el ${esc(fDay(apptDate(c.appt)))}</span></span><span class="when">${reminderSent(c) ? `<span class="ok">${LIVE ? 'Ya toca' : 'Enviado'}</span>` : `<span class="sched">${esc(fDay(reminderDate(c)))}</span>`}</span></button>`).join('') || '<p class="empty">No sale ningún recordatorio esta semana.</p>'}
      </div></section>
      ${isAdmin() ? `<section class="card"><h3>Por artista</h3><div class="tw" style="border:0;background:none"><table><thead><tr><th>Artista</th><th class="r">Nuevas</th><th class="r">Esperando</th><th class="r">Citas</th><th class="r">Previsto</th></tr></thead><tbody>${perArtist}</tbody></table></div></section>` : ''}
    </div>
  </div>`;
}

function vSolicitudes() {
  const f = state.reqFilter, o = state.reqOrigin;
  const list = mine().filter((c) => (f === 'todas' || c.stage === f) && (o === 'todos' || c.origin === o)).sort((a, b) => a.h - b.h);
  const chips = [['todas', 'Todas'], ...STAGES.map((s) => [s.id, s.short])];
  const wk = originSplit(recent(mine()));
  return `
  <div class="top"><div><h2>Solicitudes</h2><p class="sub">Todo lo que entra por la web, Instagram y WhatsApp, en un solo sitio.<br>Esta semana: ${wk.map(([x, n]) => `${n} ${esc(x)}`).join(' · ')}</p></div></div>
  <div class="fbar"><div class="filters">${chips.map(([id, l]) => `<button class="fchip" data-rf="${id}" aria-pressed="${f === id}">${l}</button>`).join('')}</div>
    <div class="filters">${[['todos', 'Todo'], ...ORIGINS.map((x) => [x, x])].map(([id, l]) => `<button class="fchip" data-ro="${esc(id)}" aria-pressed="${o === id}">${esc(l)}</button>`).join('')}</div></div>
  <div class="reqs">${list.map((c) => `
    <button class="req ${state.unread.has(c.id) ? 'unread' : ''}" data-open="${c.id}">
      <span class="hd"><span style="display:flex;gap:10px;align-items:center">${av(c)}<span class="nm">${esc(c.name)}</span></span>${st(c)}</span>
      <span class="meta">${otag(c.origin)}<span class="tag ty">${esc(c.type)}</span>${ftag(c)}</span>
      <p>${esc(c.idea)}</p>
      <span class="facts"><span>${esc(c.zone)}</span>${c.type === 'A medida' ? `<span>${esc(c.size)}</span>` : ''}<span>${esc(photosTxt(c))}</span></span>
      <span class="foot"><span class="when" style="text-align:left">${esc(ago(c.h))}${state.unread.has(c.id) ? ' · <b style="color:var(--or)">sin leer</b>' : ''}</span>${artTag(c)}</span>
    </button>`).join('') || '<p class="empty">No hay solicitudes con este filtro.</p>'}</div>`;
}

function vPresupuestos() {
  const list = mine().filter((c) => c.stage === 'nueva').sort((a, b) => b.h - a.h);
  return `
  <div class="top"><div><h2>Por presupuestar</h2><p class="sub">Cada solicitud con todo lo que necesitas para dar precio sin preguntar nada.</p></div></div>
  <div class="stack">${list.map((c) => `
    <section class="card">
      <div class="dh"><div style="display:flex;gap:12px;align-items:center">${av(c)}<div><span class="nm">${esc(c.name)}</span><br><span class="muted" style="font-size:13px">${esc(ago(c.h))}${isAdmin() ? ` · ${esc(userById(c.artist).name)}` : ''}</span></div></div>
        <button class="btn or" data-open="${c.id}" data-q="1">Hacer presupuesto</button></div>
      <div class="meta" style="margin-top:12px">${otag(c.origin)}<span class="tag ty">${esc(c.type)}</span>${ftag(c)}</div>
      <p class="idea" style="margin:12px 0 14px">“${esc(c.idea)}”</p>
      ${facts(c)}
    </section>`).join('') || '<section class="card"><p class="empty">No tienes presupuestos pendientes.</p></section>'}</div>`;
}

// Ficha de datos de la solicitud (los mismos campos que pide el chat)
function facts(c, extra = '') {
  return `<dl class="dl">
    <dt>Tipo</dt><dd>${esc(c.type)}</dd>
    <dt>Zona</dt><dd>${esc(c.zone)}</dd>
    ${c.type === 'A medida' ? `<dt>Tamaño</dt><dd>${esc(c.size)}</dd>` : ''}
    <dt>Primer tatuaje</dt><dd>${c.first ? '<span class="tag first">Sí, el primero</span>' : 'No'}</dd>
    <dt>Artista pedido</dt><dd>${esc(prefTxt(c))}</dd>
    <dt>Fotos</dt><dd>${c.photos ? `<div class="refs">${Array.from({ length: c.photos }, (_, i) => `<span>foto ${i + 1}</span>`).join('')}</div>` : c.ref ? `Referencia de la galería:<br><b>${esc(c.ref)}</b>` : 'Ninguna'}</dd>
    ${extra}
  </dl>`;
}

function vAgenda() {
  const w = state.week, H0 = 10, H1 = 20, ROW = 52;
  const days = [0, 1, 2, 3, 4, 5].map((i) => i + w * 7);
  const evs = mine().filter((c) => c.stage === 'cita' && c.appt && days.includes(c.appt.d));
  const hours = Array.from({ length: H1 - H0 }, (_, i) => H0 + i);
  const head = days.map((d) => { const dt = dayDate(d); return `<div class="calh ${d === TODAY_IDX ? 'today' : ''}">${esc(dt.toLocaleDateString('es-ES', { weekday: 'short' }))}<b>${dt.getDate()}</b></div>`; }).join('');
  const cols = days.map((d) => `<div class="dcol">${hours.map(() => '<div class="slot"></div>').join('')}${evs.filter((c) => c.appt.d === d).map((c) => `<button class="ev" data-open="${c.id}" style="top:${(c.appt.hour - H0) * ROW + 2}px;height:${c.appt.dur * ROW - 4}px;--evc:${col(c.artist)}"><b>${esc(c.name)}</b>${fHour(c.appt.hour)}–${fHour(c.appt.hour + c.appt.dur)}<br>${esc(c.zone)}</button>`).join('')}</div>`).join('');
  return `
  <div class="top"><div><h2>Agenda</h2><p class="sub">${esc(fDay(dayDate(days[0])))} – ${esc(fDay(dayDate(days[5])))}</p></div>
    <div class="filters"><button class="fchip" data-wk="0" aria-pressed="${w === 0}">Esta semana</button><button class="fchip" data-wk="1" aria-pressed="${w === 1}">Semana que viene</button></div></div>
  <div class="legend" style="margin-bottom:12px">${isAdmin() ? USERS.filter((u) => u.role === 'artist').map((u) => `<span><i style="background:${col(u.id)}"></i>${esc(u.name)}</span>`).join('') : ''}${LIVE ? '' : '<span class="sync">Sincronizado con Google Calendar (demo)</span>'}</div>
  <div class="cal"><div class="calg"><div class="calh"></div>${head}<div>${hours.map((h) => `<div class="hr">${fHour(h)}</div>`).join('')}</div>${cols}</div></div>`;
}

function vClientes() {
  const q = state.cliQuery.toLowerCase(), o = state.cliOrigin;
  const list = mine().filter((c) => (o === 'todos' || c.origin === o) && (!q || c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q) || c.phone.replace(/\s/g, '').includes(q.replace(/\s/g, '')) || c.idea.toLowerCase().includes(q))).sort((a, b) => a.h - b.h);
  return `
  <div class="top"><div><h2>Clientes</h2><p class="sub">${mine().length} clientes · etiquetados por de dónde vienen.</p></div>
    <input class="inp sm" id="cq" placeholder="Buscar nombre, teléfono o email" value="${esc(state.cliQuery)}" style="max-width:280px"></div>
  <div class="filters" style="margin-bottom:14px">${[['todos', 'Todos'], ...ORIGINS.map((x) => [x, x])].map(([id, l]) => `<button class="fchip" data-co="${esc(id)}" aria-pressed="${o === id}">${esc(l)}</button>`).join('')}</div>
  <div class="tw"><table><thead><tr><th>Cliente</th>${isAdmin() ? '<th>Artista</th>' : ''}<th>Etapa</th><th>Origen</th><th>Tipo · zona</th><th>Contacto</th><th>Llegó</th><th class="r">Presupuesto</th></tr></thead><tbody>
    ${list.map((c) => `<tr data-open="${c.id}"><td><b>${esc(c.name)}</b>${c.first ? ' <span class="tag first sm" title="Primer tatuaje">1.º</span>' : ''}</td>${isAdmin() ? `<td>${esc(userById(c.artist).name)}</td>` : ''}<td>${st(c)}</td><td>${otag(c.origin)}</td><td>${esc(c.zone)}<br><span class="muted" style="font-size:13px">${esc(c.type)}</span></td><td class="ct">${esc(c.phone)}<br><span class="muted">${esc(c.email)}</span></td><td>${esc(ago(c.h))}</td><td class="r">${c.quote ? `${c.quote.price} €` : '—'}</td></tr>`).join('') || `<tr><td colspan="9" class="empty">Sin resultados.</td></tr>`}
  </tbody></table></div>`;
}

function vRecordatorios() {
  const list = mine().filter((c) => c.stage === 'cita' && c.appt && c.appt.d >= TODAY_IDX).sort((a, b) => apptDate(a.appt) - apptDate(b.appt));
  return `
  <div class="top"><div><h2>Recordatorios</h2><p class="sub">${LIVE ? 'Recuérdale la cita al cliente una semana antes. El mensaje ya va escrito.' : 'Una semana antes de cada cita, el cliente recibe un WhatsApp automático.'}</p></div>
    ${LIVE ? '' : `<label class="switch"><input type="checkbox" id="autorem" ${state.autoRem ? 'checked' : ''}>Envío automático ${state.autoRem ? 'activado' : 'pausado'}</label>`}</div>
  <section class="card">${list.map((c) => `
    <div class="rem"><div><span class="d">${esc(fDay(apptDate(c.appt)))}</span><br><span class="muted">${fHour(c.appt.hour)} · ${c.appt.dur} h</span></div>
      <div><span class="nm">${esc(c.name)}</span>${isAdmin() ? ` <span class="muted">· ${esc(userById(c.artist).name)}</span>` : ''}<div class="msg">${esc(remMsg(c))}</div></div>
      <div style="text-align:right">${LIVE ? `<span class="sched">${reminderSent(c) ? 'Ya toca' : `Toca el ${esc(fDay(reminderDate(c)))}`}</span><br><a class="btn sm" href="${esc(waHref(c, remMsg(c)))}" target="_blank" rel="noopener" style="margin-top:8px">${WA_SVG}Enviar</a>` : reminderSent(c) ? `<span class="ok">Enviado el ${esc(fDay(reminderDate(c)))}</span>` : `<span class="sched">${state.autoRem ? 'Sale el' : 'Pausado ·'} ${esc(fDay(reminderDate(c)))}</span><br><button class="btn sm" data-sendnow="${c.id}" style="margin-top:8px">Enviar ahora</button>`}</div></div>`).join('') || '<p class="empty">No hay citas próximas.</p>'}</section>`;
}

/* ---------- Mensajes ---------- */
function quoteMsg(c, q) {
  const s = q.sessions > 1 ? `${q.sessions} sesiones` : '1 sesión';
  return `¡Hola ${first(c.name)}! ${hiFrom(c)}\nHe visto tu idea y me encanta. Te paso presupuesto:\n\n• ${q.price} € (${s})\n• Señal para reservar: ${q.deposit} € (se descuenta del total)\n\n¿Te encaja? Si me dices que sí, te paso fechas libres.`;
}
function remMsg(c) {
  const dt = apptDate(c.appt);
  return `¡Hola ${first(c.name)}! Te recordamos tu cita en Tezy Tattoo el ${fLong(dt)} a las ${fHour(c.appt.hour)}${c.artist ? ` con ${userById(c.artist).name}` : ''}.\nVen descansado, con algo comido y bien hidratado. ¿Necesitas cambiarla? Respóndenos aquí.`;
}
function freeSlots(c) {
  const taken = state.clients.filter((x) => x.artist === c.artist && x.appt && x.id !== c.id);
  const out = [];
  for (let d = Math.max(TODAY_IDX + 1, 7); d < 13 && out.length < 4; d++) {
    if (d % 7 === 6) continue;
    for (const h of [10, 12, 16]) {
      if (out.length >= 4) break;
      const clash = taken.some((x) => x.appt.d === d && h < x.appt.hour + x.appt.dur && x.appt.hour < h + 3);
      if (!clash) { out.push({ d, hour: h }); break; }
    }
  }
  return out;
}

/* ---------- Ficha lateral ---------- */
function drawer(id, focusQuote) {
  const c = state.clients.find((x) => x.id === id); if (!c) return;
  state.open = id; state.unread.delete(id); markSeen(id);
  const si = stageIdx(c.stage);
  const q = c.quote || { price: '', sessions: 1, deposit: '' };
  let act = '';
  if (c.stage === 'nueva') {
    act = `<h4>Presupuesto</h4><div class="qform"><div><label class="fl" for="qp">Precio (€)</label><input class="inp" id="qp" type="number" min="0" inputmode="numeric" value="${esc(q.price)}" placeholder="150"></div><div><label class="fl" for="qs">Sesiones</label><input class="inp" id="qs" type="number" min="1" value="${esc(q.sessions)}"></div><div><label class="fl" for="qd">Señal (€)</label><input class="inp" id="qd" type="number" min="0" value="${esc(q.deposit)}" placeholder="40"></div></div>
      <div class="wa" id="wa"></div><div class="acts"><a class="btn or" id="qwa" data-act="sendq" href="#" target="_blank" rel="noopener">${WA_SVG}Enviar por WhatsApp</a><a class="btn" id="qmail" data-act="sendqm" href="#">${MAIL_SVG}Por email</a><button class="btn" data-act="copyq">Copiar</button></div>
      <p class="muted hint">Se abre WhatsApp con el mensaje ya escrito. La copia por email va a ${esc(c.email)}.</p>`;
  } else if (c.stage === 'presupuestada') {
    act = `<h4>Presupuesto enviado</h4><div class="wa">${esc(quoteMsg(c, c.quote))}</div><div class="acts"><button class="btn gn" data-act="accept">Ha aceptado</button><a class="btn" data-act="resend" href="${esc(waHref(c, `¡Hola ${first(c.name)}! ¿Has podido ver el presupuesto que te pasamos? Cualquier duda, nos dices.`))}" target="_blank" rel="noopener">${WA_SVG}Recordarle el presupuesto</a><a class="btn" data-act="resendm" href="${esc(mailHref(c, 'Tu presupuesto en Tezy Tattoo', quoteMsg(c, c.quote)))}">${MAIL_SVG}Reenviar por email</a></div>`;
  } else if (c.stage === 'senal') {
    act = `<h4>Falta la señal (${c.quote.deposit} €)</h4><p class="muted" style="margin:0 0 12px">Cuando pague la señal, elige la fecha y se crea la cita en el calendario.</p><div class="slots">${freeSlots(c).map((s, i) => `<button class="fchip" data-slot="${i}" aria-pressed="false">${esc(fDay(dayDate(s.d)))} · ${fHour(s.hour)}</button>`).join('')}</div><div class="acts"><button class="btn or" data-act="book">Señal pagada · reservar</button></div>`;
  } else if (c.stage === 'cita') {
    act = `<h4>Cita reservada</h4><p style="margin:0 0 6px"><b>${esc(fLong(apptDate(c.appt)))}</b>, ${fHour(c.appt.hour)}–${fHour(c.appt.hour + c.appt.dur)}</p><p class="muted" style="margin:0">Recordatorio: ${LIVE ? `<a class="link" href="${esc(waHref(c, remMsg(c)))}" target="_blank" rel="noopener">${reminderSent(c) ? 'ya toca enviarlo' : `enviarlo el ${esc(fDay(reminderDate(c)))}`}</a>` : reminderSent(c) ? `<span class="ok">enviado el ${esc(fDay(reminderDate(c)))}</span>` : `<span class="sched">sale el ${esc(fDay(reminderDate(c)))}</span>`}</p><div class="acts"><button class="btn gn" data-act="done">Marcar como tatuado</button></div>`;
  } else {
    act = `<h4>Tatuado</h4><p class="muted" style="margin:0">Buen momento para pedirle una reseña en Google: es lo que más ayuda a que os encuentren.</p><div class="acts"><a class="btn or" data-act="review" href="${esc(waHref(c, `¡Hola ${first(c.name)}! Gracias por confiar en Tezy Tattoo. Si te ha gustado, ¿nos dejas una reseña en Google? Nos ayuda muchísimo.`))}" target="_blank" rel="noopener">${WA_SVG}Pedir reseña por WhatsApp</a></div>`;
  }
  const art = isAdmin()
    ? `<select class="inp sm" id="reassign" style="max-width:200px">${USERS.filter((u) => u.role === 'artist').map((u) => `<option value="${u.id}" ${u.id === c.artist ? 'selected' : ''}>${esc(u.name)}</option>`).join('')}</select>`
    : esc(userById(c.artist).name);
  const d = $('#drawer');
  d.innerHTML = `
    <div class="dh"><div><h2>${esc(c.name)}</h2><p class="muted" style="margin:6px 0 0">${esc(stageOf(c.stage).label)} · ${esc(ago(c.h))}</p><div class="meta" style="margin-top:10px">${otag(c.origin)}<span class="tag ty">${esc(c.type)}</span>${ftag(c)}</div></div><button class="close" data-act="close" aria-label="Cerrar">✕</button></div>
    <div class="pipe">${STAGES.map((s, i) => `<span class="${i < si ? 'on' : i === si ? 'cur' : ''}"></span>`).join('')}</div>
    <div class="pipel"><span>Solicitud</span><span>Presupuesto</span><span>Señal</span><span>Cita</span><span>Hecho</span></div>
    <p class="idea">“${esc(c.idea)}”</p>
    ${facts(c, `<dt>Llegó por</dt><dd>${otag(c.origin)}</dd><dt>Asignado a</dt><dd>${art}</dd>`)}
    <div class="sect"><h4>Contacto</h4><div class="contact">
      <a class="crow wa-c" href="${esc(waHref(c, `¡Hola ${first(c.name)}! ${hiFrom(c)} He visto tu solicitud.`))}" target="_blank" rel="noopener"><span class="ci">${WA_SVG}</span><span><small>WhatsApp</small>${esc(c.phone)}</span><span class="go">Abrir chat</span></a>
      <a class="crow em-c" href="${esc(mailHref(c, 'Tu idea en Tezy Tattoo', `Hola ${first(c.name)},\n\n`))}"><span class="ci">${MAIL_SVG}</span><span><small>Email</small>${esc(c.email)}</span><span class="go">Escribir</span></a>
    </div></div>
    <div class="sect">${act}</div>
    <div class="sect"><h4>Notas internas</h4><textarea class="inp" id="notes" placeholder="Solo las ve el equipo: alergias, cambios de idea, lo que sea.">${esc(c.notes)}</textarea></div>`;
  d.classList.add('open'); d.setAttribute('aria-hidden', 'false'); $('#scrim').hidden = false;
  if (c.stage === 'nueva') { const upd = () => { const m = quoteMsg(c, { price: $('#qp').value || '—', sessions: +$('#qs').value || 1, deposit: $('#qd').value || '—' }); $('#wa').textContent = m; $('#qwa').href = waHref(c, m); $('#qmail').href = mailHref(c, 'Tu presupuesto en Tezy Tattoo', m); }; ['#qp', '#qs', '#qd'].forEach((s) => $(s).addEventListener('input', upd)); upd(); if (focusQuote) setTimeout(() => $('#qp').focus(), 260); }
  $('#notes').addEventListener('input', (e) => { c.notes = e.target.value; clearTimeout(drawer.nt); drawer.nt = setTimeout(() => persist(c.id, { notas: c.notes }, 'Nota guardada'), 900); });
  const ra = $('#reassign'); if (ra) ra.addEventListener('change', (e) => { c.artist = e.target.value; persist(c.id, { asignadoA: c.artist }); toast(`Asignado a ${userById(c.artist).name}`); render(); drawer(c.id); });
  d.dataset.pick = '';
  d.focus({ preventScroll: true });
  render(false);
}
function closeDrawer() { state.open = null; const d = $('#drawer'); d.classList.remove('open'); d.setAttribute('aria-hidden', 'true'); $('#scrim').hidden = true; if (LIVE && state.user && !$('#app').hidden) render(); }

function act(a, btn, e) {
  const c = state.clients.find((x) => x.id === state.open);
  if (a === 'close') return closeDrawer();
  if (!c) return;
  if (a === 'sendq' || a === 'sendqm' || a === 'copyq') {
    const p = +$('#qp').value, s = +$('#qs').value || 1, dep = +$('#qd').value;
    if (!p || !dep) { e?.preventDefault(); toast('Pon precio y señal'); return; }
    if (a === 'copyq') { navigator.clipboard?.writeText(quoteMsg(c, { price: p, sessions: s, deposit: dep })).then(() => toast('Mensaje copiado'), () => toast('No se pudo copiar')); return; }
    c.quote = { price: p, sessions: s, deposit: dep }; c.stage = 'presupuestada'; persist(c.id, { etapa: 'presupuestada', presupuesto: { precio: p, sesiones: s, senal: dep } }); toast(a === 'sendqm' ? `Presupuesto enviado por email a ${first(c.name)}` : `Presupuesto enviado por WhatsApp a ${first(c.name)}`);
  } else if (a === 'accept') { c.stage = 'senal'; persist(c.id, { etapa: 'senal' }); toast(`${first(c.name)} ha aceptado · falta la señal`); }
  else if (a === 'resend' || a === 'resendm') { toast(a === 'resendm' ? 'Presupuesto reenviado por email' : 'Abriendo WhatsApp con el recordatorio'); return; }
  else if (a === 'book') {
    const i = $('#drawer').dataset.pick ?? ''; if (i === '') { toast('Elige una fecha'); return; }
    const s = freeSlots(c)[+i]; const dur = (c.quote?.sessions || 1) > 1 ? 4 : ({ 'Menos de 10 cm': 1, '10–20 cm': 2, 'Más de 20 cm': 3, 'Pieza grande o manga': 4 })[c.size] || 1;
    c.appt = { d: s.d, hour: s.hour, dur }; c.stage = 'cita';
    const ini = dayDate(s.d); ini.setHours(s.hour, 0, 0, 0);
    persist(c.id, { etapa: 'cita', cita: { inicio: ini, horas: dur } });
    toast(LIVE ? 'Cita guardada en la agenda' : 'Cita creada y añadida a Google Calendar (demo)');
  } else if (a === 'done') { c.stage = 'hecho'; persist(c.id, { etapa: 'hecho' }); toast(`¡Hecho! ${first(c.name)} pasa a tatuados`); }
  else if (a === 'review') { toast('Abriendo WhatsApp con la petición de reseña'); return; }
  render(); drawer(c.id);
}

/* ---------- Render ---------- */
const RENDER = { resumen: vResumen, solicitudes: vSolicitudes, presupuestos: vPresupuestos, agenda: vAgenda, clientes: vClientes, recordatorios: vRecordatorios };
function render(full = true) {
  renderMenu();
  if (!full) return;
  const v = view();
  $('#main').innerHTML = RENDER[v]();
  document.title = `${VIEWS.find((x) => x[0] === v)[1]} · Panel Tezy`;
  const cq = $('#cq'); if (cq) cq.addEventListener('input', (e) => { state.cliQuery = e.target.value; const pos = e.target.selectionStart; render(); const n = $('#cq'); n.focus(); n.setSelectionRange(pos, pos); });
  const ar = $('#autorem'); if (ar) ar.addEventListener('change', (e) => { state.autoRem = e.target.checked; render(); toast(state.autoRem ? 'Recordatorios automáticos activados' : 'Recordatorios pausados'); });
}

/* ---------- Eventos ---------- */
document.addEventListener('click', (e) => {
  const t = e.target;
  const o = t.closest('[data-open]'); if (o) { drawer(o.dataset.open, !!o.dataset.q); return; }
  const g = t.closest('[data-go]'); if (g) { location.hash = g.dataset.go; return; }
  const rf = t.closest('[data-rf]'); if (rf) { state.reqFilter = rf.dataset.rf; render(); return; }
  const ro = t.closest('[data-ro]'); if (ro) { state.reqOrigin = ro.dataset.ro; render(); return; }
  const co = t.closest('[data-co]'); if (co) { state.cliOrigin = co.dataset.co; render(); return; }
  const wk = t.closest('[data-wk]'); if (wk) { state.week = +wk.dataset.wk; render(); return; }
  const sn = t.closest('[data-sendnow]'); if (sn) { toast('Recordatorio enviado por WhatsApp (demo)'); return; }
  const sl = t.closest('[data-slot]'); if (sl) { $$('[data-slot]').forEach((b) => b.setAttribute('aria-pressed', b === sl)); $('#drawer').dataset.pick = sl.dataset.slot; return; }
  const a = t.closest('[data-act]'); if (a) { act(a.dataset.act, a, e); return; }
});
$('#scrim').addEventListener('click', closeDrawer);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && state.open) closeDrawer(); });
addEventListener('hashchange', () => { closeDrawer(); render(); window.scrollTo(0, 0); });

/* ---------- Guardar en la base de datos (solo LIVE) ---------- */
let db = null; // módulo panel-db, se carga al entrar en modo real
function persist(id, patch, okMsg) {
  if (!LIVE || !db) return;
  db.updateRequest(id, patch).then(() => okMsg && toast(okMsg), (err) => {
    console.error(err);
    toast('No se ha podido guardar. Revisa la conexión y vuelve a intentarlo.');
  });
}
const SEEN_KEY = 'tezy-panel-vistas';
const seen = (() => { try { return new Set(JSON.parse(localStorage.getItem(SEEN_KEY) || '[]')); } catch { return new Set(); } })();
function markSeen(id) { if (!LIVE || seen.has(id)) return; seen.add(id); try { localStorage.setItem(SEEN_KEY, JSON.stringify([...seen].slice(-500))); } catch { /* solo esta visita */ } }

// Documento de Firestore → modelo del panel (el mismo que usa la demo)
function toClient(d) {
  const ms = d.creadoEn?.toMillis ? d.creadoEn.toMillis() : Date.now();
  let appt = null;
  if (d.cita?.inicio?.toDate) {
    const x = d.cita.inicio.toDate();
    const day = new Date(x); day.setHours(0, 0, 0, 0);
    appt = { d: Math.round((day - MONDAY) / 864e5), hour: x.getHours(), dur: d.cita.horas || 1 };
  }
  const p = d.presupuesto;
  return {
    id: d.id, name: d.nombre || 'Sin nombre', phone: d.whatsapp || '', email: d.email || '',
    origin: d.origen || 'Web', type: d.tipo || 'A medida', zone: d.zona || '—', size: d.tamano || null,
    first: !!d.primerTatuaje, pref: d.artistaPedido || null, artist: d.asignadoA || null,
    stage: STAGES.some((s) => s.id === d.etapa) ? d.etapa : 'nueva',
    h: Math.max(0, Math.floor((Date.now() - ms) / 36e5)), ms,
    photos: (d.fotos || []).length, ref: d.referencia?.titulo || null,
    idea: d.detalles || '', notes: d.notas || '',
    quote: p ? { price: p.precio, sessions: p.sesiones || 1, deposit: p.senal } : null, appt,
  };
}

/* ---------- Login ---------- */
function showApp() { $('#login').hidden = true; $('#app').hidden = false; render(); }
function showLogin(msg = '') {
  closeDrawer(); $('#app').hidden = true; $('#login').hidden = false;
  const er = $('#lerror'); if (er) { er.textContent = msg; er.hidden = !msg; }
  const b = $('#lform button[type=submit]'); if (b) { b.disabled = false; b.textContent = 'Entrar'; }
}

if (!LIVE) {
  // Demo: entra con cualquier usuario de ejemplo y deja cambiar de vista
  const enter = (id) => { state.user = id; $('#asuser').value = id; showApp(); };
  $('#lform').addEventListener('submit', (e) => { e.preventDefault(); enter($('#lemail').value); });
  $('#asuser').addEventListener('change', (e) => { state.user = e.target.value; closeDrawer(); render(); toast(`Viendo como ${me().name}`); });
  $('#logout').addEventListener('click', () => showLogin());
} else {
  let stop = null;
  const ERR = {
    'auth/invalid-credential': 'Correo o contraseña incorrectos.', 'auth/wrong-password': 'Correo o contraseña incorrectos.',
    'auth/user-not-found': 'Correo o contraseña incorrectos.', 'auth/invalid-email': 'Ese correo no es válido.',
    'auth/too-many-requests': 'Demasiados intentos. Espera unos minutos y vuelve a probar.',
    'auth/network-request-failed': 'Sin conexión. Revisa internet y vuelve a probar.',
  };
  import('../lib/panel-db.js').then(async (m) => {
    db = m;
    await db.onAuth(async (user) => {
      stop?.(); stop = null;
      if (!user) { state.user = null; state.clients = []; showLogin($('#lerror')?.dataset.keep || ''); return; }
      let prof = null;
      try { prof = await db.loadProfile(user.uid); } catch (err) { console.error(err); }
      if (!prof || (prof.rol !== 'admin' && !prof.artista)) {
        $('#lerror').dataset.keep = 'Esta cuenta no tiene acceso al panel. Pide al estudio que te dé de alta.';
        await db.logout(); return;
      }
      $('#lerror').dataset.keep = '';
      state.profile = prof;
      state.user = prof.rol === 'admin' ? 'admin' : prof.artista;
      const who = $('#whoname'); if (who) who.textContent = prof.nombre || me().name;
      let firstLoad = true;
      stop = await db.watchRequests(prof, (docs) => {
        state.clients = docs.map(toClient).sort((a, b) => b.ms - a.ms);
        state.unread = new Set(state.clients.filter((c) => c.stage === 'nueva' && !seen.has(c.id)).map((c) => c.id));
        if (firstLoad) { firstLoad = false; showApp(); return; }
        const typing = document.activeElement?.closest?.('#drawer, #cq');
        if (!typing) render(); else renderMenu();
      }, (err) => { console.error(err); toast('No se pueden cargar las solicitudes. Recarga la página.'); });
    });
  }, (err) => { console.error(err); showLogin('No se ha podido conectar. Recarga la página.'); });

  $('#lform').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!db) return;
    const b = $('#lform button[type=submit]'); b.disabled = true; b.textContent = 'Entrando…';
    $('#lerror').hidden = true;
    try { await db.login($('#lemail').value, $('#lpass').value); $('#lpass').value = ''; }
    catch (err) { showLogin(ERR[err.code] || 'No se ha podido entrar. Vuelve a probar.'); }
  });
  $('#lforgot')?.addEventListener('click', async () => {
    const email = $('#lemail').value.trim();
    if (!email) { showLogin('Escribe tu correo y vuelve a pulsar «He olvidado la contraseña».'); return; }
    try { await db.resetPassword(email); showLogin(''); toast(`Si ${email} tiene cuenta, le llega un correo para cambiar la contraseña.`); }
    catch (err) { showLogin(ERR[err.code] || 'No se ha podido enviar el correo.'); }
  });
  $('#logout').addEventListener('click', () => db?.logout());
}

/* ---------- Modo claro / oscuro ---------- */
const SUN = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>';
const MOON = '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>';
function paintTheme() {
  const light = document.documentElement.dataset.theme === 'light';
  $$('[data-theme-toggle]').forEach((b) => {
    b.querySelector('svg').innerHTML = light ? MOON : SUN;
    b.querySelector('span').textContent = light ? 'Modo oscuro' : 'Modo claro';
    b.setAttribute('aria-pressed', String(light));
  });
}
$$('[data-theme-toggle]').forEach((b) => b.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem('tezy-panel-theme', next); } catch (e) { /* sin almacenamiento: solo esta visita */ }
  paintTheme();
}));
paintTheme();
