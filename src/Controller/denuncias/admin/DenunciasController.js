
import { useEffect, useState } from 'react'
import { collection, doc, getDoc, onSnapshot, query, serverTimestamp, updateDoc, where } from 'firebase/firestore'
import { db } from '@/Model/servicios/firebase/config'
import { bloquearUsuario, levantarBloqueo, mensajeErrorBloqueo } from '@/Model/bloqueos/bloqueos'
import { useBloqueados } from '@/Controller/bloqueos/useBloqueados'

import { aFecha, formatearFecha } from '@/Model/compartido/utils/fechas'

async function leerUsuario(id) {
  if (!id) return null
  try {
    const snap = await getDoc(doc(db, 'usuarios', id))
    return snap.exists() ? snap.data() : null
  } catch {
    return null
  }
}

const ETIQUETA_ROL = { profesional: 'Doctor', paciente: 'Paciente', administrador: 'Administrador' }

const ETIQUETA_ESTADO = { bloqueado: 'bloqueada', bloqueado_temporal: 'bloqueada temporalmente', pendiente: 'pendiente', rechazado_temporal: 'rechazada', rechazado_definitivo: 'rechazada' }

const PESTANAS = [
  { clave: 'denuncias', etiqueta: 'Denuncias' },
  { clave: 'temporales', etiqueta: 'Bloqueos temporales' },
  { clave: 'permanentes', etiqueta: 'Bloqueos permanentes' },
  { clave: 'apelaciones', etiqueta: 'Apelaciones' },
]

function useHistorialDenuncias() {
  const [porDenunciado, setPorDenunciado] = useState(new Map())

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'reportes'), (snap) => {
      const mapa = new Map()
      snap.docs.forEach((docSnap) => {
        const r = { id: docSnap.id, ...docSnap.data() }
        if (!r.denunciadoId) return
        if (!mapa.has(r.denunciadoId)) mapa.set(r.denunciadoId, [])
        mapa.get(r.denunciadoId).push(r)
      })
      mapa.forEach((lista) => lista.sort((a, b) => (aFecha(b.fecha)?.getTime() ?? 0) - (aFecha(a.fecha)?.getTime() ?? 0)))
      setPorDenunciado(mapa)
    })
    return unsubscribe
  }, [])

  return porDenunciado
}

const ESTILO_REPORTE = {
  pendiente: { texto: 'Pendiente', clase: 'status-pending' },
  descartada: { texto: 'Descartada', clase: 'status-active' },
  resuelta: { texto: 'Resuelta (bloqueo)', clase: 'status-blocked' },
}

function useApelaciones() {
  const [apelaciones, setApelaciones] = useState([])
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    let vigente = true
    const unsubscribe = onSnapshot(
      collection(db, 'apelaciones'),
      async (snap) => {
        try {
          const filas = await Promise.all(
            snap.docs.map(async (docSnap) => {
              const apelacion = { id: docSnap.id, ...docSnap.data() }
              return { ...apelacion, usuario: await leerUsuario(apelacion.usuarioId) }
            })
          )
          // Pendientes primero; dentro de cada grupo, las más recientes arriba.
          filas.sort((a, b) => {
            if ((a.estado === 'pendiente') !== (b.estado === 'pendiente')) return a.estado === 'pendiente' ? -1 : 1
            return (aFecha(b.fecha)?.getTime() ?? 0) - (aFecha(a.fecha)?.getTime() ?? 0)
          })
          if (vigente) setApelaciones(filas)
        } finally {
          if (vigente) setCargando(false)
        }
      },
      () => vigente && setCargando(false)
    )
    return () => {
      vigente = false
      unsubscribe()
    }
  }, [])

  return { apelaciones, cargando }
}

const ESTILO_APELACION = {
  pendiente: { texto: 'Pendiente', clase: 'status-pending' },
  aceptada: { texto: 'Aceptada', clase: 'status-active' },
  rechazada: { texto: 'Rechazada', clase: 'status-blocked' },
}

