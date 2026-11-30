import { readFile } from 'node:fs/promises'
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing'
import { doc,setDoc,updateDoc,getDoc,writeBatch,serverTimestamp,Timestamp,getDocs,query,collection,where } from 'firebase/firestore'
const env=await initializeTestEnvironment({projectId:'demo-home-doctor',firestore:{host:'127.0.0.1',port:8089,rules:await readFile('firestore.rules','utf8')}})
try{
  await env.withSecurityRulesDisabled(async ctx=>{
    const d=ctx.firestore()
    await setDoc(doc(d,'usuarios','labcliente'),{rol:'paciente',estado:'activo'})
    await setDoc(doc(d,'usuarios','labadmin'),{rol:'administrador',estado:'activo',superadmin:true})
    await setDoc(doc(d,'usuarios','labdoctor'),{rol:'profesional',estado:'activo'})
    await setDoc(doc(d,'config','pagos'),{})
  })
  const lab=env.authenticatedContext('labpropietario').firestore(),cliente=env.authenticatedContext('labcliente').firestore(),admin=env.authenticatedContext('labadmin').firestore()
  const perfil={nombre:'Laboratorio sintético',ubicacion:'Cochabamba, Bolivia',telefono:'00000000',fundacion:2000,fotoUrl:'https://example.test/foto.png',analisis:[{nombre:'Hemograma',precio:50}],galeria:[],redes:[],habilitado:false,membresiaHasta:null}
  const batch=writeBatch(lab);batch.set(doc(lab,'usuarios','labpropietario'),{rol:'laboratorio',estado:'pendiente'});batch.set(doc(lab,'laboratorios','labpropietario'),perfil)
  await assertSucceeds(batch.commit())
  await assertFails(updateDoc(doc(lab,'laboratorios','labpropietario'),{habilitado:true,membresiaHasta:Timestamp.fromMillis(Date.now()+86400000)}))
  await assertFails(setDoc(doc(cliente,'laboratorios','labcliente'),perfil))
  const pago={laboratorioId:'labpropietario',plan:'semestral',precio:500,estado:'pendiente_pago',comprobanteUrl:''}
  await assertFails(setDoc(doc(lab,'membresiasLaboratorios','precio-falso'),{...pago,precio:1}))
  await assertSucceeds(setDoc(doc(lab,'membresiasLaboratorios','pago-lab'),pago))
  await assertFails(updateDoc(doc(lab,'membresiasLaboratorios','pago-lab'),{estado:'activa'}))
  await assertSucceeds(updateDoc(doc(lab,'membresiasLaboratorios','pago-lab'),{estado:'pago_en_revision',comprobanteUrl:'https://example.test/pago.png',fechaPago:serverTimestamp()}))
  const convId='labcliente_labpropietario',conv={tipo:'laboratorio',laboratorioId:'labpropietario',clienteId:'labcliente',pacienteId:'labcliente',doctorId:'labpropietario',participantes:['labcliente','labpropietario'],ultimoMensaje:'',ultimaFecha:serverTimestamp()}
  await assertFails(setDoc(doc(cliente,'conversaciones',convId),conv))
  const activar=writeBatch(admin);activar.update(doc(admin,'membresiasLaboratorios','pago-lab'),{estado:'activa'});activar.update(doc(admin,'usuarios','labpropietario'),{estado:'activo'});activar.update(doc(admin,'laboratorios','labpropietario'),{habilitado:true,membresiaHasta:Timestamp.fromMillis(Date.now()+86400000)})
  await assertSucceeds(activar.commit())
  await assertSucceeds(setDoc(doc(cliente,'conversaciones',convId),conv))
  async function mensaje(d,id,de){const b=writeBatch(d);b.update(doc(d,'conversaciones',convId),{ultimoMensaje:'Información',ultimoDe:de,ultimaFecha:serverTimestamp(),ultimoMensajeId:id});b.set(doc(d,'conversaciones',convId,'mensajes',id),{de,tipo:'texto',texto:'Información',archivo:null,fecha:serverTimestamp(),tipoConversacion:'laboratorio',laboratorioId:'labpropietario'});return b.commit()}
  console.log('Laboratorio: conversación habilitada, probando mensajes')
  await assertSucceeds(mensaje(cliente,'mensaje1','labcliente'))
  await assertSucceeds(mensaje(lab,'respuesta1','labpropietario'))
  console.log('Laboratorio: mensajes comprobados, probando llamada')
  const llamada={tipoConversacion:'laboratorio',laboratorioId:'labpropietario',consultaId:null,venceEn:null,pacienteId:'labcliente',doctorId:'labpropietario',participantes:['labcliente','labpropietario'],tipo:'audio',estado:'llamando',llamanteId:'labcliente'}
  await assertSucceeds(setDoc(doc(cliente,'llamadas',convId),llamada))
  await assertSucceeds(getDocs(query(collection(lab,'llamadas'),where('participantes','array-contains','labpropietario'))))
  await assertFails(updateDoc(doc(cliente,'llamadas',convId),{pacienteId:'labdoctor',estado:'conectada'}))
  await assertSucceeds(updateDoc(doc(lab,'llamadas',convId),{estado:'conectada',respuesta:{type:'answer',sdp:'sintético'}}))
  async function votar(puntos,total,suma,extra={}){const b=writeBatch(cliente);b.update(doc(cliente,'laboratorios','labpropietario'),{totalCalificaciones:total,sumaCalificaciones:suma});b.set(doc(cliente,'laboratorios','labpropietario','calificaciones','labcliente'),{laboratorioId:'labpropietario',usuarioId:'labcliente',puntuacion:puntos,fecha:serverTimestamp(),...extra});return b.commit()}
  await assertSucceeds(votar(5,1,5))
  await assertSucceeds(votar(3,1,3))
  await assertFails(votar(6,1,6))
  await assertFails(votar(5,99,495))
  await assertFails(votar(5,1,5,{comentario:'No se permiten comentarios'}))
  await assertFails(updateDoc(doc(lab,'laboratorios','labpropietario'),{totalCalificaciones:10,sumaCalificaciones:50}))
  await assertFails(setDoc(doc(lab,'laboratorios','labpropietario','calificaciones','labpropietario'),{laboratorioId:'labpropietario',usuarioId:'labpropietario',puntuacion:5,fecha:serverTimestamp()}))
  await assertFails(setDoc(doc(env.authenticatedContext('labdoctor').firestore(),'laboratorios','labpropietario','calificaciones','labdoctor'),{laboratorioId:'labpropietario',usuarioId:'labdoctor',puntuacion:5,fecha:serverTimestamp()}))
  console.log('OK estrellas: paciente califica y actualiza una sola valoración; sin comentarios, sin votos de doctores/laboratorios ni promedios manipulados')
  await assertFails(setDoc(doc(cliente,'conversaciones','labcliente_labdoctor'),{...conv,doctorId:'labdoctor',laboratorioId:'labdoctor',participantes:['labcliente','labdoctor']}))
  const beneficio={administradorId:'labadmin',destinatarioId:'labpropietario',nombre:'Ejemplo',tipo:'laboratorio',meses:2,motivo:'Buen servicio',creadoEn:serverTimestamp()}
  await assertFails(setDoc(doc(lab,'beneficiosMembresia','falso'),{...beneficio,administradorId:'labpropietario'}))
  await assertSucceeds(setDoc(doc(admin,'beneficiosMembresia','regalo'),beneficio))
  await assertFails(updateDoc(doc(admin,'beneficiosMembresia','regalo'),{meses:10}))
  await assertFails(getDoc(doc(cliente,'beneficiosMembresia','regalo')))
  await assertSucceeds(updateDoc(doc(admin,'laboratorios','labpropietario'),{membresiaHasta:Timestamp.fromMillis(Date.now()-1000)}))
  await assertFails(mensaje(cliente,'mensaje-vencido','labcliente'))
  await assertSucceeds(getDoc(doc(cliente,'conversaciones',convId,'mensajes','mensaje1')))
  console.log('OK laboratorios: registro, membresías protegidas, chat y llamadas sin cobro al paciente, vencimiento y beneficios auditados')
}finally{await env.cleanup()}
