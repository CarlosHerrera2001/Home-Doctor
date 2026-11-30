import { normalizarTexto } from './texto.js'

export function ordenarEspecialidades(filas) {
  const unicas = new Map()
  for (const fila of filas) {
    if (!fila.nombre?.trim() || !fila.profesion?.trim()) continue
    const clave = `${normalizarTexto(fila.profesion).trim()}|${normalizarTexto(fila.nombre).trim()}`
    if (!unicas.has(clave)) unicas.set(clave, fila)
  }
  return [...unicas.values()].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
}

export function especialidadesDeCarrera(filas, profesion) {
  const clave = normalizarTexto(profesion).trim()
  return filas.filter(fila => normalizarTexto(fila.profesion).trim() === clave)
}

export function ordenarCarreras(base, extra) {
  const nombres = new Map()
  for (const nombre of [...base, ...extra]) {
    if (!nombre?.trim()) continue
    const clave = normalizarTexto(nombre).trim()
    if (!nombres.has(clave)) nombres.set(clave, nombre.trim())
  }
  return [...nombres.values()]
}
