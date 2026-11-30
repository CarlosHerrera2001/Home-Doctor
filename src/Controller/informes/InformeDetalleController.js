import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '@/Controller/auth/AuthContext'
import { useInforme } from '@/Controller/informes/useInformes'

import { descargarInformePdf } from '@/Model/informes/utils/informesPdf'

export function useInformeDetalleController() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { usuario, rol } = useAuth()
  const { informe, cargando } = useInforme(id, usuario?.uid, rol === 'paciente')
  const [descargando, setDescargando] = useState(false)
  const [error, setError] = useState('')

  async function descargar() {
    setDescargando(true)
    setError('')
    try {
      await descargarInformePdf(informe)
    } catch {
      setError('No se pudo generar el PDF. Intenta de nuevo.')
    } finally {
      setDescargando(false)
    }
  }
  return { soloLectura: rol === 'paciente', baseInformes: rol === 'paciente' ? '/paciente/informes' : '/doctor/informes', id, navigate, usuario, informe, cargando, descargando, setDescargando, error, setError, descargar }
}
