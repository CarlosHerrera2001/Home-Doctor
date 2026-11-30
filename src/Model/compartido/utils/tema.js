export const CLAVE_TEMA = 'escuadron_mapache_tema'

export function leerTema(storage) {
  try { return storage.getItem(CLAVE_TEMA) === 'oscuro' ? 'oscuro' : 'claro' }
  catch { return 'claro' }
}

export function guardarTema(storage, tema) {
  try { storage.setItem(CLAVE_TEMA, tema) } catch { /* Sigue funcionando en memoria. */ }
}
