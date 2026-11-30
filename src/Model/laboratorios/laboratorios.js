import { createUserWithEmailAndPassword, deleteUser } from 'firebase/auth'
import { doc, getDoc, runTransaction, serverTimestamp, writeBatch } from 'firebase/firestore'
import { auth, db } from '@/Model/servicios/firebase/config'
import { subirArchivo } from '@/Model/servicios/archivos'
import { normalizarRedes, validarLaboratorio, laboratorioVigente } from './validacion'
import { notificarAdmins } from '@/Model/notificaciones/notificaciones'
import { coordenadasValidas } from './ubicacion'

export async function guardarLaboratorio({ datos, foto, galeria, existentes = [], registrar = false, email, contrasena }) {
  const error = validarLaboratorio(datos, !!foto || !!datos.fotoUrl)
  if (error) throw new Error(error)
  let cuenta = null, guardado = false
  try {
    if (registrar) cuenta = (await createUserWithEmailAndPassword(auth, email.trim(), contrasena)).user
    const uid = cuenta?.uid || auth.currentUser?.uid
    if (!uid) throw new Error('Inicia sesión para guardar tu laboratorio.')
    const fotoUrl = foto ? (await subirArchivo(`laboratorios/${uid}/perfil-${crypto.randomUUID()}`, foto)).url : datos.fotoUrl
    const fotos = await Promise.all(galeria.map(async archivo => (await subirArchivo(`laboratorios/${uid}/galeria-${crypto.randomUUID()}`, archivo)).url))
    const campos = {nombre:datos.nombre.trim(),ubicacion:datos.ubicacion.trim(),telefono:datos.telefono.trim(),fundacion:Number(datos.fundacion),fotoUrl,galeria:[...existentes,...fotos].slice(0,12),redes:normalizarRedes(datos.redes),analisis:datos.analisis.map(a=>({nombre:a.nombre.trim(),precio:Math.round(Number(a.precio)*100)/100})),actualizadoEn:serverTimestamp()}
    campos.coordenadas=coordenadasValidas(datos.coordenadas)?{lat:datos.coordenadas.lat,lng:datos.coordenadas.lng}:null
    campos.placeId=datos.placeId||''
    const lote = writeBatch(db)
    if (registrar) {
      lote.set(doc(db,'usuarios',uid),{nombre:campos.nombre,email:email.trim(),telefono:campos.telefono,fotoUrl,rol:'laboratorio',estado:'pendiente',creadoEn:serverTimestamp()})
      lote.set(doc(db,'laboratorios',uid),{...campos,totalCalificaciones:0,sumaCalificaciones:0,habilitado:false,membresiaHasta:null,creadoEn:serverTimestamp()})
    } else {
      lote.update(doc(db,'laboratorios',uid),campos)
      lote.update(doc(db,'usuarios',uid),{nombre:campos.nombre,telefono:campos.telefono,fotoUrl})
    }
    await lote.commit(); guardado = true
    if (registrar) notificarAdmins({tipo:'registro_laboratorio',texto:`${campos.nombre} registró un laboratorio. Su membresía debe ser validada para publicarlo.`,enlace:'/admin/laboratorios'}).catch(()=>{})
    return uid
  } catch (err) {
    if (cuenta && !guardado) await deleteUser(cuenta).catch(()=>{})
    throw err
  }
}

export async function abrirConversacionLaboratorio(laboratorioId) {
  const uid = auth.currentUser?.uid
  if (!uid || uid === laboratorioId) throw new Error('Selecciona otro laboratorio para contactar.')
  const convId = `${uid}_${laboratorioId}`
  await runTransaction(db,async tx=>{
    const ref = doc(db,'conversaciones',convId)
    const [lab,conv]=await Promise.all([tx.get(doc(db,'laboratorios',laboratorioId)),tx.get(ref)])
    if (!lab.exists() || !laboratorioVigente(lab.data())) throw new Error('El laboratorio no está habilitado en este momento.')
    if (!conv.exists()) tx.set(ref,{tipo:'laboratorio',laboratorioId,clienteId:uid,pacienteId:uid,doctorId:laboratorioId,participantes:[uid,laboratorioId],ultimoMensaje:'',ultimaFecha:serverTimestamp()})
  })
  return convId
}

export async function cambiarEstadoLaboratorio(id, estado) {
  const ref=doc(db,'usuarios',id)
  const usuario=await getDoc(ref)
  if(usuario.data()?.rol!=='laboratorio')throw new Error('La cuenta no es un laboratorio.')
  const lote=writeBatch(db);lote.update(ref,{estado});lote.update(doc(db,'laboratorios',id),{habilitado:estado==='activo'});await lote.commit()
}
