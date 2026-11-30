
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { collection, doc, getDoc, onSnapshot, query, where } from 'firebase/firestore'
import { db } from '@/Model/servicios/firebase/config'
import { bloquearUsuario, congelarUsuario, levantarBloqueo, mensajeErrorBloqueo } from '@/Model/bloqueos/bloqueos'

import { formatearFecha } from "@/Model/compartido/utils/fechas"
import { coincideTexto } from '@/Model/compartido/utils/texto'

import { useTiposProfesion } from '@/Controller/compartido/useTiposProfesion'
import { useFiltroCarrera } from '@/Controller/compartido/useFiltroCarrera'

import { suscripcionVigente } from '@/Controller/profesionales/useProfesionalesActivos'

const COLUMNAS_EXPORTAR = [
  { clave: 'nombre', etiqueta: 'Nombre' },
  { clave: 'email', etiqueta: 'Correo' },
  { clave: 'telefono', etiqueta: 'Celular' },
  { clave: 'profesion', etiqueta: 'Profesión' },
  { clave: 'especialidad', etiqueta: 'Especialidad' },
  { clave: 'carnet', etiqueta: 'Carnet' },
  { clave: 'costoConsulta', etiqueta: 'Costo consulta (Bs)' },
  { clave: 'calificacionPromedio', etiqueta: 'Calificación' },
  { clave: 'estado', etiqueta: 'Estado' },
]

const ETIQUETA_ESTADO = {
  activo: { texto: 'Activo', clase: 'status-active' },
  pendiente: { texto: 'Pendiente', clase: 'status-pending' },
  bloqueado: { texto: 'Bloqueado permanente', clase: 'status-blocked' },
  bloqueado_temporal: { texto: 'Bloqueado temporal', clase: 'status-blocked' },
  rechazado_temporal: { texto: 'Rechazo temporal', clase: 'status-warn' },
  rechazado_definitivo: { texto: 'Rechazado', clase: 'status-blocked' },
  congelada: { texto: 'Congelada', clase: 'status-blocked' },
}

const ESTADOS_VISIBLES = ['activo', 'bloqueado_temporal', 'bloqueado', 'congelada']

const FILTROS_ESTADO = [
  { clave: '', etiqueta: 'Todos' },
  { clave: 'activo', etiqueta: 'Activos' },
  { clave: 'bloqueado_temporal', etiqueta: 'Bloqueados temporalmente' },
  { clave: 'bloqueado', etiqueta: 'Bloqueados permanentemente' },
  { clave: 'congelada', etiqueta: 'Congeladas' },
]

