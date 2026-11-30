export const ANALISIS_VACIO = { nombre: '', precio: '' }
export function normalizarRedes(redes = []) {
  return redes.map(r => String(r).trim()).filter(Boolean).map(r => {
    const url = new URL(r)
    if (!['https:', 'http:'].includes(url.protocol) || !url.hostname.includes('.')) throw new Error('Las redes sociales deben ser enlaces completos, por ejemplo https://instagram.com/laboratorio.')
    return url.href
  })
}
export function validarLaboratorio(datos, fotoDisponible) {
  if (!datos.nombre?.trim()) return 'Escribe el nombre del laboratorio.'
  if (!datos.ubicacion?.trim()) return 'Indica la dirección completa del laboratorio.'
  if (!/^\+?[\d\s()-]{7,20}$/.test(datos.telefono || '')) return 'Indica un teléfono de referencia válido.'
  const anio = Number(datos.fundacion)
  if (!Number.isInteger(anio) || anio < 1800 || anio > new Date().getFullYear()) return 'Indica un año de fundación válido.'
  if (!fotoDisponible) return 'La foto principal del laboratorio es obligatoria.'
  if (!datos.analisis?.length || datos.analisis.length > 60) return 'Añade entre 1 y 60 análisis con sus precios.'
  if (datos.analisis.some(a => !a.nombre?.trim() || a.precio === '' || !Number.isFinite(Number(a.precio)) || Number(a.precio) <= 0)) return 'Cada análisis debe tener nombre y un precio mayor que cero en Bs.'
  if (new Set(datos.analisis.map(a => a.nombre.trim().toLocaleLowerCase())).size !== datos.analisis.length) return 'No repitas el mismo análisis.'
  try { normalizarRedes(datos.redes) } catch (e) { return e.message }
  return ''
}
export function laboratorioVigente(lab, ahora = Date.now()) {
  const hasta = lab?.membresiaHasta?.toMillis?.() ?? lab?.membresiaHasta?.getTime?.() ?? 0
  return lab?.habilitado === true && hasta > ahora
}
