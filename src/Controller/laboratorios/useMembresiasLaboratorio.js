import { useEffect,useState } from 'react'
import { collection, doc, onSnapshot, query, where } from 'firebase/firestore'
import { db } from '@/Model/servicios/firebase/config'
export function useMembresiasLaboratorio(uid,admin=false){
  const [datos,setDatos]=useState([]),[cargando,setCargando]=useState(true),[error,setError]=useState(''),[config,setConfig]=useState(null)
  useEffect(()=>{const a=onSnapshot(admin?collection(db,'membresiasLaboratorios'):query(collection(db,'membresiasLaboratorios'),where('laboratorioId','==',uid||'')),s=>{setDatos(s.docs.map(d=>({...d.data(),id:d.id})).sort((a,b)=>(b.fechaSolicitud?.seconds||0)-(a.fechaSolicitud?.seconds||0)));setCargando(false)},()=>{setError('No se pudieron cargar las membresías.');setCargando(false)});const b=onSnapshot(doc(db,'config','pagos'),s=>setConfig(s.data()||{}),()=>setError('No se pudo cargar la configuración de pago.'));return()=>{a();b()}},[uid,admin])
  return {datos,cargando,error,config}
}
