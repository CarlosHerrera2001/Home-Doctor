import { mapaHorasPublicadas } from '../profesionales/utils/horarios.js'
import { readFile } from 'node:fs/promises'
import { createInterface } from 'node:readline/promises'
import { Writable } from 'node:stream'
import { initializeApp,deleteApp } from 'firebase/app'
import { getAuth,signInWithEmailAndPassword,signOut } from 'firebase/auth'
import { getFirestore,collection,getDocs,getDoc,doc,runTransaction,setDoc,Timestamp,serverTimestamp,terminate } from 'firebase/firestore'
import { loadEnv } from 'vite'
import { idReserva,inicioCita } from '../consultas/utils/acceso.js'
console.log('Destino: escuadron-mapache. Actualización de agenda: conserva consultas, pagos e informes.')
if(!process.argv.includes('--aplicar')){console.log('No se modificó nada. Para actualizar: npm run firebase:agenda -- --aplicar');process.exit(0)}
const env=loadEnv('development',process.cwd(),'VITE_'),fuente=await readFile(new URL('../servicios/firebase/config.js',import.meta.url),'utf8')
if(env.VITE_FIREBASE_PROJECT_ID&&env.VITE_FIREBASE_PROJECT_ID!=='escuadron-mapache')throw new Error('El entorno apunta a otro proyecto.')
const apiKey=env.VITE_FIREBASE_API_KEY||fuente.match(/apiKey:[^\n]*\|\|\s*'([^']+)'/)?.[1]
async function preguntar(prompt,oculto=false){
 if(!process.stdin.isTTY)throw new Error('Ejecuta el comando en CMD interactivo.')
 let silencio=false;const output=new Writable({write(chunk,enc,cb){if(!silencio)process.stdout.write(chunk,enc);cb()}}),rl=createInterface({input:process.stdin,output,terminal:true})
 try{const respuesta=rl.question(prompt);silencio=oculto;return await respuesta}finally{silencio=false;rl.close();if(oculto)process.stdout.write('\n')}
}
const app=initializeApp({apiKey,projectId:'escuadron-mapache',authDomain:'escuadron-mapache.firebaseapp.com'},'actualizacion-agenda'),auth=getAuth(app),db=getFirestore(app)
try{
 const correo=(await preguntar('Correo de tu superadministrador: ')).trim(),clave=await preguntar('Contraseña (no se muestra): ',true)
 const {user}=await signInWithEmailAndPassword(auth,correo,clave),perfil=await getDoc(doc(db,'usuarios',user.uid))
 if(perfil.data()?.rol!=='administrador'||perfil.data()?.superadmin!==true||perfil.data()?.estado!=='activo')throw new Error('Debe ingresar el superadministrador activo de la app.')
 const config=await getDoc(doc(db,'config','agenda'))
 if(config.data()?.versionReservas===1){console.log('La agenda ya está actualizada. No se modificó ningún dato.')}else{
  const [snap,convs]=await Promise.all([getDocs(collection(db,'consultas')),getDocs(collection(db,'conversaciones'))]),conversaciones=new Map(convs.docs.map(d=>[d.id,d.data()])),filas=snap.docs.map(d=>({id:d.id,...d.data()})),ocupados=new Map(),usuarios=new Map(),ultima=new Map()
  for(const c of filas){
   if(!c.pacienteId||!c.doctorId||!c.fecha||!/^([01][0-9]|2[0-3]):00$/.test(c.hora||'')||!Number.isFinite(inicioCita(c.fecha,c.hora)))throw new Error(`La consulta ${c.id} necesita revisar su fecha u hora antes de continuar.`)
   c.reservaId=idReserva(c.doctorId,c.fecha,c.hora)
   if(!['cancelada','finalizada'].includes(c.estado)){if(ocupados.has(c.reservaId))throw new Error(`Hay dos citas en el mismo horario: ${ocupados.get(c.reservaId)} y ${c.id}. Corrige ese conflicto antes de actualizar.`);ocupados.set(c.reservaId,c.id)}
   if(!usuarios.has(c.pacienteId))usuarios.set(c.pacienteId,(await getDoc(doc(db,'usuarios',c.pacienteId))).data())
   const directa=`${c.pacienteId}_${c.doctorId}`,ordenada=[c.pacienteId,c.doctorId].sort().join('_')
   c.conversacionId=c.conversacionId||(conversaciones.has(directa)?directa:usuarios.get(c.pacienteId)?.rol==='profesional'?ordenada:directa)
   const anterior=ultima.get(c.conversacionId),marca=c.fechaSolicitud?.toMillis?.()||inicioCita(c.fecha,c.hora)
   if(!anterior||marca>(anterior.fechaSolicitud?.toMillis?.()||inicioCita(anterior.fecha,anterior.hora)))ultima.set(c.conversacionId,c)
  }
  const profesionales=await getDocs(collection(db,'profesionales'))
  for(const profesional of profesionales.docs) await setDoc(profesional.ref,{horasPorDia:mapaHorasPublicadas(profesional.data().disponibilidad)},{merge:true})
  // Se detectaron todos los conflictos antes de escribir. La operación puede repetirse si se interrumpe.
  for(const c of filas){
   const inicio=Timestamp.fromMillis(inicioCita(c.fecha,c.hora)),r=doc(db,'reservas',c.reservaId)
   const mensajes=await getDocs(collection(db,'conversaciones',c.conversacionId,'mensajes')),desde=c.fechaSolicitud?.toMillis?.()||0,delPeriodo=mensajes.docs.map(d=>d.data()).filter(m=>(m.fecha?.toMillis?.()||0)>=desde)
   const pagada=['pago_en_revision','habilitada','finalizada'].includes(c.estado),respuesta=pagada&&delPeriodo.some(m=>m.de===c.doctorId),contador=pagada?Math.min(3,delPeriodo.filter(m=>m.de===c.pacienteId).length):0
   await runTransaction(db,async tx=>{
    const actual=await tx.get(doc(db,'consultas',c.id)),cupo=await tx.get(r)
    if(!actual.exists()||actual.data().fecha!==c.fecha||actual.data().hora!==c.hora)throw new Error('Una cita cambió durante la actualización. Repite el comando.')
    if(!['cancelada','finalizada'].includes(c.estado)&&cupo.exists()&&cupo.data().consultaId!==c.id)throw new Error(`Conflicto de reserva para ${c.id}.`)
    tx.update(actual.ref,{reservaId:c.reservaId,inicio,fin:Timestamp.fromMillis(inicio.toMillis()+3600000),conversacionId:c.conversacionId,mensajesPrevios:contador,doctorRespondio:respuesta,reprogramaciones:c.reprogramaciones||0,fechaOriginal:c.fechaOriginal||c.fecha,horaOriginal:c.horaOriginal||c.hora})
    if(!['cancelada','finalizada'].includes(c.estado)&&!cupo.exists())tx.set(r,{doctorId:c.doctorId,fecha:c.fecha,hora:c.hora,consultaId:c.id})
   })
  }
  for(const [convId,c] of ultima){
   const identidad={pacienteId:c.pacienteId,doctorId:c.doctorId,participantes:[c.pacienteId,c.doctorId],consultaId:c.id}
   if(!conversaciones.has(convId))Object.assign(identidad,{ultimoMensaje:'Consulta vinculada.',ultimoDe:c.pacienteId,ultimaFecha:serverTimestamp()})
   await setDoc(doc(db,'conversaciones',convId),identidad,{merge:true})
  }
  await setDoc(doc(db,'config','agenda'),{versionReservas:1,actualizadaEn:serverTimestamp()},{merge:true})
  console.log(`Agenda actualizada: ${filas.length} consultas conservadas y ${ocupados.size} horarios protegidos. Los pagos e informes no se modificaron.`)
 }
}catch(err){console.error(err.code==='permission-denied'?'Publica primero las reglas nuevas y revisa tu cuenta de superadministrador.':err.message);process.exitCode=1}
finally{await signOut(auth).catch(()=>{});await terminate(db);await deleteApp(app)}
