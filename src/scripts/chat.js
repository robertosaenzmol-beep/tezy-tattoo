import { DB_ENABLED, PHOTOS_ENABLED, submitRequest } from '../lib/db.js';
/* Chat de presupuesto: un formulario guiado con forma de conversación.
   Primero las preguntas básicas (zona, tamaño, primer tatuaje, artista) y luego los detalles.
   El estilo de letra y el diseño se dejan al artista. Sin IA y sin coste por mensaje. */
const root = document.getElementById('chat');
if (root) {
  const msgs = document.getElementById('chat-msgs');
  const comp = document.getElementById('chat-comp');
  const prog = document.getElementById('chat-prog');
  const ARTISTS = JSON.parse(root.dataset.artists);
  const WA = root.dataset.wa;
  const ORIGIN = root.dataset.origin || 'Web';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const ICON = {
    send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12l16-8-6 16-2.5-6.5L4 12z"/></svg>',
    clip: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5l-8.6 8.6a5 5 0 0 1-7.1-7.1l8.6-8.6a3.3 3.3 0 0 1 4.7 4.7L9.9 17.8a1.7 1.7 0 0 1-2.4-2.4l8-8"/></svg>',
  };
  let S, run = 0;

  const scroll = () => { msgs.scrollTop = msgs.scrollHeight; };
  const setProg = (n, total) => { prog.style.width = total ? `${Math.round((n / total) * 100)}%` : '0'; };
  const wait = (ms) => new Promise((r) => setTimeout(r, reduce ? 0 : ms));
  async function bot(html, delay = 550) {
    const my = run;
    const t = document.createElement('div'); t.className = 'typing'; t.innerHTML = '<i></i><i></i><i></i>';
    msgs.append(t); scroll(); await wait(delay); t.remove();
    if (my !== run) return false;
    const m = document.createElement('div'); m.className = 'msg bot'; m.innerHTML = html; msgs.append(m); scroll();
    return true;
  }
  function me(text, extraHtml = '') { const m = document.createElement('div'); m.className = 'msg me'; m.innerHTML = esc(text) + extraHtml; msgs.append(m); scroll(); }
  function note(html) { const m = document.createElement('div'); m.className = 'msg note'; m.innerHTML = html; msgs.append(m); scroll(); }
  // Teclado: si el foco estaba en el compositor, no se pierde al cambiar de pregunta
  let kbd = false;
  addEventListener('keydown', (e) => { if (['Tab', 'Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(e.key)) kbd = true; }, true);
  addEventListener('pointerdown', () => { kbd = false; }, true);
  msgs.tabIndex = -1;
  function setComp(html) {
    const had = comp.contains(document.activeElement) || document.activeElement === msgs;
    if (had && !html) msgs.focus({ preventScroll: true });
    comp.innerHTML = html; requestAnimationFrame(scroll);
    if (html && kbd && (had || document.activeElement === document.body)) comp.querySelector('.opt, .field')?.focus({ preventScroll: true });
  }
  const err = (t) => { const e = comp.querySelector('.err'); if (e) e.textContent = t; };

  comp.addEventListener('focusin', (e) => { if (e.target.matches('input,textarea')) setTimeout(() => e.target.scrollIntoView({ block: 'nearest' }), 300); });

  /* ---------- Piezas del compositor ---------- */
  function choose(options, onPick) {
    setComp(`<div class="opts">${options.map(([v, l], i) => `<button type="button" class="opt" data-i="${i}">${esc(l)}</button>`).join('')}</div>`);
    comp.querySelectorAll('.opt').forEach((b) => b.addEventListener('click', () => { const [v, l] = options[+b.dataset.i]; setComp(''); onPick(v, l); }));
  }
  function ask({ placeholder, multiline = false, type = 'text', attach = false, validate, onSend, value = '' }) {
    setComp(`<div class="row">
      ${attach ? `<label class="attach" title="Adjuntar fotos">${ICON.clip}<input type="file" accept="image/*" multiple aria-label="Adjuntar fotos"></label>` : ''}
      ${multiline ? `<textarea class="field" rows="1" placeholder="${esc(placeholder)}" aria-label="${esc(placeholder)}" enterkeyhint="send"></textarea>` : `<input class="field" type="${type}" placeholder="${esc(placeholder)}" aria-label="${esc(placeholder)}" value="${esc(value)}" enterkeyhint="send" ${type === 'tel' ? 'inputmode="tel" autocomplete="tel"' : ''}>`}
      <button type="button" class="send" aria-label="Enviar">${ICON.send}</button></div>
      <div class="thumbs-pre opts"></div><div class="err" role="alert"></div>`);
    const f = comp.querySelector('.field'); const files = []; files.raw = [];
    if (multiline) f.addEventListener('input', () => { f.style.height = 'auto'; f.style.height = Math.min(f.scrollHeight, 140) + 'px'; });
    if (attach) comp.querySelector('input[type=file]').addEventListener('change', (e) => {
      for (const file of e.target.files) { if (files.length < 3 && file.type.startsWith('image/')) { files.push(URL.createObjectURL(file)); files.raw.push(file); } }
      comp.querySelector('.thumbs-pre').innerHTML = files.map((u) => `<img src="${u}" alt="" style="width:48px;height:48px;object-fit:cover;border-radius:10px">`).join('') + (files.length ? `<span style="font-size:13px;align-self:center">${files.length}/3 fotos</span>` : '');
    });
    const go = () => { const v = f.value.trim(); const problem = validate ? validate(v, files) : (!v && 'Escribe algo para seguir.'); if (problem) return err(problem); setComp(''); onSend(v, files); };
    comp.querySelector('.send').addEventListener('click', go);
    f.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); go(); } });
    if (matchMedia('(hover:hover)').matches) f.focus({ preventScroll: true });
  }

  /* ---------- Inicio ---------- */
  async function start(opts = {}) {
    run++; msgs.innerHTML = ''; setComp(''); setProg(0, 0);
    S = { path: null, artist: opts.artist || null, ref: opts.ref || null };
    const hello = { Instagram: '¡Hola! Gracias por escribirnos desde Instagram. ', WhatsApp: '¡Hola! Gracias por escribirnos por WhatsApp. ' }[ORIGIN] || '¡Hola! ';
    if (!(await bot(`${hello}Somos el equipo de Tezy. Te hacemos unas preguntas rápidas y te mandamos presupuesto.`, 300))) return;
    if (S.ref) {
      await bot(`Has elegido como referencia <b>${esc(S.ref.title)}</b>.<div class="thumbs"><img src="${esc(S.ref.src)}" alt=""></div>`);
      return quote('A medida');
    }
    if (S.artist) { await bot(`Perfecto, se lo pasamos a <b>${esc(artistName(S.artist))}</b>.`); return quote('A medida'); }
    await bot('¿Qué tienes en mente?');
    choose([['m', 'Un diseño a medida'], ['s', 'Algo pequeño (palabra, fecha, símbolo)'], ['d', 'Solo tengo una duda']], (v, l) => {
      me(l); if (v === 'd') faq(); else quote(v === 's' ? 'Pequeño' : 'A medida');
    });
  }
  const artistName = (id) => (ARTISTS.find(([i]) => i === id) || [null, 'el estudio'])[1];

  /* ---------- Presupuesto: primero lo básico, después los detalles ---------- */
  // Si el visitante reinicia el chat a mitad, el recorrido anterior se corta aquí
  const say = async (h) => { if (!(await bot(h))) throw new Error('reinicio'); };
  function quote(kind) { quoteFlow(kind).catch((e) => { if (e.message !== 'reinicio') console.error(e); }); }
  async function quoteFlow(kind) {
    S.path = kind; const small = kind === 'Pequeño';
    const steps = ['zona', ...(small ? [] : ['tamano']), 'primero', ...(S.artist ? [] : ['artista']), 'detalles', 'nombre', 'contacto'];
    const T = steps.length; const at = (k) => setProg(steps.indexOf(k) + 1, T);

    at('zona'); await say('¿En qué zona del cuerpo?');
    const zones = ['Antebrazo', 'Brazo', 'Muñeca', 'Mano o dedo', 'Pierna', 'Tobillo', 'Espalda', 'Pecho', 'Clavícula', 'Cuello o nuca', 'Detrás de la oreja', 'Otra'];
    const zone = await pick(zones.map((z) => [z, z])); S.zone = zone;

    if (!small) {
      at('tamano'); await say('¿Qué tamaño más o menos?');
      S.size = await pick([['s', 'Menos de 10 cm'], ['m', '10–20 cm'], ['l', 'Más de 20 cm'], ['xl', 'Pieza grande o manga']]);
    } else S.size = 'Pequeño';

    at('primero'); await say('¿Es tu primer tatuaje?');
    S.first = await pick([['si', 'Sí, el primero'], ['no', 'No, ya tengo alguno']]);

    if (!S.artist) {
      at('artista'); await say('¿Con quién te gustaría tatuarte?');
      const a = await pickRaw([['any', 'Me da igual'], ...ARTISTS]); S.artist = a === 'any' ? null : a;
    }

    at('detalles');
    await say(small
      ? 'Ahora los detalles: escribe la palabra, fecha o símbolo y cuéntanos cualquier cosa importante. <span style="opacity:.75">La letra y el diseño los vemos contigo.</span>'
      : 'Ahora los detalles: cuéntanos tu idea con tus palabras (qué quieres, si lo ves en black & grey o en color…). <span style="opacity:.75">No hace falta tenerlo claro.</span>' + (PHOTOS_ENABLED ? ' Si tienes fotos de referencia, adjúntalas con el clip.' : ''));
    const { v, files } = await askP({ placeholder: small ? 'Ej.: «Libertad» en la muñeca' : 'Ej.: retrato de mi abuela', multiline: true, attach: PHOTOS_ENABLED, validate: (x) => (x.length < 2 ? 'Cuéntanos un poco más.' : '') });
    S.idea = v; S.photos = files.length; S.files = files.raw || [];
    me(v, files.length ? `<div class="thumbs">${files.map((u) => `<img src="${u}" alt="">`).join('')}</div>` : '');

    at('nombre'); await say('¿Cómo te llamas?');
    askName(() => contact(steps.indexOf('contacto') + 1, T));
  }
  // Versiones con promesa de las piezas del compositor
  const pick = (options) => new Promise((res) => choose(options, (_, l) => { me(l); res(l); }));
  const pickRaw = (options) => new Promise((res) => choose(options, (v, l) => { me(l); res(v); }));
  const askP = (o) => new Promise((res) => ask({ ...o, onSend: (v, files) => res({ v, files }) }));
  function askName(then) {
    ask({ placeholder: 'Tu nombre', type: 'text', validate: (v) => (v.length < 2 ? 'Escribe tu nombre.' : ''), onSend: (v) => { S.name = v; me(v); then(); } });
  }
  async function contact(n, T) {
    setProg(n, T);
    await say(`Encantados, ${esc(S.name.split(' ')[0])}. Déjanos tu WhatsApp y tu email: te escribimos por WhatsApp y te mandamos copia del presupuesto por email.`);
    setComp(`<div class="cfields">
        <label><span>WhatsApp</span><input class="field" type="tel" inputmode="tel" autocomplete="tel" enterkeyhint="next" placeholder="600 000 000"></label>
        <label><span>Email</span><input class="field" type="email" autocomplete="email" enterkeyhint="done" placeholder="tu@email.com"></label>
      </div>
      <div class="consent">
        <label><input type="checkbox" name="adult"><span>Tengo 18 años o más</span></label>
        <label><input type="checkbox" name="privacy"><span>Acepto la <a href="/privacidad/" target="_blank" rel="noopener">política de privacidad</a></span></label>
      </div>
      <button type="button" class="send wide">Continuar ${ICON.send}</button>
      <div class="err" role="alert"></div>`);
    const [tel, mail] = comp.querySelectorAll('.field');
    const adult = comp.querySelector('[name=adult]'), privacy = comp.querySelector('[name=privacy]');
    [adult, privacy].forEach((c) => c.addEventListener('change', () => err('')));
    const go = () => {
      const t1 = tel.value.trim(), m1 = mail.value.trim();
      if (t1.replace(/\D/g, '').length < 9) { tel.focus(); return err('Revisa el WhatsApp: necesitamos 9 cifras.'); }
      if (!/^\S+@\S+\.\S+$/.test(m1)) { mail.focus(); return err('Revisa el email.'); }
      if (!adult.checked) { adult.focus(); return err('Para pedir presupuesto tienes que tener 18 años o más.'); }
      if (!privacy.checked) { privacy.focus(); return err('Marca la casilla de la política de privacidad para seguir.'); }
      S.phone = t1; S.email = m1; S.adult = true; S.privacy = true; setComp(''); me(`${t1} · ${m1}`); summary();
    };
    comp.querySelector('.send').addEventListener('click', go);
    tel.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); mail.focus(); } });
    mail.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); go(); } });
    if (matchMedia('(hover:hover)').matches) tel.focus({ preventScroll: true });
  }
  async function summary() {
    setProg(1, 1);
    const rows = [['Origen', ORIGIN], ['Tipo', S.path], ['Zona', S.zone], ...(S.path === 'Pequeño' ? [] : [['Tamaño', S.size]]), ['Primer tatuaje', S.first.startsWith('Sí') ? 'Sí' : 'No'], ['Artista', S.artist ? artistName(S.artist) : 'Me da igual'],
      ['Detalles', S.idea], ['Fotos', S.photos ? `${S.photos} adjunta${S.photos > 1 ? 's' : ''}` : (S.ref ? `Referencia: ${S.ref.title}` : 'Ninguna')], ['Nombre', S.name], ['WhatsApp', S.phone], ['Email', S.email], ['Consentimiento', S.adult && S.privacy ? 'Sí' : 'No']];
    await bot(`Repasamos:<div style="display:grid;grid-template-columns:auto 1fr;gap:4px 12px;margin-top:8px;font-size:14px">${rows.map(([k, v]) => `<span style="opacity:.7">${esc(k)}</span><span>${esc(v)}</span>`).join('')}</div>`);
    choose([['ok', 'Enviar solicitud'], ['re', 'Empezar de nuevo']], (v) => { if (v === 're') return start(); done(); });
  }
  // Lo que se guarda en la base de datos (mismo formato que validan las reglas)
  function record() {
    const ref = S.ref ? { titulo: String(S.ref.title || '').slice(0, 120), src: String(S.ref.src || '').slice(0, 300) } : null;
    return {
      origen: ORIGIN, tipo: S.path, zona: S.zone, tamano: S.path === 'Pequeño' ? null : S.size,
      primerTatuaje: S.first.startsWith('Sí'), artistaPedido: S.artist || null,
      detalles: S.idea, referencia: ref, nombre: S.name, whatsapp: S.phone, email: S.email,
      consentimiento: { mayorEdad: S.adult === true, privacidad: S.privacy === true },
    };
  }
  async function done() {
    me('Enviar solicitud');
    if (DB_ENABLED) {
      setComp('<p class="note" style="text-align:center">Enviando tu solicitud…</p>');
      try { await submitRequest(record(), S.files || []); }
      catch (e) {
        console.error(e); setComp('');
        await bot('Vaya, no hemos podido enviarla. Revisa tu conexión y vuelve a intentarlo.');
        return choose([['ok', 'Reintentar'], ['re', 'Empezar de nuevo']], (v) => (v === 're' ? start() : done()));
      }
      setComp('');
    }
    await bot(`¡Recibido, ${esc(S.name.split(' ')[0])}! Un artista revisa tu idea y te escribe por WhatsApp. La copia del presupuesto te llega a ${esc(S.email)}.`, 700);
    if (!DB_ENABLED) note(`Demo: en la versión real esta solicitud llega al momento al panel del estudio, etiquetada como <b>${esc(ORIGIN)}</b>.`);
    const isBot = root.classList.contains('bot');
    const after = () => choose([[isBot ? 'web' : 'close', isBot ? 'Ver trabajos del estudio' : 'Volver a la web'], ['re', 'Enviar otra idea']], (v) => {
      if (v === 're') return start();
      if (isBot) location.href = '/trabajos/'; else { after(); setTimeout(() => root.querySelector('.chat-min')?.click()); }
    });
    after();
  }

  /* ---------- Dudas ---------- */
  const FAQ = [
    ['¿Cuánto cuesta un tatuaje?', 'Depende del tamaño, el detalle y las sesiones. Por eso te damos un presupuesto cerrado para tu idea, sin compromiso.'],
    ['¿Hay que dejar señal?', 'Para reservar fecha se deja una señal que se descuenta del precio final. Te contamos el importe con el presupuesto.'],
    ['¿Cómo se cuida un tatuaje?', 'Al terminar te explicamos los cuidados paso a paso y te los mandamos por escrito para que no se te olvide nada.'],
    ['¿Hacéis piercing?', 'Sí, también hacemos piercing. Escríbenos y te contamos.'],
    ['¿Dónde estáis?', 'En la Av. de Guadarrama, 4, en San Sebastián de los Reyes.'],
  ];
  async function faq() {
    S.path = 'Duda'; setProg(0, 0);
    await bot('Claro, ¿qué quieres saber?');
    const menu = () => choose([...FAQ.map(([q], i) => [i, q]), ['p', 'Quiero pedir presupuesto'], ['h', 'Hablar con una persona']], async (v, l) => {
      me(l);
      if (v === 'p') return quote('A medida');
      if (v === 'h') {
        await bot(`Te atendemos por WhatsApp: <a class="link" style="font-size:13px" href="https://wa.me/${WA}?text=${encodeURIComponent('Hola Tezy, tengo una pregunta.')}" target="_blank" rel="noopener">abrir WhatsApp</a>`);
        return menu();
      }
      await bot(FAQ[v][1]); menu();
    });
    menu();
  }

  /* ---------- Entradas desde otras partes de la web ---------- */
  document.querySelectorAll('[data-artist]').forEach((b) => b.addEventListener('click', () => start({ artist: b.dataset.artist })));
  let ref = null;
  try { ref = JSON.parse(sessionStorage.getItem('tezy-ref') || 'null'); sessionStorage.removeItem('tezy-ref'); } catch (e) { /* sin almacenamiento */ }
  if (ref) root.dataset.autoOpen = '1'; // viene de «Quiero algo así»: el chat se abre directamente
  start(ref ? { ref } : {});
}
