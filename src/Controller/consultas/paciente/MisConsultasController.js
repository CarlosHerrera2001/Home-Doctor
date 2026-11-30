import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/Controller/auth/AuthContext'
import { useRutas } from '@/Controller/compartido/useRutas'
import { useConsultasPaciente } from '@/Controller/consultas/useConsultas'

import { coincideTexto } from '@/Model/compartido/utils/texto'
import { useFiltrosAtenciones } from '@/Controller/compartido/useFiltrosAtenciones'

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
  const rutas = useRutas()
  const { usuario } = useAuth()
  const { consultas, cargando } = useConsultasPaciente(usuario?.uid)
  const [pestana, setPestana] = useState('')
  const [busqueda, setBusqueda] = useState('')
  const [fechaFiltro, setFechaFiltro] = useState('')
  const filtrosAtenciones = useFiltrosAtenciones(consultas)

  const conteos = useMemo(() => {
    const conteo = { '': consultas.length }
    consultas.forEach((c) => { conteo[c.estado] = (conteo[c.estado] ?? 0) + 1 })
    return conteo
  }, [consultas])

  const filtradas = useMemo(() => {
    return filtrosAtenciones.filtrados.filter((c) => {
      if (pestana && c.estado !== pestana) return false
      if (fechaFiltro && c.fecha !== fechaFiltro) return false
      return coincideTexto(c.doctor?.nombre ?? c.doctorNombre, busqueda)
    })
  }, [filtrosAtenciones.filtrados, pestana, busqueda, fechaFiltro])
  return { filtrosAtenciones, navigate, rutas, usuario, consultas, cargando, pestana, setPestana, busqueda, setBusqueda, fechaFiltro, setFechaFiltro, conteos, filtradas }
}

export { PESTANAS }
