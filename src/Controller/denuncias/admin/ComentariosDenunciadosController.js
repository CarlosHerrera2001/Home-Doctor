import { useEffect, useState } from 'react'
import { collection, doc, getDoc, onSnapshot, query, where } from 'firebase/firestore'

import { db } from '@/Model/servicios/firebase/config'
import { bloquearUsuario, mensajeErrorBloqueo } from '@/Model/bloqueos/bloqueos'

import { ocultarComentario, resolverDenunciaComentario } from '@/Model/profesionales/calificaciones'
import { crearNotificacion } from '@/Model/notificaciones/notificaciones'

const PESTANAS = [
  { clave: 'pendiente', etiqueta: 'Pendientes' },
  { clave: 'resuelta', etiqueta: 'Resueltas' },
]

const ETIQUETA_ACCION = {
  oculto: 'Comentario ocultado',
  aviso: 'Aviso enviado',
  bloqueo_temporal: 'Paciente suspendido temporalmente',
  bloqueo_definitivo: 'Paciente suspendido definitivamente',
}

async function leerUsuario(id) {
  if (!id) return null
  try {
    const snap = await getDoc(doc(db, 'usuarios', id))
    return snap.exists() ? { id, ...snap.data() } : null
  } catch {
    return null
  }
}

export function useComentariosDenunciadosController() {
  const [denuncias, setDenuncias] = useState([])
  const [personas, setPersonas] = useState({})
  const [cargando, setCargando] = useState(true)
  const [pestana, setPestana] = useState('pendiente')
  const [aviso, setAviso] = useState('')
  const [errorAccion, setErrorAccion] = useState('')
  const [modal, setModal] = useState(null)
  const [seleccion, setSeleccion] = useState(null)
  const [mensajeAviso, setMensajeAviso] = useState('')
  const [procesando, setProcesando] = useState(false)

  useEffect(() => {
    const unsubscribe = onSnapshot(
      query(collection(db, 'reportes'), where('tipoDenuncia', '==', 'comentario')),
      async (snap) => {
        const filas = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (b.fecha?.toMillis?.() ?? 0) - (a.fecha?.toMillis?.() ?? 0))
        setDenuncias(filas)
        setCargando(false)

        const idsFaltantes = [...new Set(filas.flatMap((f) => [f.denuncianteId, f.denunciadoId]))]
          .filter((id) => id && !personas[id])
        if (idsFaltantes.length > 0) {
          const nuevos = await Promise.all(idsFaltantes.map(async (id) => [id, await leerUsuario(id)]))
          setPersonas((prev) => ({ ...prev, ...Object.fromEntries(nuevos) }))
        }
      },
      () => setCargando(false)
    )
    return unsubscribe
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const filtradas = denuncias.filter((d) => d.estado === pestana)
  const conteoPendientes = denuncias.filter((d) => d.estado === 'pendiente').length

  async function ocultar(d) {
    setAviso('')
    setErrorAccion('')
    setProcesando(true)
    try {
      await ocultarComentario(d.calificacionId)
      await resolverDenunciaComentario(d.id, { accion: 'oculto', notaAdmin: 'El comentario se ocultó del perfil público.' })
      setAviso('El comentario quedó oculto (no se borró de la base de datos).')
    } catch (err) {
      setErrorAccion(mensajeErrorBloqueo(err))
    } finally {
      setProcesando(false)
    }
  }

  async function enviarAviso() {
    if (!mensajeAviso.trim()) return
    setProcesando(true)
    setErrorAccion('')
    try {
      await crearNotificacion({
        paraUid: seleccion.denunciadoId,
        tipo: 'aviso_moderacion',
        texto: mensajeAviso.trim(),
        enlace: '',
      })
      await resolverDenunciaComentario(seleccion.id, { accion: 'aviso', notaAdmin: mensajeAviso.trim() })
      setAviso('Se le envió el aviso al paciente.')
      setModal(null)
      setMensajeAviso('')
    } catch (err) {
      setErrorAccion(mensajeErrorBloqueo(err))
    } finally {
      setProcesando(false)
    }
  }

  async function suspender({ tipo, dias, motivo }) {
    await bloquearUsuario({ usuarioId: seleccion.denunciadoId, tipo, dias, motivo, reporteId: seleccion.id })
    setAviso(`Se suspendió ${tipo === 'temporal' ? 'temporalmente' : 'definitivamente'} al paciente.`)
    setModal(null)
  }
  return { denuncias, setDenuncias, personas, setPersonas, cargando, setCargando, pestana, setPestana, aviso, setAviso, errorAccion, setErrorAccion, modal, setModal, seleccion, setSeleccion, mensajeAviso, setMensajeAviso, procesando, setProcesando, filtradas, conteoPendientes, ocultar, enviarAviso, suspender }
}

export { PESTANAS, ETIQUETA_ACCION, leerUsuario }
