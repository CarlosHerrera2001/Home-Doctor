

import { useEffect, useMemo, useState } from 'react'
import { collection, doc, getDoc, onSnapshot, query, where } from 'firebase/firestore'

import { db } from '@/Model/servicios/firebase/config'
import { useBloqueados } from '@/Controller/bloqueos/useBloqueados'

import { MODALIDADES } from '@/Model/consultas/consultas'
import { descargarReportePdf } from '@/Model/admin/utils/reportePdf'

const TOP_DOCTORES_POR_CONSULTAS = 8

function useColeccion(nombre) {
  const [filas, setFilas] = useState([])
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, nombre),
      (snap) => {
        setFilas(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
        setCargando(false)
      },
      () => setCargando(false)
    )
    return unsubscribe
  }, [nombre])

  return { filas, cargando }
}

function useGraficasConsultas() {
  const { filas: consultas, cargando } = useColeccion('consultas')
  const { filas: profesionales } = useColeccion('profesionales')
  const { filas: usuarios } = useColeccion('usuarios')

  const especialidadPorDoctor = useMemo(() => {
    const mapa = new Map()
    profesionales.forEach((p) => mapa.set(p.id, p.especialidad || 'Sin especialidad'))
    return mapa
  }, [profesionales])

  const nombrePorDoctor = useMemo(() => {
    const mapa = new Map()
    usuarios.forEach((u) => mapa.set(u.id, u.nombre || 'Profesional'))
    return mapa
  }, [usuarios])

  // Promedio de estrellas por doctor (ya calculado en profesionales.calificacionPromedio al guardar
  // cada calificación), con el nombre del doctor como etiqueta — para saber a quién corresponde cada nota.
  const porDoctorCalificacion = useMemo(() => {
    return profesionales
      .filter((p) => (p.totalCalificaciones ?? 0) > 0)
      .map((p) => ({
        etiqueta: nombrePorDoctor.get(p.id) ?? 'Profesional',
        valor: Number(p.calificacionPromedio) || 0,
      }))
      .sort((a, b) => b.valor - a.valor)
      .slice(0, TOP_DOCTORES_POR_CONSULTAS)
  }, [profesionales, nombrePorDoctor])

  const porDoctor = useMemo(() => {
    const conteo = new Map()
    consultas.forEach((c) => {
      const nombre = c.doctorNombre ?? 'Sin nombre'
      conteo.set(nombre, (conteo.get(nombre) ?? 0) + 1)
    })
    return [...conteo.entries()]
      .map(([etiqueta, valor]) => ({ etiqueta, valor }))
      .sort((a, b) => b.valor - a.valor)
      .slice(0, TOP_DOCTORES_POR_CONSULTAS)
  }, [consultas])

  const porModalidad = useMemo(() => {
    const conteo = { chat: 0, llamada: 0, video: 0 }
    consultas.forEach((c) => { if (c.modalidad in conteo) conteo[c.modalidad] += 1 })
    return Object.entries(conteo).map(([clave, valor]) => ({
      etiqueta: `${MODALIDADES[clave]?.icono ?? ''} ${MODALIDADES[clave]?.etiqueta ?? clave}`,
      valor,
    }))
  }, [consultas])

  const porEspecialidad = useMemo(() => {
    const conteo = new Map()
    consultas.forEach((c) => {
      const esp = especialidadPorDoctor.get(c.doctorId) ?? 'Sin especialidad'
      conteo.set(esp, (conteo.get(esp) ?? 0) + 1)
    })
    return [...conteo.entries()].map(([etiqueta, valor]) => ({ etiqueta, valor })).sort((a, b) => b.valor - a.valor)
  }, [consultas, especialidadPorDoctor])

  // "Ingresos" = lo que ya se pagó y quedó aprobado (habilitada o finalizada), por especialidad.
  const pagadas = useMemo(() => consultas.filter((c) => c.estado === 'habilitada' || c.estado === 'finalizada'), [consultas])
  const ingresoTotal = useMemo(() => pagadas.reduce((suma, c) => suma + (Number(c.costoConsulta) || 0), 0), [pagadas])
  const ingresosPorEspecialidad = useMemo(() => {
    const conteo = new Map()
    pagadas.forEach((c) => {
      const esp = especialidadPorDoctor.get(c.doctorId) ?? 'Sin especialidad'
      conteo.set(esp, (conteo.get(esp) ?? 0) + (Number(c.costoConsulta) || 0))
    })
    return [...conteo.entries()].map(([etiqueta, valor]) => ({ etiqueta, valor })).sort((a, b) => b.valor - a.valor)
  }, [pagadas, especialidadPorDoctor])

  const pagosPendientes = useMemo(() => consultas.filter((c) => c.estado === 'pago_en_revision').length, [consultas])

  return { porDoctor, porModalidad, porEspecialidad, ingresoTotal, ingresosPorEspecialidad, pagosPendientes, porDoctorCalificacion, cargando }
}

