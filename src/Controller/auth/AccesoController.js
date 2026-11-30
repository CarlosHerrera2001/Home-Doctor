
import { useEffect, useState } from 'react'
import { useNavigate } from "react-router-dom"
import { iniciarSesion } from '@/Model/auth/sesion'
import { useAuth } from '@/Controller/auth/AuthContext'

const RUTA_POR_ROL = {
  laboratorio: '/laboratorio',
  paciente: '/paciente',
  profesional: '/doctor',
  administrador: '/admin',
}

function mensajeError(codigo) {
  switch (codigo) {
    case 'auth/invalid-email':
      return 'El correo no es válido.'
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Correo o contraseña incorrectos.'
    case 'auth/too-many-requests':
      return 'Demasiados intentos. Intenta de nuevo en unos minutos.'
    default:
      return 'No se pudo iniciar sesión. Intenta de nuevo.'
  }
}

export function useAccesoController() {
  const [correo, setCorreo] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  const navigate = useNavigate()
  const { usuario, rol, cargando } = useAuth()

  useEffect(() => {
    if (!cargando && usuario && rol && RUTA_POR_ROL[rol]) {
      navigate(RUTA_POR_ROL[rol], { replace: true })
    }
  }, [usuario, rol, cargando, navigate])

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (!correo.trim() && !contrasena.trim()) {
      setError('Complete el correo y la contraseña.')
      return
    }
    if (!correo.trim()) {
      setError('Complete el correo electrónico.')
      return
    }
    if (!contrasena.trim()) {
      setError('Complete la contraseña.')
      return
    }

    setEnviando(true)
    try {
      await iniciarSesion(correo, contrasena)
    } catch (err) {
      setError(mensajeError(err.code))
    } finally {
      setEnviando(false)
    }
  }
  return { correo, setCorreo, contrasena, setContrasena, error, setError, enviando, setEnviando, navigate, usuario, rol, cargando, handleSubmit }
}

export { RUTA_POR_ROL, mensajeError }
