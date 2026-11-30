
import { useEffect, useMemo, useState } from 'react'
import { collection, onSnapshot, query, where } from 'firebase/firestore'
import { db } from '@/Model/servicios/firebase/config'
import { bloquearUsuario, congelarUsuario, levantarBloqueo, mensajeErrorBloqueo } from '@/Model/bloqueos/bloqueos'

import { formatearFecha } from '@/Model/compartido/utils/fechas'

import { coincideTexto } from '@/Model/compartido/utils/texto'

const COLUMNAS_EXPORTAR = [
  { clave: 'nombre', etiqueta: 'Nombre' },
  { clave: 'apellido', etiqueta: 'Apellido' },
  { clave: 'email', etiqueta: 'Correo' },
  { clave: 'telefono', etiqueta: 'Celular' },
  { clave: 'edad', etiqueta: 'Edad' },
  { clave: 'sexo', etiqueta: 'Sexo' },
  { clave: 'lugar', etiqueta: 'Lugar' },
  { clave: 'estado', etiqueta: 'Estado' },
]

const FILTROS_ESTADO = [
  { clave: '', etiqueta: 'Todos' },
  { clave: 'activo', etiqueta: 'Activos' },
  { clave: 'bloqueado_temporal', etiqueta: 'Bloqueados temporalmente' },
  { clave: 'bloqueado', etiqueta: 'Bloqueados permanentemente' },
  { clave: 'congelada', etiqueta: 'Congeladas' },
]

const POR_PAGINA = 10

export function useUsuariosController() {
  const [usuarios, setUsuarios] = useState([])
  const [cargando, setCargando] = useState(true)
  const [busqueda, setBusqueda] = useState('')
  const [estadoSel, setEstadoSel] = useState('')
  const [pagina, setPagina] = useState(1)

  const [modal, setModal] = useState(null)
  const [seleccion, setSeleccion] = useState(null)
  const [aviso, setAviso] = useState('')
  const [errorAccion, setErrorAccion] = useState('')
  const [motivoCongelar, setMotivoCongelar] = useState('')

  useEffect(() => {
    const q = query(collection(db, 'usuarios'), where('rol', '==', 'paciente'))
    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        setUsuarios(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
        setCargando(false)
      },
      () => setCargando(false)
    )
    return unsubscribe
  }, [])

  const conteoEstado = useMemo(() => {
    const conteo = { '': usuarios.length }
    usuarios.forEach((u) => { conteo[u.estado] = (conteo[u.estado] ?? 0) + 1 })
    return conteo
  }, [usuarios])

  const filtrados = useMemo(() => {
    return usuarios.filter((u) => {
      if (estadoSel && u.estado !== estadoSel) return false
      if (!busqueda.trim()) return true
      return (
        coincideTexto(`${u.nombre} ${u.apellido}`, busqueda) ||
        coincideTexto(u.email, busqueda) ||
        u.telefono?.includes(busqueda.trim())
      )
    })
  }, [usuarios, busqueda, estadoSel])

  useEffect(() => setPagina(1), [busqueda, estadoSel])

  const totalPaginas = Math.max(1, Math.ceil(filtrados.length / POR_PAGINA))
  const paginados = filtrados.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA)

  async function aplicarBloqueo(u, { tipo, dias, motivo }) {
    const { hasta } = await bloquearUsuario({ usuarioId: u.id, tipo, dias, motivo })
    const nombre = `${u.nombre ?? ''} ${u.apellido ?? ''}`.trim()
    setModal(null)
    setErrorAccion('')
    setAviso(
      tipo === 'temporal'
        ? `${nombre} quedó bloqueado temporalmente hasta el ${formatearFecha(hasta)}.`
        : `${nombre} quedó bloqueado permanentemente.`
    )
  }

  async function reactivar(u) {
    setAviso('')
    setErrorAccion('')
    try {
      await levantarBloqueo(u.id)
      setAviso(`Se levantó el bloqueo de ${`${u.nombre ?? ''} ${u.apellido ?? ''}`.trim()}: su cuenta vuelve a estar activa.`)
    } catch (err) {
      setErrorAccion(mensajeErrorBloqueo(err))
    }
  }

  // Las cuentas nunca se borran de la base de datos: se congelan (se conserva su historial).
  async function congelarUsuarioAccion() {
    setAviso('')
    setErrorAccion('')
    try {
      await congelarUsuario({ usuarioId: seleccion.id, motivo: motivoCongelar })
      setAviso('La cuenta se congeló.')
      setModal(null)
      setMotivoCongelar('')
    } catch (err) {
      setErrorAccion(mensajeErrorBloqueo(err))
    }
  }
  return { usuarios, setUsuarios, cargando, setCargando, busqueda, setBusqueda, estadoSel, setEstadoSel, pagina, setPagina, modal, setModal, seleccion, setSeleccion, aviso, setAviso, errorAccion, setErrorAccion, motivoCongelar, setMotivoCongelar, conteoEstado, filtrados, totalPaginas, paginados, aplicarBloqueo, reactivar, congelarUsuarioAccion }
}

export { COLUMNAS_EXPORTAR, FILTROS_ESTADO, POR_PAGINA }
