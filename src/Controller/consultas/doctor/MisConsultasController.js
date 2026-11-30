
import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '@/Controller/auth/AuthContext'
import { useConsultasDoctor } from '@/Controller/consultas/useConsultas'

import { coincideTexto } from '@/Model/compartido/utils/texto'

const PESTANAS = [
  { clave: '', etiqueta: 'Todas' },
  { clave: 'pendiente_pago', etiqueta: 'Pendientes de pago' },
  { clave: 'pago_en_revision', etiqueta: 'En revisión' },
  { clave: 'habilitada', etiqueta: 'Habilitadas' },
  { clave: 'finalizada', etiqueta: 'Finalizadas' },
  { clave: 'rechazada', etiqueta: 'Rechazadas' },
  { clave: 'cancelada', etiqueta: 'Canceladas' },
]

export function useMisConsultasController() {
  const navigate = useNavigate()
  const { usuario } = useAuth()
  const { consultas, cargando } = useConsultasDoctor(usuario?.uid)
  const [searchParams] = useSearchParams()
  const [pestana, setPestana] = useState('')
  const [busqueda, setBusqueda] = useState(searchParams.get('q') ?? '')
  // Mantiene "busqueda" sincronizada si se vuelve a buscar desde la caja de arriba estando ya en
  // esta pantalla (useState solo lee la URL al montar, no en cada cambio del query string).
  useEffect(() => {
    const q = searchParams.get('q')
    if (q !== null) setBusqueda(q)
  }, [searchParams])
  const [fechaFiltro, setFechaFiltro] = useState('')

  const conteos = useMemo(() => {
    const conteo = { '': consultas.length }
    consultas.forEach((c) => { conteo[c.estado] = (conteo[c.estado] ?? 0) + 1 })
    return conteo
  }, [consultas])

  const filtradas = useMemo(() => {
    return consultas.filter((c) => {
      if (pestana && c.estado !== pestana) return false
      if (fechaFiltro && c.fecha !== fechaFiltro) return false
      return coincideTexto(c.paciente?.nombre ?? c.pacienteNombre, busqueda)
    })
  }, [consultas, pestana, busqueda, fechaFiltro])

  const pacientesUnicos = useMemo(() => new Set(consultas.map((c) => c.pacienteId)).size, [consultas])
  return { navigate, usuario, consultas, cargando, searchParams, pestana, setPestana, busqueda, setBusqueda, fechaFiltro, setFechaFiltro, conteos, filtradas, pacientesUnicos }
}

export { PESTANAS }
