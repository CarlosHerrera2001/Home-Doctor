import { useState } from 'react'
import { mensajeErrorBloqueo } from "@/Model/bloqueos/bloqueos"

export function useModalBloqueoController({ tipoInicial = 'temporal', motivoInicial = '', onConfirmar }) {
  const [tipo, setTipo] = useState(tipoInicial)
  const [dias, setDias] = useState(7)
  const [motivo, setMotivo] = useState(motivoInicial)
  const [error, setError] = useState('')
  const [procesando, setProcesando] = useState(false)

  const temporal = tipo === 'temporal'

  async function enviar(e) {
    e.preventDefault()
    setError('')
    setProcesando(true)
    try {
      await onConfirmar({ tipo, dias, motivo })
    } catch (err) {
      setError(mensajeErrorBloqueo(err))
      setProcesando(false)
    }
  }
  return { tipo, setTipo, dias, setDias, motivo, setMotivo, error, setError, procesando, setProcesando, temporal, enviar }
}
