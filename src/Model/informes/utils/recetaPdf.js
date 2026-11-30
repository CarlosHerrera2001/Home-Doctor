import { logoPlataforma } from '@/Model/compartido/utils/logoPdf'
import { LOGO_DOCUMENTOS } from '@/Model/compartido/utils/marca'
import { formatearFecha } from '@/Model/compartido/utils/fechas'

export async function crearRecetaPdf(receta) {
  const { jsPDF } = await import('jspdf')
  const pdf = new jsPDF({ unit: 'mm', format: 'a4', compress: true })
  let y = 40
  function pagina() {
    pdf.saveGraphicsState()
    pdf.setGState(new pdf.GState({ opacity: .055 }))
    pdf.addImage(LOGO_DOCUMENTOS, 'PNG', 57, 100, 96, 96, 'marca-receta', 'FAST')
    pdf.setFont('helvetica', 'bold'); pdf.setFontSize(38); pdf.setTextColor(128,37,54); pdf.text('Home Doctor', 105, 205, { align: 'center' })
    pdf.restoreGraphicsState()
    pdf.setFillColor(128,37,54); pdf.rect(0, 0, 210, 27, 'F')
    const x = logoPlataforma(pdf, 16, 13, { lado: 12 })
    pdf.setFont('helvetica','bold'); pdf.setFontSize(19); pdf.setTextColor(255,255,255); pdf.text('Home Doctor', x, 13)
    pdf.setFont('helvetica','normal'); pdf.setFontSize(9); pdf.text('Doctor en casa', x, 19); pdf.text('RECETA MÉDICA', 194, 16, { align:'right' })
    y = 39
  }
  function texto(valor, { negrita = false, tamano = 10, color = [35,28,30] } = {}) {
    pdf.setFont('helvetica', negrita ? 'bold' : 'normal'); pdf.setFontSize(tamano); pdf.setTextColor(...color)
    const lineas = pdf.splitTextToSize(String(valor || '—'), 178)
    for (const linea of lineas) {
      if (y > 266) { pdf.addPage(); pagina(); pdf.setFont('helvetica', negrita ? 'bold' : 'normal'); pdf.setFontSize(tamano); pdf.setTextColor(...color) }
      pdf.text(linea, 16, y); y += tamano * .48 + 2
    }
  }
  pagina()
  texto(`Profesional: ${receta.doctorNombre}`, { negrita:true, tamano:12 })
  texto(`${receta.doctorProfesion || ''} · ${receta.doctorEspecialidad || ''}`)
  texto(`Carnet profesional: ${receta.doctorCarnet || 'No registrado'}`)
  texto(`Correo: ${receta.doctorEmail || 'No registrado'} · Teléfono: ${receta.doctorTelefono || 'No registrado'}`)
  if (receta.doctorLugar) texto(`Dirección: ${receta.doctorLugar}`)
  y += 5; texto(`Paciente: ${receta.pacienteNombre}`, { negrita:true, tamano:12 })
  texto(`Edad: ${receta.pacienteEdad ?? 'No registrada'} · Sexo: ${receta.pacienteSexo || 'No registrado'} · Fecha: ${formatearFecha(receta.fecha)}`)
  if (receta.diagnostico) texto(`Diagnóstico: ${receta.diagnostico}`)
  y += 6; texto('Rp. / Prescripción', { negrita:true, tamano:14, color:[128,37,54] })
  for (const [i,m] of receta.medicamentos.entries()) {
    y += 4; texto(`${i+1}. ${m.nombre}`, { negrita:true, tamano:12 })
    texto(`Dosis: ${m.dosis} · Frecuencia: ${m.frecuencia}`)
    texto(`Vía de administración: ${m.via} · Duración: ${m.duracion}`)
    if (m.indicaciones) texto(`Indicaciones: ${m.indicaciones}`)
  }
  if (receta.indicaciones) { y += 6; texto('Indicaciones generales', { negrita:true }); texto(receta.indicaciones) }
  if (y > 236) { pdf.addPage(); pagina() }
  y = Math.max(y + 12, 244); pdf.setDrawColor(128,37,54); pdf.line(120,y,194,y)
  y += 6; pdf.setFontSize(9); pdf.setTextColor(60,50,53); pdf.text('Firma y sello del profesional',157,y,{align:'center'})
  y += 5; pdf.text(receta.doctorNombre || '',157,y,{align:'center',maxWidth:74})
  const total = pdf.getNumberOfPages()
  for (let i=1;i<=total;i++) { pdf.setPage(i); pdf.setFont('helvetica','normal'); pdf.setFontSize(8); pdf.setTextColor(110,100,102); pdf.text(`Home Doctor · Documento clínico · ${receta.id || ''}`,16,286); pdf.text(`${i} / ${total}`,194,286,{align:'right'}) }
  return pdf
}
export async function descargarRecetaPdf(receta) {
  const pdf = await crearRecetaPdf(receta)
  pdf.save(`receta-home-doctor-${receta.id || 'medica'}.pdf`)
}
