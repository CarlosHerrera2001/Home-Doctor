import { doc,runTransaction,serverTimestamp } from 'firebase/firestore'
import { auth,db } from '@/Model/servicios/firebase/config'
export async function calificarLaboratorio(id,puntuacion){
  if(!Number.isInteger(puntuacion)||puntuacion<1||puntuacion>5)throw new Error('Elige entre 1 y 5 estrellas.')
  const uid=auth.currentUser?.uid;if(!uid)throw new Error('Inicia sesión para calificar.')
  await runTransaction(db,async tx=>{
    const labRef=doc(db,'laboratorios',id),notaRef=doc(labRef,'calificaciones',uid)
    const [lab,nota]=await Promise.all([tx.get(labRef),tx.get(notaRef)])
    if(!lab.exists())throw new Error('No se encontró el laboratorio.')
    const antes=nota.data()?.puntuacion||0
    tx.update(labRef,{totalCalificaciones:(lab.data().totalCalificaciones||0)+(nota.exists()?0:1),sumaCalificaciones:(lab.data().sumaCalificaciones||0)+puntuacion-antes})
    tx.set(notaRef,{laboratorioId:id,usuarioId:uid,puntuacion,fecha:serverTimestamp()})
  })
}
