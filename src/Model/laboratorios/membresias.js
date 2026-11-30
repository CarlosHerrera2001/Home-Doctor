import { tarifasLaboratorio } from './planes'
export { tarifasLaboratorio } from './planes'
import { addDoc, collection, doc, getDoc, runTransaction, serverTimestamp, Timestamp, updateDoc, setDoc } from 'firebase/firestore'
import { db } from '@/Model/servicios/firebase/config'
import { vencimientoPlan } from '@/Model/consultas/planes'
import { crearNotificacion, notificarAdmins } from '@/Model/notificaciones/notificaciones'
import { subirArchivo } from '@/Model/servicios/archivos'
import { fechaCalendarioBolivia } from '@/Model/compartido/utils/fechaBolivia'

export async function guardarTarifasLaboratorio(precios) {
  if(Object.values(precios).some(p=>!Number.isFinite(Number(p))||Number(p)<=0))throw new Error('Los precios deben ser mayores a cero.')
  return setDoc(doc(db,'config','pagos'),{laboratorios:Object.fromEntries(Object.entries(precios).map(([k,v])=>[k,Math.round(Number(v)*100)/100]))},{merge:true})
}

export async function solicitarMembresiaLaboratorio(uid,nombre,plan,precioEsperado) {
  const config=await getDoc(doc(db,'config','pagos'))
  const tarifa=tarifasLaboratorio(config.data()||{})[plan]
  if(!tarifa || tarifa.precio!==precioEsperado)throw new Error('Las tarifas cambiaron. Revisa el precio e intenta de nuevo.')
  return addDoc(collection(db,'membresiasLaboratorios'),{laboratorioId:uid,nombreLaboratorio:nombre,plan,precio:tarifa.precio,descuento:tarifa.descuento,estado:'pendiente_pago',comprobanteUrl:'',fechaSolicitud:serverTimestamp()})
}
export async function subirPagoLaboratorio(membresia,archivo) {
  const {url}=await subirArchivo(`laboratorios/${membresia.laboratorioId}/pagos/${crypto.randomUUID()}`,archivo)
  await updateDoc(doc(db,'membresiasLaboratorios',membresia.id),{comprobanteUrl:url,estado:'pago_en_revision',fechaPago:serverTimestamp(),motivoRechazo:''})
  notificarAdmins({tipo:'pago_laboratorio',texto:`${membresia.nombreLaboratorio} envió el pago de su membresía.`,enlace:'/admin/laboratorios?seccion=pagos'}).catch(()=>{})
}
export async function validarMembresiaLaboratorio(id,aprobado,motivo='') {
  const m=await runTransaction(db,async tx=>{
    const ref=doc(db,'membresiasLaboratorios',id),snap=await tx.get(ref),m=snap.data()
    if(!m||m.estado!=='pago_en_revision')throw new Error('Este pago ya fue revisado.')
    const labRef=doc(db,'laboratorios',m.laboratorioId),usuarioRef=doc(db,'usuarios',m.laboratorioId)
    const [lab,usuario]=await Promise.all([tx.get(labRef),tx.get(usuarioRef)])
    if(!lab.exists()||!['activo','pendiente'].includes(usuario.data()?.estado))throw new Error('Revisa el estado de la cuenta antes de habilitarla.')
    const ahora=new Date(),hasta=lab.data().membresiaHasta?.toDate?.()
    const base=new Date(`${hasta&&hasta>ahora&&lab.data().suscripcionVenceEl?lab.data().suscripcionVenceEl:fechaCalendarioBolivia(ahora)}T12:00:00Z`)
    const fecha=vencimientoPlan(m.plan,base)
    tx.update(ref,{estado:aprobado?'activa':'rechazada',motivoRechazo:aprobado?'':motivo,fechaValidacion:serverTimestamp()})
    if(aprobado){tx.update(labRef,{habilitado:true,suscripcionVenceEl:fecha,membresiaHasta:Timestamp.fromDate(new Date(`${fecha}T23:59:59-04:00`))});tx.update(usuarioRef,{estado:'activo'})}
    return m
  })
  crearNotificacion({paraUid:m.laboratorioId,tipo:'membresia_laboratorio',texto:aprobado?'Tu membresía fue aprobada. El laboratorio ya está publicado.':`El pago fue rechazado: ${motivo}`,enlace:'/laboratorio/suscripcion'}).catch(()=>{})
}
