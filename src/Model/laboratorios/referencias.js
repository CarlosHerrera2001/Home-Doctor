// No contiene rangos clínicos universales: cada laboratorio valida los suyos.
export const UNIDADES_LABORATORIO = ['g/dL','g/L','mg/dL','mg/L','mmol/L','µmol/L','ng/mL','pg/mL','mUI/L','µUI/mL','UI/L','U/L','%','fL','pg','10^6/µL','10^3/µL','células/µL','mm/h','s','INR','mL/min','µg/dL','µg/L','Positivo / Negativo','Reactivo / No reactivo','Sin unidad']
export function fechaBolivia(fecha = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/La_Paz', year:'numeric',month:'2-digit',day:'2-digit' }).format(fecha)
}
function fechaCivil(valor) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor || '')) return null
  const fecha = new Date(`${valor}T00:00:00Z`)
  return Number.isFinite(+fecha) && fecha.toISOString().slice(0,10) === valor ? fecha : null
}
export function edadEnFecha(nacimiento, fecha) {
  const inicio=fechaCivil(nacimiento), fin=fechaCivil(fecha)
  if (!inicio || !fin || inicio > fin) return null
  let anos=fin.getUTCFullYear()-inicio.getUTCFullYear()
  if (fin.getUTCMonth()<inicio.getUTCMonth() || (fin.getUTCMonth()===inicio.getUTCMonth() && fin.getUTCDate()<inicio.getUTCDate())) anos--
  let meses=(fin.getUTCFullYear()-inicio.getUTCFullYear())*12+fin.getUTCMonth()-inicio.getUTCMonth()
  if (fin.getUTCDate()<inicio.getUTCDate()) meses--
  return {dias:Math.floor((fin-inicio)/86400000),meses,anos}
}
const clave = valor => String(valor || '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase()
export function validarReferencia(r) {
  if (![r.prueba,r.unidad,r.metodo,r.muestra,r.contexto,r.referencia,r.fuente].every(v=>typeof v==='string' && v.trim())) return 'Completa prueba, unidad, método, muestra, contexto, intervalo y fuente.'
  if (![r.prueba,r.unidad,r.metodo,r.muestra,r.contexto].every(v=>v.length<=120) || r.referencia.length>500 || r.fuente.length>500) return 'Reduce la longitud de los campos.'
  if (!['todos','Masculino','Femenino'].includes(r.sexo) || !['dias','meses','anos'].includes(r.edadUnidad)) return 'Revisa el sexo y la unidad de edad.'
  if (!Number.isInteger(Number(r.min)) || Number(r.min)<0 || Number(r.min)>100000 || (r.max!=='' && (!Number.isInteger(Number(r.max)) || Number(r.max)<=Number(r.min) || Number(r.max)>100000))) return 'La edad máxima debe ser mayor que la mínima. El límite máximo no se incluye.'
  if (!r.validado) return 'El responsable del laboratorio debe validar este intervalo antes de usarlo.'
  return ''
}
export function resolverReferencia(referencias, fila, paciente, fecha) {
  const edad=edadEnFecha(paciente.nacimiento,fecha)
  if (!edad) return {estado:'sin_edad',texto:'Indica una fecha de nacimiento válida.'}
  const posibles=referencias.filter(r=>r.validado && !validarReferencia(r)
    && ['prueba','unidad','metodo','muestra','contexto'].every(k=>clave(r[k])===clave(fila[k]))
    && (r.sexo==='todos' || r.sexo===paciente.sexo)
    && edad[r.edadUnidad]>=Number(r.min) && (r.max==='' || edad[r.edadUnidad]<Number(r.max)))
  if (!posibles.length) return {estado:'sin_intervalo',texto:'No hay un intervalo validado para estos datos.'}
  if (posibles.length>1) return {estado:'ambiguo',texto:'Hay intervalos superpuestos. Corrige la configuración antes de emitir.'}
  const r=posibles[0]
  return {estado:'valido',texto:r.referencia,configuracion:{id:r.id || '',prueba:r.prueba,unidad:r.unidad,metodo:r.metodo,muestra:r.muestra,contexto:r.contexto,sexo:r.sexo,edadUnidad:r.edadUnidad,min:Number(r.min),max:r.max===''?'':Number(r.max),fuente:r.fuente,referencia:r.referencia,validado:true}}
}
export const FILA_RESULTADO = {prueba:'',resultado:'',unidad:'',metodo:'',muestra:'',contexto:'general'}
export function validarInformeLaboratorio(d, referencias) {
  if (!d.paciente?.nombre?.trim() || !d.paciente?.documento?.trim() || !edadEnFecha(d.paciente.nacimiento,d.fechaLocal) || !['Masculino','Femenino','No especificado'].includes(d.paciente.sexo)) return 'Completa nombre, documento, fecha de nacimiento y sexo del paciente.'
  if (!d.responsable?.nombre?.trim() || !d.responsable?.registro?.trim()) return 'Completa el nombre y registro del profesional responsable.'
  if (!['formulario','pdf'].includes(d.modo)) return 'Selecciona el tipo de informe.'
  if (d.modo==='pdf' && !d.tipoAnalisis?.trim()) return 'Selecciona el tipo de análisis del PDF.'
  if (d.modo==='formulario') {
    if (!d.resultados?.length || d.resultados.length>100) return 'Añade entre 1 y 100 resultados.'
    for (const fila of d.resultados) {
      if (!['prueba','resultado','unidad','metodo','muestra','contexto'].every(k=>typeof fila[k]==='string' && fila[k].trim())) return 'Completa prueba, resultado, unidad, método, muestra y contexto de cada fila.'
      if (Object.values(fila).some(v=>typeof v==='string' && v.length>500)) return 'Cada campo del resultado admite hasta 500 caracteres.'
      const ref=resolverReferencia(referencias,fila,d.paciente,d.fechaLocal)
      if (ref.estado==='ambiguo') return ref.texto
      if (ref.estado!=='valido' && !fila.sinReferencia) return 'Configura el intervalo de cada prueba o declara expresamente que no aplica / no está establecido.'
    }
  }
  if (!d.revisado) return 'Revisa y confirma los datos y resultados antes de emitir el informe.'
  return ''
}
