import {readFile} from 'node:fs/promises'
import {initializeTestEnvironment,assertSucceeds,assertFails} from '@firebase/rules-unit-testing'
import {doc,setDoc,getDoc,getDocs,query,collection,where,updateDoc,serverTimestamp,Timestamp} from 'firebase/firestore'
const env=await initializeTestEnvironment({projectId:'demo-home-doctor',firestore:{host:'127.0.0.1',port:8089,rules:await readFile('firestore.rules','utf8')}})
try{
  const labId='informe-lab',pacienteId='informe-paciente',ajenoId='informe-ajeno'
  const laboratorio={nombre:'Laboratorio sintético',ubicacion:'Dirección sintética',telefono:'00000000',fundacion:2000,email:'lab@example.test'}
  await env.withSecurityRulesDisabled(async c=>{
    const db=c.firestore()
    for(const [id,rol]of[[labId,'laboratorio'],[pacienteId,'paciente'],[ajenoId,'paciente'],['informe-admin','administrador'],['informe-otro-lab','laboratorio']])await setDoc(doc(db,'usuarios',id),{rol,estado:'activo'})
    await setDoc(doc(db,'laboratorios',labId),{...laboratorio,habilitado:true,membresiaHasta:Timestamp.fromMillis(Date.now()+86400000)})
    await setDoc(doc(db,'laboratorios','informe-otro-lab'),{...laboratorio,habilitado:true,membresiaHasta:Timestamp.fromMillis(Date.now()+86400000)})
  })
  const lab=env.authenticatedContext(labId).firestore(),pac=env.authenticatedContext(pacienteId).firestore(),ajeno=env.authenticatedContext(ajenoId).firestore(),admin=env.authenticatedContext('informe-admin').firestore(),otro=env.authenticatedContext('informe-otro-lab').firestore()
  const datos={laboratorioId:labId,pacienteId,fecha:serverTimestamp(),actualizadoEn:serverTimestamp(),fechaLocal:'2026-11-30',modo:'formulario',tipoAnalisis:'',paciente:{nombre:'Paciente sintético',documento:'PRUEBA',nacimiento:'2000-01-01',sexo:'Masculino',email:'paciente@example.test'},responsable:{nombre:'Responsable sintético',registro:'PRUEBA',especialidad:'Bioquímica'},laboratorio,observaciones:'Datos sintéticos, sin uso clínico',resultados:[{prueba:'Prueba sintética',resultado:'Sintético',unidad:'U/L',referencia:'No aplica'}],revisado:true,adjunto:null}
  await assertSucceeds(setDoc(doc(lab,'informesLaboratorio','informe-prueba'),datos))
  await assertSucceeds(getDoc(doc(pac,'informesLaboratorio','informe-prueba')))
  await assertSucceeds(getDocs(query(collection(pac,'informesLaboratorio'),where('pacienteId','==',pacienteId))))
  for(const db of [pac,ajeno,admin,otro])await assertFails(updateDoc(doc(db,'informesLaboratorio','informe-prueba'),{observaciones:'Cambio ajeno',actualizadoEn:serverTimestamp()}))
  for(const db of [ajeno,admin,otro,env.unauthenticatedContext().firestore()])await assertFails(getDoc(doc(db,'informesLaboratorio','informe-prueba')))
  await assertSucceeds(updateDoc(doc(lab,'informesLaboratorio','informe-prueba'),{observaciones:'Revisión del emisor',actualizadoEn:serverTimestamp()}))
  await assertFails(updateDoc(doc(lab,'informesLaboratorio','informe-prueba'),{pacienteId:ajenoId,actualizadoEn:serverTimestamp()}))
  await assertFails(setDoc(doc(pac,'informesLaboratorio','suplantado'),datos))
  await assertFails(setDoc(doc(lab,'informesLaboratorio','sin-revisar'),{...datos,revisado:false}))
  await assertFails(setDoc(doc(lab,'informesLaboratorio','pdf-publico'),{...datos,modo:'pdf',tipoAnalisis:'Prueba',resultados:[],adjunto:{url:'https://example.test/original.pdf',cifrada:false}}))
  await assertSucceeds(setDoc(doc(lab,'informesLaboratorio','pdf-cifrado'),{...datos,modo:'pdf',tipoAnalisis:'Prueba sintética',resultados:[],adjunto:{url:'https://res.cloudinary.com/demo/image/upload/sintetico.png',cifrada:true,formatoCifrado:'png-rgb-v1',tipo:'application/pdf',longitud:32,clave:'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=',iv:'AAAAAAAAAAAAAAAA'}}))
  await assertSucceeds(setDoc(doc(lab,'informesLaboratorio','paciente-sin-cuenta'),{...datos,pacienteId:''}))
  await assertFails(getDoc(doc(pac,'informesLaboratorio','paciente-sin-cuenta')))
  await assertFails(updateDoc(doc(lab,'informesLaboratorio','informe-prueba'),{fecha:serverTimestamp(),actualizadoEn:serverTimestamp()}))
  const referencia={prueba:'Prueba sintética',unidad:'U/L',metodo:'Método',muestra:'Muestra',contexto:'general',sexo:'todos',edadUnidad:'anos',min:0,max:'',referencia:'Referencia sintética',fuente:'Fuente sintética',validado:true,actualizadoEn:serverTimestamp()}
  await assertSucceeds(setDoc(doc(lab,'laboratorios',labId,'referencias','prueba'),referencia))
  await assertSucceeds(getDoc(doc(lab,'laboratorios',labId,'referencias','prueba')))
  await assertFails(getDoc(doc(pac,'laboratorios',labId,'referencias','prueba')))
  await assertFails(setDoc(doc(lab,'laboratorios',labId,'referencias','sin-validar'),{...referencia,validado:false}))
  await assertFails(setDoc(doc(otro,'laboratorios',labId,'referencias','ajena'),referencia))
  await env.withSecurityRulesDisabled(c=>updateDoc(doc(c.firestore(),'laboratorios',labId),{membresiaHasta:Timestamp.fromMillis(Date.now()-1000)}))
  await assertFails(updateDoc(doc(lab,'informesLaboratorio','informe-prueba'),{actualizadoEn:serverTimestamp()}))
  await assertSucceeds(getDoc(doc(pac,'informesLaboratorio','informe-prueba')))
  console.log('OK informes laboratorio: emisor exclusivo, paciente solo lectura, PDF cifrado, intervalos privados y vigencia')
}finally{await env.cleanup()}
