import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
import {createServer} from 'vite'
import {PDFDocument} from 'pdf-lib'
const server=await createServer({server:{middlewareMode:true},appType:'custom'})
try{
  const {crearInformeLaboratorioPdf,bytesInformeLaboratorio,validarPdfLaboratorio}=await server.ssrLoadModule('/src/Model/laboratorios/informeLaboratorioPdf.js')
  const d={id:'EJEMPLO-SINTETICO',fechaLocal:'2026-11-30',modo:'formulario',laboratorio:{nombre:'Laboratorio de demostración',ubicacion:'Dirección de ejemplo · Cochabamba, Bolivia',telefono:'00000000',email:'ejemplo@example.test',fundacion:2000},paciente:{nombre:'Paciente sintético',documento:'EJEMPLO',nacimiento:'2000-01-01',sexo:'Femenino',email:'paciente@example.test'},responsable:{nombre:'Responsable de demostración',registro:'EJEMPLO',especialidad:'Bioquímica'},observaciones:'Documento sintético para comprobar el formato. No contiene resultados reales ni intervalos aptos para uso clínico.',resultados:Array.from({length:12},(_,i)=>({prueba:`Prueba sintética ${i+1}`,resultado:'Resultado de ejemplo',unidad:'U/L',metodo:'Método de ejemplo',muestra:'Muestra sintética',contexto:'general',referencia:'Intervalo sintético',referenciaConfiguracion:{fuente:'Fuente de demostración; no usar clínicamente'}}))}
  const pdf=await crearInformeLaboratorioPdf(d),bytes=new Uint8Array(pdf.output('arraybuffer'))
  await mkdir('tmp/pdfs',{recursive:true});await writeFile('tmp/pdfs/informe-laboratorio-ejemplo.pdf',bytes)
  const doc=await PDFDocument.load(bytes);assert(doc.getPageCount()>1)
  await assert.rejects(()=>validarPdfLaboratorio(new TextEncoder().encode('No es PDF').buffer))
  const adjunto={...d,modo:'pdf',tipoAnalisis:'Prueba sintética',resultados:[],adjunto:{cifrada:false,url:`data:application/pdf;base64,${Buffer.from(bytes).toString('base64')}`}}
  const combinado=await bytesInformeLaboratorio(adjunto)
  const salida=await PDFDocument.load(combinado);assert.equal(salida.getPageCount(),doc.getPageCount()+1)
  await writeFile('tmp/pdfs/informe-laboratorio-adjunto.pdf',combinado)
  console.log(`OK PDF laboratorio: ${doc.getPageCount()} páginas, portada + ${salida.getPageCount()-1} páginas originales con marca de agua; inválidos rechazados`)
}finally{await server.close()}
