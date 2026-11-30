import { useProfesiones } from '@/Controller/compartido/useProfesiones'
import { useEffect, useState } from 'react'
import { doc, getDoc, updateDoc } from 'firebase/firestore'
import { db } from '@/Model/servicios/firebase/config'
import { useAuth } from '@/Controller/auth/AuthContext'
import { useTiposProfesion } from '@/Controller/compartido/useTiposProfesion'
import { formacionesProfesional, claveFormacion } from '@/Model/profesionales/utils/especialidades'

export function useEspecialidadesDoctorController() {
  const { usuario } = useAuth()
  const catalogo = useTiposProfesion()
  const { profesiones } = useProfesiones()
  const [carrera, cambiarCarrera] = useState('')
  const [perfil, setPerfil] = useState(null)
  const [lista, setLista] = useState([])
  const [principal, setPrincipal] = useState('')
  const [seleccion, setSeleccion] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [guardando, setGuardando] = useState(false)
  useEffect(() => {
    if (!usuario) return
    let vigente = true
    getDoc(doc(db, 'profesionales', usuario.uid)).then(snap => {
      if (!vigente) return
      const datos = snap.exists() ? snap.data() : {}
      setPerfil(datos); setLista(formacionesProfesional(datos)); setPrincipal(claveFormacion({ profesion: datos.profesion, especialidad: datos.especialidad }))
    }).catch(() => { if (vigente) setMensaje('No se pudo cargar tu perfil profesional.') })
    return () => { vigente = false }
  }, [usuario])
  function setCarrera(valor) { cambiarCarrera(valor); setSeleccion('') }
  const opcionesCarrera = [{ valor: '', etiqueta: 'Elige una carrera' }, ...profesiones.map(nombre => ({ valor: nombre, etiqueta: nombre }))]
  const opciones = catalogo.filter(t => t.profesion === carrera && !lista.some(f => f.profesion === carrera && f.especialidad === t.nombre)).map(t => ({ valor: t.nombre, etiqueta: t.nombre }))
  function agregar() {
    if (!profesiones.includes(carrera) || !opciones.some(o => o.valor === seleccion)) return
    const fila = { profesion: carrera, especialidad: seleccion }
    setLista(prev => [...prev, fila]); if (!principal) setPrincipal(claveFormacion(fila))
    setSeleccion(''); setMensaje('')
  }
  function quitar(clave) { setLista(prev => prev.filter(f => claveFormacion(f) !== clave)); setMensaje('') }
  async function guardar(e) {
    e.preventDefault()
    if (!perfil || guardando || !lista.some(f => claveFormacion(f) === principal)) return
    setGuardando(true); setMensaje('')
    try {
      const elegida = lista.find(f => claveFormacion(f) === principal)
      await updateDoc(doc(db, 'profesionales', usuario.uid), { profesion: elegida.profesion, especialidad: elegida.especialidad, especialidades: lista.filter(f => f.profesion === elegida.profesion).map(f => f.especialidad), formaciones: [elegida, ...lista.filter(f => claveFormacion(f) !== principal)] })
      setMensaje('Especialidades actualizadas.')
    } catch { setMensaje('No se pudo guardar. Intenta de nuevo.') }
    finally { setGuardando(false) }
  }
  return { carrera, setCarrera, opcionesCarrera, perfil, lista, principal, setPrincipal, seleccion, setSeleccion, opciones, mensaje, guardando, agregar, quitar, guardar }
}
