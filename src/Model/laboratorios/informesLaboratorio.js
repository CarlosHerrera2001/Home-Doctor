import { collection,doc,getDoc,getDocs,limit,query,serverTimestamp,setDoc,updateDoc,where,deleteDoc } from 'firebase/firestore'
import { auth,db } from '@/Model/servicios/firebase/config'
import { subirArchivoClinicoCifrado } from '@/Model/informes/imagenesClinicas'
import { validarReferencia,validarInformeLaboratorio,resolverReferencia,fechaBolivia } from './referencias'
import { validarPdfLaboratorio } from './informeLaboratorioPdf'
export async function guardarReferenciaLaboratorio(datos,id) {
  const error=validarReferencia(datos);if(error)throw new Error(error)
  const ref=id?doc(db,'laboratorios',auth.currentUser.uid,'referencias',id):doc(collection(db,'laboratorios',auth.currentUser.uid,'referencias'))
  const campos=Object.fromEntries(['prueba','unidad','metodo','muestra','contexto','sexo','edadUnidad','referencia','fuente','validado'].map(k=>[k,datos[k]]))
  await setDoc(ref,{...campos,min:Number(datos.min),max:datos.max===''?'':Number(datos.max),actualizadoEn:serverTimestamp()})
}
export function eliminarReferenciaLaboratorio(id) {return deleteDoc(doc(db,'laboratorios',auth.currentUser.uid,'referencias',id))}
export async function guardarInformeLaboratorio(datos,referencias,archivo,inicial) {
  const uid=auth.currentUser?.uid
  if(!uid)throw new Error('Inicia sesión en tu laboratorio.')
  if(!inicial && datos.fechaLocal!==fechaBolivia())throw new Error('Cambió la fecha de emisión. Vuelve a abrir el formulario para revisar la edad y las referencias con la fecha actual.')
  const error=validarInformeLaboratorio(datos,referencias);if(error)throw new Error(error)
  const laboratorio=await getDoc(doc(db,'laboratorios',uid))
  if(!laboratorio.exists())throw new Error('No se encontró el perfil de tu laboratorio.')
  let pacienteId=inicial?.pacienteId || ''
  if(!inicial && datos.paciente.email?.trim()) {
    const snap=await getDocs(query(collection(db,'usuarios'),where('email','==',datos.paciente.email.trim().toLowerCase()),limit(2)))
    const cuenta=snap.docs.find(d=>d.data().rol==='paciente')
    if(!cuenta)throw new Error('No se encontró una cuenta de paciente con ese correo. Revisa el correo o déjalo vacío para un paciente sin cuenta.')
    pacienteId=cuenta.id
  }
  const ref=inicial?doc(db,'informesLaboratorio',inicial.id):doc(collection(db,'informesLaboratorio'))
  let adjunto=inicial?.adjunto || null
  if(datos.modo==='pdf' && archivo) {
    if(archivo.size>5*1024*1024)throw new Error('El PDF no puede superar los 5 MB.')
    await validarPdfLaboratorio(await archivo.arrayBuffer())
    archivo=new File([archivo],archivo.name,{type:'application/pdf'})
    adjunto=await subirArchivoClinicoCifrado(archivo,`informes-laboratorio/${uid}/${ref.id}/${crypto.randomUUID()}`)
  }
  if(datos.modo==='pdf' && !adjunto)throw new Error('Selecciona un PDF válido, sin contraseña, de hasta 5 MB y 100 páginas.')
  const lab=laboratorio.data()
  const campos={laboratorioId:uid,pacienteId,fechaLocal:inicial?.fechaLocal || fechaBolivia(),modo:datos.modo,tipoAnalisis:datos.modo==='pdf'?datos.tipoAnalisis.trim():'',paciente:{nombre:datos.paciente.nombre.trim(),documento:datos.paciente.documento.trim(),nacimiento:datos.paciente.nacimiento,sexo:datos.paciente.sexo,email:datos.paciente.email?.trim().toLowerCase() || ''},responsable:{nombre:datos.responsable.nombre.trim(),registro:datos.responsable.registro.trim(),especialidad:datos.responsable.especialidad?.trim()||''},laboratorio:{nombre:lab.nombre,ubicacion:lab.ubicacion,telefono:lab.telefono,email:auth.currentUser.email||'',fundacion:lab.fundacion},observaciones:datos.observaciones.trim(),adjunto:datos.modo==='pdf'?adjunto:null,resultados:datos.modo==='formulario'?datos.resultados.map(f=>{
    const referencia=resolverReferencia(referencias,f,datos.paciente,datos.fechaLocal)
    return {prueba:f.prueba.trim(),resultado:f.resultado.trim(),unidad:f.unidad.trim(),metodo:f.metodo.trim(),muestra:f.muestra.trim(),contexto:f.contexto.trim(),referencia:referencia.estado==='valido'?referencia.texto:'No establecido / no aplica',referenciaConfiguracion:referencia.configuracion||null,sinReferencia:referencia.estado!=='valido'}
  }):[],revisado:true,actualizadoEn:serverTimestamp()}
  if(inicial)await updateDoc(ref,campos)
  else await setDoc(ref,{...campos,fecha:serverTimestamp()})
  return ref.id
}
