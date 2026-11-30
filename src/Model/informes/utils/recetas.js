export const MEDICAMENTO_VACIO = { nombre: '', dosis: '', frecuencia: '', via: '', duracion: '', indicaciones: '' }
export function validarMedicamentos(filas) {
  if (!Array.isArray(filas) || !filas.length) return 'Agrega al menos un medicamento.'
  if (filas.length > 30) return 'Una receta admite hasta 30 medicamentos.'
  for (const [i, m] of filas.entries()) {
    if (['nombre','dosis','frecuencia','via','duracion'].some(c => !String(m[c] || '').trim())) return `Completa medicamento, dosis, frecuencia, vía y duración en la fila ${i + 1}.`
  }
  return ''
}
