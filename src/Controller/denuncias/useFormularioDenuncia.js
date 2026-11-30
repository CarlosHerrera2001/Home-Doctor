import { useState } from 'react'
import { useAuth } from '@/Controller/auth/AuthContext'
import { crearDenuncia, MOTIVOS } from '@/Model/denuncias/denuncias'
import { mensajeErrorSubida } from '@/Model/servicios/archivos'

export function useFormularioDenuncia(id, nombre) {
  const { usuario } = useAuth()
  const [motivo, setMotivo] = useState(MOTIVOS[0])
  const [descripcion, setDescripcion] = useState('')
  const [evidencias, setEvidencias] = useState([])
  const [enviando, setEnviando] = useState(false)
  const [enviado, setEnviado] = useState(false)
  const [error, setError] = useState('')
  async function enviarDenuncia(e) {
    e.preventDefault()
    if (enviando) return
    setError(''); setEnviando(true)
    try {
      await crearDenuncia({ denuncianteId: usuario.uid, denunciadoId: id, nombre, motivo, descripcion, evidencias })
      setEnviado(true)
    } catch (err) {
      setError(err?.message?.startsWith('cloudinary/') ? mensajeErrorSubida(err) : 'No se pudo enviar la denuncia. Intenta de nuevo.')
    } finally { setEnviando(false) }
  }
  return { motivo, setMotivo, descripcion, setDescripcion, evidencias, setEvidencias, enviando, enviado, error, enviarDenuncia }
}
