import { useCerrarSesion } from '@/Controller/auth/useCerrarSesion'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { addDoc, collection, doc, getDoc, onSnapshot, query, serverTimestamp, where } from 'firebase/firestore'
import { db } from "@/Model/servicios/firebase/config"
import { useAuth } from '@/Controller/auth/AuthContext'

import { aFecha } from "@/Model/compartido/utils/fechas"

function useMisApelaciones(uid) {
  const [apelaciones, setApelaciones] = useState([])
  useEffect(() => {
    if (!uid) return undefined
    return onSnapshot(
      query(collection(db, 'apelaciones'), where('usuarioId', '==', uid)),
      (snap) => {
        const filas = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
        filas.sort((a, b) => (aFecha(b.fecha)?.getTime() ?? 0) - (aFecha(a.fecha)?.getTime() ?? 0))
        setApelaciones(filas)
      },
      () => setApelaciones([])
    )
  }, [uid])
  return apelaciones
}

export function useApelacionController({ usuario, perfil }) {
  const apelaciones = useMisApelaciones(usuario.uid)
  const [mensaje, setMensaje] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')

  const pendiente = apelaciones.find((a) => a.estado === 'pendiente')
  const ultimaRechazada = apelaciones.find((a) => a.estado === 'rechazada')

  async function enviar(e) {
    e.preventDefault()
    setError('')
    if (!mensaje.trim()) {
      setError('Cuéntanos por qué crees que el bloqueo es un error.')
      return
    }
    setEnviando(true)
    try {
      await addDoc(collection(db, 'apelaciones'), {
        usuarioId: usuario.uid,
        mensaje: mensaje.trim(),
        estado: 'pendiente',
        fecha: serverTimestamp(),
        bloqueo: perfil.estado,
      })
      setMensaje('')
    } catch {
      setError('No se pudo enviar la apelación. Intenta de nuevo.')
    } finally {
      setEnviando(false)
    }
  }
  return { apelaciones, mensaje, setMensaje, enviando, setEnviando, error, setError, pendiente, ultimaRechazada, enviar }
}

export function useCuentaRestringidaController() {
  const navigate = useNavigate()
  const { usuario, perfil, estado } = useAuth()
  const [motivoRechazo, setMotivoRechazo] = useState('')

  const rechazada = estado === 'rechazado_temporal' || estado === 'rechazado_definitivo'
  useEffect(() => {
    if (!rechazada || !usuario) return
    getDoc(doc(db, 'profesionales', usuario.uid))
      .then((snap) => setMotivoRechazo(snap.exists() ? (snap.data().motivoRechazo ?? '') : ''))
      .catch(() => {})
  }, [rechazada, usuario])

  const cerrarSesion = useCerrarSesion()

  let titulo = 'Tu cuenta no está activa'
  return { navigate, usuario, perfil, estado, motivoRechazo, setMotivoRechazo, rechazada, cerrarSesion, titulo }
}

export { useMisApelaciones }
