
import { useState } from 'react'
import { useConsultasAdmin } from '@/Controller/consultas/useConsultas'
import { ESTADOS_CONSULTA, MODALIDADES, validarPago } from '@/Model/consultas/consultas'

import { formatearFecha } from '@/Model/compartido/utils/fechas'
import { coincideTexto } from '@/Model/compartido/utils/texto'

const COLUMNAS_EXPORTAR = [
  { clave: 'paciente', etiqueta: 'Paciente' },
  { clave: 'doctor', etiqueta: 'Doctor' },
  { clave: 'modalidad', etiqueta: 'Modalidad' },
  { clave: 'costoConsulta', etiqueta: 'Costo (Bs)' },
  { clave: 'fecha', etiqueta: 'Fecha agendada' },
  { clave: 'hora', etiqueta: 'Hora agendada' },
  { clave: 'estado', etiqueta: 'Estado' },
  { clave: 'fechaSolicitud', etiqueta: 'Solicitada el' },
]

const PESTANAS = [
  { clave: 'pago_en_revision', etiqueta: 'Por validar' },
  { clave: 'habilitada', etiqueta: 'Habilitadas' },
  { clave: 'rechazada', etiqueta: 'Rechazadas' },
  { clave: 'finalizada', etiqueta: 'Finalizadas' },
]

export function useValidacionPagosController() {
  const { consultas, cargando } = useConsultasAdmin()
  const [pestana, setPestana] = useState('pago_en_revision')
  const [busqueda, setBusqueda] = useState('')
  const [fechaFiltro, setFechaFiltro] = useState('')
  const [visor, setVisor] = useState(null)
  const [modal, setModal] = useState(null)
  const [seleccion, setSeleccion] = useState(null)
  const [motivo, setMotivo] = useState('')
  const [aviso, setAviso] = useState('')
  const [errorAccion, setErrorAccion] = useState('')
  const [guardando, setGuardando] = useState(false)

  const conteos = Object.fromEntries(PESTANAS.map((p) => [p.clave, consultas.filter((c) => c.estado === p.clave).length]))
  const filtradas = consultas.filter((c) => {
    if (c.estado !== pestana) return false
    if (fechaFiltro && c.fecha !== fechaFiltro) return false
    if (!busqueda.trim()) return true
    return coincideTexto(c.paciente?.nombre ?? c.pacienteNombre, busqueda)
      || coincideTexto(c.doctor?.nombre ?? c.doctorNombre, busqueda)
  })
  const filasExportar = filtradas.map((c) => ({
    paciente: c.paciente?.nombre ?? c.pacienteNombre,
    doctor: c.doctor?.nombre ?? c.doctorNombre,
    modalidad: MODALIDADES[c.modalidad]?.etiqueta,
    costoConsulta: c.costoConsulta,
    fecha: c.fecha,
    hora: c.hora,
    estado: (ESTADOS_CONSULTA[c.estado] ?? ESTADOS_CONSULTA.pendiente_pago).etiqueta,
    fechaSolicitud: formatearFecha(c.fechaSolicitud),
  }))

  async function aprobar(c) {
    setAviso('')
    setErrorAccion('')
    setGuardando(true)
    try {
      await validarPago(c.id, { aprobado: true })
      setAviso('Pago aprobado: la consulta quedó habilitada.')
    } catch {
      setErrorAccion('No se pudo aprobar el pago. Intenta de nuevo.')
    } finally {
      setGuardando(false)
    }
  }

  async function rechazar() {
    setAviso('')
    setErrorAccion('')
    setGuardando(true)
    try {
      await validarPago(seleccion.id, { aprobado: false, motivoRechazo: motivo })
      setModal(null)
      setMotivo('')
      setAviso('Pago rechazado: se avisó al paciente para que vuelva a intentarlo.')
    } catch {
      setErrorAccion('No se pudo rechazar el pago. Intenta de nuevo.')
    } finally {
      setGuardando(false)
    }
  }
  return { consultas, cargando, pestana, setPestana, busqueda, setBusqueda, fechaFiltro, setFechaFiltro, visor, setVisor, modal, setModal, seleccion, setSeleccion, motivo, setMotivo, aviso, setAviso, errorAccion, setErrorAccion, guardando, setGuardando, conteos, filtradas, filasExportar, aprobar, rechazar }
}

export { COLUMNAS_EXPORTAR, PESTANAS }
