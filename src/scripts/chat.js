/* Chat de presupuesto: un formulario guiado con forma de conversación.
   Tres caminos: personalizado, exprés (algo pequeño) y dudas. Sin IA y sin coste por mensaje. */
const root = document.getElementById('chat');
if (root) {
  const msgs = document.getElementById('chat-msgs');
  const comp = document.getElementById('chat-comp');
  const prog = document.getElementById('chat-prog');
  const ARTISTS = JSON.parse(root.dataset.artists);
  const WA = root.dataset.wa;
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
  function setComp(html) { comp.innerHTML = html; }
  const err = (t) => { const e = comp.querySelector('.err'); if (e) e.textContent = t; };

  /* ---------- Piezas del compositor ---------- */
  function choose(options, onPick) {
    setComp(`<div class="opts">${options.map(([v, l], i) => `<button type="button" class="opt" data-i="${i}">${esc(l)}</button>`).join('')}</div>`);
    comp.querySelectorAll('.opt').forEach((b) => b.addEventListener('click', () => { const [v, l] = options[+b.dataset.i]; setComp(''); onPick(v, l); }));
  }
  function ask({ placeholder, multiline = false, type = 'text', attach = false, validate, onSend, value = '' }) {
    setComp(`<div class="row">
      ${attach ? `<label class="attach" title="Adjuntar fotos">${ICON.clip}<input type="file" accept="image/*" multiple></label>` : ''}
      ${multiline ? `<textarea class="field" rows="1" placeholder="${esc(placeholder)}"></textarea>` : `<input class="field" type="${type}" placeholder="${esc(placeholder)}" value="${esc(value)}" ${type === 'tel' ? 'inputmode="tel" autocomplete="tel"' : ''}>`}
      <button type="button" class="send" aria-label="Enviar">${ICON.send}</button></div>
      <div class="thumbs-pre opts"></div><div class="err" role="alert"></div>`);
    const f = comp.querySelector('.field'); const files = [];
    if (multiline) f.addEventListener('input', () => { f.style.height = 'auto'; f.style.height = Math.min(f.scrollHeight, 140) + 'px'; });
    if (attach) comp.querySelector('input[type=file]').addEventListener('change', (e) => {
      for (const file of e.target.files) { if (files.length < 3 && file.type.startsWith('image/')) files.push(URL.createObjectURL(file)); }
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
    if (!(await bot('¡Hola! Somos el equipo de Tezy. Te hacemos unas preguntas rápidas y te mandamos presupuesto.', 300))) return;
    if (S.ref) {
      await bot(`Has elegido como referencia <b>${esc(S.ref.title)}</b>.<div class="thumbs"><img src="${esc(S.ref.src)}" alt=""></div>`);
      return personal();
    }
    if (S.artist) { await bot(`Perfecto, se lo pasamos a <b>${esc(artistName(S.artist))}</b>.`); return personal(); }
    await bot('¿Qué te quieres tatuar?');
    choose([['p', 'Una pieza personalizada'], ['x', 'Algo pequeño (palabra, fecha, símbolo)'], ['d', 'Solo tengo una duda']], (v, l) => {
      me(l); if (v === 'p') personal(); else if (v === 'x') express(); else faq();
    });
  }
  const artistName = (id) => (ARTISTS.find(([i]) => i === id) || [null, 'el estudio'])[1];

  /* ---------- Camino personalizado ---------- */
  async function personal() {
    S.path = 'Personalizado'; const T = S.artist ? 5 : 6; let n = 0;
    setProg(++n, T);
    await bot('Cuéntanos tu idea con tus palabras. <span style="opacity:.75">No hace falta tenerlo claro.</span> Si tienes fotos de referencia, adjúntalas con el clip.');
    ask({ placeholder: 'Ej.: un retrato de mi abuela en el antebrazo…', multiline: true, attach: true, validate: (v) => (v.length < 4 ? 'Cuéntanos un poco más.' : ''),
      onSend: async (v, files) => {
        S.idea = v; S.photos = files.length;
        me(v, files.length ? `<div class="thumbs">${files.map((u) => `<img src="${u}" alt="">`).join('')}</div>` : '');
        setProg(++n, T); await bot('¿En qué zona del cuerpo?');
        choose(['Antebrazo', 'Brazo', 'Pierna', 'Espalda', 'Pecho', 'Mano', 'Cuello', 'Otra'].map((z) => [z, z]), async (z) => {
          S.zone = z; me(z); setProg(++n, T); await bot('¿Qué tamaño más o menos?');
          choose([['s', 'Menos de 10 cm'], ['m', '10–20 cm'], ['l', 'Más de 20 cm'], ['xl', 'Pieza grande o manga']], async (_, size) => {
            S.size = size; me(size);
            const next = async () => { setProg(++n, T); await bot('¿Cómo te llamas?'); askName(() => contact(++n, T)); };
            if (S.artist) return next();
            setProg(++n, T); await bot('¿Con quién te gustaría tatuarte?');
            choose([['any', 'Me da igual'], ...ARTISTS], (a, l) => { S.artist = a === 'any' ? null : a; me(l); next(); });
          });
        });
      } });
  }
  function askName(then) {
    ask({ placeholder: 'Tu nombre', validate: (v) => (v.length < 2 ? 'Escribe tu nombre.' : ''), onSend: (v) => { S.name = v; me(v); then(); } });
  }
  async function contact(n, T) {
    setProg(n, T);
    await bot(`Encantados, ${esc(S.name.split(' ')[0])}. ¿Por dónde te respondemos?`);
    let via = 'WhatsApp';
    const draw = () => {
      const wa = via === 'WhatsApp';
      setComp(`<div class="seg" role="group" aria-label="Canal"><button type="button" class="${wa ? 'on' : ''}" data-v="WhatsApp">WhatsApp</button><button type="button" class="${wa ? '' : 'on'}" data-v="Email">Email</button></div>
        <div class="row"><input class="field" type="${wa ? 'tel' : 'email'}" ${wa ? 'inputmode="tel" autocomplete="tel"' : 'autocomplete="email"'} placeholder="${wa ? 'Tu WhatsApp (600 000 000)' : 'tu@email.com'}"><button type="button" class="send" aria-label="Enviar">${ICON.send}</button></div>
        <div class="err" role="alert"></div>`);
      comp.querySelectorAll('.seg button').forEach((b) => b.addEventListener('click', () => { via = b.dataset.v; draw(); }));
      const f = comp.querySelector('.field');
      const go = () => {
        const v = f.value.trim();
        const bad = wa ? v.replace(/\D/g, '').length < 9 && 'Revisa el número: necesitamos 9 cifras.' : !/^\S+@\S+\.\S+$/.test(v) && 'Revisa el email.';
        if (bad) return err(bad);
        S.via = via; S.contact = v; setComp(''); me(v); summary();
      };
      comp.querySelector('.send').addEventListener('click', go);
      f.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); go(); } });
    };
    draw();
  }
  async function summary() {
    setProg(1, 1);
    const rows = S.path === 'Exprés'
      ? [['Qué', `${S.text} (${S.letter})`], ['Zona', S.zone], ['Nombre', S.name], [S.via, S.contact]]
      : [['Idea', S.idea], ['Fotos', S.photos ? `${S.photos} adjunta${S.photos > 1 ? 's' : ''}` : (S.ref ? `Referencia: ${S.ref.title}` : 'Ninguna')], ['Zona', S.zone], ['Tamaño', S.size], ['Artista', S.artist ? artistName(S.artist) : 'Me da igual'], ['Nombre', S.name], [S.via, S.contact]];
    await bot(`Repasamos:<div style="display:grid;grid-template-columns:auto 1fr;gap:4px 12px;margin-top:8px;font-size:14px">${rows.map(([k, v]) => `<span style="opacity:.7">${esc(k)}</span><span>${esc(v)}</span>`).join('')}</div>`);
    choose([['ok', 'Enviar solicitud'], ['re', 'Empezar de nuevo']], (v) => { if (v === 're') return start(); done(); });
  }
  async function done() {
    me('Enviar solicitud');
    const by = S.via === 'Email' ? 'por email' : 'por WhatsApp';
    await bot(`¡Recibido, ${esc(S.name.split(' ')[0])}! ${S.path === 'Exprés' ? 'Te pasamos precio y huecos libres' : 'Un artista revisa tu idea y te manda el presupuesto'} ${by}.`, 700);
    note('Demo: en la versión real esta solicitud llega al momento al panel del estudio, con su origen etiquetado.');
    choose([['re', 'Enviar otra idea']], () => start());
  }

  /* ---------- Camino exprés ---------- */
  async function express() {
    S.path = 'Exprés'; const T = 4;
    setProg(1, T); await bot('¿Qué palabra, fecha o símbolo quieres? Escríbelo y te lo enseñamos en varias letras.');
    const styles = [['fina', 'Fina'], ['script', 'Manuscrita'], ['gotica', 'Gótica'], ['maquina', 'Máquina de escribir']];
    let letter = null;
    setComp(`<div class="row"><input class="field" type="text" maxlength="28" placeholder="Ej.: Mamá, 12.03.2019, Libertad…"></div>
      <div class="lett">${styles.map(([k, l]) => `<button type="button" data-k="${k}" data-l="${l}"><small>${l}</small><span class="f-${k}">Tu texto</span></button>`).join('')}</div>
      <div class="err" role="alert"></div>`);
    const f = comp.querySelector('.field');
    f.addEventListener('input', () => comp.querySelectorAll('.lett span').forEach((s) => { s.textContent = f.value || 'Tu texto'; }));
    if (matchMedia('(hover:hover)').matches) f.focus({ preventScroll: true });
    comp.querySelectorAll('.lett button').forEach((b) => b.addEventListener('click', async () => {
      const v = f.value.trim(); if (!v) return err('Escribe primero el texto.');
      letter = b.dataset.l; S.text = v; S.letter = letter; setComp('');
      me(`${v} · letra ${letter.toLowerCase()}`);
      setProg(2, T); await bot('¿Dónde lo quieres?');
      choose(['Muñeca', 'Dedo', 'Antebrazo', 'Tobillo', 'Detrás de la oreja', 'Clavícula', 'Otra'].map((z) => [z, z]), async (z) => {
        S.zone = z; me(z); setProg(3, T); await bot('¿Cómo te llamas?');
        askName(async () => {
          setProg(4, T); await bot(`Genial, ${esc(S.name.split(' ')[0])}. ¿Tu WhatsApp? Te pasamos precio y huecos por ahí.`);
          ask({ placeholder: 'Tu WhatsApp (600 000 000)', type: 'tel', validate: (v2) => (v2.replace(/\D/g, '').length < 9 ? 'Revisa el número: necesitamos 9 cifras.' : ''),
            onSend: (v2) => { S.via = 'WhatsApp'; S.contact = v2; me(v2); summary(); } });
        });
      });
    }));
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
      if (v === 'p') return personal();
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
  start(ref ? { ref } : {});
}
