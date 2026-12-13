// Datos del estudio. Edita aquí y la web se actualiza sola.

export const STUDIO = {
  name: 'Tezy Tattoo',
  tagline: 'Tu idea, dibujada desde cero',
  phone: '+34 911 92 98 76',                         // ficha pública (Fresha)
  phoneHref: 'tel:+34911929876',
  whatsapp: '+34 626 16 68 49',                      // página de Facebook del estudio: CONFIRMAR
  whatsappNumber: '34626166849',
  email: 'tezytattoo@gmail.com',
  instagram: '@tezytattoo',
  instagramUrl: 'https://www.instagram.com/tezytattoo/',
  address: 'Av. de Guadarrama, 4',
  postal: '28701',
  city: 'San Sebastián de los Reyes',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Tezy+Tattoo+Av.+de+Guadarrama+4+San+Sebasti%C3%A1n+de+los+Reyes',
  mapEmbed: 'https://maps.google.com/maps?q=Tezy%20Tattoo%2C%20Av.%20de%20Guadarrama%204%2C%2028701%20San%20Sebasti%C3%A1n%20de%20los%20Reyes&z=16&output=embed',
  reviewsUrl: 'https://www.google.com/maps/search/?api=1&query=Tezy+Tattoo+Av.+de+Guadarrama+4+San+Sebasti%C3%A1n+de+los+Reyes',
};

// Horario (de un directorio de 2024: CONFIRMAR). Día: 0 = domingo … 6 = sábado. Tramos en horas decimales.
export const HOURS = {
  1: [[11, 15], [16.5, 20]], 2: [[11, 15], [16.5, 20]], 3: [[11, 15], [16.5, 20]], 4: [[11, 15], [16.5, 20]], 5: [[11, 15], [16.5, 20]],
  6: [[11, 14]], 0: [],
};
export const HOURS_TEXT = [['Lunes a viernes', '11:00–15:00 · 16:30–20:00'], ['Sábado', '11:00–14:00'], ['Domingo', 'Cerrado']];

export const RATING = { score: '4,9', count: 181 };

// Reseñas reales de clientes (extractos publicados en internet).
export const REVIEWS = [
  { text: 'Todo de 10, empezando por la atención y la amabilidad. Tatúan súper bien, con gran atención al detalle y a la perfección.', who: 'Reseña de Google' },
  { text: 'Hemos visto juntos mi proyecto y me dio muchos consejos. Me sentí en confianza desde el primer minuto.', who: 'Reseña de Google' },
  { text: 'Un trabajo increíble. El resultado habla por sí solo. Profesionalidad total y trato lo mismo.', who: 'Reseña de Google' },
];

// Artistas: huecos hasta confirmar el equipo con el estudio.
export const ARTISTS = [
  { id: 'a1', name: 'Artista 1', specialty: 'Especialidad por confirmar' },
  { id: 'a2', name: 'Artista 2', specialty: 'Especialidad por confirmar' },
  { id: 'a3', name: 'Artista 3', specialty: 'Especialidad por confirmar' },
];

export const THEMES = [
  { id: 'retratos', name: 'Retratos', cover: '02' },
  { id: 'animales', name: 'Animales', cover: '03' },
  { id: 'religioso', name: 'Religioso y chicano', cover: '06' },
  { id: 'cine', name: 'Cine y series', cover: '18' },
  { id: 'anime', name: 'Anime', cover: '12' },
  { id: 'color', name: 'Color', cover: '08' },
];

