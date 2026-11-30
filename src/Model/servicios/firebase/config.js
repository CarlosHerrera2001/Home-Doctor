import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
// Nota: ya no se usa firebase/storage â€” las fotos y adjuntos se suben a Cloudinary
// La configuración y las subidas están en Model/servicios/cloudinary/.

// NUNCA pegar aquÃ­ credenciales del Admin SDK / cuenta de servicio.
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyDqf5cmFTx1hj_SrdYCrwZcVaiWpoFMQ2w',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'escuadron-mapache.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'escuadron-mapache',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'escuadron-mapache.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '630951200767',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:630951200767:web:862c97186e113f798b49ca',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-559DQ9NH9M',
}

const app = initializeApp(firebaseConfig)

export const auth = getAuth(app)
export const db = getFirestore(app)
export { firebaseConfig }
export default app
