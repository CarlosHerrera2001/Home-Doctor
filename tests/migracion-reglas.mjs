import { readFile } from 'node:fs/promises'
import { initializeTestEnvironment,assertSucceeds,assertFails } from '@firebase/rules-unit-testing'
import { doc,setDoc,getDoc,updateDoc,runTransaction,Timestamp,serverTimestamp } from 'firebase/firestore'
import { inicioCita } from '../src/Model/consultas/utils/acceso.js'
const env=await initializeTestEnvironment({projectId:'demo-home-doctor',firestore:{host:'127.0.0.1',port:8089,rules:await readFile('firestore.rules','utf8')}})
try{
 await env.clearFirestore()
 await env.withSecurityRulesDisabled(async ctx=>{
  const db=ctx.firestore();await setDoc(doc(db,'usuarios','super'),{rol:'administrador',estado:'activo',superadmin:true});await setDoc(doc(db,'usuarios','p'),{rol:'paciente',estado:'activo'});await setDoc(doc(db,'usuarios','d'),{rol:'profesional',estado:'activo'});await setDoc(doc(db,'profesionales','d'),{costoConsulta:150});await setDoc(doc(db,'consultas','vieja'),{doctorId:'d',pacienteId:'p',estado:'habilitada',costoConsulta:150,fecha:'2030-01-07',hora:'09:00'})
 })
 const db=env.authenticatedContext('super').firestore(),inicio=Timestamp.fromMillis(inicioCita('2030-01-07','09:00'))
 await assertSucceeds(setDoc(doc(db,'profesionales','d'),{horasPorDia:{lunes:['09:00']}},{merge:true}))
 await assertSucceeds(runTransaction(db,async tx=>{
  const consulta=await tx.get(doc(db,'consultas','vieja'));await tx.get(doc(db,'reservas','d_2030-01-07_09:00'))
  tx.update(consulta.ref,{reservaId:'d_2030-01-07_09:00',inicio,fin:Timestamp.fromMillis(inicio.toMillis()+3600000),conversacionId:'p_d',mensajesPrevios:0,doctorRespondio:false,reprogramaciones:0,fechaOriginal:'2030-01-07',horaOriginal:'09:00'})
  tx.set(doc(db,'reservas','d_2030-01-07_09:00'),{doctorId:'d',fecha:'2030-01-07',hora:'09:00',consultaId:'vieja'})
 }))
 await assertSucceeds(setDoc(doc(db,'conversaciones','p_d'),{pacienteId:'p',doctorId:'d',participantes:['p','d'],consultaId:'vieja',ultimoMensaje:'Consulta vinculada.',ultimoDe:'p',ultimaFecha:serverTimestamp()}))
 await assertSucceeds(setDoc(doc(db,'config','agenda'),{versionReservas:1,actualizadaEn:serverTimestamp()}))
 await assertFails(updateDoc(doc(db,'consultas','vieja'),{doctorRespondio:true}))
 const c=(await getDoc(doc(db,'consultas','vieja'))).data();if(c.estado!=='habilitada'||c.costoConsulta!==150)throw new Error('La migración alteró el pago')
 console.log('OK: actualización inicial permitida, pago conservado y permisos de migración cerrados al finalizar')
}finally{await env.cleanup()}
