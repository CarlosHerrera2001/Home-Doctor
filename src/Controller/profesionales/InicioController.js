import { especialidadesProfesional, coincideFormacion } from '@/Model/profesionales/utils/especialidades'
import { useState } from 'react'

import { useAuth } from '@/Controller/auth/AuthContext'
import { useProfesionalesActivos } from '@/Controller/profesionales/useProfesionalesActivos'
import { useTiposProfesion } from '@/Controller/compartido/useTiposProfesion'

import { useRutas } from '@/Controller/compartido/useRutas'
import { coincideTexto } from '@/Model/compartido/utils/texto'
import { useFiltroCarrera } from '@/Controller/compartido/useFiltroCarrera'

export function useInicioController() {
  const [especialidad, setEspecialidad] = useState('General')
  const [busqueda, setBusqueda] = useState('')
  const { usuario, perfil } = useAuth()
  const { esDoctor } = useRutas()
  const { profesionales, cargando } = useProfesionalesActivos()
  const tipos = useTiposProfesion()
  const filtrosCarrera = useFiltroCarrera(tipos, setEspecialidad, 'General')

  const destacados = profesionales
    .filter(p => coincideFormacion(p, filtrosCarrera.carrera, especialidad === 'General' ? '' : especialidad))
    .filter((p) => coincideTexto(p.nombre, busqueda) || especialidadesProfesional(p).some(nombre => coincideTexto(nombre, busqueda)))
    .sort((a, b) => b.calificacionPromedio - a.calificacionPromedio)
    .slice(0, 6)
    .map((p, i) => ({ ...p, destacado: i + 1 }))

  const primerNombre = perfil?.nombre?.trim().split(/\s+/)[0] ?? usuario?.email?.split('@')[0] ?? ''
  const hora = new Date().getHours()
  const saludo = hora < 12 ? 'Buenos días' : hora < 19 ? 'Buenas tardes' : 'Buenas noches'
  return { ...filtrosCarrera, especialidad, setEspecialidad, busqueda, setBusqueda, usuario, perfil, esDoctor, profesionales, cargando, tipos, destacados, primerNombre, hora, saludo }
}
