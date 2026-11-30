import { reservarConsulta, cancelarReserva } from './agenda'
import { auth } from '@/Model/servicios/firebase/config'
import { collection, doc, getDoc, getDocs, query, serverTimestamp, updateDoc, where, runTransaction } from 'firebase/firestore'
import { db } from '@/Model/servicios/firebase/config'
import { nombreSeguro, subirArchivo } from '@/Model/servicios/archivos'
import { crearNotificacion } from '@/Model/notificaciones/notificaciones'

export const MODALIDADES = {
  chat: { etiqueta: 'Chat de texto', icono: '💬' },
  llamada: { etiqueta: 'Llamada de voz', icono: '📞' },
  video: { etiqueta: 'Videollamada', icono: '🎥' },
}

// Etiqueta y color de cada estado, para que se vean claros y distintos entre sí en toda la app
// (tarjetas de "Mis consultas", validación de pagos, detalle de la consulta, etc.).
export const ESTADOS_CONSULTA = {
  pendiente_pago: { etiqueta: 'Pago pendiente', clase: 'status-pending' },
  pago_en_revision: { etiqueta: 'En espera de confirmación', clase: 'status-warn' },
  habilitada: { etiqueta: 'Habilitada para consulta', clase: 'status-active' },
  rechazada: { etiqueta: 'Pago rechazado', clase: 'status-blocked' },
  finalizada: { etiqueta: 'Consulta finalizada', clase: 'status-active' },
  cancelada: { etiqueta: 'Cancelada', clase: 'status-blocked' },
}

// Crea la solicitud de consulta para una fecha y hora concretas; queda "pendiente_pago" hasta que el
// paciente suba su comprobante. `pacienteEsDoctor`: true cuando quien pide la consulta es en
// realidad otro doctor (ver "Mis citas" en useRutas.js) — así el recordatorio de pago lo manda a
// su panel de doctor, no al de paciente (al que no tiene acceso).
export async function crearConsulta({ pacienteId, pacienteNombre, doctorId, doctorNombre, modalidad, costoConsulta, fecha, hora, pacienteEsDoctor = false }) {
  const id = await reservarConsulta({ pacienteId, pacienteNombre, doctorId, doctorNombre, modalidad, costoConsulta, fecha, hora, pacienteEsDoctor })
  const ref = {id}
  crearNotificacion({
    paraUid: doctorId,
    tipo: 'consulta_solicitada',
    texto: `${pacienteNombre || 'Un paciente'} te solicitó una consulta para el ${fecha} a las ${hora}.`,
    enlace: `/doctor/consultas/${ref.id}`,
  }).catch(() => {})
  // Recordatorio para el propio paciente: sin esto paga en el momento o se olvida y la solicitud
  // queda "pago pendiente" sin que nada se lo recuerde después.
  crearNotificacion({
    paraUid: pacienteId,
    tipo: 'recordatorio_pago_consulta',
    texto: `Recuerda pagar tu consulta con ${doctorNombre} (Bs ${costoConsulta}) para que se habilite.`,
    enlace: `${pacienteEsDoctor ? '/doctor/mis-citas' : '/paciente/consultas'}/${ref.id}`,
  }).catch(() => {})
  return ref.id
}

// Sube la foto del comprobante de pago y deja la consulta en revisión por el admin.
export async function subirComprobante(consulta, archivo, onProgreso, politicaAceptada = false) {
  if (!politicaAceptada) throw new Error('Acepta la política de no devoluciones y reprogramación antes de enviar el comprobante.')
  const { url } = await subirArchivo(
    `consultas/${consulta.id}/comprobante-${Date.now()}-${nombreSeguro(archivo.name)}`,
    archivo,
    onProgreso
  )
  await updateDoc(doc(db, 'consultas', consulta.id), {
    comprobanteUrl: url,
    estado: 'pago_en_revision',
    politicaAceptada: true,
    politicaAceptadaEn: serverTimestamp(),
    politicaVersion: 1,
    motivoRechazo: '',
    fechaPago: serverTimestamp(),
  })
  crearNotificacion({
    paraUid: consulta.doctorId,
    tipo: 'pago_subido',
    texto: `${consulta.pacienteNombre || 'Un paciente'} subió su comprobante de pago. Revísalo para habilitar la consulta.`,
    enlace: `/doctor/validacion-pagos`,
  }).catch(() => {})
  return url
}

// El paciente cancela una solicitud antes de pagar.
export function cancelarConsulta(id) {
  return cancelarReserva(id)
}

// El doctor (normalmente) o el admin aprueban o rechazan el comprobante subido. Las notificaciones
// van centralizadas acá (antes estaban repetidas en las dos pantallas de "Validación de pagos",
// la del doctor y la del admin) para que avisen siempre igual, sin importar quién valide.
export async function validarPago(id, { aprobado, motivoRechazo = '' }) {
  const ref = doc(db, 'consultas', id)
  await runTransaction(db, async tx => {
    const snap = await tx.get(ref)
    if (!snap.exists() || snap.data().doctorId !== auth.currentUser?.uid) throw new Error('Solo el doctor de esta consulta puede validar su pago.')
    tx.update(ref, { estado: aprobado ? 'habilitada' : 'rechazada', motivoRechazo: aprobado ? '' : motivoRechazo, fechaValidacion: serverTimestamp(), aprobadoPor: auth.currentUser.uid })
  })
  const snap = await getDoc(ref)
  if (!snap.exists()) return
  const c = snap.data()
  const cuando = c.fecha ? `el ${c.fecha}${c.hora ? ` a las ${c.hora}` : ''}` : 'pronto'
  if (aprobado) {
    crearNotificacion({
      paraUid: c.pacienteId,
      tipo: 'pago_aprobado',
      texto: `Tu pago fue aprobado: tu consulta con ${c.doctorNombre || 'tu doctor'} quedó agendada ${cuando}. Espera la fecha y hora acordada para iniciar la atención.`,
      enlace: `/paciente/consultas/${id}`,
    }).catch(() => {})
    crearNotificacion({
      paraUid: c.doctorId,
      tipo: 'consulta_agendada',
      texto: `Tienes una consulta con ${c.pacienteNombre || 'un paciente'} ${cuando}.`,
      enlace: `/doctor/consultas/${id}`,
    }).catch(() => {})
  } else {
    crearNotificacion({
      paraUid: c.pacienteId,
      tipo: 'pago_rechazado',
      texto: `Tu comprobante para la consulta con ${c.doctorNombre || 'tu doctor'} fue rechazado: ${motivoRechazo}`,
      enlace: `/paciente/consultas/${id}`,
    }).catch(() => {})
  }
}

