export function cargarImagenPdf(url) {
  return new Promise((resolve, reject) => {
    const img = new Image(); img.crossOrigin = 'anonymous'
    img.onload = () => {
      try {
        const escala = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight))
        const canvas = document.createElement('canvas'); canvas.width = Math.round(img.naturalWidth * escala); canvas.height = Math.round(img.naturalHeight * escala)
        const ctx = canvas.getContext('2d'); ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, canvas.width, canvas.height); ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve({ datos: canvas.toDataURL('image/jpeg', .9), ancho: canvas.width, alto: canvas.height })
      } catch { reject(new Error('No se pudo incluir la imagen en el PDF.')) }
    }
    img.onerror = () => reject(new Error('No se pudo cargar una imagen clínica. Revisa la conexión.'))
    img.src = url
  })
}