// Trabajos (capturas de su Instagram para la propuesta; en la web final, originales del estudio).
// file = prefijo del archivo en src/assets/fotos/tatuajes/
export const WORKS = [
  { file: '01', title: 'Dalí y calavera', zone: 'Antebrazo', themes: ['retratos'] },
  { file: '02', title: 'Rostro de mujer', zone: 'Antebrazo', themes: ['retratos'] },
  { file: '03', title: 'Chimpancé', zone: 'Antebrazo', themes: ['animales'] },
  { file: '04', title: 'Memento mori', zone: 'Brazo', themes: ['retratos'] },
  { file: '05', title: 'Michael Scofield', zone: 'Hombro', themes: ['cine', 'retratos'] },
  { file: '06', title: 'Virgen con rosario', zone: 'Brazo', themes: ['religioso'] },
  { file: '07', title: 'Chicana', zone: 'Brazo', themes: ['religioso'] },
  { file: '08', title: 'Hannya y peonías', zone: 'Brazo completo', themes: ['color'] },
  { file: '09', title: 'Dragon Ball', zone: 'Brazo completo', themes: ['anime', 'color'] },
  { file: '10', title: 'Amortiguador Öhlins', zone: 'Gemelo', themes: ['color'] },
  { file: '11', title: 'Pulpo y faro', zone: 'Antebrazo', themes: ['animales', 'color'] },
  { file: '12', title: 'Anime black & grey', zone: 'Brazo completo', themes: ['anime'] },
  { file: '13', title: 'Rosario y vela', zone: 'Antebrazo', themes: ['religioso'] },
  { file: '14', title: 'Poseidón', zone: 'Brazo completo', themes: ['retratos'] },
  { file: '15', title: 'Rosa de billetes', zone: 'Mano', themes: ['retratos'] },
  { file: '16', title: 'Nosferatu', zone: 'Brazo', themes: ['cine', 'retratos'] },
  { file: '17', title: 'Tigre y águila', zone: 'Brazo', themes: ['animales'] },
  { file: '18', title: 'Peaky Blinders', zone: 'Espalda completa', themes: ['cine'] },
  { file: '19', title: 'Kylo Ren', zone: 'Brazo', themes: ['cine', 'color'] },
  { file: '20', title: 'Nezuko', zone: 'Pierna', themes: ['anime', 'color'] },
  { file: '21', title: 'Lobo y flores', zone: 'Antebrazo', themes: ['animales'] },
  { file: '22', title: 'Itachi', zone: 'Antebrazo', themes: ['anime', 'color'] },
];
export const STRIP = ['03', '01', '06', '17', '02', '16', '21', '05', '13', '19', '15', '07'];
export const HERO_PHOTO = '03';

export const waLink = (text) => `https://wa.me/${STUDIO.whatsappNumber}?text=${encodeURIComponent(text)}`;

// Merch: PROPUESTA. Productos, diseños y precios por confirmar con el estudio.
// Se pide por WhatsApp (o se recoge en el estudio); sin pasarela de pago por ahora.
export const MERCH = [
  { id: 'camiseta', kind: 'tee', name: 'Camiseta «Mirada»', desc: 'Algodón grueso negro con el chimpancé estampado.', price: 'Precio por confirmar' },
  { id: 'sudadera', kind: 'hoodie', name: 'Sudadera Tezy', desc: 'Con capucha, logo bordado en el pecho.', price: 'Precio por confirmar' },
  { id: 'gorra', kind: 'cap', name: 'Gorra bordada', desc: 'Visera curva, «T» naranja bordada.', price: 'Precio por confirmar' },
  { id: 'lamina', kind: 'print', name: 'Lámina A3', desc: 'Diseños originales del estudio, papel de 300 g.', price: 'Precio por confirmar' },
  { id: 'pegatinas', kind: 'sticker', name: 'Pack de pegatinas', desc: 'Seis pegatinas de vinilo con flashes del estudio.', price: 'Precio por confirmar' },
  { id: 'regalo', kind: 'gift', name: 'Tarjeta regalo', desc: 'Regala un tatuaje: tú eliges el importe.', price: 'Importe a tu elección', tag: 'Ideal para regalar' },
];

// Preguntas frecuentes. Respuestas generales: confirmar con el estudio (señal, plazos, precios).
export const FAQ = [
  { q: '¿Cuánto cuesta un tatuaje?', a: 'Depende del tamaño, la zona y el nivel de detalle. Cuéntanos tu idea en el formulario de presupuesto y te damos un precio cerrado antes de reservar, sin compromiso.' },
  { q: '¿Cuánto tardáis en responder?', a: 'Un artista revisa cada solicitud y te contesta por WhatsApp con precio y fechas libres, normalmente en uno o dos días.' },
  { q: '¿Hay que dejar señal para reservar?', a: 'Sí. Para guardar tu fecha pedimos una señal que se descuenta del precio final. Te explicamos el importe al enviarte el presupuesto.' },
  { q: '¿Podéis tatuar un diseño que traigo yo?', a: 'Claro. Adjunta tus referencias en el formulario de presupuesto; el artista las adapta a tu piel y a la zona para que el resultado quede bien con los años.' },
  { q: 'Es mi primer tatuaje, ¿cómo va?', a: 'Te acompañamos en todo: elegimos juntos tamaño y zona, te explicamos la sesión y te damos los cuidados por escrito al terminar.' },
  { q: '¿Hay edad mínima?', a: 'Tatuamos a mayores de 18 años. El día de la cita te pediremos el DNI y firmarás el consentimiento informado.' },
  { q: '¿Cómo se cuida un tatuaje?', a: 'Te damos las indicaciones al terminar y te escribimos durante la curación por si tienes dudas. Lo básico: limpieza suave, crema y nada de sol ni piscina las primeras semanas.' },
];
