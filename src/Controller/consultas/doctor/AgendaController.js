
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/Controller/auth/AuthContext'
import { useConsultasDoctor } from '@/Controller/consultas/useConsultas'

import { coincideTexto } from '@/Model/compartido/utils/texto'

const HOY = new Date().toISOString().slice(0, 10)

function formatearFechaLarga(fechaStr) {
  const fecha = new Date(`${fechaStr}T00:00:00`)
  if (Number.isNaN(fecha.getTime())) return fechaStr
  const texto = fecha.toLocaleDateString('es-BO', { weekday: 'long', day: '2-digit', month: 'long' })
  return texto.charAt(0).toUpperCase() + texto.slice(1)
}

export function useAgendaController() {
  const navigate = useNavigate()
  const { usuario } = useAuth()
  const { consultas, cargando } = useConsultasDoctor(usuario?.uid)
  const [busqueda, setBusqueda] = useState('')
  const [modalidadSel, setModalidadSel] = useState('')

  const grupos = useMemo(() => {
    const proximas = consultas
      .filter((c) => c.estado === 'habilitada' && c.fecha >= HOY)
      .filter((c) => !modalidadSel || c.modalidad === modalidadSel)
      .filter((c) => coincideTexto(c.paciente?.nombre ?? c.pacienteNombre, busqueda))
      .sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora))
    const porFecha = new Map()
    proximas.forEach((c) => {
      if (!porFecha.has(c.fecha)) porFecha.set(c.fecha, [])
      porFecha.get(c.fecha).push(c)
    })
    return [...porFecha.entries()]
  }, [consultas, busqueda, modalidadSel])

  const consultasHoy = grupos.find(([fecha]) => fecha === HOY)?.[1]?.length ?? 0
  return { navigate, usuario, consultas, cargando, busqueda, setBusqueda, modalidadSel, setModalidadSel, grupos, consultasHoy }
}

export { HOY, formatearFechaLarga }
