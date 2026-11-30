import { useEffect,useState } from 'react'
import { doc,onSnapshot } from 'firebase/firestore'
import { db } from '@/Model/servicios/firebase/config'
import { useAuth } from '@/Controller/auth/AuthContext'
import { calificarLaboratorio } from '@/Model/laboratorios/calificaciones'
export function useCalificacionLaboratorio(id){
  const {usuario,rol,estado}=useAuth(),[nota,setNota]=useState(0),[guardando,setGuardando]=useState(false),[aviso,setAviso]=useState('')
  const permitido=rol==='paciente'&&estado==='activo'
  useEffect(()=>{if(!permitido||!id||!usuario)return;return onSnapshot(doc(db,'laboratorios',id,'calificaciones',usuario.uid),s=>setNota(s.data()?.puntuacion||0),()=>setAviso('No se pudo cargar tu calificación.'))},[permitido,id,usuario?.uid])
  async function calificar(puntuacion){if(!permitido||guardando)return;setGuardando(true);setAviso('');try{await calificarLaboratorio(id,puntuacion);setAviso('Tu calificación fue guardada.')}catch(e){setAviso(e.code==='permission-denied'?'No se pudo guardar. Revisa las reglas de Firebase actualizadas.':e.message||'No se pudo guardar tu calificación.')}finally{setGuardando(false)}}
  return {permitido,nota,guardando,aviso,calificar}
}
