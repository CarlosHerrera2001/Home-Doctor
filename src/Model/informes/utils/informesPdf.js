import { urlImagenClinica } from '@/Model/informes/imagenesClinicas'
import { cargarImagenPdf } from '@/Model/compartido/utils/imagenPdf'
// PDF de informes médicos: uno solo, o varios juntos (los de la lista ya filtrada por nombre y fechas).
// jsPDF se carga bajo demanda para no engordar el bundle inicial.
import { formatearFecha } from '@/Model/compartido/utils/fechas'
import { CAMPOS_INFORME, normalizarTexto } from '@/Model/informes/utils/informes'
import { logoPlataforma, ROJO, ROJO_CLARO } from '@/Model/compartido/utils/logoPdf'

const GRANATE = [91, 20, 32]
const GRIS = [113, 91, 96]
const TEXTO = [51, 32, 37]
const LINEA = [225, 194, 201]
const FONDO = [249, 235, 238]

const ANCHO = 210
const ALTO = 297
const MARGEN = 16
const ANCHO_UTIL = ANCHO - MARGEN * 2
const LIMITE_Y = 272
const FOTO_ANCHO = 140
const FOTO_ALTO = 90

function nombreArchivo(base, sufijo) {
  const limpio = normalizarTexto(base).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
  return `${limpio || 'informe'}${sufijo ? `-${sufijo}` : ''}.pdf`
}

function encabezado(pdf, subtitulo) {
  pdf.setFillColor(...GRANATE)
  pdf.rect(0, 0, ANCHO, 26, 'F')
  pdf.setDrawColor(255, 255, 255)
  pdf.setLineWidth(0.45)
  pdf.roundedRect(MARGEN - 1, 7.5, 11, 11, 2, 2, 'S')
  const xTexto = logoPlataforma(pdf, MARGEN, 13)
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(17)
  pdf.setTextColor(255, 255, 255)
  pdf.text('Home Doctor', xTexto, 16)
  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(9.5)
  pdf.setTextColor(...ROJO_CLARO)
  pdf.text(subtitulo, ANCHO - MARGEN, 16, { align: 'right' })
}

function etiqueta(pdf, texto, x, y) {
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(8.5)
  pdf.setTextColor(...ROJO)
  pdf.text(texto.toUpperCase(), x, y, { charSpace: 0.4 })
}

// Escribe un párrafo con saltos de línea y de página. Devuelve la nueva posición vertical.
function parrafo(pdf, texto, y, { x = MARGEN, ancho = ANCHO_UTIL, tamano = 10.5, color = TEXTO, alSaltar } = {}) {
  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(tamano)
  pdf.setTextColor(...color)
  const alto = tamano * 0.47
  const lineas = pdf.splitTextToSize(String(texto || '—'), ancho)
  let cursor = y
  for (const linea of lineas) {
    if (cursor > LIMITE_Y) {
      pdf.addPage()
      alSaltar?.()
      cursor = 40
      pdf.setFont('helvetica', 'normal')
      pdf.setFontSize(tamano)
      pdf.setTextColor(...color)
    }
    pdf.text(linea, x, cursor)
    cursor += alto + 1.4
  }
  return cursor
}

