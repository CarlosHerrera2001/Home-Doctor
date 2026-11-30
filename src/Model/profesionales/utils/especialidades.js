export const claveFormacion = f => `${f.profesion}::${f.especialidad}`
export function formacionesProfesional(p = {}) {
  const adicionales = Array.isArray(p.formaciones) ? p.formaciones : []
  const filas = [{ profesion: p.profesion || '', especialidad: p.especialidad },
    ...(Array.isArray(p.especialidades) ? p.especialidades : []).map(especialidad => ({ profesion: p.profesion || '', especialidad })), ...adicionales]
  const unicas = new Map()
  for (const f of filas) {
    if (typeof f.especialidad !== 'string' || !f.especialidad.trim()) continue
    const fila = { profesion: typeof f.profesion === 'string' ? f.profesion.trim() : '', especialidad: f.especialidad.trim() }
    unicas.set(claveFormacion(fila), fila)
  }
  return [...unicas.values()]
}
export function especialidadesProfesional(p = {}) {
  return [...new Set(formacionesProfesional(p).map(f => f.especialidad))]
}
export function coincideFormacion(p, carrera = '', especialidad = '') {
  return formacionesProfesional(p).some(f => (!carrera || f.profesion === carrera) && (!especialidad || f.especialidad === especialidad))
}
