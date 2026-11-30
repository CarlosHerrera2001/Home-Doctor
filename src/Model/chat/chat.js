import { evaluarAcceso } from '@/Model/consultas/utils/acceso'
import { collection, doc, serverTimestamp, getDoc, runTransaction } from 'firebase/firestore'
import { db } from '@/Model/servicios/firebase/config'
import { crearNotificacion } from '@/Model/notificaciones/notificaciones'
import { enviarMensajeLaboratorio } from './chatLaboratorio'

// Una conversación por pareja paciente–doctor. El id lleva ambos uid (nunca contienen "_"),
// así las reglas de Firestore pueden saber quiénes participan sin leer otro documento.
export const idConversacion = (pacienteId, doctorId) => `${pacienteId}_${doctorId}`

const RESUMEN_POR_TIPO = {
  imagen: '📷 Foto',
  video: '🎥 Video',
  audio: '🎤 Audio',
}

export function resumenDeMensaje({ tipo, texto, archivo }) {
  if (tipo === 'texto') return texto
  if (tipo === 'documento') return `📎 ${archivo?.nombre ?? 'Documento'}`
  return RESUMEN_POR_TIPO[tipo] ?? 'Mensaje'
}

// Guarda un mensaje (texto o adjunto ya subido a Storage) y actualiza el resumen de la conversación.
// `archivo`: { url, nombre, tamano, mime, duracion? } cuando `tipo` no es 'texto'. `deNombre` es el
// nombre de quien envía, para el texto de la notificación que recibe la otra persona. `pacienteRol`
// es el rol real de quien ocupa el "lugar" de pacienteId en esta conversación puntual: normalmente
// 'paciente', pero puede ser 'profesional' si un doctor le escribe/consulta a otro doctor (ver "Mis
// citas") — sin esto, la notificación lo mandaría al panel de paciente, al que no tiene acceso.
export async function enviarMensaje({ pacienteId, doctorId, de, deNombre, tipo, texto = '', archivo = null, pacienteRol = 'paciente', conversacionId }) {
  const convId = conversacionId || idConversacion(pacienteId, doctorId)
  const previa=await getDoc(doc(db,'conversaciones',convId))
  if(previa.data()?.tipo==='laboratorio')return enviarMensajeLaboratorio({convId,de,deNombre,tipo,texto,archivo,resumen:resumenDeMensaje({tipo,texto,archivo})})
  const refConv = doc(db,'conversaciones',convId),refMsg=doc(collection(db,'conversaciones',convId,'mensajes'))
  let cita
  for(let intento=0;intento<4;intento++){
    try {
      await runTransaction(db,async tx=>{
    const conv=await tx.get(refConv)
    if(!conv.data()?.consultaId)throw new Error('Realiza el pago de la consulta.')
    const refConsulta=doc(db,'consultas',conv.data().consultaId),snap=await tx.get(refConsulta)
    if(!snap.exists())throw new Error('Realiza el pago de la consulta.')
    const c={id:snap.id,...snap.data()},acceso=evaluarAcceso(c,de)
    if(!acceso.puedeMensaje)throw new Error(acceso.aviso)
    cita=c
    const limitado=de===c.pacienteId&&c.estado==='pago_en_revision'&&!c.doctorRespondio
    tx.update(refConsulta,{mensajesPrevios:(c.mensajesPrevios||0)+(limitado?1:0),doctorRespondio:c.doctorRespondio===true||de===c.doctorId,ultimoMensajeChatId:refMsg.id,ultimoMensajeChatConvId:convId})
    tx.update(refConv,{ultimoMensaje:resumenDeMensaje({tipo,texto,archivo}).slice(0,120),ultimoDe:de,ultimaFecha:serverTimestamp(),ultimoMensajeId:refMsg.id})
    tx.set(refMsg,{de,tipo,texto,archivo,fecha:serverTimestamp(),consultaId:c.id})
  })
      break
    } catch(err) {
      if(err.code !== 'permission-denied' || intento === 3 || !cita)throw err
      const actual=await getDoc(doc(db,'consultas',cita.id)),permiso=evaluarAcceso(actual.exists()?actual.data():null,de)
      if(!permiso.puedeMensaje)throw new Error(permiso.aviso)
    }
  }
  pacienteId=cita.pacienteId;doctorId=cita.doctorId
  const paraUid = de === pacienteId ? doctorId : pacienteId
  let enlace
  if (paraUid === doctorId) {
    // El que ocupa doctorId siempre es un profesional de verdad.
    enlace = `/doctor/mensajes/${pacienteId}`
  } else if (pacienteRol === 'paciente') {
    enlace = `/paciente/mensajes/${doctorId}`
  } else {
    enlace = `/doctor/mensajes/${doctorId}`
  }
  crearNotificacion({
    paraUid,
    tipo: 'mensaje_chat',
    texto: `${deNombre || 'Tienes un mensaje nuevo'}: ${resumenDeMensaje({ tipo, texto, archivo })}`.slice(0, 120),
    enlace,
  }).catch(() => {})
}

export function mensajeErrorEnvio(err) {
  if (err?.code === 'permission-denied') {
    return 'Firestore rechazó el mensaje: hay que publicar las reglas de firestore.rules (ver README).'
  }
  return err?.message && !err.code ? err.message : 'No se pudo enviar el mensaje. Revisa tu conexión e intenta de nuevo.'
}
