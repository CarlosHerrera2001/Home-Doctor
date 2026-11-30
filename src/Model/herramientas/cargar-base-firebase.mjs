import { readFile } from 'node:fs/promises'
import { createInterface } from 'node:readline/promises'
import { Writable } from 'node:stream'
import { initializeApp, deleteApp } from 'firebase/app'
import { getAuth, signInWithEmailAndPassword, signOut } from 'firebase/auth'
import { getFirestore, collection, getDocs, doc, getDoc, runTransaction, terminate } from 'firebase/firestore'
import { loadEnv } from 'vite'

const base = JSON.parse(await readFile(new URL('../datos/firebase-datos-iniciales.json', import.meta.url), 'utf8'))
const entradas = Object.entries(base.documentos)
if (base.projectId !== 'escuadron-mapache') throw new Error('El destino debe ser escuadron-mapache.')
for (const [ruta, campos] of entradas) {
  if (!/^(tiposProfesion|carreras)\/[a-z-]+$/.test(ruta) || !campos.nombre || (ruta.startsWith('tiposProfesion/') && !campos.profesion)) throw new Error(`Documento inválido: ${ruta}`)
}
console.log('Destino:', base.projectId)
console.log('Catálogo:', entradas.filter(([r]) => r.startsWith('carreras/')).length, 'carreras y', entradas.filter(([r]) => r.startsWith('tiposProfesion/')).length, 'especialidades o áreas.')
if (!process.argv.includes('--aplicar')) {
  console.log('\nVista previa: no se ha escrito nada. Para cargar: npm run firebase:datos -- --aplicar')
  process.exit(0)
}

// Reutiliza la API key pública del proyecto y respeta .env.local. No requiere claves privadas.
const env = loadEnv('development', process.cwd(), 'VITE_')
const config = await readFile(new URL('../servicios/firebase/config.js', import.meta.url), 'utf8')
const apiKey = env.VITE_FIREBASE_API_KEY || config.match(/apiKey:[^\n]*\|\|\s*'([^']+)'/)?.[1]
if (!apiKey) throw new Error('Falta la configuración pública de Firebase.')
if (env.VITE_FIREBASE_PROJECT_ID && env.VITE_FIREBASE_PROJECT_ID !== base.projectId) throw new Error('El proyecto del entorno no coincide con el destino.')

async function preguntar(prompt, oculto = false) {
  if (!process.stdin.isTTY) throw new Error('Ejecuta este comando en una ventana interactiva de CMD.')
  let silenciar = false
  const output = new Writable({ write(chunk, encoding, callback) { if (!silenciar) process.stdout.write(chunk, encoding); callback() } })
  const rl = createInterface({ input: process.stdin, output, terminal: true })
  try {
    const respuesta = rl.question(prompt)
    silenciar = oculto
    return await respuesta
  } finally { silenciar = false; rl.close(); if (oculto) process.stdout.write('\n') }
}

const app = initializeApp({ apiKey, projectId: base.projectId, authDomain: 'escuadron-mapache.firebaseapp.com' }, 'carga-inicial')
const auth = getAuth(app)
const db = getFirestore(app)
try {
  const correo = (await preguntar('Correo de tu administrador: ')).trim()
  const clave = await preguntar('Contraseña (no se muestra): ', true)
  const { user } = await signInWithEmailAndPassword(auth, correo, clave)
  const perfil = await getDoc(doc(db, 'usuarios', user.uid))
  if (!perfil.exists() || perfil.data().rol !== 'administrador' || perfil.data().estado !== 'activo') {
    throw new Error('Primero crea el perfil usuarios/UID del administrador activo en Firebase Console.')
  }
  const normalizar = valor => String(valor ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase().replace(/\s+/g, ' ')
  const claveDocumento = (coleccion, datos) => `${coleccion}|${normalizar(datos.profesion)}|${normalizar(datos.nombre)}`
  const catalogos = await Promise.all(['carreras', 'tiposProfesion'].map(async nombre => {
    const snap = await getDocs(collection(db, nombre))
    return snap.docs.map(d => claveDocumento(nombre, d.data()))
  }))
  const clavesExistentes = new Set(catalogos.flat())
  const pendientes = entradas.filter(([ruta, datos]) => !clavesExistentes.has(claveDocumento(ruta.split('/')[0], datos)))
  const resultado = await runTransaction(db, async tx => {
    const refs = pendientes.map(([ruta]) => doc(db, ruta))
    const snaps = await Promise.all(refs.map(ref => tx.get(ref)))
    const creados = [], existentes = []
    pendientes.forEach(([ruta, campos], i) => {
      if (snaps[i].exists()) existentes.push(ruta)
      else { tx.set(refs[i], campos); creados.push(ruta) }
    })
    return { creados, existentes }
  })
  console.log('Creados:', resultado.creados.length, '| Ya existentes, conservados:', resultado.existentes.length + entradas.length - pendientes.length)
  console.log('No se importaron pacientes ni historiales. Configura QR y precios desde el portal administrador.')
} catch (error) {
  const codigo = error.code || ''
  console.error(codigo === 'permission-denied'
    ? 'Permisos insuficientes: publica firestore.rules y revisa el perfil del administrador.'
    : codigo.startsWith('auth/') ? `No se pudo iniciar sesión (${codigo}). Revisa Email/Password y tus datos.` : error.message)
  process.exitCode = 1
} finally {
  await signOut(auth).catch(() => {})
  await terminate(db)
  await deleteApp(app)
}
