import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { addDoc, deleteDoc, doc, onSnapshot, updateDoc, collection, writeBatch } from 'firebase/firestore'
import { Tags, Stethoscope, Smile, Heart, Apple, Sparkles, Baby, HeartHandshake, Brain } from "@/View/compartido/componentes/Icons.jsx"
import { db } from '@/Model/servicios/firebase/config'
import { useProfesiones } from '@/Controller/compartido/useProfesiones'

import { coincideTexto } from '@/Model/compartido/utils/texto'

const ICONOS_POR_PALABRA = [
  [/odont|dent/i, Smile],
  [/cardio/i, Heart],
  [/nutri/i, Apple],
  [/dermat/i, Sparkles],
  [/pediatr/i, Baby],
  [/gineco|obstetr/i, HeartHandshake],
  [/psico|mental/i, Brain],
  [/general|medicina/i, Stethoscope],
]

function iconoCategoria(nombre = '') {
  return ICONOS_POR_PALABRA.find(([regex]) => regex.test(nombre))?.[1] ?? Tags
}

export function useCategoriasController() {
  const { profesiones, extra: carrerasExtra } = useProfesiones()
  const [categorias, setCategorias] = useState([])
  const [profesionales, setProfesionales] = useState([])
  const [carreraFiltro, setCarreraFiltro] = useState('')
  const [especialidadFiltro, setEspecialidadFiltro] = useState('')
  const [carreraEdicion, setCarreraEdicion] = useState(null)
  const [nombreCarrera, setNombreCarrera] = useState('')
  const [errorCarrera, setErrorCarrera] = useState('')
  const [busqueda, setBusqueda] = useState('')
  const [editando, setEditando] = useState(null)
  const [nombreEdicion, setNombreEdicion] = useState('')
  const [profesionEdicion, setProfesionEdicion] = useState(profesiones[0])
  const [aEliminar, setAEliminar] = useState(null)
  const [nuevaCarrera, setNuevaCarrera] = useState('')
  const [guardandoCarrera, setGuardandoCarrera] = useState(false)
  const navigate = useNavigate()

  async function agregarCarrera(e) {
    e.preventDefault()
    const nombre = nuevaCarrera.trim()
    if (!nombre || profesiones.some((p) => p.toLowerCase() === nombre.toLowerCase())) return
    setGuardandoCarrera(true)
    try {
      await addDoc(collection(db, 'carreras'), { nombre })
      setNuevaCarrera('')
    } finally {
      setGuardandoCarrera(false)
    }
  }

  function quitarCarrera(carrera) {
    deleteDoc(doc(db, 'carreras', carrera.id))
  }

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'tiposProfesion'), (snap) => {
      setCategorias(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    })
    return unsubscribe
  }, [])

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'profesionales'), (snap) => {
      setProfesionales(snap.docs.map((d) => d.data()))
    })
    return unsubscribe
  }, [])

  // Cuántos doctores tiene cada especialidad ahora mismo (dato real, no estimado).
  const medicosPorCategoria = useMemo(() => {
    const conteo = new Map()
    profesionales.forEach((p) => {
      if (!p.especialidad) return
      conteo.set(p.especialidad, (conteo.get(p.especialidad) ?? 0) + 1)
    })
    return conteo
  }, [profesionales])

  const masSolicitada = useMemo(() => {
    let top = null
    medicosPorCategoria.forEach((total, nombre) => {
      if (!top || total > top.total) top = { nombre, total }
    })
    return top
  }, [medicosPorCategoria])

  const filtradas = useMemo(() => categorias.filter(c =>
    (!busqueda || coincideTexto(c.nombre, busqueda)) &&
    (!carreraFiltro || c.profesion === carreraFiltro) &&
    (!especialidadFiltro || c.nombre === especialidadFiltro)
  ), [categorias, busqueda, carreraFiltro, especialidadFiltro])

  async function guardarCarrera() {
    const nombre = nombreCarrera.trim()
    if (!nombre) { setErrorCarrera('Escribe el nombre de la carrera.'); return }
    if (profesiones.some(p => p !== carreraEdicion.nombre && coincideTexto(p, nombre) && coincideTexto(nombre, p))) {
      setErrorCarrera('Ya existe una carrera con ese nombre.'); return
    }
    setGuardandoCarrera(true)
    setErrorCarrera('')
    try {
      const lote = writeBatch(db)
      const referencia = carreraEdicion.id ? doc(db, 'carreras', carreraEdicion.id) : doc(collection(db, 'carreras'))
      lote.set(referencia, { nombre, nombreOriginal: carreraEdicion.nombreOriginal ?? carreraEdicion.nombre }, { merge: true })
      categorias.filter(c => c.profesion === carreraEdicion.nombre).forEach(c => {
        lote.update(doc(db, 'tiposProfesion', c.id), { profesion: nombre })
      })
      await lote.commit()
      if (carreraFiltro === carreraEdicion.nombre) setCarreraFiltro(nombre)
      setCarreraEdicion(null)
    } catch { setErrorCarrera('No se pudo guardar. Revisa tu conexión y tus permisos de administrador.') }
    finally { setGuardandoCarrera(false) }
  }

  async function guardarEdicion() {
    await updateDoc(doc(db, 'tiposProfesion', editando.id), { nombre: nombreEdicion.trim(), profesion: profesionEdicion })
    setEditando(null)
  }

  async function confirmarEliminar() {
    await deleteDoc(doc(db, 'tiposProfesion', aEliminar.id))
    setAEliminar(null)
  }
  return { carreraFiltro, setCarreraFiltro, especialidadFiltro, setEspecialidadFiltro, carreraEdicion, setCarreraEdicion, nombreCarrera, setNombreCarrera, errorCarrera, setErrorCarrera, guardarCarrera, profesiones, carrerasExtra, categorias, setCategorias, profesionales, setProfesionales, busqueda, setBusqueda, editando, setEditando, nombreEdicion, setNombreEdicion, profesionEdicion, setProfesionEdicion, aEliminar, setAEliminar, nuevaCarrera, setNuevaCarrera, guardandoCarrera, setGuardandoCarrera, navigate, agregarCarrera, quitarCarrera, medicosPorCategoria, masSolicitada, filtradas, guardarEdicion, confirmarEliminar }
}

export { ICONOS_POR_PALABRA, iconoCategoria }
