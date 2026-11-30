import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useSuscripcionesAdmin } from '@/Controller/consultas/useSuscripciones'
import { PLANES, validarSuscripcion } from "@/Model/consultas/suscripciones"
import { crearNotificacion } from '@/Model/notificaciones/notificaciones'

const PESTANAS = [
  { clave: 'pago_en_revision', etiqueta: 'Por validar' },
  { clave: 'activa', etiqueta: 'Activas' },
  { clave: 'rechazada', etiqueta: 'Rechazadas' },
  { clave: 'pendiente_pago', etiqueta: 'Pendientes de pago' },
]

export function useValidacionSuscripcionesController() {
  const [parametros] = useSearchParams()
  const { suscripciones, cargando } = useSuscripcionesAdmin()
  const [pestana, setPestana] = useState(PESTANAS.some(p=>p.clave===parametros.get('estado')) ? parametros.get('estado') : 'pago_en_revision')
  const [visor, setVisor] = useState(null)
  const [modal, setModal] = useState(null)
  const [seleccion, setSeleccion] = useState(null)
  const [motivo, setMotivo] = useState('')
  const [aviso, setAviso] = useState('')
  const [errorAccion, setErrorAccion] = useState('')
  const [guardando, setGuardando] = useState(false)

  const conteos = Object.fromEntries(PESTANAS.map((p) => [p.clave, suscripciones.filter((s) => s.estado === p.clave).length]))
  const filtradas = suscripciones.filter((s) => s.estado === pestana)

  async function aprobar(s) {
    setAviso('')
    setErrorAccion('')
    setGuardando(true)
    try {
      await validarSuscripcion(s, { aprobado: true })
      setPestana('activa')
      crearNotificacion({
        paraUid: s.doctorId,
        tipo: 'suscripcion_aprobada',
        texto: `Tu suscripción ${PLANES[s.plan]?.etiqueta.toLowerCase()} fue aprobada. Ya apareces disponible para los pacientes.`,
        enlace: '/doctor/suscripcion',
      }).catch(() => {})
      setAviso('Suscripción aprobada: el doctor ya está activo.')
    } catch {
      setErrorAccion('No se pudo aprobar. Intenta de nuevo.')
    } finally {
      setGuardando(false)
    }
  }

  async function rechazar() {
    setAviso('')
    setErrorAccion('')
    setGuardando(true)
    try {
      await validarSuscripcion(seleccion, { aprobado: false, motivoRechazo: motivo })
      crearNotificacion({
        paraUid: seleccion.doctorId,
        tipo: 'suscripcion_rechazada',
        texto: `Tu comprobante de suscripción fue rechazado: ${motivo}`,
        enlace: '/doctor/suscripcion',
      }).catch(() => {})
      setModal(null)
      setPestana('rechazada')
      setMotivo('')
      setAviso('Suscripción rechazada: se avisó al doctor.')
    } catch {
      setErrorAccion('No se pudo rechazar. Intenta de nuevo.')
    } finally {
      setGuardando(false)
    }
  }
  return { suscripciones, cargando, pestana, setPestana, visor, setVisor, modal, setModal, seleccion, setSeleccion, motivo, setMotivo, aviso, setAviso, errorAccion, setErrorAccion, guardando, setGuardando, conteos, filtradas, aprobar, rechazar }
}

export { PESTANAS }
