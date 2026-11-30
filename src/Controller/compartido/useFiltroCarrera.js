import { useState } from 'react'
import { useProfesiones } from './useProfesiones'
import { especialidadesDeCarrera } from '@/Model/compartido/utils/catalogoSalud'

export function useFiltroCarrera(tipos, setEspecialidad, valorTodas) {
  const { profesiones } = useProfesiones()
  const [carrera, cambiarCarrera] = useState('')
  function setCarrera(valor) {
    cambiarCarrera(valor)
    setEspecialidad(valorTodas)
  }
  const opcionesCarrera = [{ valor: '', etiqueta: 'Todas las carreras' }, ...profesiones.map(nombre => ({ valor: nombre, etiqueta: nombre }))]
  const opcionesEspecialidad = [{ valor: '', etiqueta: 'Todas las especialidades' }, ...[...new Set(especialidadesDeCarrera(tipos, carrera).map(t => t.nombre))].map(nombre => ({ valor: nombre, etiqueta: nombre }))]
  return { carrera, setCarrera, opcionesCarrera, opcionesEspecialidad }
}
