// Datos de EJEMPLO para la demo del panel. No hay base de datos todavía:
// todo vive en memoria y se reinicia al recargar la página.
// Cada solicitud tiene los mismos campos que envía el chat de presupuesto de la web
// (Origen, Tipo, Zona, Tamaño, Primer tatuaje, Artista, Detalles, Fotos, Nombre, WhatsApp, Email).
// Las fechas de las citas son relativas al lunes de la semana actual.

export const USERS = [
  { id: 'a1', name: 'Artista 1', role: 'artist', email: 'artista1@tezytattoo.es' },
  { id: 'a2', name: 'Artista 2', role: 'artist', email: 'artista2@tezytattoo.es' },
  { id: 'a3', name: 'Artista 3', role: 'artist', email: 'artista3@tezytattoo.es' },
  { id: 'admin', name: 'Estudio', role: 'admin', email: 'estudio@tezytattoo.es' },
];

// Etapas del proceso de venta
export const STAGES = [
  { id: 'nueva', label: 'Solicitud nueva', short: 'Nueva' },
  { id: 'presupuestada', label: 'Presupuesto enviado', short: 'Presupuestada' },
  { id: 'senal', label: 'Aceptado, falta la señal', short: 'Falta señal' },
  { id: 'cita', label: 'Cita reservada', short: 'Cita' },
  { id: 'hecho', label: 'Tatuado', short: 'Hecho' },
];

// Por dónde entra la solicitud: chat de la web (/), enlace de Instagram (/ig/) o de WhatsApp (/wa/)
export const ORIGINS = ['Web', 'Instagram', 'WhatsApp'];
export const TYPES = ['A medida', 'Pequeño'];
export const SIZES = ['Menos de 10 cm', '10–20 cm', 'Más de 20 cm', 'Pieza grande o manga'];

