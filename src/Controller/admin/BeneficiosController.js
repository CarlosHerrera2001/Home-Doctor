import { useEffect,useState } from 'react'
import { collection,onSnapshot,query,where } from 'firebase/firestore'
import { db } from '@/Model/servicios/firebase/config'
import { regalarMeses } from '@/Model/admin/beneficios'
export function useBeneficiosController(){
  const [personas,setPersonas]=useState([]),[historial,setHistorial]=useState([]),[uid,setUid]=useState(''),[meses,setMeses]=useState(1),[motivo,setMotivo]=useState(''),[tipo,setTipo]=useState(''),[busqueda,setBusqueda]=useState(''),[aviso,setAviso]=useState(''),[error,setError]=useState(''),[guardando,setGuardando]=useState(false),[cargando,setCargando]=useState(true)
  useEffect(()=>{const a=onSnapshot(query(collection(db,'usuarios'),where('rol','in',['profesional','laboratorio'])),s=>{setPersonas(s.docs.map(d=>({...d.data(),id:d.id})));setCargando(false)},()=>{setError('No se pudieron cargar los destinatarios.');setCargando(false)});const b=onSnapshot(collection(db,'beneficiosMembresia'),s=>setHistorial(s.docs.map(d=>({...d.data(),id:d.id})).sort((a,b)=>(b.creadoEn?.seconds||0)-(a.creadoEn?.seconds||0))),()=>setError('No se pudo cargar el historial de beneficios.'));return()=>{a();b()}},[])
  async function guardar(e){e.preventDefault();if(guardando)return;setError('');setAviso('');setGuardando(true);try{await regalarMeses({uid,meses:Number(meses),motivo});setAviso('Meses gratuitos otorgados. La fecha de vencimiento fue ampliada y se notificó al destinatario.');setUid('');setMotivo('')}catch(e){setError(e.message||'No se pudo otorgar el beneficio.')}finally{setGuardando(false)}}
  const elegibles=personas.filter(p=>(p.rol==='profesional'?p.estado==='activo':['activo','pendiente'].includes(p.estado))&&(!tipo||p.rol===tipo)&&`${p.nombre} ${p.email}`.toLocaleLowerCase().includes(busqueda.trim().toLocaleLowerCase()))
  return {personas,historial,uid,setUid,meses,setMeses,motivo,setMotivo,tipo,setTipo,busqueda,setBusqueda,aviso,error,guardando,cargando,elegibles,guardar}
}
