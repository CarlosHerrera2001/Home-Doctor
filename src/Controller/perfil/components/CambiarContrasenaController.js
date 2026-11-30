import { useState } from 'react'
import { EmailAuthProvider, reauthenticateWithCredential, updatePassword } from 'firebase/auth'
import { auth } from '@/Model/servicios/firebase/config'
import { useAuth } from '@/Controller/auth/AuthContext'

import { validarContrasena } from "@/Model/compartido/utils/validacion"

function mensajeDeError(err) {
  switch (err?.code) {
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
    case 'auth/invalid-login-credentials':
      return 'La contraseña actual no es correcta.'
    case 'auth/too-many-requests':
      return 'Demasiados intentos fallidos. Espera unos minutos e intenta de nuevo.'
    case 'auth/network-request-failed':
      return 'No hay conexión. Revisa tu internet e intenta de nuevo.'
    case 'auth/requires-recent-login':
      return 'Por seguridad, cierra sesión y vuelve a entrar antes de cambiar la contraseña.'
    default:
      return 'No se pudo actualizar la contraseña.'
  }
}

export function useCambiarContrasenaController() {
  const { usuario } = useAuth()
  const [actual, setActual] = useState('')
  const [nueva, setNueva] = useState('')
  const [confirmar, setConfirmar] = useState('')
  const [mensaje, setMensaje] = useState(null)
  const [guardando, setGuardando] = useState(false)

  async function guardar(e) {
    e.preventDefault()
    setMensaje(null)

    if (!actual) {
      setMensaje({ tipo: 'error', texto: 'Escribe tu contraseña actual.' })
      return
    }
    const errorContrasena = validarContrasena(nueva)
    if (errorContrasena) {
      setMensaje({ tipo: 'error', texto: errorContrasena })
      return
    }
    if (nueva === actual) {
      setMensaje({ tipo: 'error', texto: 'La nueva contraseña debe ser distinta de la actual.' })
      return
    }
    if (nueva !== confirmar) {
      setMensaje({ tipo: 'error', texto: 'Las contraseñas no coinciden.' })
      return
    }

    setGuardando(true)
    try {
      const cuenta = auth.currentUser
      await reauthenticateWithCredential(cuenta, EmailAuthProvider.credential(cuenta.email, actual))
      await updatePassword(cuenta, nueva)
      setMensaje({ tipo: 'ok', texto: 'Contraseña actualizada.' })
      setActual('')
      setNueva('')
      setConfirmar('')
    } catch (err) {
      setMensaje({ tipo: 'error', texto: mensajeDeError(err) })
    } finally {
      setGuardando(false)
    }
  }
  return { usuario, actual, setActual, nueva, setNueva, confirmar, setConfirmar, mensaje, setMensaje, guardando, setGuardando, guardar }
}

export { mensajeDeError }
