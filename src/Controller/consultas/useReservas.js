import { useEffect,useState } from 'react'
import { collection,onSnapshot,query,where } from 'firebase/firestore'
import { db } from '@/Model/servicios/firebase/config'
export function useReservas(doctorId) {
  const [reservas,setReservas]=useState([]),[cargando,setCargando]=useState(true),[error,setError]=useState('')
  useEffect(()=>{
    if(!doctorId)return
    return onSnapshot(query(collection(db,'reservas'),where('doctorId','==',doctorId)),snap=>{setReservas(snap.docs.map(d=>({id:d.id,...d.data()})));setCargando(false);setError('')},()=>{setError('No se pudo comprobar la disponibilidad de la agenda.');setCargando(false)})
  },[doctorId])
  return {reservas,cargando,error}
}