export function useDenunciasController() {
  const [pestana, setPestana] = useState('denuncias')
  const [denuncias, setDenuncias] = useState([])
  const [cargando, setCargando] = useState(true)
  const [errorCarga, setErrorCarga] = useState('')
  const temporales = useBloqueados('bloqueado_temporal')
  const permanentes = useBloqueados('bloqueado')
  const { apelaciones, cargando: cargandoApelaciones } = useApelaciones()
  const historialDenuncias = useHistorialDenuncias()
  const [seleccion, setSeleccion] = useState(null)
  const [modal, setModal] = useState(null)
  const [motivo, setMotivo] = useState('')
  const [aviso, setAviso] = useState('')
  const [errorAccion, setErrorAccion] = useState('')
  const [perfilViendo, setPerfilViendo] = useState(null)

  async function verPerfil(usuario, id) {
    if (!usuario) return
    setPerfilViendo({ ...usuario, id, cargandoExtra: usuario.rol === 'profesional' })
    if (usuario.rol === 'profesional') {
      const snap = await getDoc(doc(db, 'profesionales', id)).catch(() => null)
      setPerfilViendo((prev) => (prev?.id === id ? { ...prev, profesional: snap?.exists() ? snap.data() : null, cargandoExtra: false } : prev))
    }
  }

  function diasDesde(fecha) {
    const f = aFecha(fecha)
    if (!f) return null
    return Math.max(0, Math.round((Date.now() - f.getTime()) / 86400000))
  }

  useEffect(() => {
    const q = query(collection(db, 'reportes'), where('estado', '==', 'pendiente'))
    let vigente = true
    const unsubscribe = onSnapshot(
      q,
      async (snap) => {
        try {
          const filas = await Promise.all(
            snap.docs.map(async (docSnap) => {
              const denuncia = { id: docSnap.id, ...docSnap.data() }
              const [denunciante, denunciado] = await Promise.all([
                leerUsuario(denuncia.denuncianteId),
                leerUsuario(denuncia.denunciadoId),
              ])
              return { ...denuncia, denunciante, denunciado }
            })
          )
          if (!vigente) return
          setDenuncias(filas)
          setErrorCarga('')
        } catch (err) {
          if (vigente) setErrorCarga(err?.message ?? 'Error desconocido')
        } finally {
          if (vigente) setCargando(false)
        }
      },
      (err) => {
        if (!vigente) return
        setErrorCarga(err?.code ? `${err.code}: ${err.message}` : (err?.message ?? 'Error desconocido'))
        setCargando(false)
      }
    )
    return () => {
      vigente = false
      unsubscribe()
    }
  }, [])

  // Ejecuta una acción del admin: cierra la ventana si salió bien y deja a la vista el resultado o el error.
  async function ejecutar(accion, exito) {
    setAviso('')
    setErrorAccion('')
    try {
      await accion()
      setModal(null)
      setMotivo('')
      setAviso(exito)
    } catch (err) {
      setModal(null)
      setErrorAccion(mensajeErrorBloqueo(err))
    }
  }

  const descartar = (d) => ejecutar(
    () => updateDoc(doc(db, 'reportes', d.id), { estado: 'descartada', notaAdmin: motivo, resueltaEn: serverTimestamp() }),
    'La denuncia se descartó.'
  )

  // Los bloqueos se aplican desde ModalBloqueo, que muestra sus propios errores sin cerrarse.
  async function aplicarBloqueo(d, { tipo, dias, motivo: motivoBloqueo }) {
    const { hasta } = await bloquearUsuario({ usuarioId: d.denunciadoId, tipo, dias, motivo: motivoBloqueo, reporteId: d.id })
    const nombre = d.denunciado?.nombre ?? 'La cuenta'
    setModal(null)
    setErrorAccion('')
    setAviso(
      tipo === 'temporal'
        ? `Bloqueo temporal aplicado a ${nombre} hasta el ${formatearFecha(hasta)}. La denuncia quedó resuelta.`
        : `Bloqueo permanente aplicado a ${nombre}. La denuncia quedó resuelta.`
    )
  }

  const aceptarApelacion = (a) => ejecutar(async () => {
    await levantarBloqueo(a.usuarioId)
    await updateDoc(doc(db, 'apelaciones', a.id), { estado: 'aceptada', resueltaEn: serverTimestamp() })
  }, 'Apelación aceptada: el bloqueo se levantó y la cuenta vuelve a estar activa.')

  const rechazarApelacion = (a) => ejecutar(
    () => updateDoc(doc(db, 'apelaciones', a.id), { estado: 'rechazada', notaAdmin: motivo, resueltaEn: serverTimestamp() }),
    'Apelación rechazada: el bloqueo se mantiene.'
  )

  const pendientes = apelaciones.filter((a) => a.estado === 'pendiente').length
  const conteos = {
    denuncias: denuncias.length,
    temporales: temporales.bloqueados.length,
    permanentes: permanentes.bloqueados.length,
    apelaciones: pendientes,
  }
  return { pestana, setPestana, denuncias, setDenuncias, cargando, setCargando, errorCarga, setErrorCarga, temporales, permanentes, apelaciones, cargandoApelaciones, historialDenuncias, seleccion, setSeleccion, modal, setModal, motivo, setMotivo, aviso, setAviso, errorAccion, setErrorAccion, perfilViendo, setPerfilViendo, verPerfil, diasDesde, ejecutar, descartar, aplicarBloqueo, aceptarApelacion, rechazarApelacion, pendientes, conteos }
}

export { leerUsuario, ETIQUETA_ROL, ETIQUETA_ESTADO, PESTANAS, useHistorialDenuncias, ESTILO_REPORTE, useApelaciones, ESTILO_APELACION }
