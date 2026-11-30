import { collection, doc, serverTimestamp, writeBatch } from 'firebase/firestore'
import { db } from '@/Model/servicios/firebase/config'

// Un mismo envío conserva sus IDs: reintentar un lote no duplica las notificaciones.
export async function enviarComunicado({ envioId, titulo, mensaje, destinatarios, autorId, alProgresar }) {
  if (!titulo.trim() || !mensaje.trim() || !destinatarios.length) throw new Error('Completa el mensaje y selecciona destinatarios.')
  const ids = [...new Set(destinatarios)]
  for (let inicio = 0; inicio < ids.length; inicio += 400) {
    const lote = writeBatch(db)
    for (const uid of ids.slice(inicio, inicio + 400)) {
      lote.set(doc(collection(db, 'notificaciones'), `${envioId}_${uid}`), {
        paraUid: uid, tipo: 'comunicado_admin', texto: `${titulo.trim()}\n${mensaje.trim()}`,
        titulo: titulo.trim(), mensaje: mensaje.trim(), leida: false, enlace: '',
        fecha: serverTimestamp(), autorId, envioId,
      })
    }
    await lote.commit()
    alProgresar?.(ids.slice(inicio, inicio + 400))
  }
}
