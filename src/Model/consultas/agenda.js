import { collection,doc,getDoc,runTransaction,serverTimestamp,Timestamp } from 'firebase/firestore'
import { db } from '@/Model/servicios/firebase/config'
import { idReserva,inicioCita } from './utils/acceso'
import { horasDisponibles } from '@/Model/profesionales/utils/horarios'
import { crearNotificacion } from '@/Model/notificaciones/notificaciones'
export async function reservarConsulta(datos) {
  const {pacienteId,doctorId,fecha,hora,pacienteEsDoctor=false}=datos
  const ref=doc(collection(db,'consultas')),res=doc(db,'reservas',idReserva(doctorId,fecha,hora))
  const convId=pacienteEsDoctor?[pacienteId,doctorId].sort().join('_'):`${pacienteId}_${doctorId}`,conv=doc(db,'conversaciones',convId)
  await runTransaction(db,async tx=>{
    const [agenda,prof,cupo,conversacion]=await Promise.all([tx.get(doc(db,'config','agenda')),tx.get(doc(db,'profesionales',doctorId)),tx.get(res),tx.get(conv)])
    if(agenda.data()?.versionReservas!==1)throw new Error('La agenda necesita actualizar sus reservas. Pide al superadministrador que ejecute la actualización de agenda.')
    if(cupo.exists())throw new Error('Ese horario ya fue tomado por otra consulta. Elige otro.')
    const profesional=prof.data()||{}
    if(!horasDisponibles(profesional.disponibilidad,fecha).includes(hora))throw new Error('Elige un horario futuro publicado por el doctor.')
    if(Number(profesional.costoConsulta)!==Number(datos.costoConsulta))throw new Error('El doctor cambió su tarifa. Recarga su perfil antes de reservar.')
    if(conversacion.data()?.consultaId) {
      const anterior=await tx.get(doc(db,'consultas',conversacion.data().consultaId))
      if(anterior.exists()&&['pendiente_pago','pago_en_revision','habilitada'].includes(anterior.data().estado))throw new Error('Ya tienes una consulta en curso con este doctor. Revisa esa solicitud.')
    }
    const inicio=Timestamp.fromMillis(inicioCita(fecha,hora))
    tx.set(ref,{...datos,pacienteEsDoctor,conversacionId:convId,reservaId:res.id,inicio,fin:Timestamp.fromMillis(inicio.toMillis()+3600000),estado:'pendiente_pago',comprobanteUrl:'',motivoRechazo:'',mensajesPrevios:0,doctorRespondio:false,politicaAceptada:false,reprogramaciones:0,fechaOriginal:fecha,horaOriginal:hora,fechaSolicitud:serverTimestamp()})
    tx.set(res,{doctorId,fecha,hora,consultaId:ref.id})
    tx.set(conv,{pacienteId,doctorId,participantes:[pacienteId,doctorId],consultaId:ref.id,ultimoMensaje:'Consulta solicitada: pago pendiente.',ultimoDe:pacienteId,ultimaFecha:serverTimestamp()},{merge:true})
  })
  return ref.id
}
export async function cancelarReserva(id,motivo='') {
  const ref=doc(db,'consultas',id)
  await runTransaction(db,async tx=>{
    const snap=await tx.get(ref);if(!snap.exists())throw new Error('Consulta no encontrada.')
    const c=snap.data();if(c.estado!=='pendiente_pago')throw new Error('Solo se puede cancelar una solicitud sin pago.')
    const res=c.reservaId?doc(db,'reservas',c.reservaId):null,cupo=res?await tx.get(res):null
    tx.update(ref,{estado:'cancelada',motivoRechazo:motivo})
    if(cupo?.exists()&&cupo.data().consultaId===id)tx.delete(res)
  })
}
export async function reprogramarConsulta(id,fecha,hora) {
  const ref=doc(db,'consultas',id)
  await runTransaction(db,async tx=>{
    const snap=await tx.get(ref);if(!snap.exists())throw new Error('Consulta no encontrada.')
    const c=snap.data();if(!['pago_en_revision','habilitada','rechazada'].includes(c.estado))throw new Error('Esta consulta no admite reprogramación.')
    const nuevaId=idReserva(c.doctorId,fecha,hora)
    if(nuevaId===c.reservaId)throw new Error('Elige una fecha u hora diferente.')
    const nueva=doc(db,'reservas',nuevaId),anterior=c.reservaId?doc(db,'reservas',c.reservaId):null
    const [cupo,prof,vieja]=await Promise.all([tx.get(nueva),tx.get(doc(db,'profesionales',c.doctorId)),anterior?tx.get(anterior):Promise.resolve(null)])
    if(cupo.exists())throw new Error('Ese horario acaba de ocuparse. Elige otro.')
    if(!horasDisponibles(prof.data()?.disponibilidad,fecha).includes(hora))throw new Error('Elige un horario futuro publicado por el doctor.')
    const inicio=Timestamp.fromMillis(inicioCita(fecha,hora))
    tx.set(nueva,{doctorId:c.doctorId,fecha,hora,consultaId:id})
    tx.update(ref,{fecha,hora,reservaId:nuevaId,inicio,fin:Timestamp.fromMillis(inicio.toMillis()+3600000),reprogramaciones:(c.reprogramaciones||0)+1,ultimaReprogramacion:serverTimestamp(),recordatorioDoctorEnviado:false,recordatorioPacienteEnviado:false})
    if(vieja?.exists()&&vieja.data().consultaId===id)tx.delete(anterior)
  })
  const snap=await getDoc(ref),c=snap.data()
  crearNotificacion({paraUid:c.doctorId,tipo:'consulta_reprogramada',texto:`${c.pacienteNombre} reprogramó su consulta para el ${fecha} a las ${hora}. Su pago se conserva.`,enlace:`/doctor/consultas/${id}`}).catch(()=>{})
}
