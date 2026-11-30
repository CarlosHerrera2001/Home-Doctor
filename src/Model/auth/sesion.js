import { signInWithEmailAndPassword, signOut } from 'firebase/auth'
import { auth } from '@/Model/servicios/firebase/config'

export const iniciarSesion = (correo, contrasena) => signInWithEmailAndPassword(auth, correo, contrasena)
export const cerrarSesion = () => signOut(auth)
