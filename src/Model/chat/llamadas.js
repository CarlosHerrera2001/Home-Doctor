import { evaluarAcceso } from '@/Model/consultas/utils/acceso'
import { arrayUnion, doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore'
import { db } from '@/Model/servicios/firebase/config'
import { laboratorioVigente } from '@/Model/laboratorios/validacion'

// Crea (o reinicia) la llamada entre esta pareja de paciente y doctor; el id del documento es el
// mismo que el de su conversación, así que solo hay una llamada "vigente" a la vez entre los dos.
export async function comprobarLlamadaPermitida(convId,uid) {
  const conv = await getDoc(doc(db,'conversaciones',convId))
  if(conv.data()?.tipo==='laboratorio'){
    const v=conv.data(),lab=await getDoc(doc(db,'laboratorios',v.laboratorioId))
    if(!v.participantes.includes(uid)||!laboratorioVigente(lab.data()))throw new Error('El laboratorio no está habilitado para llamadas.')
    return {consulta:{pacienteId:v.clienteId,doctorId:v.laboratorioId,fin:null},id:null,laboratorioId:v.laboratorioId}
  }
  if(!conv.data()?.consultaId)throw new Error('Realiza el pago de la consulta.')
  const snap=await getDoc(doc(db,'consultas',conv.data().consultaId)),c=snap.exists()?snap.data():null,acceso=evaluarAcceso(c,uid)
  if(!acceso.puedeLlamar)throw new Error(c?.estado==='pago_en_revision'?'Espera a que el doctor apruebe tu pago y llegue el horario de tu cita.':acceso.aviso)
  return {consulta:c,id:snap.id}
}
export async function crearLlamada(convId, { pacienteId, doctorId, llamanteId, tipo }) {
  const {consulta:c,id,laboratorioId}=await comprobarLlamadaPermitida(convId,llamanteId)
  pacienteId=c.pacienteId;doctorId=c.doctorId
  return setDoc(doc(db, 'llamadas', convId), {
    tipoConversacion:laboratorioId?'laboratorio':'consulta',
    laboratorioId:laboratorioId||null,
    consultaId:id,
    venceEn:c.fin,
    pacienteId,
    doctorId,
    participantes: [pacienteId, doctorId],
    tipo,
    estado: 'llamando',
    llamanteId,
    oferta: null,
    respuesta: null,
    candidatosLlamante: [],
    candidatosReceptor: [],
    iniciadaEn: serverTimestamp(),
  })
}

export function enviarOferta(convId, oferta) {
  return updateDoc(doc(db, 'llamadas', convId), { oferta })
}

export function enviarRespuesta(convId, respuesta) {
  return updateDoc(doc(db, 'llamadas', convId), { respuesta, estado: 'conectada' })
}

export function agregarCandidato(convId, campo, candidato) {
  return updateDoc(doc(db, 'llamadas', convId), { [campo]: arrayUnion(candidato) })
}

export function finalizarLlamada(convId) {
  return updateDoc(doc(db, 'llamadas', convId), { estado: 'finalizada' })
}

export function rechazarLlamada(convId) {
  return updateDoc(doc(db, 'llamadas', convId), { estado: 'rechazada' })
}
