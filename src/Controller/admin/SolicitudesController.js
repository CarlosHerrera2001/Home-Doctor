import { useEffect, useMemo, useState } from 'react'
import { collection, doc, getDoc, onSnapshot, query, updateDoc, where } from 'firebase/firestore'
import { db } from '@/Model/servicios/firebase/config'
import { crearNotificacion } from '@/Model/notificaciones/notificaciones'
import { aFecha } from "@/Model/compartido/utils/fechas"
import { coincideTexto } from '@/Model/compartido/utils/texto'

const ORDENES = [
  { clave: 'reciente', etiqueta: 'Más recientes primero' },
  { clave: 'antigua', etiqueta: 'Más antiguas primero' },
  { clave: 'nombre', etiqueta: 'Nombre (A-Z)' },
]

const POR_PAGINA = 6

export function useSolicitudesController() {
  const [solicitudes, setSolicitudes] = useState([])
  const [cargando, setCargando] = useState(true)
  const [seleccion, setSeleccion] = useState(null)
  const [modal, setModal] = useState(null)
  const [motivo, setMotivo] = useState('')
  const [busqueda, setBusqueda] = useState('')
  const [orden, setOrden] = useState('reciente')
  const [pagina, setPagina] = useState(1)
  const [aviso, setAviso] = useState('')

  useEffect(() => {
    const q = query(collection(db, 'usuarios'), where('rol', '==', 'profesional'), where('estado', '==', 'pendiente'))
    const unsubscribe = onSnapshot(q, async (snap) => {
      const filas = await Promise.all(
        snap.docs.map(async (docSnap) => {
          const usuario = { id: docSnap.id, ...docSnap.data() }
          const profSnap = await getDoc(doc(db, 'profesionales', docSnap.id))
          return { ...usuario, profesional: profSnap.exists() ? profSnap.data() : null }
        })
      )
      setSolicitudes(filas)
      setCargando(false)
    })
    return unsubscribe
  }, [])

  const filtradas = useMemo(() => {
    const resultado = busqueda.trim()
      ? solicitudes.filter((s) =>
          coincideTexto(s.nombre, busqueda) ||
          coincideTexto(s.profesional?.especialidad, busqueda) ||
          coincideTexto(s.profesional?.profesion, busqueda)
        )
      : [...solicitudes]

    if (orden === 'nombre') {
      resultado.sort((a, b) => (a.nombre ?? '').localeCompare(b.nombre ?? '', 'es'))
    } else {
      resultado.sort((a, b) => {
        const diferencia = (aFecha(a.fechaRegistro)?.getTime() ?? 0) - (aFecha(b.fechaRegistro)?.getTime() ?? 0)
        return orden === 'antigua' ? diferencia : -diferencia
      })
    }
    return resultado
  }, [solicitudes, busqueda, orden])

  useEffect(() => setPagina(1), [busqueda, orden])

  const totalPaginas = Math.max(1, Math.ceil(filtradas.length / POR_PAGINA))
  const paginadas = filtradas.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA)

  async function aprobar(s) {
    await updateDoc(doc(db, 'usuarios', s.id), { estado: 'activo' })
    await updateDoc(doc(db, 'profesionales', s.id), { verificado: true })
    crearNotificacion({ paraUid: s.id, tipo: 'cuenta_verificada', texto: '¡Tu cuenta de profesional fue verificada! Ya apareces disponible para los pacientes.', enlace: '/doctor/panel' }).catch(() => {})
    setModal(null)
    setAviso(`Se aprobó la solicitud de ${s.nombre}.`)
  }

  async function rechazoTemporal(s) {
    await updateDoc(doc(db, 'usuarios', s.id), { estado: 'rechazado_temporal' })
    await updateDoc(doc(db, 'profesionales', s.id), { verificado: false, motivoRechazo: motivo })
    crearNotificacion({ paraUid: s.id, tipo: 'cuenta_rechazada', texto: `Tu registro fue rechazado: ${motivo}. Puedes corregirlo y volver a enviarlo.`, enlace: '/doctor/panel' }).catch(() => {})
    setModal(null)
    setMotivo('')
    setAviso(`Se envió un rechazo temporal a ${s.nombre}.`)
  }

  async function rechazarDefinitivo(s) {
    await updateDoc(doc(db, 'usuarios', s.id), { estado: 'rechazado_definitivo' })
    await updateDoc(doc(db, 'profesionales', s.id), { verificado: false, motivoRechazo: motivo })
    crearNotificacion({ paraUid: s.id, tipo: 'cuenta_rechazada', texto: `Tu registro fue rechazado definitivamente: ${motivo}`, enlace: '/doctor/panel' }).catch(() => {})
    setModal(null)
    setMotivo('')
    setAviso(`Se rechazó definitivamente la solicitud de ${s.nombre}.`)
  }
  return { solicitudes, setSolicitudes, cargando, setCargando, seleccion, setSeleccion, modal, setModal, motivo, setMotivo, busqueda, setBusqueda, orden, setOrden, pagina, setPagina, aviso, setAviso, filtradas, totalPaginas, paginadas, aprobar, rechazoTemporal, rechazarDefinitivo }
}

export { ORDENES, POR_PAGINA }
