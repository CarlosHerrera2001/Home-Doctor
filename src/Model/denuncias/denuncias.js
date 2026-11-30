import { addDoc, collection, serverTimestamp } from 'firebase/firestore'
import { db } from '@/Model/servicios/firebase/config'
import { subirEvidencias } from '@/Model/servicios/archivos'
import { notificarAdmins } from '@/Model/notificaciones/notificaciones'

export const MOTIVOS = ['Acoso o falta de respeto', 'Suplantación de identidad', 'Datos falsos en el perfil', 'Otro']
export async function crearDenuncia({ denuncianteId, denunciadoId, nombre, motivo, descripcion, evidencias }) {
  const urls = evidencias.length ? await subirEvidencias(denuncianteId, evidencias) : []
  const reporte = await addDoc(collection(db, 'reportes'), {
    denuncianteId, denunciadoId, motivo, descripcion, evidencias: urls,
    estado: 'pendiente', fecha: serverTimestamp(),
  })
  notificarAdmins({ tipo: 'denuncia', texto: `Nueva denuncia contra ${nombre}: ${motivo}.`, enlace: '/admin/denuncias' }).catch(() => {})
  return reporte.id
}
