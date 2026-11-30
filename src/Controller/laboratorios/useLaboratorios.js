import { useEffect, useState } from 'react'
import { collection, doc, onSnapshot, query, where } from 'firebase/firestore'
import { db } from '@/Model/servicios/firebase/config'
import { laboratorioVigente } from '@/Model/laboratorios/validacion'

export function useLaboratorios(admin = false) {
  const [datos,setDatos]=useState([]),[cargando,setCargando]=useState(true),[error,setError]=useState('')
  useEffect(()=>onSnapshot(admin?collection(db,'laboratorios'):query(collection(db,'laboratorios'),where('habilitado','==',true)),snap=>{setDatos(snap.docs.map(d=>({...d.data(),id:d.id})));setCargando(false);setError('')},e=>{setDatos([]);setCargando(false);setError(e.code==='permission-denied'?(admin?'No tienes acceso al directorio. Publica las reglas actualizadas de Firebase.':'El directorio no está disponible por el momento. Intenta de nuevo más tarde.'):'No se pudieron cargar los laboratorios. Revisa tu conexión.')}),[admin])
  return {datos:admin?datos:datos.filter(l=>laboratorioVigente(l)),cargando,error}
}
export function useLaboratorio(id) {
  const [estado,setEstado]=useState({id:null,datos:null,error:''})
  useEffect(()=>{if(!id)return;return onSnapshot(doc(db,'laboratorios',id),s=>setEstado({id,datos:s.exists()?{...s.data(),id:s.id}:null,error:''}),()=>setEstado({id,datos:null,error:'No se pudo cargar el laboratorio.'}))},[id])
  return {laboratorio:estado.id===id?estado.datos:null,cargando:estado.id!==id,error:estado.error}
}