async function dibujarInforme(pdf, informe) {
  const subtitulo = 'Informe médico'
  encabezado(pdf, subtitulo)
  const alSaltar = () => encabezado(pdf, `${subtitulo} · ${informe.pacienteNombre ?? ''}`.slice(0, 70))

  let y = 40
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(19)
  pdf.setTextColor(...TEXTO)
  const nombreDoctor = pdf.splitTextToSize(informe.doctorNombre || 'Profesional',115)
  pdf.text(nombreDoctor, MARGEN, y)
  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(10)
  pdf.setTextColor(...GRIS)
  pdf.text(`${formatearFecha(informe.fecha)}${informe.hora ? ` · ${informe.hora}` : ''}`, ANCHO - MARGEN, y, { align: 'right' })
  y += Math.max(7,nombreDoctor.length * 7)
  y = parrafo(pdf, `Especialidad: ${informe.doctorEspecialidad || 'No registrada'}`, y, { tamano: 10.5, color: ROJO, alSaltar })
  y = parrafo(pdf, `Carnet profesional: ${informe.doctorCarnet || 'No registrado'}`, y, { tamano: 9, color: GRIS, alSaltar })
  y = parrafo(pdf, `Correo: ${informe.doctorEmail || 'No registrado'}`, y, { tamano: 9, color: GRIS, alSaltar })
  y = parrafo(pdf, `Teléfono: ${informe.doctorTelefono || 'No registrado'}`, y, { tamano: 9, color: GRIS, alSaltar })
  y += 2
  pdf.setDrawColor(...LINEA)
  pdf.line(MARGEN, y, ANCHO - MARGEN, y)
  y += 8

  // Nombre y credenciales del doctor sobre la línea; ficha del paciente debajo.
  pdf.setFillColor(...FONDO)
  pdf.roundedRect(MARGEN,y-4,ANCHO_UTIL,30,2,2,'F')
  etiqueta(pdf,'Paciente',MARGEN+5,y+1)
  pdf.setFont('helvetica','bold');pdf.setFontSize(12);pdf.setTextColor(...TEXTO)
  pdf.text(informe.pacienteNombre || 'Paciente',MARGEN+5,y+8,{maxWidth:ANCHO_UTIL-10})
  pdf.setFont('helvetica','normal');pdf.setFontSize(9.5);pdf.setTextColor(...GRIS)
  const datosPaciente=[informe.pacienteEdad!=null?`${informe.pacienteEdad} años`:null,informe.pacienteSexo||null].filter(Boolean).join(' · ')
  pdf.text(datosPaciente,MARGEN+5,y+15)
  y+=36
  for (const { clave, etiqueta: titulo } of CAMPOS_INFORME) {
    const valor = informe[clave]
    if (!valor && clave === 'observaciones') continue
    if (y > LIMITE_Y - 12) {
      pdf.addPage()
      alSaltar()
      y = 40
    }
    etiqueta(pdf, titulo, MARGEN, y)
    y = parrafo(pdf, valor, y + 6, { alSaltar })
    y += 5
  }

  for (const [i, foto] of (informe.imagenes ?? []).entries()) {
    const origen = await urlImagenClinica(foto)
    let imagen
    try { imagen = await cargarImagenPdf(origen.url) } finally { origen.revocar() }
    // Todas las fotos usan un marco fijo, sin reducirse por el espacio restante.
    // Se conserva la imagen completa, centrada y sin deformar información clínica.
    if (y + FOTO_ALTO + 20 > LIMITE_Y) { pdf.addPage(); alSaltar(); y = 40 }
    etiqueta(pdf, `Imagen clínica ${i + 1}`, MARGEN, y); y += 6
    const xFoto = MARGEN + (ANCHO_UTIL - FOTO_ANCHO) / 2
    const escala = Math.min(FOTO_ANCHO / imagen.ancho, FOTO_ALTO / imagen.alto)
    const anchoReal = imagen.ancho * escala, altoReal = imagen.alto * escala
    pdf.setFillColor(255, 255, 255)
    pdf.setDrawColor(...LINEA)
    pdf.setLineWidth(0.3)
    pdf.rect(xFoto, y, FOTO_ANCHO, FOTO_ALTO, 'FD')
    pdf.addImage(imagen.datos, 'JPEG', xFoto + (FOTO_ANCHO - anchoReal) / 2, y + (FOTO_ALTO - altoReal) / 2, anchoReal, altoReal)
    y += FOTO_ALTO + 7
    y = parrafo(pdf, foto.explicacion, y, { alSaltar }); y += 8
  }

}

