
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '@/Controller/auth/AuthContext'
import { useConsulta } from '@/Controller/consultas/useConsultas'

import { useInformesConsulta } from '@/Controller/informes/useInformes'

export function useConsultaDetalleController() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { usuario } = useAuth()
  const { consulta, cargando } = useConsulta(id)
  const [guardando, setGuardando] = useState(false)
  const { informes } = useInformesConsulta(usuario?.uid, consulta?.pacienteId)
  return { id, navigate, usuario, consulta, cargando, guardando, setGuardando, informes }
}
