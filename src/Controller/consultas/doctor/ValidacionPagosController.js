import { useState } from 'react'
import { useAuth } from '@/Controller/auth/AuthContext'
import { useConsultasDoctor } from '@/Controller/consultas/useConsultas'
import { validarPago, finalizarConsulta } from "@/Model/consultas/consultas"

const PESTANAS = [
  { clave: 'pago_en_revision', etiqueta: 'Por validar' },
  { clave: 'habilitada', etiqueta: 'Habilitadas' },
  { clave: 'rechazada', etiqueta: 'Rechazadas' },
  { clave: 'finalizada', etiqueta: 'Finalizadas' },
]

export function useValidacionPagosController() {
  const { usuario } = useAuth()
  const { consultas, cargando } = useConsultasDoctor(usuario?.uid)
  const [pestana, setPestana] = useState('pago_en_revision')
  const [visor, setVisor] = useState(null)
  const [modal, setModal] = useState(null)
  const [seleccion, setSeleccion] = useState(null)
  const [motivo, setMotivo] = useState('')
  const [aviso, setAviso] = useState('')
  const [errorAccion, setErrorAccion] = useState('')
  const [guardando, setGuardando] = useState(false)

  const conteos = Object.fromEntries(PESTANAS.map((p) => [p.clave, consultas.filter((c) => c.estado === p.clave).length]))
  const filtradas = consultas.filter((c) => c.estado === pestana)
  const pendientesDeValidar = consultas.filter((c) => c.estado === 'pago_en_revision')
  const montoPendiente = pendientesDeValidar.reduce((suma, c) => suma + (Number(c.costoConsulta) || 0), 0)

  async function finalizar(c) {
    setAviso('')
    setErrorAccion('')
    setGuardando(true)
    try {
      await finalizarConsulta(c.id)
      setPestana('finalizada')
      setAviso('Consulta finalizada: la ficha y su comprobante están en Finalizadas.')
    } catch {
      setErrorAccion('No se pudo finalizar la consulta. Comprueba que ya comenzó su horario e intenta de nuevo.')
    } finally { setGuardando(false) }
  }

  async function aprobar(c) {
    setAviso('')
    setErrorAccion('')
    setGuardando(true)
    try {
      await validarPago(c.id, { aprobado: true })
      setPestana('habilitada')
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
      setPestana('rechazada')
      setMotivo('')
      setAviso('Pago rechazado: se avisó al paciente para que vuelva a intentarlo.')
    } catch {
      setErrorAccion('No se pudo rechazar el pago. Intenta de nuevo.')
    } finally {
      setGuardando(false)
    }
  }
  return { finalizar, usuario, consultas, cargando, pestana, setPestana, visor, setVisor, modal, setModal, seleccion, setSeleccion, motivo, setMotivo, aviso, setAviso, errorAccion, setErrorAccion, guardando, setGuardando, conteos, filtradas, pendientesDeValidar, montoPendiente, aprobar, rechazar }
}

export { PESTANAS }