export function useDoctoresController() {
  const [doctores, setDoctores] = useState([])
  const [cargando, setCargando] = useState(true)
  const [searchParams] = useSearchParams()
  const [busqueda, setBusqueda] = useState(searchParams.get('q') ?? '')
  // Mantiene "busqueda" sincronizada si se vuelve a buscar desde la caja de arriba estando ya en
  // esta pantalla (useState solo lee la URL al montar, no en cada cambio del query string).
  useEffect(() => {
    const q = searchParams.get('q')
    if (q !== null) setBusqueda(q)
  }, [searchParams])
  const [especialidadSel, setEspecialidadSel] = useState('')
  const [estadoSel, setEstadoSel] = useState('')
  const [aviso, setAviso] = useState('')
  const [errorAccion, setErrorAccion] = useState('')
  const tiposProfesion = useTiposProfesion()
  const filtrosCarrera = useFiltroCarrera(tiposProfesion, setEspecialidadSel, '')
  const { carrera } = filtrosCarrera

  const [modal, setModal] = useState(null)
  const [seleccion, setSeleccion] = useState(null)
  const [motivoCongelar, setMotivoCongelar] = useState('')

  useEffect(() => {
    // Todos los doctores, incluidos los bloqueados: así el bloqueo (temporal o permanente) se ve aquí.
    const q = query(collection(db, 'usuarios'), where('rol', '==', 'profesional'))
    let vigente = true
    const unsubscribe = onSnapshot(
      q,
      async (snap) => {
        try {
          const filas = await Promise.all(
            snap.docs
              .filter((docSnap) => ESTADOS_VISIBLES.includes(docSnap.data().estado))
              .map(async (docSnap) => {
                const usuario = { id: docSnap.id, ...docSnap.data() }
                const profSnap = await getDoc(doc(db, 'profesionales', docSnap.id)).catch(() => null)
                return { ...usuario, profesional: profSnap?.exists() ? profSnap.data() : null }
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

  // Especialidades del filtro: las del catálogo (Categorías) más cualquiera que ya tenga doctores.
  const especialidades = useMemo(() => {
    const conteo = new Map()
    tiposProfesion.forEach((t) => t.nombre && conteo.set(t.nombre, 0))
    doctores.forEach((d) => {
      const clave = d.profesional?.especialidad ?? 'Sin especialidad'
      conteo.set(clave, (conteo.get(clave) ?? 0) + 1)
    })
    return [...conteo.entries()]
      .map(([nombre, total]) => ({ nombre, total }))
      .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
  }, [tiposProfesion, doctores])

  const filtrados = useMemo(() => {
    return doctores.filter((d) => {
      const especialidad = d.profesional?.especialidad ?? 'Sin especialidad'
      if (carrera && d.profesional?.profesion !== carrera) return false
      if (especialidadSel && especialidad !== especialidadSel) return false
      if (estadoSel && d.estado !== estadoSel) return false
      if (!busqueda.trim()) return true
      return coincideTexto(d.nombre, busqueda) || coincideTexto(especialidad, busqueda)
    })
  }, [doctores, busqueda, especialidadSel, estadoSel, carrera])

  const filasExportar = useMemo(
    () => filtrados.map((d) => ({
      nombre: d.nombre,
      email: d.email,
      telefono: d.telefono,
      profesion: d.profesional?.profesion,
      especialidad: d.profesional?.especialidad,
      carnet: d.profesional?.carnet,
      costoConsulta: d.profesional?.costoConsulta,
      calificacionPromedio: d.profesional?.calificacionPromedio,
      estado: ETIQUETA_ESTADO[d.estado]?.texto ?? d.estado,
    })),
    [filtrados]
  )

  const conteoEstado = useMemo(() => {
    const conteo = { '': doctores.length }
    doctores.forEach((d) => { conteo[d.estado] = (conteo[d.estado] ?? 0) + 1 })
    return conteo
  }, [doctores])

  const metricas = useMemo(() => ({
    suscripcionVigente: doctores.filter((d) => suscripcionVigente(d.profesional)).length,
    disponiblesAhora: doctores.filter((d) => d.profesional?.disponibleAhora).length,
  }), [doctores])

  function abrirDetalle(d) {
    setSeleccion(d)
    setModal('detalle')
  }

  // Las cuentas nunca se borran de la base de datos: se congelan. Así se conserva su historial
  // (consultas, pagos, calificaciones) y la cuenta simplemente deja de poder entrar.
  async function congelarDoctor() {
    setAviso('')
    setErrorAccion('')
    try {
      await congelarUsuario({ usuarioId: seleccion.id, motivo: motivoCongelar })
      setAviso(`Se congeló la cuenta de ${seleccion.nombre}.`)
      setModal(null)
      setMotivoCongelar('')
    } catch (err) {
      setErrorAccion(mensajeErrorBloqueo(err))
    }
  }

  async function aplicarBloqueo(d, { tipo, dias, motivo }) {
    const { hasta } = await bloquearUsuario({ usuarioId: d.id, tipo, dias, motivo })
    setModal(null)
    setErrorAccion('')
    setAviso(
      tipo === 'temporal'
        ? `${d.nombre} quedó bloqueado temporalmente hasta el ${formatearFecha(hasta)}.`
        : `${d.nombre} quedó bloqueado permanentemente.`
    )
  }

  async function reactivar(d) {
    setAviso('')
    setErrorAccion('')
    try {
      await levantarBloqueo(d.id)
      setAviso(`Se levantó el bloqueo de ${d.nombre}: su cuenta vuelve a estar activa.`)
    } catch (err) {
      setErrorAccion(mensajeErrorBloqueo(err))
    }
  }
  return { ...filtrosCarrera, doctores, setDoctores, cargando, setCargando, searchParams, busqueda, setBusqueda, especialidadSel, setEspecialidadSel, estadoSel, setEstadoSel, aviso, setAviso, errorAccion, setErrorAccion, tiposProfesion, modal, setModal, seleccion, setSeleccion, motivoCongelar, setMotivoCongelar, especialidades, filtrados, filasExportar, conteoEstado, metricas, abrirDetalle, congelarDoctor, aplicarBloqueo, reactivar }
}

export { COLUMNAS_EXPORTAR, ETIQUETA_ESTADO, ESTADOS_VISIBLES, FILTROS_ESTADO }
