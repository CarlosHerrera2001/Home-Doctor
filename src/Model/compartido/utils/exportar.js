import { LOGO_DOCUMENTOS, NOMBRE_PLATAFORMA, SUBTITULO_PLATAFORMA } from './marca'

// Se conserva el nombre para todos los botones existentes; el archivo ahora es un Excel real.
export async function crearLibroExportacion(columnas, filas) {
  const { default: ExcelJS } = await import('exceljs')
  const libro = new ExcelJS.Workbook()
  libro.creator = NOMBRE_PLATAFORMA
  const hoja = libro.addWorksheet('Datos', { views: [{ state: 'frozen', ySplit: 5 }] })
  const ancho = Math.max(columnas.length, 3)
  hoja.mergeCells(1, 2, 1, ancho); hoja.getCell(1, 2).value = NOMBRE_PLATAFORMA
  hoja.mergeCells(2, 2, 2, ancho); hoja.getCell(2, 2).value = SUBTITULO_PLATAFORMA
  hoja.getCell(1, 2).font = { name: 'Calibri', size: 20, bold: true, color: { argb: 'FF802536' } }
  hoja.getRow(1).height = 28; hoja.getRow(2).height = 22; hoja.getRow(3).height = 12
  const imagen = libro.addImage({ base64: LOGO_DOCUMENTOS, extension: 'png' })
  hoja.addImage(imagen, { tl: { col: 0, row: 0 }, ext: { width: 55, height: 55 } })
  hoja.getRow(4).values = ['Exportado el', new Date().toLocaleString('es-BO')]
  hoja.getRow(5).values = columnas.map(c => c.etiqueta)
  hoja.getRow(5).font = { bold: true, color: { argb: 'FFFFFFFF' } }
  hoja.getRow(5).eachCell(c => { c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF802536' } } })
  filas.forEach(fila => hoja.addRow(columnas.map(c => fila[c.clave] == null ? '' : String(fila[c.clave]))))
  columnas.forEach((c, i) => { hoja.getColumn(i + 1).width = Math.min(50, Math.max(18, c.etiqueta.length + 4)) })
  hoja.autoFilter = { from: { row: 5, column: 1 }, to: { row: 5, column: columnas.length } }
  hoja.pageSetup = { orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0, printTitlesRow: '1:5' }
  return libro
}
export async function descargarCSV(nombreArchivo, columnas, filas) {
  try {
    const libro = await crearLibroExportacion(columnas, filas)
    const buffer = await libro.xlsx.writeBuffer()
    const url = URL.createObjectURL(new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }))
    const enlace = document.createElement('a'); enlace.href = url
    enlace.download = nombreArchivo.replace(/\.(csv|xlsx)$/i, '').replace(/escuadron[_-]mapache/gi, 'home-doctor') + '.xlsx'
    enlace.click(); setTimeout(() => URL.revokeObjectURL(url), 1000)
  } catch { window.alert('No se pudo generar el archivo Excel. Intenta de nuevo.') }
}
