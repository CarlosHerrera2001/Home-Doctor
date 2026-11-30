export const MENSAJE_PAGO = 'Para acceder a este servicio debe pagar primero la consulta.'
export const MENSAJE_TRES = 'Tienes 3 mensajes libres hasta que el doctor apruebe tu pago. Una vez aprobado, espera la fecha y hora acordada para hablar con el doctor.'
export const DURACION_CONSULTA_MINUTOS = 60
export function inicioCita(fecha,hora) { return new Date(`${fecha}T${hora}:00-04:00`).getTime() }
export function milis(valor) { return typeof valor?.toMillis==='function'?valor.toMillis():valor instanceof Date?valor.getTime():typeof valor==='number'?valor:0 }
export function evaluarAcceso(c,uid,ahora=Date.now()) {
  const pagada=!!c&&['pago_en_revision','habilitada','finalizada'].includes(c.estado)
  if(!pagada) return {puedeMensaje:false,puedeLlamar:false,restantes:0,aviso:MENSAJE_PAGO}
  const inicio=milis(c.inicio)||inicioCita(c.fecha,c.hora),fin=milis(c.fin)||inicio+3600000
  const enHorario=c.estado==='habilitada'&&ahora>=inicio&&ahora<fin
  const restantes=Math.max(0,3-(c.mensajesPrevios||0)),doctor=uid===c.doctorId
  const puedeMensaje=doctor||c.doctorRespondio===true||enHorario||(c.estado==='pago_en_revision'&&restantes>0)
  let aviso=MENSAJE_TRES
  if(c.doctorRespondio) aviso='El doctor respondió: puedes continuar la conversación. Las llamadas requieren pago aprobado y el horario de la cita.'
  else if(c.estado==='habilitada'&&!enHorario) aviso=`Pago aprobado. Espera la fecha y hora acordada: ${c.fecha} a las ${c.hora}. Puedes reprogramar si necesitas otro horario.`
  else if(c.estado==='pago_en_revision'&&restantes===0) aviso='Ya utilizaste tus 3 mensajes libres. Espera la respuesta del doctor o la aprobación del pago y el horario de tu cita.'
  else if(enHorario) aviso='Pago aprobado. Tu consulta está en horario de atención.'
  return {puedeMensaje,puedeLlamar:enHorario,restantes,aviso}
}
export const idReserva=(doctorId,fecha,hora)=>`${doctorId}_${fecha}_${hora}`