function useGraficaCalificaciones() {
  const { filas: calificaciones, cargando } = useColeccion('calificaciones')
  const { filas: usuarios } = useColeccion('usuarios')

  const nombrePorId = useMemo(() => {
    const mapa = new Map()
    usuarios.forEach((u) => mapa.set(u.id, u.nombre || 'Doctor'))
    return mapa
  }, [usuarios])

  const porEstrellas = useMemo(() => {
    const conteo = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
    const doctoresPorNivel = { 1: [], 2: [], 3: [], 4: [], 5: [] }
    calificaciones.forEach((c) => {
      if (!(c.estrellas in conteo)) return
      conteo[c.estrellas] += 1
      const nombre = nombrePorId.get(c.doctorId)
      if (nombre) doctoresPorNivel[c.estrellas].push(nombre)
    })
    return [5, 4, 3, 2, 1].map((n) => {
      const nombres = [...new Set(doctoresPorNivel[n])]
      const sufijoNombre = nombres.length === 0 ? '' : nombres.length <= 2 ? ` · ${nombres.join(', ')}` : ` · ${nombres[0]} y ${nombres.length - 1} más`
      return { etiqueta: `${'★'.repeat(n)}${'☆'.repeat(5 - n)}${sufijoNombre}`, valor: conteo[n] }
    })
  }, [calificaciones, nombrePorId])

  return { porEstrellas, cargando }
}

const CONSULTAS = {
  doctoresActivos: query(collection(db, 'usuarios'), where('rol', '==', 'profesional'), where('estado', '==', 'activo')),
  pacientes: query(collection(db, 'usuarios'), where('rol', '==', 'paciente')),
  solicitudesPendientes: query(collection(db, 'usuarios'), where('rol', '==', 'profesional'), where('estado', '==', 'pendiente')),
  denunciasPendientes: query(collection(db, 'reportes'), where('estado', '==', 'pendiente')),
}

const TOP_POR_ESPECIALIDAD = 3

function useConteo(consulta) {
  const [total, setTotal] = useState(0)

  useEffect(() => {
    const unsubscribe = onSnapshot(consulta, (snap) => setTotal(snap.size))
    return unsubscribe
  }, [consulta])

  return total
}

function useDoctoresActivos() {
  const [doctores, setDoctores] = useState([])
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    let vigente = true
    const unsubscribe = onSnapshot(
      CONSULTAS.doctoresActivos,
      async (snap) => {
        try {
          const filas = await Promise.all(
            snap.docs.map(async (docSnap) => {
              const profSnap = await getDoc(doc(db, 'profesionales', docSnap.id)).catch(() => null)
              return { id: docSnap.id, ...docSnap.data(), profesional: profSnap?.exists() ? profSnap.data() : null }
            })
          )
          if (vigente) setDoctores(filas)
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

  return { doctores, cargando }
}

function agruparPorEspecialidad(doctores) {
  const porEspecialidad = new Map()
  doctores.forEach((d) => {
    const especialidad = d.profesional?.especialidad ?? 'Sin especialidad'
    if (!porEspecialidad.has(especialidad)) porEspecialidad.set(especialidad, [])
    const nota = Number(d.profesional?.calificacionPromedio) || 0
    if (nota > 0) porEspecialidad.get(especialidad).push({ id: d.id, nombre: d.nombre, nota, experiencia: d.profesional?.experiencia })
  })
  return [...porEspecialidad.entries()]
    .map(([especialidad, lista]) => ({
      especialidad,
      top: lista.sort((a, b) => b.nota - a.nota || a.nombre.localeCompare(b.nombre, 'es')).slice(0, TOP_POR_ESPECIALIDAD),
    }))
    .sort((a, b) => a.especialidad.localeCompare(b.especialidad, 'es'))
}

export function useInicioEstadisticasController() {
  const [pestana, setPestana] = useState('resumen')
  const doctoresActivos = useConteo(CONSULTAS.doctoresActivos)
  const pacientes = useConteo(CONSULTAS.pacientes)
  const solicitudesPendientes = useConteo(CONSULTAS.solicitudesPendientes)
  const denunciasPendientes = useConteo(CONSULTAS.denunciasPendientes)
  const { doctores, cargando } = useDoctoresActivos()
  const temporales = useBloqueados('bloqueado_temporal', { soloDoctores: true })
  const permanentes = useBloqueados('bloqueado', { soloDoctores: true })
  const { porDoctor, porModalidad, porEspecialidad, ingresoTotal, ingresosPorEspecialidad, pagosPendientes, porDoctorCalificacion, cargando: cargandoConsultas } = useGraficasConsultas()
  const { porEstrellas, cargando: cargandoCalificaciones } = useGraficaCalificaciones()

  function exportarReporte() {
    descargarReportePdf({
      metricas: [
        { etiqueta: 'Doctores activos', valor: doctoresActivos },
        { etiqueta: 'Pacientes registrados', valor: pacientes },
        { etiqueta: 'Solicitudes pendientes', valor: solicitudesPendientes },
        { etiqueta: 'Denuncias pendientes', valor: denunciasPendientes },
        { etiqueta: 'Doctores bloqueados', valor: temporales.bloqueados.length + permanentes.bloqueados.length },
        { etiqueta: 'Ingresos registrados (Bs)', valor: ingresoTotal },
        { etiqueta: 'Pagos pendientes de validar', valor: pagosPendientes },
      ],
      ranking: agruparPorEspecialidad(doctores),
    })
  }
  return { pestana, setPestana, doctoresActivos, pacientes, solicitudesPendientes, denunciasPendientes, doctores, cargando, temporales, permanentes, porDoctor, porModalidad, porEspecialidad, ingresoTotal, ingresosPorEspecialidad, pagosPendientes, porDoctorCalificacion, cargandoConsultas, porEstrellas, cargandoCalificaciones, exportarReporte }
}

export { TOP_DOCTORES_POR_CONSULTAS, useColeccion, useGraficasConsultas, useGraficaCalificaciones, CONSULTAS, TOP_POR_ESPECIALIDAD, useConteo, useDoctoresActivos, agruparPorEspecialidad }