function pieDePagina(pdf) {
  const total = pdf.getNumberOfPages()
  for (let i = 1; i <= total; i += 1) {
    pdf.setPage(i)
    pdf.setDrawColor(...LINEA)
    pdf.line(MARGEN, ALTO - 14, ANCHO - MARGEN, ALTO - 14)
    pdf.setFont('helvetica', 'normal')
    pdf.setFontSize(8)
    pdf.setTextColor(...GRIS)
    pdf.text('Documento generado desde Home Doctor · Uso confidencial', MARGEN, ALTO - 9)
    pdf.text(`Página ${i} de ${total}`, ANCHO - MARGEN, ALTO - 9, { align: 'right' })
  }
}

function portadaLista(pdf, informes, { doctorNombre, filtros }) {
  encabezado(pdf, 'Informes médicos')
  let y = 42
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(19)
  pdf.setTextColor(...TEXTO)
  pdf.text('Informes médicos', MARGEN, y)
  y += 8
  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(10.5)
  pdf.setTextColor(...GRIS)
  pdf.text(doctorNombre || '', MARGEN, y)
  y += 6
  pdf.text(`Generado el ${formatearFecha(new Date())} · ${informes.length} ${informes.length === 1 ? 'informe' : 'informes'}`, MARGEN, y)
  y += 6
  if (filtros) {
    pdf.text(`Filtros: ${filtros}`, MARGEN, y)
    y += 6
  }
  y += 6

  // Índice: fecha, paciente y motivo de cada informe.
  const columnas = [MARGEN, MARGEN + 28, MARGEN + 78]
  const encabezadoTabla = () => {
    pdf.setFillColor(...GRANATE)
    pdf.rect(MARGEN, y - 5, ANCHO_UTIL, 8, 'F')
    pdf.setFont('helvetica', 'bold')
    pdf.setFontSize(9)
    pdf.setTextColor(255, 255, 255)
    pdf.text('Fecha', columnas[0] + 2, y)
    pdf.text('Paciente', columnas[1] + 2, y)
    pdf.text('Motivo de la consulta', columnas[2] + 2, y)
    y += 8
  }
  encabezadoTabla()
  informes.forEach((informe, i) => {
    if (y > LIMITE_Y) {
      pdf.addPage()
      encabezado(pdf, 'Informes médicos')
      y = 40
      encabezadoTabla()
    }
    if (i % 2 === 0) {
      pdf.setFillColor(...FONDO)
      pdf.rect(MARGEN, y - 5, ANCHO_UTIL, 8, 'F')
    }
    pdf.setFont('helvetica', 'normal')
    pdf.setFontSize(9.5)
    pdf.setTextColor(...TEXTO)
    pdf.text(formatearFecha(informe.fecha), columnas[0] + 2, y)
    pdf.text(pdf.splitTextToSize(informe.pacienteNombre || '—', 48)[0], columnas[1] + 2, y)
    pdf.text(pdf.splitTextToSize(String(informe.motivo || '—').replace(/\s+/g, ' '), 80)[0], columnas[2] + 2, y)
    y += 8
  })
}

/** Descarga el PDF de un solo informe. */
export async function crearInformePdf(informe) {
  const { jsPDF } = await import('jspdf')
  const pdf = new jsPDF({ unit: 'mm', format: 'a4' })
  await dibujarInforme(pdf, informe)
  pieDePagina(pdf)
  return pdf
}
export async function descargarInformePdf(informe) {
  const pdf = await crearInformePdf(informe)
  pdf.save(nombreArchivo(`informe-${informe.pacienteNombre}`, formatearFecha(informe.fecha).replace(/\//g, '-')))
}

/** Descarga un PDF con un índice y luego cada informe completo, uno por página (mismo orden que la lista). */
export async function descargarInformesPdf(informes, { doctorNombre, filtros } = {}) {
  const { jsPDF } = await import('jspdf')
  const pdf = new jsPDF({ unit: 'mm', format: 'a4' })
  portadaLista(pdf, informes, { doctorNombre, filtros })
  for (const informe of informes) {
    pdf.addPage()
    await dibujarInforme(pdf, informe)
  }
  pieDePagina(pdf)
  pdf.save(nombreArchivo('informes-medicos', formatearFecha(new Date()).replace(/\//g, '-')))
}
