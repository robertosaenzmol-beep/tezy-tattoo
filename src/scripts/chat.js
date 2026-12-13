import { DB_ENABLED, PHOTOS_ENABLED, submitRequest } from '../lib/db.js';
/* Formulario de presupuesto por pasos: una pregunta por pantalla, con «Atrás» y repaso final.
   Mismos datos que antes (se guardan igual en la base de datos). El diseño lo ve el artista con el cliente. */
const root = document.getElementById('chat');
if (root) {
  const body = document.getElementById('chat-msgs');
  const nav = document.getElementById('chat-comp');
  const prog = document.getElementById('chat-prog');
  const ARTISTS = JSON.parse(root.dataset.artists);
  const WA = root.dataset.wa;
  const ORIGIN = root.dataset.origin || 'Web';
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const artistName = (id) => (ARTISTS.find(([i]) => i === id) || [null, 'el estudio'])[1];
  const ZONES = ['Antebrazo', 'Brazo', 'Muñeca', 'Mano o dedo', 'Pierna', 'Tobillo', 'Espalda', 'Pecho', 'Clavícula', 'Cuello o nuca', 'Detrás de la oreja', 'Otra'];
  const SIZES = ['Menos de 10 cm', '10–20 cm', 'Más de 20 cm', 'Pieza grande o manga'];
  const FAQ = [
    ['¿Cuánto cuesta un tatuaje?', 'Depende del tamaño, el detalle y las sesiones. Por eso te damos un presupuesto cerrado para tu idea, sin compromiso.'],
    ['¿Hay que dejar señal?', 'Para reservar fecha se deja una señal que se descuenta del precio final. Te contamos el importe con el presupuesto.'],
    ['¿Cómo se cuida un tatuaje?', 'Al terminar te explicamos los cuidados paso a paso y te los mandamos por escrito para que no se te olvide nada.'],
    ['¿Hacéis piercing?', 'Sí, también hacemos piercing. Escríbenos y te contamos.'],
    ['¿Dónde estáis?', 'En la Av. de Guadarrama, 4, en San Sebastián de los Reyes.'],
  ];
  let S, steps = [], i = 0, sending = false;

  /* ---------- Pasos ---------- */
  function plan() {
    const small = S.path === 'Pequeño';
    steps = ['zona', ...(small ? [] : ['tamano']), 'primero', ...(S.presetArtist ? [] : ['artista']), 'idea', 'datos', 'repaso'];
  }
  function start(opts = {}) {
    S = { path: null, artist: opts.artist || null, presetArtist: !!opts.artist, ref: opts.ref || null, files: [], previews: [] };
    sending = false;
    if (S.ref || S.artist) { S.path = 'A medida'; plan(); i = 0; return draw(); }
    steps = []; i = -1; draw();
  }

  function setProg() {
    const n = steps.length, k = Math.max(0, i);
    prog.style.width = i < 0 ? '0' : `${Math.round(((k + (steps[k] === 'fin' ? 1 : 0)) / Math.max(1, n - 1)) * 100)}%`;
  }
  const count = () => (i >= 0 && steps[i] !== 'repaso' && steps[i] !== 'fin' ? `<p class="fcount">Paso ${i + 1} de ${steps.length - 1}</p>` : '');
  const opts = (list, cur, cls = '') => `<div class="fgrid ${cls}">${list.map(([v, l], k) => `<button type="button" class="fopt${v === cur ? ' on' : ''}" data-k="${k}">${esc(l)}</button>`).join('')}</div>`;

  function screen(html, navHtml = '') {
    const intro = i === 0 && S.ref && steps[0] !== 'idea' ? `<div class="fref"><img src="${esc(S.ref.src)}" alt=""><span>Referencia elegida<b>${esc(S.ref.title)}</b></span></div>`
      : i === 0 && S.presetArtist ? `<p class="fhint">Se lo pasamos a <b>${esc(artistName(S.artist))}</b>.</p>` : '';
    body.innerHTML = `<div class="fstep">${count()}${intro}${html}</div>`;
    nav.innerHTML = navHtml;
    body.scrollTop = 0; setProg();
    const first = body.querySelector('.fopt.on, .fopt, .field');
    if (first && matchMedia('(hover:hover)').matches && !first.matches('.fopt')) first.focus({ preventScroll: true });
  }
  const backBtn = () => (i > 0 || (i === 0 && !S.presetArtist && !S.ref) ? '<button type="button" class="fback">‹ Atrás</button>' : '');
  function bindNav(onNext) {
    nav.querySelector('.fback')?.addEventListener('click', back);
    nav.querySelector('.fnext')?.addEventListener('click', onNext);
  }
  function back() { if (i <= 0) { start(); return; } i--; draw(); }
  function next() { i++; draw(); }
  // Opción única: se marca y pasa sola al siguiente paso
  function bindPick(list, set) {
    body.querySelectorAll('.fopt').forEach((b) => b.addEventListener('click', () => {
      body.querySelectorAll('.fopt').forEach((x) => x.classList.toggle('on', x === b));
      set(list[+b.dataset.k][0], list[+b.dataset.k][1]);
      setTimeout(next, 220);
    }));
  }
  const err = (t) => { const e = nav.querySelector('.err') || body.querySelector('.err'); if (e) e.textContent = t; };

  function draw() {
    if (i < 0) return intro();
    const k = steps[i];
    if (k === 'zona') {
      screen(`<h3 class="fq">¿En qué zona del cuerpo?</h3>${opts(ZONES.map((z) => [z, z]), S.zone, 'fgrid--3')}`, backBtn());
      bindNav(); bindPick(ZONES.map((z) => [z, z]), (v) => { S.zone = v; });
    } else if (k === 'tamano') {
      screen(`<h3 class="fq">¿Qué tamaño, más o menos?</h3><p class="fhint">No hace falta que sea exacto.</p>${opts(SIZES.map((z) => [z, z]), S.size)}`, backBtn());
      bindNav(); bindPick(SIZES.map((z) => [z, z]), (v) => { S.size = v; });
    } else if (k === 'primero') {
      const L = [['si', 'Sí, es el primero'], ['no', 'No, ya tengo alguno']];
      screen(`<h3 class="fq">¿Es tu primer tatuaje?</h3>${opts(L, S.first)}`, backBtn());
      bindNav(); bindPick(L, (v) => { S.first = v; });
    } else if (k === 'artista') {
      const L = [['any', 'Me da igual'], ...ARTISTS];
      screen(`<h3 class="fq">¿Con quién te gustaría tatuarte?</h3>${opts(L, S.artist || (S.artistAsked ? 'any' : null))}`, backBtn());
      bindNav(); bindPick(L, (v) => { S.artist = v === 'any' ? null : v; S.artistAsked = true; });
    } else if (k === 'idea') idea();
    else if (k === 'datos') datos();
    else if (k === 'repaso') repaso();
    else if (k === 'fin') fin();
  }

  /* ---------- Inicio: qué tienes en mente ---------- */
  function intro() {
    const hello = { Instagram: 'Gracias por escribirnos desde Instagram. ', WhatsApp: 'Gracias por escribirnos por WhatsApp. ' }[ORIGIN] || '';
    const L = [['m', 'Un diseño a medida'], ['s', 'Algo pequeño (palabra, fecha, símbolo)'], ['d', 'Solo tengo una duda']];
    screen(`<p class="fhint">${hello}Te pedimos lo justo en unos pasos y te mandamos presupuesto por WhatsApp.</p>
      <h3 class="fq">¿Qué tienes en mente?</h3>${opts(L, null)}`);
    body.querySelectorAll('.fopt').forEach((b) => b.addEventListener('click', () => {
      const v = L[+b.dataset.k][0];
      b.classList.add('on');
      setTimeout(() => {
        if (v === 'd') return dudas();
        S.path = v === 's' ? 'Pequeño' : 'A medida'; plan(); i = 0; draw();
      }, 220);
    }));
  }

  /* ---------- Tu idea ---------- */
  function idea() {
    const small = S.path === 'Pequeño';
    const lead = S.ref ? `<div class="fref"><img src="${esc(S.ref.src)}" alt=""><span>Referencia elegida<b>${esc(S.ref.title)}</b></span></div>` : '';
    screen(`${lead}<h3 class="fq">${small ? '¿Qué quieres tatuarte?' : 'Cuéntanos tu idea'}</h3>
      <p class="fhint">${small ? 'Escribe la palabra, fecha o símbolo. La letra y el diseño los vemos contigo.' : 'Con tus palabras: qué quieres, si lo ves en black & grey o en color… No hace falta tenerlo claro.'}</p>
      <textarea class="field farea" rows="4" placeholder="${small ? 'Ej.: «Libertad» en la muñeca' : 'Ej.: retrato de mi abuela'}" aria-label="Tu idea">${esc(S.idea || '')}</textarea>
      ${PHOTOS_ENABLED ? `<label class="fphotos"><input type="file" accept="image/*" multiple aria-label="Añadir fotos de referencia"><span>＋ Añadir fotos de referencia <small>(opcional, hasta 3)</small></span></label><div class="fthumbs">${S.previews.map((u) => `<img src="${u}" alt="">`).join('')}</div>` : ''}
      <p class="err" role="alert"></p>`,
      `${backBtn()}<button type="button" class="fnext">Siguiente</button>`);
    const t = body.querySelector('.farea');
    t.addEventListener('input', () => { S.idea = t.value; err(''); });
    body.querySelector('input[type=file]')?.addEventListener('change', (e) => {
      for (const f of e.target.files) if (S.files.length < 3 && f.type.startsWith('image/')) { S.files.push(f); S.previews.push(URL.createObjectURL(f)); }
      body.querySelector('.fthumbs').innerHTML = S.previews.map((u) => `<img src="${u}" alt="">`).join('');
    });
    bindNav(() => { S.idea = t.value.trim(); if (S.idea.length < 2) { t.focus(); return err('Cuéntanos un poco más.'); } next(); });
    if (matchMedia('(hover:hover)').matches) t.focus({ preventScroll: true });
  }

  /* ---------- Tus datos ---------- */
  function datos() {
    screen(`<h3 class="fq">¿Cómo te contactamos?</h3><p class="fhint">Te escribimos por WhatsApp y te mandamos copia del presupuesto por email.</p>
      <div class="cfields">
        <label><span>Nombre</span><input class="field" name="name" autocomplete="given-name" value="${esc(S.name || '')}" placeholder="Tu nombre"></label>
        <label><span>WhatsApp</span><input class="field" name="tel" type="tel" inputmode="tel" autocomplete="tel" value="${esc(S.phone || '')}" placeholder="600 000 000"></label>
        <label><span>Email</span><input class="field" name="mail" type="email" autocomplete="email" value="${esc(S.email || '')}" placeholder="tu@email.com"></label>
      </div>
      <div class="consent">
        <label><input type="checkbox" name="adult" ${S.adult ? 'checked' : ''}><span>Tengo 18 años o más</span></label>
        <label><input type="checkbox" name="privacy" ${S.privacy ? 'checked' : ''}><span>Acepto la <a href="/privacidad/" target="_blank" rel="noopener">política de privacidad</a></span></label>
      </div><p class="err" role="alert"></p>`,
      `${backBtn()}<button type="button" class="fnext">Revisar solicitud</button>`);
    const f = (n) => body.querySelector(`[name=${n}]`);
    body.addEventListener('input', () => err(''), { once: true });
    bindNav(() => {
      const name = f('name').value.trim(), tel = f('tel').value.trim(), mail = f('mail').value.trim();
      if (name.length < 2) { f('name').focus(); return err('Escribe tu nombre.'); }
      if (tel.replace(/\D/g, '').length < 9) { f('tel').focus(); return err('Revisa el WhatsApp: necesitamos 9 cifras.'); }
      if (!/^\S+@\S+\.\S+$/.test(mail)) { f('mail').focus(); return err('Revisa el email.'); }
      if (!f('adult').checked) { f('adult').focus(); return err('Para pedir presupuesto tienes que tener 18 años o más.'); }
      if (!f('privacy').checked) { f('privacy').focus(); return err('Marca la casilla de la política de privacidad para seguir.'); }
      Object.assign(S, { name, phone: tel, email: mail, adult: true, privacy: true }); next();
    });
  }

  /* ---------- Repaso con «Cambiar» ---------- */
  function repaso() {
    const go = (k) => steps.indexOf(k);
    const rows = [
      ['Zona', S.zone, 'zona'], ...(S.path === 'Pequeño' ? [] : [['Tamaño', S.size, 'tamano']]),
      ['Primer tatuaje', S.first === 'si' ? 'Sí' : 'No', 'primero'],
      ['Artista', S.artist ? artistName(S.artist) : 'Me da igual', S.presetArtist ? null : 'artista'],
      ['Tu idea', S.idea, 'idea'],
      ['Fotos', S.files.length ? `${S.files.length} adjunta${S.files.length > 1 ? 's' : ''}` : (S.ref ? `Referencia: ${S.ref.title}` : 'Ninguna'), 'idea'],
      ['Contacto', `${S.name} · ${S.phone} · ${S.email}`, 'datos'],
    ];
    screen(`<h3 class="fq">Revisa tu solicitud</h3>
      <dl class="fsum">${rows.map(([k, v, s]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd>${s ? `<button type="button" class="flink" data-go="${go(s)}">Cambiar</button>` : ''}</div>`).join('')}</dl>
      <p class="err" role="alert"></p>`,
      `${backBtn()}<button type="button" class="fnext">Enviar solicitud</button>`);
    body.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => { i = +b.dataset.go; draw(); }));
    bindNav(send);
  }

  // Lo que se guarda en la base de datos (mismo formato que validan las reglas)
  function record() {
    const ref = S.ref ? { titulo: String(S.ref.title || '').slice(0, 120), src: String(S.ref.src || '').slice(0, 300) } : null;
    return {
      origen: ORIGIN, tipo: S.path, zona: S.zone, tamano: S.path === 'Pequeño' ? null : S.size,
      primerTatuaje: S.first === 'si', artistaPedido: S.artist || null,
      detalles: S.idea, referencia: ref, nombre: S.name, whatsapp: S.phone, email: S.email,
      consentimiento: { mayorEdad: S.adult === true, privacidad: S.privacy === true },
    };
  }
  async function send() {
    if (sending) return;
    const btn = nav.querySelector('.fnext');
    if (DB_ENABLED) {
      sending = true; btn.disabled = true; btn.textContent = 'Enviando…';
      try { await submitRequest(record(), S.files); }
      catch (e) {
        console.error(e); sending = false; btn.disabled = false; btn.textContent = 'Reintentar';
        return err('No hemos podido enviarla. Revisa tu conexión y vuelve a intentarlo.');
      }
    }
    steps.push('fin'); i = steps.length - 1; draw();
  }

  /* ---------- Enviada ---------- */
  function fin() {
    const isBot = root.classList.contains('bot');
    screen(`<div class="fdone"><span class="fdone__ok">✓</span><h3 class="fq">¡Recibido, ${esc(S.name.split(' ')[0])}!</h3>
      <p class="fhint">Un artista revisa tu idea y te escribe por WhatsApp con precio y fechas libres. La copia del presupuesto te llega a <b>${esc(S.email)}</b>.</p>
      ${DB_ENABLED ? '' : `<p class="fdemo">Demo: en la versión real esta solicitud llega al momento al panel del estudio, etiquetada como <b>${esc(ORIGIN)}</b>.</p>`}</div>`,
      `<button type="button" class="fback" data-again>Enviar otra idea</button><a class="fnext" href="${isBot ? '/trabajos/' : '#trabajos'}" ${isBot ? '' : 'data-close'}>${isBot ? 'Ver trabajos' : 'Volver a la web'}</a>`);
    prog.style.width = '100%';
    nav.querySelector('[data-again]').addEventListener('click', () => start());
    nav.querySelector('[data-close]')?.addEventListener('click', (e) => { e.preventDefault(); root.querySelector('.chat-min')?.click(); });
  }

  /* ---------- Dudas ---------- */
  function dudas() {
    i = -1; prog.style.width = '0';
    body.innerHTML = `<div class="fstep"><h3 class="fq">Preguntas frecuentes</h3>
      <div class="ffaq">${FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
      <p class="fhint">¿No está tu duda? <a class="link" href="https://wa.me/${WA}?text=${encodeURIComponent('Hola Tezy, tengo una pregunta.')}" target="_blank" rel="noopener">Escríbenos por WhatsApp</a></p></div>`;
    nav.innerHTML = '<button type="button" class="fback">‹ Atrás</button><button type="button" class="fnext">Pedir presupuesto</button>';
    nav.querySelector('.fback').addEventListener('click', () => start());
    nav.querySelector('.fnext').addEventListener('click', () => { S.path = 'A medida'; plan(); i = 0; draw(); });
  }

  /* ---------- Entradas desde otras partes de la web ---------- */
  document.querySelectorAll('[data-artist]').forEach((b) => b.addEventListener('click', () => start({ artist: b.dataset.artist })));
  let ref = null;
  try { ref = JSON.parse(sessionStorage.getItem('tezy-ref') || 'null'); sessionStorage.removeItem('tezy-ref'); } catch (e) { /* sin almacenamiento */ }
  if (ref) root.dataset.autoOpen = '1'; // viene de «Quiero algo así»: el formulario se abre directamente
  start(ref ? { ref } : {});
}
