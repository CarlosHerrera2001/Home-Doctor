import { useState } from 'react'
import { levantarBloqueo, mensajeErrorBloqueo } from '@/Model/bloqueos/bloqueos'

const ETIQUETA_ROL = { profesional: 'Doctor', paciente: 'Paciente', administrador: 'Administrador' }

export function useListaBloqueosController() {
  const [confirmando, setConfirmando] = useState(null)
  const [procesando, setProcesando] = useState(null)
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')

  async function levantar(u) {
    setError('')
    setAviso('')
    setProcesando(u.id)
    try {
      await levantarBloqueo(u.id)
      setAviso(`Se levantó el bloqueo de ${[u.nombre, u.apellido].filter(Boolean).join(' ')}: su cuenta vuelve a estar activa.`)
      setConfirmando(null)
    } catch (err) {
      setError(mensajeErrorBloqueo(err))
    } finally {
      setProcesando(null)
    }
  }
  return { confirmando, setConfirmando, procesando, setProcesando, error, setError, aviso, setAviso, levantar }
}

export { ETIQUETA_ROL }
