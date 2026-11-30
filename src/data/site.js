// Datos del estudio. Edita aquí y la web se actualiza sola.

export const STUDIO = {
  name: 'Tezy Tattoo',
  tagline: 'Estudio de tatuaje y piercing',
  phone: '+34 911 92 98 76',          // ficha pública (Fresha)
  phoneHref: 'tel:+34911929876',
  mobile: '+34 626 16 68 49',         // página de Facebook del estudio (¿WhatsApp? confirmar)
  whatsappUrl: 'https://wa.me/34626166849',
  email: 'Tezytattoo@gmail.com',      // página de Facebook del estudio
  instagram: '@tezytattoo',           // POR CONFIRMAR
  instagramUrl: 'https://www.instagram.com/',
  address: 'Av. de Guadarrama, 4',
  postal: '28701',
  city: 'San Sebastián de los Reyes',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Tezy+Tattoo+Av.+de+Guadarrama+4+San+Sebasti%C3%A1n+de+los+Reyes',
  hours: 'L–V 11:00–15:00 y 16:30–20:00 · Sáb 11:00–14:00', // de un directorio de 2024: CONFIRMAR
  mapEmbed: 'https://maps.google.com/maps?q=Tezy%20Tattoo%2C%20Av.%20de%20Guadarrama%204%2C%2028701%20San%20Sebasti%C3%A1n%20de%20los%20Reyes&z=16&output=embed',
  reviewsUrl: 'https://www.google.com/maps/search/?api=1&query=Tezy+Tattoo+Av.+de+Guadarrama+4+San+Sebasti%C3%A1n+de+los+Reyes',
};

// Valoraciones públicas (nov 2026). Ideal: conectarlo a Google Places para que se actualice solo.
export const RATING = { google: { score: '4,9', count: 181 }, fresha: { score: '5,0', count: 107 } };

// Reseñas reales de clientes (extractos tal cual, publicadas en internet).
export const REVIEWS = [
  { text: 'Todo de 10, empezando por la atención y la amabilidad, tatúan súper bien, con gran atención al detalle y a la perfección.', who: 'Primer tatuaje en Tezy' },
  { text: 'Me tatué con Miguel, súper bien desde el primer momento, un tatuaje súper fácil de curar, y ahora está perfecto, no ha perdido color.', who: 'Cliente de Miguel' },
  { text: 'Cogí cita con Rubén, hemos visto juntos mi proyecto y me dio muchos consejos. Me sentí en confianza desde el primer minuto.', who: 'Primer tatuaje, con Rubén' },
  { text: 'Un trabajo increíble. El resultado habla por sí solo. Profesionalidad total y trato lo mismo.', who: 'Cliente de Tezy' },
  { text: 'Súper satisfecha de haber elegido este estudio. Toda la experiencia ha sido genial, muy buen trato y el tatuaje ha quedado perfecto.', who: 'Clienta de Tezy' },
  { text: 'Mi primer tatu y he tenido la suerte de encontrar a Rubén.', who: 'Primer tatuaje, con Rubén' },
];

export const ARTISTS = [
  { id: 'ruben', name: 'Rubén', styles: 'Estilos por confirmar', bio: 'Bio corta por rellenar tras el café.' },
  { id: 'a2', name: 'Artista 2', styles: 'Estilos por confirmar', bio: 'Bio corta por rellenar tras el café.' },
];

export const STYLES = ['Blackwork', 'Realismo', 'Fine line', 'Color', 'Lettering'];

// Trabajos del portfolio. Cuando lleguen las fotos reales:
// guarda la imagen en src/assets/trabajos/ y añade `img: 'nombre.jpg'`.
export const WORKS = [
  { artist: 'ruben', style: 'Blackwork', ratio: '4/5' },
  { artist: 'a2', style: 'Fine line', ratio: '1/1' },
  { artist: 'ruben', style: 'Realismo', ratio: '3/4' },
  { artist: 'a2', style: 'Color', ratio: '4/5' },
  { artist: 'ruben', style: 'Blackwork', ratio: '1/1' },
  { artist: 'a2', style: 'Lettering', ratio: '3/4' },
  { artist: 'ruben', style: 'Realismo', ratio: '4/5' },
  { artist: 'a2', style: 'Fine line', ratio: '3/4' },
  { artist: 'ruben', style: 'Blackwork', ratio: '3/4' },
  { artist: 'a2', style: 'Color', ratio: '1/1' },
  { artist: 'ruben', style: 'Lettering', ratio: '4/5' },
  { artist: 'a2', style: 'Fine line', ratio: '4/5' },
];

export const FORM_GROUPS = {
  estilo: [...STYLES, 'No lo sé'],
  tam: ['Pequeño (menos de 10 cm)', 'Mediano (10–20 cm)', 'Grande (más de 20 cm)', 'Sesión completa'],
  primero: ['Sí', 'No'],
  artista: [...ARTISTS.map((a) => [a.id, a.name]), ['igual', 'Me da igual']],
  origen: ['Instagram', 'Google', 'WhatsApp', 'Me lo recomendaron', 'Pasaba por aquí', 'Otro'],
};

export const artistName = (id) => (ARTISTS.find((a) => a.id === id) || {}).name || 'Me da igual';
