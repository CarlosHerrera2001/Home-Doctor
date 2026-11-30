import { useEffect,useState } from 'react'
import { doc,onSnapshot } from 'firebase/firestore'
import { db } from '@/Model/servicios/firebase/config'
import { evaluarAcceso } from '@/Model/consultas/utils/acceso'
export function useAccesoConsulta(convId,uid) {
  const [consulta,setConsulta]=useState(null),[cargando,setCargando]=useState(true),[ahora,setAhora]=useState(Date.now())
  useEffect(()=>{const t=setInterval(()=>setAhora(Date.now()),15000);return ()=>clearInterval(t)},[])
  useEffect(()=>{
    let stop=()=>{}
    if(!convId)return
    const unsubscribe=onSnapshot(doc(db,'conversaciones',convId),snap=>{
      stop()
      const id=snap.data()?.consultaId
      if(!id){setConsulta(null);setCargando(false);return}
      stop=onSnapshot(doc(db,'consultas',id),c=>{setConsulta(c.exists()?{id:c.id,...c.data()}:null);setCargando(false)},()=>{setConsulta(null);setCargando(false)})
    },()=>{setConsulta(null);setCargando(false)})
    return ()=>{stop();unsubscribe()}
  },[convId])
  return {consulta,cargando,...evaluarAcceso(consulta,uid,ahora)}
}
