
import { useState } from 'react'
import { useAuth } from '@/Controller/auth/AuthContext'
import { denunciarComentario, guardarCalificacion } from '@/Model/profesionales/calificaciones'
import { crearNotificacion } from '@/Model/notificaciones/notificaciones'

import { contieneVulgaridad } from '@/Model/compartido/utils/filtroPalabras'

const MOTIVOS_DENUNCIA_COMENTARIO = ['Lenguaje ofensivo', 'Información falsa', 'Spam o publicidad', 'Otro']

const RESENAS_VISIBLES = 5

function mensajeError(err) {
  if (err?.code === 'permission-denied') {
    return 'Firestore rechazó la calificación: hay que publicar las reglas de firestore.rules (ver README).'
  }
  return 'No se pudo guardar tu calificación. Intenta de nuevo.'
}

export function useResenasDoctorController({ doctorId, calificaciones, consultaId = null }) {
  const { usuario, rol } = useAuth()
  const miCalificacion = calificaciones.find((c) => c.pacienteId === usuario?.uid)

  // Mientras el paciente no toque nada se muestra lo que ya había calificado (si lo hizo).
  const [estrellasElegidas, setEstrellasElegidas] = useState(null)
  const [comentarioEscrito, setComentarioEscrito] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const [mensaje, setMensaje] = useState(null)
  const [verTodas, setVerTodas] = useState(false)

  // Un doctor no puede borrar comentarios, solo denunciarlos — el admin decide qué hacer desde
  // "Comentarios denunciados". No se limita a "solo en mi propio perfil": cualquier profesional
  // que vea un comentario indebido en cualquier perfil puede marcarlo.
  const puedeDenunciar = rol === 'profesional'
  const [denunciando, setDenunciando] = useState(null)
  const [motivoDenuncia, setMotivoDenuncia] = useState(MOTIVOS_DENUNCIA_COMENTARIO[0])
  const [enviandoDenuncia, setEnviandoDenuncia] = useState(false)
  const [denunciasEnviadas, setDenunciasEnviadas] = useState(new Set())

  async function confirmarDenuncia() {
    setEnviandoDenuncia(true)
    try {
      await denunciarComentario({
        doctorId: usuario.uid,
        pacienteId: denunciando.pacienteId,
        calificacionId: denunciando.id,
        comentario: denunciando.comentario,
        motivo: motivoDenuncia,
      })
      setDenunciasEnviadas((prev) => new Set(prev).add(denunciando.id))
      setDenunciando(null)
    } catch {
      setMensaje({ tipo: 'error', texto: 'No se pudo enviar la denuncia. Intenta de nuevo.' })
    } finally {
      setEnviandoDenuncia(false)
    }
  }

  const estrellas = estrellasElegidas ?? miCalificacion?.estrellas ?? 0
  const comentario = comentarioEscrito ?? miCalificacion?.comentario ?? ''
  // Un comentario oculto por el admin (tras una denuncia) ya no se muestra en la lista pública,
  // pero no se borra de la base de datos — sigue existiendo el documento.
  const calificacionesVisibles = calificaciones.filter((c) => !c.oculto)
  const visibles = verTodas ? calificacionesVisibles : calificacionesVisibles.slice(0, RESENAS_VISIBLES)

  async function publicar(e) {
    e.preventDefault()
    if (estrellas < 1) {
      setMensaje({ tipo: 'error', texto: 'Elige de 1 a 5 estrellas antes de publicar.' })
      return
    }
    if (contieneVulgaridad(comentario)) {
      setMensaje({ tipo: 'error', texto: 'Tu comentario tiene palabras no permitidas. Vuelve a escribirlo sin groserías para poder publicarlo.' })
      return
    }
    setEnviando(true)
    setMensaje(null)
    try {
      const { promedioActualizado } = await guardarCalificacion({ doctorId, pacienteId: usuario.uid, estrellas, comentario, consultaId })
      if (!miCalificacion) {
        crearNotificacion({
          paraUid: doctorId,
          tipo: 'calificacion',
          texto: `Recibiste una nueva calificación: ${estrellas} ★`,
          enlace: `/doctor/especialista/${doctorId}`,
        }).catch(() => {})
      }
      setEstrellasElegidas(null)
      setComentarioEscrito(null)
      setMensaje(
        promedioActualizado
          ? { tipo: 'ok', texto: miCalificacion ? '¡Tu calificación se actualizó!' : '¡Gracias! Tu calificación se publicó.' }
          : { tipo: 'error', texto: 'Tu calificación se guardó, pero no se pudo actualizar el promedio del doctor (ver reglas en el README).' }
      )
    } catch (err) {
      setMensaje({ tipo: 'error', texto: mensajeError(err) })
    } finally {
      setEnviando(false)
    }
  }
  return { usuario, rol, miCalificacion, estrellasElegidas, setEstrellasElegidas, comentarioEscrito, setComentarioEscrito, enviando, setEnviando, mensaje, setMensaje, verTodas, setVerTodas, puedeDenunciar, denunciando, setDenunciando, motivoDenuncia, setMotivoDenuncia, enviandoDenuncia, setEnviandoDenuncia, denunciasEnviadas, setDenunciasEnviadas, confirmarDenuncia, estrellas, comentario, calificacionesVisibles, visibles, publicar }
}

export { MOTIVOS_DENUNCIA_COMENTARIO, RESENAS_VISIBLES, mensajeError }
