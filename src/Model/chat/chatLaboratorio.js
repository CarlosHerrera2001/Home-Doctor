import { collection,doc,runTransaction,serverTimestamp } from 'firebase/firestore'
import { db } from '@/Model/servicios/firebase/config'
import { laboratorioVigente } from '@/Model/laboratorios/validacion'
import { crearNotificacion } from '@/Model/notificaciones/notificaciones'

export async function enviarMensajeLaboratorio({convId,de,deNombre,tipo,texto,archivo,resumen}){
  const convRef=doc(db,'conversaciones',convId),mensajeRef=doc(collection(convRef,'mensajes'))
  let destino,base
  await runTransaction(db,async tx=>{
    const snap=await tx.get(convRef),conv=snap.data()
    if(conv?.tipo!=='laboratorio'||!conv.participantes.includes(de))throw new Error('La conversación no está disponible.')
    const [lab,cliente]=await Promise.all([tx.get(doc(db,'laboratorios',conv.laboratorioId)),tx.get(doc(db,'usuarios',conv.clienteId))])
    if(!laboratorioVigente(lab.data())||cliente.data()?.estado!=='activo')throw new Error('El laboratorio no está habilitado para recibir consultas en este momento.')
    destino=conv.participantes.find(id=>id!==de)
    base=destino===conv.laboratorioId?'/laboratorio':cliente.data().rol==='profesional'?'/doctor':'/paciente'
    tx.update(convRef,{ultimoMensaje:resumen.slice(0,120),ultimoDe:de,ultimaFecha:serverTimestamp(),ultimoMensajeId:mensajeRef.id})
    tx.set(mensajeRef,{de,tipo,texto,archivo,fecha:serverTimestamp(),tipoConversacion:'laboratorio',laboratorioId:conv.laboratorioId})
  })
  crearNotificacion({paraUid:destino,tipo:'mensaje_chat',texto:`${deNombre||'Nuevo mensaje'}: ${resumen}`.slice(0,160),enlace:`${base}/mensajes/${de}`}).catch(()=>{})
}
