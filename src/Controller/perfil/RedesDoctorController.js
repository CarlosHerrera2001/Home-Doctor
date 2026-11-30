import { useEffect,useState } from 'react'
import { doc,onSnapshot,updateDoc } from 'firebase/firestore'
import { db } from '@/Model/servicios/firebase/config'
import { useAuth } from '@/Controller/auth/AuthContext'
import { normalizarRedes } from '@/Model/laboratorios/validacion'
export function useRedesDoctor(){
  const {usuario}=useAuth(),[redes,setRedes]=useState([]),[guardando,setGuardando]=useState(false),[aviso,setAviso]=useState('')
  useEffect(()=>onSnapshot(doc(db,'profesionales',usuario.uid),s=>setRedes(s.data()?.redes||[]),()=>setAviso('No se pudieron cargar las redes sociales.')),[usuario.uid])
  async function guardar(e){e.preventDefault();setGuardando(true);setAviso('');try{const valores=normalizarRedes(redes);await updateDoc(doc(db,'profesionales',usuario.uid),{redes:valores});setAviso('Redes sociales actualizadas.')}catch(e){setAviso(e.message||'No se pudieron guardar las redes.')}finally{setGuardando(false)}}
  return {redes,setRedes,guardando,aviso,guardar}
}