// Paciente o doctor marcan la consulta como finalizada una vez atendida.
export function finalizarConsulta(id) {
  return updateDoc(doc(db, 'consultas', id), { estado: 'finalizada', fechaFinalizacion: serverTimestamp() })
}

async function recordarConsultasDe(uid, campoUid, campoRecordado, enlaceBase) {
  const hoy = new Date().toISOString().slice(0, 10)
  const manana = new Date(Date.now() + 86400000).toISOString().slice(0, 10)
  // Solo un "where" (filtra por uid) y el resto (estado, fecha) se revisa en el código: así no
  // hace falta crear un índice compuesto en Firestore, igual que el resto de consultas en el proyecto.
  const snap = await getDocs(query(collection(db, 'consultas'), where(campoUid, '==', uid)))
  for (const d of snap.docs) {
    const c = d.data()
    if (c.estado !== 'habilitada' || (c.fecha !== hoy && c.fecha !== manana)) continue
    if (c[campoRecordado]) continue
    await updateDoc(d.ref, { [campoRecordado]: true })
    const otro = campoUid === 'pacienteId' ? c.doctorNombre : c.pacienteNombre
    crearNotificacion({
      paraUid: uid,
      tipo: 'recordatorio_consulta',
      texto: `Tienes una consulta ${c.fecha === hoy ? 'hoy' : 'mañana'} a las ${c.hora} con ${otro || 'tu contacto'}.`,
      enlace: `${enlaceBase}/${d.id}`,
    }).catch(() => {})
  }
}

// Revisión "perezosa" (sin backend/cron): cada vez que la persona entra a su panel, se fija si
// tiene una consulta habilitada para hoy o mañana (como paciente o como doctor) y, si todavía no
// le avisó, le manda un recordatorio una sola vez por consulta (campoRecordado lo marca).
export async function revisarRecordatorioConsulta(uid) {
  if (!uid) return
  const usuarioSnap = await getDoc(doc(db, 'usuarios', uid))
  const esDoctorReal = usuarioSnap.exists() && usuarioSnap.data().rol === 'profesional'
  await recordarConsultasDe(uid, 'pacienteId', 'recordatorioPacienteEnviado', esDoctorReal ? '/doctor/mis-citas' : '/paciente/consultas')
  if (esDoctorReal) {
    await recordarConsultasDe(uid, 'doctorId', 'recordatorioDoctorEnviado', '/doctor/consultas')
  }
}

// Plazo que tiene el paciente para subir el comprobante antes de que la solicitud se cancele sola.
export const HORAS_LIMITE_PAGO = 24

async function cancelarPagosVencidosDe(uid, campoUid) {
  // Mismo truco de un solo "where": filtra por uid y revisa estado/fecha en el código.
  const snap = await getDocs(query(collection(db, 'consultas'), where(campoUid, '==', uid)))
  const ahora = Date.now()
  for (const d of snap.docs) {
    const c = d.data()
    if (c.estado !== 'pendiente_pago') continue
    const solicitada = c.fechaSolicitud?.toDate?.()
    if (!solicitada || ahora - solicitada.getTime() < HORAS_LIMITE_PAGO * 3600000) continue
    await cancelarReserva(d.id, 'No se subió el comprobante de pago dentro de las 24 horas.')
    crearNotificacion({
      paraUid: c.pacienteId,
      tipo: 'consulta_vencida',
      texto: `Tu solicitud de consulta con ${c.doctorNombre || 'el doctor'} se canceló: pasaron 24 horas sin subir el comprobante de pago.`,
      enlace: `/paciente/consultas/${d.id}`,
    }).catch(() => {})
    crearNotificacion({
      paraUid: c.doctorId,
      tipo: 'consulta_vencida',
      texto: `La solicitud de ${c.pacienteNombre || 'un paciente'} se canceló sola: no subió el comprobante de pago a tiempo.`,
      enlace: `/doctor/consultas/${d.id}`,
    }).catch(() => {})
  }
}

// Revisión perezosa, igual que revisarRecordatorioConsulta: cancela solicitudes "pago pendiente"
// con más de 24 horas sin comprobante, para liberar el horario y no dejar al doctor esperando.
export async function revisarVencimientoPago(uid) {
  if (!uid) return
  await cancelarPagosVencidosDe(uid, 'pacienteId')
  const usuarioSnap = await getDoc(doc(db, 'usuarios', uid))
  if (usuarioSnap.exists() && usuarioSnap.data().rol === 'profesional') {
    await cancelarPagosVencidosDe(uid, 'doctorId')
  }
}

// Una cita no atendida conserva el pago y puede reprogramarse. Solo se finaliza expresamente.
export async function revisarFinalizacionAutomatica() { return undefined }
