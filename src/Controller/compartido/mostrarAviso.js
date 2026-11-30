export function mostrarAviso(mensaje) {
  return new Promise(resolve => {
    window.dispatchEvent(new CustomEvent('home-doctor:aviso', { detail: { mensaje, resolver: resolve } }))
  })
}
