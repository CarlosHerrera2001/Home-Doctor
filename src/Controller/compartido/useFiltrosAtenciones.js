import { useState } from 'react'

export const especialidadAtencion = d => d.doctorEspecialidad || d.doctor?.especialidad || ''
export function useFiltrosAtenciones(datos) {
  const [doctor, setDoctor] = useState('')
  const [especialidad, setEspecialidad] = useState('')
  const doctores = [...new Map(datos.filter(d => d.doctorId).map(d => [d.doctorId, { id: d.doctorId, nombre: d.doctorNombre || d.doctor?.nombre || 'Profesional' }])).values()].sort((a,b) => a.nombre.localeCompare(b.nombre, 'es'))
  const especialidades = [...new Set(datos.filter(d => !doctor || d.doctorId === doctor).map(especialidadAtencion).filter(Boolean))].sort((a,b) => a.localeCompare(b,'es'))
  const filtrados = datos.filter(d => (!doctor || d.doctorId === doctor) && (!especialidad || especialidadAtencion(d) === especialidad))
  return { doctor, especialidad, doctores, especialidades, filtrados,
    cambiarDoctor: valor => { setDoctor(valor); setEspecialidad('') },
    cambiarEspecialidad: setEspecialidad,
    limpiar: () => { setDoctor(''); setEspecialidad('') } }
}
