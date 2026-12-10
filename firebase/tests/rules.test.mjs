// Pruebas de las reglas de seguridad contra los emuladores.
// Ejecutar: npx firebase emulators:exec --project demo-tezy "node firebase/tests/rules.test.mjs"
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { readFileSync } from 'node:fs';
import { doc, setDoc, getDoc, updateDoc, serverTimestamp, collection, getDocs, query, where } from 'firebase/firestore';
import { ref, uploadBytes, getBytes } from 'firebase/storage';

const env = await initializeTestEnvironment({
  projectId: 'demo-tezy',
  firestore: { rules: readFileSync('firebase/firestore.rules', 'utf8'), host: '127.0.0.1', port: 8080 },
  storage: { rules: readFileSync('firebase/storage.rules', 'utf8'), host: '127.0.0.1', port: 9199 },
});
await env.clearFirestore();
let pass = 0, fail = 0;
const t = async (name, fn) => { try { await fn(); pass++; console.log('  ✓', name); } catch (e) { fail++; console.log('  ✗', name, '—', e.message); } };

const good = () => ({
  origen: 'Web', tipo: 'A medida', zona: 'Antebrazo', tamano: '10–20 cm', primerTatuaje: true, artistaPedido: 'a1',
  detalles: 'Retrato de mi perro', referencia: null, nombre: 'Laura', whatsapp: '600000000', email: 'l@l.es',
  consentimiento: { mayorEdad: true, privacidad: true }, fotos: [], etapa: 'nueva', asignadoA: 'a1', creadoEn: serverTimestamp(), v: 1,
});

// Equipo: un admin y un artista (a1)
await env.withSecurityRulesDisabled(async (c) => {
  await setDoc(doc(c.firestore(), 'usuarios/admin1'), { rol: 'admin', nombre: 'Estudio' });
  await setDoc(doc(c.firestore(), 'usuarios/art1'), { rol: 'artista', artista: 'a1', nombre: 'Artista 1' });
  await setDoc(doc(c.firestore(), 'usuarios/art2'), { rol: 'artista', artista: 'a2', nombre: 'Artista 2' });
});
const anon = env.unauthenticatedContext().firestore();
const admin = env.authenticatedContext('admin1').firestore();
const art1 = env.authenticatedContext('art1').firestore();
const art2 = env.authenticatedContext('art2').firestore();
const stranger = env.authenticatedContext('nadie').firestore();

console.log('Firestore');
await t('visitante crea una solicitud válida', () => assertSucceeds(setDoc(doc(anon, 'solicitudes/r1'), good())));
await t('visitante NO puede leerla', () => assertFails(getDoc(doc(anon, 'solicitudes/r1'))));
await t('usuario sin ficha de equipo NO puede leerla', () => assertFails(getDoc(doc(stranger, 'solicitudes/r1'))));
await t('admin la lee', () => assertSucceeds(getDoc(doc(admin, 'solicitudes/r1'))));
await t('artista asignado la lee', () => assertSucceeds(getDoc(doc(art1, 'solicitudes/r1'))));
await t('otro artista NO la lee', () => assertFails(getDoc(doc(art2, 'solicitudes/r1'))));
await t('artista lista solo lo suyo', () => assertSucceeds(getDocs(query(collection(art1, 'solicitudes'), where('asignadoA', '==', 'a1')))));
await t('artista NO lista todo', () => assertFails(getDocs(collection(art1, 'solicitudes'))));
await t('admin lista todo', () => assertSucceeds(getDocs(collection(admin, 'solicitudes'))));
await t('artista cambia la etapa', () => assertSucceeds(updateDoc(doc(art1, 'solicitudes/r1'), { etapa: 'presupuestada' })));
await t('artista NO cambia lo que escribió el cliente', () => assertFails(updateDoc(doc(art1, 'solicitudes/r1'), { email: 'x@x.es' })));
await t('visitante NO actualiza', () => assertFails(updateDoc(doc(anon, 'solicitudes/r1'), { etapa: 'cita' })));
await t('sin consentimiento → rechazada', () => assertFails(setDoc(doc(anon, 'solicitudes/r2'), { ...good(), consentimiento: { mayorEdad: false, privacidad: true } })));
await t('etapa distinta de «nueva» → rechazada', () => assertFails(setDoc(doc(anon, 'solicitudes/r3'), { ...good(), etapa: 'cita' })));
await t('campo extra → rechazada', () => assertFails(setDoc(doc(anon, 'solicitudes/r4'), { ...good(), precio: 0 })));
await t('email mal escrito → rechazada', () => assertFails(setDoc(doc(anon, 'solicitudes/r5'), { ...good(), email: 'no-es-email' })));
await t('fecha falsa → rechazada', () => assertFails(setDoc(doc(anon, 'solicitudes/r6'), { ...good(), creadoEn: new Date(2020, 1, 1) })));
await t('origen inventado → rechazada', () => assertFails(setDoc(doc(anon, 'solicitudes/r7'), { ...good(), origen: 'Spam' })));
await t('asignarse a otro artista al crear → rechazada', () => assertFails(setDoc(doc(anon, 'solicitudes/r8'), { ...good(), asignadoA: 'a2' })));
await t('visitante NO lee el equipo', () => assertFails(getDoc(doc(anon, 'usuarios/admin1'))));
await t('artista NO se hace admin', () => assertFails(updateDoc(doc(art1, 'usuarios/art1'), { rol: 'admin' })));

console.log('Storage');
const img = new Uint8Array([0xff, 0xd8, 0xff, 0xd9]);
const sAnon = env.unauthenticatedContext().storage(), sTeam = env.authenticatedContext('admin1').storage();
await t('visitante sube una foto', () => assertSucceeds(uploadBytes(ref(sAnon, 'solicitudes/r1/foto-1.jpg'), img, { contentType: 'image/jpeg' })));
await t('visitante NO la descarga', () => assertFails(getBytes(ref(sAnon, 'solicitudes/r1/foto-1.jpg'))));
await t('equipo la descarga', () => assertSucceeds(getBytes(ref(sTeam, 'solicitudes/r1/foto-1.jpg'))));
await t('visitante NO sobrescribe una foto', () => assertFails(uploadBytes(ref(sAnon, 'solicitudes/r1/foto-1.jpg'), img, { contentType: 'image/jpeg' })));
await t('NO acepta otro tipo de archivo', () => assertFails(uploadBytes(ref(sAnon, 'solicitudes/r1/foto-2.jpg'), img, { contentType: 'application/pdf' })));
await t('NO acepta una 4.ª foto', () => assertFails(uploadBytes(ref(sAnon, 'solicitudes/r1/foto-4.jpg'), img, { contentType: 'image/jpeg' })));
await t('NO acepta subir fuera de solicitudes', () => assertFails(uploadBytes(ref(sAnon, 'otra/cosa.jpg'), img, { contentType: 'image/jpeg' })));

await env.cleanup();
console.log(`\n${pass} correctas, ${fail} fallidas`);
process.exit(fail ? 1 : 0);
