import { ampliarMeses } from './utils/beneficios'
import { collection, doc, runTransaction, serverTimestamp, Timestamp } from 'firebase/firestore'
import { auth, db } from '@/Model/servicios/firebase/config'
import { crearNotificacion } from '@/Model/notificaciones/notificaciones'

export async function regalarMeses({uid,meses,motivo}){
  if(!motivo.trim())throw new Error('Escribe el motivo del reconocimiento.')
  const regalo=doc(collection(db,'beneficiosMembresia'))
  const tipo=await runTransaction(db,async tx=>{
    const usuario=await tx.get(doc(db,'usuarios',uid)),u=usuario.data()
    if(!u||!['profesional','laboratorio'].includes(u.rol))throw new Error('Selecciona un doctor o laboratorio.')
    if(u.rol==='profesional'&&u.estado!=='activo')throw new Error('El doctor debe estar aprobado y activo antes de recibir una membresía.')
    if(!['activo','pendiente'].includes(u.estado))throw new Error('No se pueden regalar meses a una cuenta bloqueada.')
    const ref=doc(db,u.rol==='laboratorio'?'laboratorios':'profesionales',uid),snap=await tx.get(ref)
    if(!snap.exists())throw new Error('No existe el perfil del destinatario.')
    const p=snap.data(),antes=p.suscripcionVenceEl?new Date(`${p.suscripcionVenceEl}T12:00:00Z`):null
    const fin=ampliarMeses(antes,meses),fecha=fin.toISOString().slice(0,10)
    tx.update(ref,u.rol==='laboratorio'?{habilitado:true,membresiaHasta:Timestamp.fromDate(new Date(`${fecha}T23:59:59-04:00`)),suscripcionVenceEl:fecha}:{suscripcionActiva:true,suscripcionVenceEl:fecha,avisoVencimientoEnviadoEl:'',avisoSuspensionEnviado:false})
    if(u.rol==='laboratorio'&&u.estado==='pendiente')tx.update(doc(db,'usuarios',uid),{estado:'activo'})
    tx.set(regalo,{destinatarioId:uid,nombre:u.nombre,tipo:u.rol,meses,motivo:motivo.trim(),administradorId:auth.currentUser.uid,venceAnterior:antes?Timestamp.fromDate(antes):null,venceNuevo:Timestamp.fromDate(fin),creadoEn:serverTimestamp()})
    return u.rol
  })
  crearNotificacion({paraUid:uid,tipo:'meses_gratis',texto:`Home Doctor te regaló ${meses} mes${meses>1?'es':''} de membresía. ${motivo.trim()}`,enlace:tipo==='laboratorio'?'/laboratorio/suscripcion':'/doctor/suscripcion'}).catch(()=>{})
}
