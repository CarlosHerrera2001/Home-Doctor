import { especialidadesProfesional, coincideFormacion } from '@/Model/profesionales/utils/especialidades'

import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useProfesionalesActivos } from '@/Controller/profesionales/useProfesionalesActivos'
import { useTiposProfesion } from '@/Controller/compartido/useTiposProfesion'

import { coincideTexto } from '@/Model/compartido/utils/texto'
import { useFiltroCarrera } from '@/Controller/compartido/useFiltroCarrera'

const MODALIDADES = [
  { clave: 'Todas', indice: null },
  { clave: 'Chat', indice: 0 },
  { clave: 'Llamada', indice: 1 },
  { clave: 'Video', indice: 2 },
]

const CALIFICACIONES = [
  { etiqueta: 'Todas', minimo: 0 },
  { etiqueta: '★ 3+', minimo: 3 },
  { etiqueta: '★ 4+', minimo: 4 },
  { etiqueta: '★ 4.5+', minimo: 4.5 },
]

const ORDENES = [
  { clave: 'recomendados', etiqueta: 'Recomendados' },
  { clave: 'calificacion', etiqueta: 'Mejor calificación' },
  { clave: 'precio', etiqueta: 'Menor precio' },
]

export function useBuscarController() {
  const { profesionales, cargando } = useProfesionalesActivos()
  const tipos = useTiposProfesion()
  const [searchParams] = useSearchParams()

  const [texto, setTexto] = useState(searchParams.get('q') ?? '')
  // useState solo lee "q" de la URL al MONTAR el componente — si ya se estaba en esta pantalla
  // y se busca de nuevo desde la caja de arriba (mismo componente, cambia solo el query string),
  // el texto se quedaba pegado en lo que se escribió la primera vez. Este efecto lo mantiene
  // sincronizado cada vez que cambia "q" en la URL, no solo al entrar.
  useEffect(() => {
    const q = searchParams.get('q')
    if (q !== null) setTexto(q)
  }, [searchParams])
  const [especialidad, setEspecialidad] = useState('Todas')
  const filtrosCarrera = useFiltroCarrera(tipos, setEspecialidad, 'Todas')
  const { carrera } = filtrosCarrera
  const [precioMax, setPrecioMax] = useState(500)
  const [soloEnLinea, setSoloEnLinea] = useState(false)
  const [modalidad, setModalidad] = useState('Todas')
  const [calificacionMinima, setCalificacionMinima] = useState(0)
  const [orden, setOrden] = useState('recomendados')
  function limpiarFiltros() {
    setTexto(''); filtrosCarrera.setCarrera(''); setPrecioMax(500); setSoloEnLinea(false)
    setModalidad('Todas'); setCalificacionMinima(0); setOrden('recomendados')
  }

  const resultados = useMemo(() => {
    const indiceModalidad = MODALIDADES.find((m) => m.clave === modalidad)?.indice
    const filtrados = profesionales.filter((p) => {
      const coincideBusqueda =
        coincideTexto(p.nombre, texto) ||
        especialidadesProfesional(p).some(nombre => coincideTexto(nombre, texto)) ||
        coincideTexto(p.profesion, texto)
      const coincideEspecialidad = coincideFormacion(p, carrera, especialidad === 'Todas' ? '' : especialidad)
      const coincidePrecio = p.costoConsulta <= precioMax
      const coincideDisponibilidad = !soloEnLinea || p.disponibleAhora
      const coincideModalidad = indiceModalidad === null || indiceModalidad === undefined || p.modalidades?.[indiceModalidad]
      const coincideCalificacion = (Number(p.calificacionPromedio) || 0) >= calificacionMinima
      return coincideBusqueda && coincideEspecialidad && coincidePrecio && coincideDisponibilidad && coincideModalidad && coincideCalificacion
    })
    if (orden === 'calificacion') {
      return [...filtrados].sort((a, b) => (b.calificacionPromedio || 0) - (a.calificacionPromedio || 0) || a.nombre.localeCompare(b.nombre, 'es'))
    }
    if (orden === 'precio') return [...filtrados].sort((a, b) => a.costoConsulta - b.costoConsulta)
    return filtrados
  }, [profesionales, texto, especialidad, carrera, precioMax, soloEnLinea, modalidad, calificacionMinima, orden])
  return { ...filtrosCarrera, limpiarFiltros, profesionales, cargando, tipos, searchParams, texto, setTexto, especialidad, setEspecialidad, precioMax, setPrecioMax, soloEnLinea, setSoloEnLinea, modalidad, setModalidad, calificacionMinima, setCalificacionMinima, orden, setOrden, resultados }
}

export { MODALIDADES, CALIFICACIONES, ORDENES }
