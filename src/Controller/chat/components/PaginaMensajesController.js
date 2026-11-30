import { useId, useState } from 'react'

import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useAuth } from '@/Controller/auth/AuthContext'
import { useContactos, useConversaciones } from '@/Controller/chat/useChat'
import { aFecha } from '@/Model/compartido/utils/fechas'

import { organizarConversaciones } from '@/Model/chat/utils/conversaciones'

function horaCorta(valor) {
  const fecha = aFecha(valor)
  if (!fecha) return ''
  const hoy = new Date()
  return fecha.toDateString() === hoy.toDateString()
    ? fecha.toLocaleTimeString('es-BO', { hour: 'numeric', minute: '2-digit' })
    : fecha.toLocaleDateString('es-BO', { day: '2-digit', month: '2-digit' })
}

export function usePaginaMensajesController({ rol }) {
  const { id } = useParams()
  const [busqueda, setBusqueda] = useState('')
  const [searchParams] = useSearchParams()
  const listaId = useId()
  const navigate = useNavigate()
  const { usuario } = useAuth()

  const esPaciente = rol === 'paciente'
  const base = esPaciente ? '/paciente' : rol === 'laboratorio' ? '/laboratorio' : '/doctor'
  const { conversaciones, cargando, error } = useConversaciones(usuario.uid)

  // "La otra persona" de cada conversación: se toma de participantes (siempre los dos uid
  // reales), no de los campos pacienteId/doctorId — esos solo dicen quién ocupa cada rol en
  // ESA conversación puntual, y un doctor puede aparecer como pacienteId de otro doctor (ver
  // "Mis citas"), así que asumir "yo siempre soy doctorId" lo hacía verse a sí mismo como contacto.
  const idOtro = (c) => (c.participantes ?? [c.pacienteId, c.doctorId]).find((p) => p !== usuario.uid) ?? (esPaciente ? c.doctorId : c.pacienteId)
  const otrosIds = conversaciones.map(idOtro)
  const contactos = useContactos([...otrosIds, id])
  // (Las notificaciones de "nuevo mensaje" se marcan como leídas desde ChatVentana.jsx, no aquí —
  // así también se revisa si llega un mensaje nuevo mientras el chat ya está abierto, no solo al
  // entrar.)

  // Un paciente que entra desde el perfil de un doctor con el que aún no habló ve la conversación vacía.
  const filas = id && !otrosIds.includes(id) ? [{ id: `nueva-${id}`, nueva: true, otroId: id }] : []
  conversaciones.forEach((c) => filas.push({ ...c, otroId: idOtro(c) }))
  const { grupos, grupoActivo, filasGrupo, contadores, idActivo } = organizarConversaciones({
    filas, contactos, id, grupo: searchParams.get('grupo'), esPaciente, rol,
  })
  const activo = idActivo ? contactos[idActivo] : null
  const otroEsProfesional = activo?.rol === 'profesional'
  const cargandoContactos = [...otrosIds, id].filter(Boolean).some(uid => !Object.hasOwn(contactos, uid))
  const cargandoLista = cargando || cargandoContactos
  const filtro = busqueda.trim().toLocaleLowerCase()
  const filasVisibles = filasGrupo.filter(fila => !filtro || (contactos[fila.otroId]?.nombre ?? '').toLocaleLowerCase().includes(filtro))
  const sufijoGrupo = `?grupo=${grupoActivo}`

  function cambiarGrupo(grupo) {
    if (grupo === grupoActivo) return
    setBusqueda('')
    navigate(`${base}/mensajes?grupo=${grupo}`)
  }

  function navegarPestanas(event, grupo) {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
    event.preventDefault()
    const index = grupos.indexOf(grupo)
    const posicion = event.key === 'Home' ? 0 : event.key === 'End' ? grupos.length - 1 : (index + (event.key === 'ArrowLeft' ? -1 : 1) + grupos.length) % grupos.length
    cambiarGrupo(grupos[posicion])
    event.currentTarget.parentElement.querySelectorAll('[role="tab"]')[posicion].focus()
  }
  return { grupos, id, busqueda, setBusqueda, searchParams, listaId, navigate, usuario, esPaciente, base, conversaciones, cargando, error, idOtro, otrosIds, contactos, filas, grupoActivo, filasGrupo, contadores, idActivo, activo, otroEsProfesional, cargandoContactos, cargandoLista, filtro, filasVisibles, sufijoGrupo, cambiarGrupo, navegarPestanas }
}

export { horaCorta }
