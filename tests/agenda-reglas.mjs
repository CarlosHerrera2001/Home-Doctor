import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { initializeTestEnvironment,assertSucceeds,assertFails } from '@firebase/rules-unit-testing'
import { doc,setDoc,getDoc,updateDoc,writeBatch,runTransaction,collection,Timestamp,serverTimestamp } from 'firebase/firestore'
import { inicioCita,idReserva } from '../src/Model/consultas/utils/acceso.js'
const env=await initializeTestEnvironment({projectId:'demo-home-doctor',firestore:{host:'127.0.0.1',port:8089,rules:await readFile('firestore.rules','utf8')}})
try{
 await env.clearFirestore()
 await env.withSecurityRulesDisabled(async ctx=>{
  const db=ctx.firestore()
  for(const [id,rol] of [['p1','paciente'],['p2','paciente'],['doctor','profesional'],['admin','administrador']])await setDoc(doc(db,'usuarios',id),{rol,estado:'activo',superadmin:id==='admin'})
  await setDoc(doc(db,'profesionales','doctor'),{costoConsulta:150,suscripcionActiva:true,horasPorDia:{lunes:['09:00'],martes:['11:00']}})
  await setDoc(doc(db,'config','agenda'),{versionReservas:1})
 })
 const db1=env.authenticatedContext('p1').firestore(),db2=env.authenticatedContext('p2').firestore(),doctor=env.authenticatedContext('doctor').firestore(),admin=env.authenticatedContext('admin').firestore()
 async function reservar(db,p,id,fecha='2030-01-07',hora='09:00'){
  const c=doc(db,'consultas',id),conv=`${p}_doctor`,rid=idReserva('doctor',fecha,hora),inicio=Timestamp.fromMillis(inicioCita(fecha,hora)),batch=writeBatch(db)
  batch.set(c,{pacienteId:p,doctorId:'doctor',estado:'pendiente_pago',modalidad:'chat',costoConsulta:150,fecha,hora,inicio,fin:Timestamp.fromMillis(inicio.toMillis()+3600000),reservaId:rid,conversacionId:conv,mensajesPrevios:0,doctorRespondio:false,comprobanteUrl:'',politicaAceptada:false,reprogramaciones:0,fechaSolicitud:serverTimestamp()})
  batch.set(doc(db,'reservas',rid),{doctorId:'doctor',fecha,hora,consultaId:id})
  batch.set(doc(db,'conversaciones',conv),{pacienteId:p,doctorId:'doctor',participantes:[p,'doctor'],consultaId:id,ultimoMensaje:'Reserva',ultimoDe:p,ultimaFecha:serverTimestamp()})
  await batch.commit();return {db,p,id,conv,rid}
 }
 await assertFails(reservar(db1,'p1','fuera-de-horario','2030-01-07','08:00'))
 console.log('OK: no se reserva fuera del horario publicado por el doctor')
 const resultados=await Promise.allSettled([reservar(db1,'p1','c1'),reservar(db2,'p2','c2')])
 assert.equal(resultados.filter(r=>r.status==='fulfilled').length,1)
 const reserva=resultados.find(r=>r.status==='fulfilled').value,{db,p,id,conv,rid}=reserva,otroDb=p==='p1'?db2:db1,otroP=p==='p1'?'p2':'p1',ref=doc(db,'consultas',id)
 console.log('OK: dos reservas simultáneas solo ocupan una vez el mismo horario')
 async function enviar(db,uid){
  const msg=doc(collection(db,'conversaciones',conv,'mensajes'))
  for(let intento=0;intento<5;intento++) {
   try { return await runTransaction(db,async tx=>{
   const snap=await tx.get(doc(db,'consultas',id)),c=snap.data()
   tx.update(doc(db,'consultas',id),{mensajesPrevios:c.mensajesPrevios+(uid===p&&c.estado==='pago_en_revision'&&!c.doctorRespondio?1:0),doctorRespondio:c.doctorRespondio||uid==='doctor',ultimoMensajeChatId:msg.id,ultimoMensajeChatConvId:conv})
   tx.update(doc(db,'conversaciones',conv),{ultimoMensajeId:msg.id,ultimoDe:uid,ultimoMensaje:'Prueba',ultimaFecha:serverTimestamp()})
   tx.set(msg,{de:uid,tipo:'texto',texto:'Ejemplo sintético',archivo:null,consultaId:id,fecha:serverTimestamp()})
  }) } catch(err) { if(err.code!=='permission-denied'||intento===4)throw err;const actual=(await getDoc(doc(db,'consultas',id))).data();if(actual.estado!=='pago_en_revision'||actual.mensajesPrevios>=3)throw err }
  }
 }
 await assertFails(enviar(db,p))
 await assertFails(updateDoc(ref,{estado:'pago_en_revision',comprobanteUrl:'https://example.test/prueba.png',politicaAceptada:false}))
 await assertSucceeds(updateDoc(ref,{estado:'pago_en_revision',comprobanteUrl:'https://example.test/prueba.png',politicaAceptada:true,politicaVersion:1,politicaAceptadaEn:serverTimestamp(),fechaPago:serverTimestamp()}))
 const envios=await Promise.allSettled(Array.from({length:6},()=>enviar(db,p)))
 assert.equal(envios.filter(r=>r.status==='fulfilled').length,3)
 assert.equal((await getDoc(ref)).data().mensajesPrevios,3)
 console.log('OK: seis envíos simultáneos solo permiten los tres mensajes disponibles')
 await assertFails(enviar(db,p))
 await assertFails(updateDoc(ref,{doctorRespondio:true,mensajesPrevios:0}))
 await assertSucceeds(enviar(doctor,'doctor'))
 await assertSucceeds(enviar(db,p))
 console.log('OK: tres mensajes, cuarto bloqueado y conversación liberada tras responder el doctor')
 let finLlamada=Timestamp.fromMillis(inicioCita('2030-01-07','09:00')+3600000)
 const llamada=()=>({venceEn:finLlamada,pacienteId:p,doctorId:'doctor',participantes:[p,'doctor'],consultaId:id,llamanteId:p,tipo:'audio',estado:'llamando',oferta:null,respuesta:null,candidatosLlamante:[],candidatosReceptor:[],iniciadaEn:serverTimestamp()})
 await assertFails(setDoc(doc(db,'llamadas',conv),llamada()))
 await assertFails(updateDoc(doc(admin,'consultas',id),{estado:'habilitada',aprobadoPor:'admin',fechaValidacion:serverTimestamp()}))
 await assertSucceeds(updateDoc(doc(doctor,'consultas',id),{estado:'habilitada',aprobadoPor:'doctor',fechaValidacion:serverTimestamp(),motivoRechazo:''}))
 await assertFails(setDoc(doc(db,'llamadas',conv),llamada()))
 await env.withSecurityRulesDisabled(async ctx=>{await updateDoc(doc(ctx.firestore(),'consultas',id),{inicio:Timestamp.fromMillis(Date.now()-60000),fin:Timestamp.fromMillis(Date.now()+3500000)})})
 finLlamada=(await getDoc(ref)).data().fin
 await assertSucceeds(setDoc(doc(db,'llamadas',conv),llamada()))
 console.log('OK: únicamente el doctor aprueba y las llamadas exigen pago aprobado y horario vigente')
 const fecha='2030-01-08',hora='11:00',nuevoId=idReserva('doctor',fecha,hora),inicio=Timestamp.fromMillis(inicioCita(fecha,hora)),batch=writeBatch(db)
 batch.set(doc(db,'reservas',nuevoId),{doctorId:'doctor',fecha,hora,consultaId:id});batch.delete(doc(db,'reservas',rid));batch.update(ref,{fecha,hora,reservaId:nuevoId,inicio,fin:Timestamp.fromMillis(inicio.toMillis()+3600000),reprogramaciones:1,ultimaReprogramacion:serverTimestamp(),recordatorioDoctorEnviado:false,recordatorioPacienteEnviado:false})
 await assertSucceeds(batch.commit())
 const movida=(await getDoc(ref)).data();assert.equal(movida.estado,'habilitada');assert.equal(movida.costoConsulta,150);assert.equal((await getDoc(doc(db,'reservas',rid))).exists(),false)
 await assertSucceeds(reservar(otroDb,otroP,'nueva-libre'))
 const falso=writeBatch(db);falso.set(doc(db,'reservas',rid),{doctorId:'doctor',fecha:'2030-01-07',hora:'09:00',consultaId:id});falso.delete(doc(db,'reservas',nuevoId));falso.update(ref,{fecha:'2030-01-07',hora:'09:00',reservaId:rid,inicio:Timestamp.fromMillis(inicioCita('2030-01-07','09:00')),fin:Timestamp.fromMillis(inicioCita('2030-01-07','09:00')+3600000),reprogramaciones:2})
 await assertFails(falso.commit());assert.equal((await getDoc(ref)).data().reservaId,nuevoId)
 await assertFails(updateDoc(ref,{costoConsulta:0}))
 console.log('OK: reprogramación atómica, pago conservado, hora anterior libre y horario ocupado rechazado sin perder la cita')
}catch(err){const {writeFile,mkdir}=await import('node:fs/promises');await mkdir('.tmp',{recursive:true});await writeFile('.tmp/cobertura-reglas.json',await (await fetch('http://127.0.0.1:8089/emulator/v1/projects/demo-home-doctor:ruleCoverage')).text());throw err}finally{await env.cleanup()}
