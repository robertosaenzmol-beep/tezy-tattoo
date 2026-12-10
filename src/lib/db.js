/* Conexión con Firebase (base de datos + fotos).
   Se activa solo si están las variables PUBLIC_FIREBASE_* (ver .env.example).
   Sin ellas la web funciona en modo demo y no envía nada. */
const env = import.meta.env;
const config = {
  apiKey: env.PUBLIC_FIREBASE_API_KEY,
  authDomain: env.PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: env.PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: env.PUBLIC_FIREBASE_STORAGE_BUCKET,
  appId: env.PUBLIC_FIREBASE_APP_ID,
};
export const DB_ENABLED = Boolean(config.apiKey && config.projectId);
// Las fotos necesitan Storage (plan Blaze). Sin bucket configurado, el chat no ofrece adjuntar fotos.
export const PHOTOS_ENABLED = !DB_ENABLED || Boolean(config.storageBucket);
const EMULATORS = env.PUBLIC_FIREBASE_EMULATORS === 'true';

let ready;
/** Carga Firebase solo cuando hace falta, para no pesar en la web. */
export function fb() {
  if (!DB_ENABLED) return Promise.reject(new Error('Firebase no configurado'));
  ready ??= (async () => {
    const [{ initializeApp }, fs, st, au] = await Promise.all([
      import('firebase/app'), import('firebase/firestore'), import('firebase/storage'), import('firebase/auth'),
    ]);
    const app = initializeApp(config);
    const db = fs.getFirestore(app), storage = st.getStorage(app), auth = au.getAuth(app);
    if (EMULATORS) {
      const host = location.hostname;
      fs.connectFirestoreEmulator(db, host, 8080);
      st.connectStorageEmulator(storage, host, 9199);
      au.connectAuthEmulator(auth, `http://${host}:9099`, { disableWarnings: true });
    }
    return { app, db, storage, auth, fs, st, au };
  })();
  return ready;
}

/** Reduce una foto a máx. 1600 px y JPEG para que suba rápido y ocupe poco. */
async function shrink(file, max = 1600) {
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    return await new Promise((res) => c.toBlob((b) => res(b || file), 'image/jpeg', 0.85));
  } catch { return file; }
}

/** Guarda una solicitud del chat. Devuelve su id. */
export async function submitRequest(data, files = []) {
  const { db, storage, fs, st } = await fb();
  const ref = fs.doc(fs.collection(db, 'solicitudes'));
  const fotos = [];
  for (const [i, file] of (PHOTOS_ENABLED ? files : []).slice(0, 3).entries()) {
    const path = `solicitudes/${ref.id}/foto-${i + 1}.jpg`;
    await st.uploadBytes(st.ref(storage, path), await shrink(file), { contentType: 'image/jpeg' });
    fotos.push(path);
  }
  await fs.setDoc(ref, {
    ...data,
    fotos,
    etapa: 'nueva',
    asignadoA: data.artistaPedido ?? null,
    creadoEn: fs.serverTimestamp(),
    v: 1,
  });
  return ref.id;
}