// type: 'A medida' | 'Pequeño' · size: solo en 'A medida' (null en 'Pequeño')
// pref: artista que pidió el cliente (null = «Me da igual») · artist: a quién se ha asignado
// photos: fotos de referencia adjuntas · ref: obra de la galería elegida como referencia
// h = horas desde que llegó la solicitud
// appt.d = día desde el lunes de esta semana (0 = lunes, 7 = lunes siguiente)
export const CLIENTS = [
  { id: 'c1', name: 'Laura Gómez', phone: '612 418 903', email: 'laura.gomez@gmail.com', origin: 'Instagram', type: 'Pequeño', zone: 'Muñeca', size: null, first: true,
    pref: 'a2', artist: 'a2', stage: 'nueva', h: 2, photos: 0,
    idea: 'La palabra «Respira» en la muñeca izquierda, pequeña y discreta. Es mi primer tatuaje y me da un poco de respeto.' },
  { id: 'c2', name: 'Daniel Ruiz', phone: '634 207 551', email: 'druiz.85@hotmail.com', origin: 'Web', type: 'A medida', zone: 'Brazo', size: 'Pieza grande o manga', first: false,
    pref: 'a1', artist: 'a1', stage: 'nueva', h: 5, photos: 3,
    idea: 'Media manga en black & grey con motivos japoneses: ola, flor de cerezo y nubes. Que conecte con un tatuaje que ya tengo en el hombro.' },
  { id: 'c13', name: 'Sofía Vidal', phone: '647 552 018', email: 'sofiavidal@gmail.com', origin: 'Web', type: 'A medida', zone: 'Cuello o nuca', size: 'Menos de 10 cm', first: true,
    pref: null, artist: 'a3', stage: 'nueva', h: 9, photos: 1,
    idea: 'Una ramita de lavanda fina en la nuca, en negro. Adjunto una foto de algo parecido.' },
  { id: 'c3', name: 'Marta Sanz', phone: '655 930 114', email: 'marta.sanz@outlook.es', origin: 'Web', type: 'A medida', zone: 'Pierna', size: 'Más de 20 cm', first: false,
    pref: null, artist: 'a1', stage: 'nueva', h: 26, photos: 3,
    idea: 'Retrato realista de mi perro (border collie) en el muslo. Tengo varias fotos buenas de él.' },
  { id: 'c14', name: 'Mario Gil', phone: '691 304 776', email: 'mariogil.mg@gmail.com', origin: 'WhatsApp', type: 'Pequeño', zone: 'Mano o dedo', size: null, first: false,
    pref: 'a2', artist: 'a2', stage: 'nueva', h: 58, photos: 0,
    idea: 'Las iniciales «M · A» en el lateral del dedo anular.' },
  { id: 'c15', name: 'Elena Prado', phone: '622 118 450', email: 'elena.prado@yahoo.es', origin: 'Web', type: 'A medida', zone: 'Pecho', size: '10–20 cm', first: false,
    pref: null, artist: 'a3', stage: 'nueva', h: 120, photos: 0, ref: 'Virgen con rosario',
    idea: 'Algo en la línea de la Virgen con rosario de vuestra galería, pero más pequeño y debajo de la clavícula.' },
  { id: 'c12', name: 'Hugo Prieto', phone: '626 571 903', email: 'hugo.prieto@gmail.com', origin: 'Instagram', type: 'Pequeño', zone: 'Clavícula', size: null, first: true,
    pref: 'a2', artist: 'a2', stage: 'presupuestada', h: 30, photos: 1,
    idea: 'Constelación de Leo en la clavícula, muy fina.', quote: { price: 70, sessions: 1, deposit: 30 } },
  { id: 'c4', name: 'Iván Moreno', phone: '688 512 007', email: 'ivanmoreno@gmail.com', origin: 'WhatsApp', type: 'Pequeño', zone: 'Antebrazo', size: null, first: true,
    pref: null, artist: 'a3', stage: 'presupuestada', h: 50, photos: 0,
    idea: 'La fecha 14·03·2019 en el antebrazo, por dentro.', quote: { price: 90, sessions: 1, deposit: 30 } },
  { id: 'c5', name: 'Carla Jiménez', phone: '611 774 265', email: 'carla.jimenez@gmail.com', origin: 'Web', type: 'A medida', zone: 'Antebrazo', size: '10–20 cm', first: false,
    pref: 'a2', artist: 'a2', stage: 'senal', h: 72, photos: 0, ref: 'Hannya y peonías',
    idea: 'Me encantan las peonías de la Hannya de la galería. Solo las flores, en color, con algunas hojas.', quote: { price: 220, sessions: 1, deposit: 50 } },
  { id: 'c6', name: 'Sergio Navarro', phone: '622 845 390', email: 'sergio.nav@gmail.com', origin: 'Instagram', type: 'A medida', zone: 'Antebrazo', size: 'Más de 20 cm', first: false,
    pref: 'a1', artist: 'a1', stage: 'cita', h: 140, photos: 2,
    idea: 'Serpiente en black & grey enrollada alrededor del antebrazo.', quote: { price: 380, sessions: 2, deposit: 80 }, appt: { d: 1, hour: 11, dur: 4 } },
  { id: 'c7', name: 'Lucía Ortega', phone: '699 102 448', email: 'lucia.ortega@icloud.com', origin: 'Web', type: 'Pequeño', zone: 'Detrás de la oreja', size: null, first: true,
    pref: null, artist: 'a2', stage: 'cita', h: 160, photos: 0,
    idea: 'Una lunita pequeña detrás de la oreja derecha.', quote: { price: 70, sessions: 1, deposit: 30 }, appt: { d: 3, hour: 17, dur: 1 } },
  { id: 'c8', name: 'Pablo Herrera', phone: '645 330 872', email: 'pabloherrera@gmail.com', origin: 'Instagram', type: 'A medida', zone: 'Espalda', size: 'Pieza grande o manga', first: false,
    pref: 'a1', artist: 'a1', stage: 'cita', h: 200, photos: 3,
    idea: 'Polilla con luna en la espalda alta, grande y con mucho contraste.', quote: { price: 450, sessions: 2, deposit: 100 }, appt: { d: 9, hour: 10, dur: 5 } },
  { id: 'c9', name: 'Nerea Castro', phone: '617 209 334', email: 'nerea.castro@gmail.com', origin: 'WhatsApp', type: 'A medida', zone: 'Antebrazo', size: '10–20 cm', first: true,
    pref: 'a3', artist: 'a3', stage: 'cita', h: 220, photos: 2,
    idea: 'Línea de montañas fina en el antebrazo, con un pequeño sol.', quote: { price: 120, sessions: 1, deposit: 30 }, appt: { d: 10, hour: 16, dur: 2 } },
  { id: 'c10', name: 'Álex Romero', phone: '603 881 259', email: 'alex.romero@gmail.com', origin: 'Web', type: 'A medida', zone: 'Pierna', size: 'Más de 20 cm', first: false,
    pref: null, artist: 'a1', stage: 'cita', h: 260, photos: 1,
    idea: 'Ola japonesa en el gemelo, en negro y gris.', quote: { price: 300, sessions: 1, deposit: 70 }, appt: { d: 12, hour: 12, dur: 4 } },
  { id: 'c11', name: 'Irene Delgado', phone: '658 446 120', email: 'irene.delgado@gmail.com', origin: 'WhatsApp', type: 'A medida', zone: 'Pierna', size: 'Más de 20 cm', first: false,
    pref: 'a3', artist: 'a3', stage: 'hecho', h: 400, photos: 2,
    idea: 'Calavera realista con flores en el muslo.', quote: { price: 420, sessions: 2, deposit: 90 } },
];
