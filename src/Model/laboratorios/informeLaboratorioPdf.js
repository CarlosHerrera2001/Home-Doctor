import { logoPlataforma,ROJO } from '@/Model/compartido/utils/logoPdf'
import { LOGO_DOCUMENTOS } from '@/Model/compartido/utils/marca'
import { urlImagenClinica } from '@/Model/informes/imagenesClinicas'
import { edadEnFecha } from './referencias'
export async function validarPdfLaboratorio(bytes) {
  if(bytes.byteLength===0 || bytes.byteLength>5*1024*1024)throw new Error('El PDF debe pesar entre 1 byte y 5 MB.')
  if(new TextDecoder().decode(new Uint8Array(bytes).slice(0,5))!=='%PDF-')throw new Error('El archivo seleccionado no es un PDF válido.')
  const {PDFDocument}=await import('pdf-lib')
  let pdf
  try{pdf=await PDFDocument.load(bytes)}catch{throw new Error('El PDF no se puede leer. Usa un archivo válido y sin contraseña.')}
  if(pdf.getPageCount()<1 || pdf.getPageCount()>100)throw new Error('El PDF debe tener entre 1 y 100 páginas.')
  return pdf
}
export async function crearInformeLaboratorioPdf(d) {
  const {jsPDF}=await import('jspdf'),pdf=new jsPDF({unit:'mm',format:'a4'})
  let y=0
  function cabecera() {
    pdf.setFillColor(255,255,255);pdf.rect(0,0,210,297,'F')
    pdf.saveGraphicsState();pdf.setGState(new pdf.GState({opacity:0.065}))
    logoPlataforma(pdf,65,143,{lado:80});pdf.setTextColor(...ROJO);pdf.setFont('helvetica','bold');pdf.setFontSize(38);pdf.text('Home Doctor',105,202,{align:'center'});pdf.restoreGraphicsState()
    pdf.setFillColor(...ROJO);pdf.rect(0,0,210,26,'F')
    pdf.setDrawColor(255,255,255);pdf.roundedRect(15,7,12,12,2,2,'S')
    logoPlataforma(pdf,16.5,13,{lado:9});pdf.setFont('helvetica','bold');pdf.setFontSize(18);pdf.setTextColor(255,255,255);pdf.text('Home Doctor',32,16)
    pdf.setFontSize(9);pdf.text('Informe de laboratorio',194,16,{align:'right'})
    y=36
  }
  function nuevaPagina(){pdf.addPage();cabecera();texto(`${d.laboratorio.nombre} · Paciente: ${d.paciente.nombre}`,{tamano:8});texto(`Informe: ${d.id || 'Vista previa'} · ${d.fechaLocal}`,{tamano:8});y+=4}
  function texto(valor,{negrita=false,tamano=10}={}) {
    pdf.setFont('helvetica',negrita?'bold':'normal');pdf.setFontSize(tamano);pdf.setTextColor(25,25,25)
    const lineas=pdf.splitTextToSize(String(valor||'—'),178)
    for(const linea of lineas){if(y>272)nuevaPagina();pdf.setFont('helvetica',negrita?'bold':'normal');pdf.setFontSize(tamano);pdf.setTextColor(25,25,25);pdf.text(linea,16,y);y+=tamano*0.45+1.5}
  }
  cabecera()
  texto(d.laboratorio.nombre,{negrita:true,tamano:16})
  texto(d.laboratorio.ubicacion)
  texto(`Teléfono: ${d.laboratorio.telefono} · Correo: ${d.laboratorio.email}`)
  texto(`Fundación: ${d.laboratorio.fundacion} · Fecha de emisión: ${d.fechaLocal}`)
  texto(`Código de informe: ${d.id || 'Vista previa'}`,{tamano:8});y+=2
  pdf.setDrawColor(...ROJO);pdf.line(16,y,194,y);y+=8
  texto(`Paciente: ${d.paciente.nombre}`,{negrita:true,tamano:12})
  const edad=edadEnFecha(d.paciente.nacimiento,d.fechaLocal)
  const edadTexto=edad?(edad.anos?`${edad.anos} años`:edad.meses?`${edad.meses} meses`:`${edad.dias} días`):'No indicada'
  texto(`Documento: ${d.paciente.documento} · Sexo: ${d.paciente.sexo}`)
  texto(`Nacimiento: ${d.paciente.nacimiento} · Edad: ${edadTexto}`)
  if(d.paciente.email)texto(`Correo del paciente: ${d.paciente.email}`)
  texto(`Profesional responsable: ${d.responsable.nombre}`,{negrita:true})
  texto(`Registro profesional: ${d.responsable.registro}${d.responsable.especialidad?' · '+d.responsable.especialidad:''}`)
  y+=5
  const columnas=[16,82,119,146],anchos=[63,34,24,46]
  function tablaCabecera(){
    if(y>254)nuevaPagina()
    pdf.setFillColor(...ROJO);pdf.rect(16,y-5,178,9,'F');pdf.setFont('helvetica','bold');pdf.setFontSize(8);pdf.setTextColor(255,255,255)
    ;['PRUEBA','RESULTADO','UNIDAD','REFERENCIA'].forEach((t,i)=>pdf.text(t,columnas[i]+1,y))
    y+=9
  }
  if(d.modo==='formulario') {
    tablaCabecera()
    for(const fila of d.resultados) {
      pdf.setFont('helvetica','normal');pdf.setFontSize(9)
      const textos=[fila.prueba,fila.resultado,fila.unidad,fila.referencia].map((t,i)=>pdf.splitTextToSize(String(t||'—'),anchos[i]-2))
      const lineas=Math.max(...textos.map(t=>t.length))
      pdf.setFontSize(8)
      const detalle=`Método: ${fila.metodo} · Muestra: ${fila.muestra} · Contexto: ${fila.contexto}`
      const fuente=fila.referenciaConfiguracion?.fuente
      const altura=lineas*4.7+8+(pdf.splitTextToSize(detalle,178).length+(fuente?pdf.splitTextToSize(`Referencia validada por el laboratorio: ${fuente}`,178).length:0))*5.1
      if(altura<210 && y+altura>270){nuevaPagina();tablaCabecera()}
      // También los resultados largos continúan en otra hoja sin recortarse.
      for(let i=0;i<lineas;i++) {
        if(y>267){nuevaPagina();tablaCabecera()}
        pdf.setFont('helvetica','normal');pdf.setFontSize(9);pdf.setTextColor(20,20,20)
        textos.forEach((t,j)=>{if(t[i])pdf.text(t[i],columnas[j]+1,y)})
        y+=4.7
      }
      y+=2
      texto(`Método: ${fila.metodo} · Muestra: ${fila.muestra} · Contexto: ${fila.contexto}`,{tamano:8})
      if(fila.referenciaConfiguracion?.fuente)texto(`Referencia validada por el laboratorio: ${fila.referenciaConfiguracion.fuente}`,{tamano:8})
      pdf.setDrawColor(215,215,215);pdf.line(16,y,194,y);y+=6
    }
  } else {
    texto(`Análisis realizado: ${d.tipoAnalisis || 'Ver documento adjunto'}`,{negrita:true})
    texto('Los resultados originales del laboratorio se adjuntan a continuación. La portada contiene los datos de emisión en Home Doctor.')
  }
  y+=3;texto('Observaciones generales',{negrita:true});texto(d.observaciones || 'Sin observaciones adicionales.')
  y+=4;texto('Identificación y autenticidad del documento',{negrita:true,tamano:9});texto(`Emitido por ${d.laboratorio.nombre}, registrado en Home Doctor. Para confirmar el origen y contenido del informe, comuníquese con el laboratorio al ${d.laboratorio.telefono} e indique el código ${d.id || 'de emisión'}. El laboratorio registra los resultados y las referencias utilizadas. Home Doctor facilita el registro y la entrega de este documento.`,{tamano:8})
  const total=pdf.getNumberOfPages()
  for(let i=1;i<=total;i++){
    pdf.setPage(i);pdf.setDrawColor(...ROJO);pdf.line(16,282,194,282);pdf.setTextColor(35,35,35);pdf.setFont('helvetica','normal');pdf.setFontSize(8)
    pdf.text('Home Doctor · Documento confidencial · Emitido por el laboratorio',16,288)
    pdf.text(d.modo==='pdf'?'Portada':`${i} / ${total}`,194,288,{align:'right'})
  }
  return pdf
}
export async function bytesInformeLaboratorio(d) {
  const portada=await crearInformeLaboratorioPdf(d)
  if(d.modo!=='pdf')return new Uint8Array(portada.output('arraybuffer'))
  const origen=await urlImagenClinica(d.adjunto)
  let bytes
  try {const respuesta=await fetch(origen.url);if(!respuesta.ok)throw new Error('No se pudo leer el PDF adjunto.');bytes=await respuesta.arrayBuffer()}finally{origen.revocar()}
  const original=await validarPdfLaboratorio(bytes)
  const {PDFDocument,StandardFonts,rgb}=await import('pdf-lib')
  const salida=await PDFDocument.load(portada.output('arraybuffer'))
  const paginas=await salida.copyPages(original,original.getPageIndices()),logo=await salida.embedPng(LOGO_DOCUMENTOS),fuente=await salida.embedFont(StandardFonts.HelveticaBold)
  for(const pagina of paginas){
    const {width,height}=pagina.getSize(),lado=Math.min(width,height)*0.38,tamano=Math.min(width/13,42)
    pagina.drawImage(logo,{x:(width-lado)/2,y:(height-lado)/2,width:lado,height:lado,opacity:0.06})
    const etiqueta='Home Doctor',ancho=fuente.widthOfTextAtSize(etiqueta,tamano)
    pagina.drawText(etiqueta,{x:(width-ancho)/2,y:Math.max(8,(height-lado)/2-45),font:fuente,size:tamano,color:rgb(0.5,0.14,0.21),opacity:0.08})
    salida.addPage(pagina)
  }
  return salida.save()
}
export async function descargarInformeLaboratorio(d) {
  const bytes=await bytesInformeLaboratorio(d),url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}))
  const a=document.createElement('a');a.href=url;a.download=`Home-Doctor-laboratorio-${d.fechaLocal}-${d.id || 'informe'}.pdf`;a.click();setTimeout(()=>URL.revokeObjectURL(url),10000)
}
