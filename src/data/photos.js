// Carga las fotos de src/assets/fotos/tatuajes por su prefijo ("03" -> 03-realismo-chimpance-....png)
const files = import.meta.glob('../assets/fotos/tatuajes/*.{png,jpg,jpeg,webp}', { eager: true, import: 'default' });
export const photo = (prefix) => {
  const key = Object.keys(files).find((k) => k.split('/').pop().startsWith(prefix + '-'));
  if (!key) throw new Error(`Falta la foto ${prefix}`);
  return files[key];
};
