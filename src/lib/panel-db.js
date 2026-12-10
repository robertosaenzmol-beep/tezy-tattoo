/* Panel conectado a Firebase: login, perfil del usuario y solicitudes en tiempo real.
   Solo se usa si DB_ENABLED (hay variables PUBLIC_FIREBASE_*). */
import { fb } from './db.js';

export async function login(email, pass) {
  const { auth, au } = await fb();
  await au.signInWithEmailAndPassword(auth, email.trim(), pass);
}

export async function logout() {
  const { auth, au } = await fb();
  await au.signOut(auth);
}

export async function resetPassword(email) {
  const { auth, au } = await fb();
  await au.sendPasswordResetEmail(auth, email.trim());
}

/** cb(user | null) cada vez que cambia la sesión. */
export async function onAuth(cb) {
  const { auth, au } = await fb();
  return au.onAuthStateChanged(auth, cb);
}

/** Perfil del equipo: usuarios/{uid} → { rol: 'admin' | 'artista', artista?: 'a1', nombre? }. null si no existe. */
export async function loadProfile(uid) {
  const { db, fs } = await fb();
  const snap = await fs.getDoc(fs.doc(db, 'usuarios', uid));
  return snap.exists() ? snap.data() : null;
}

/** Escucha las solicitudes que puede ver este usuario. Devuelve la función para dejar de escuchar. */
export async function watchRequests(profile, onData, onError) {
  const { db, fs } = await fb();
  const col = fs.collection(db, 'solicitudes');
  // El artista solo puede leer lo suyo: la consulta tiene que filtrar igual que las reglas.
  // Se ordena en el navegador para no necesitar índices compuestos.
  const q = profile.rol === 'admin' ? col : fs.query(col, fs.where('asignadoA', '==', profile.artista ?? '—'));
  return fs.onSnapshot(q, (snap) => onData(snap.docs.map((d) => ({ id: d.id, ...d.data() }))), onError);
}

/** Guarda cambios del CRM en una solicitud (solo los campos que permiten las reglas). */
export async function updateRequest(id, patch) {
  const { db, fs } = await fb();
  const data = { ...patch, actualizadoEn: fs.serverTimestamp() };
  if (data.cita?.inicio instanceof Date) data.cita = { ...data.cita, inicio: fs.Timestamp.fromDate(data.cita.inicio) };
  await fs.updateDoc(fs.doc(db, 'solicitudes', id), data);
}
