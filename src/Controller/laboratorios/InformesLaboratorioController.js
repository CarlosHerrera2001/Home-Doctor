import { useEffect,useState } from 'react'
import { collection,doc,onSnapshot,query,where } from 'firebase/firestore'
import { db } from '@/Model/servicios/firebase/config'
import { useAuth } from '@/Controller/auth/AuthContext'
import { fechaBolivia,FILA_RESULTADO } from '@/Model/laboratorios/referencias'
import { guardarInformeLaboratorio } from '@/Model/laboratorios/informesLaboratorio'
import { descargarInformeLaboratorio } from '@/Model/laboratorios/informeLaboratorioPdf'
export function useReferenciasLaboratorio() {
  const {usuario}=useAuth(),[referencias,setReferencias]=useState([]),[error,setError]=useState(''),[cargando,setCargando]=useState(true)
  useEffect(()=>{
    if(!usuario)return
    return onSnapshot(collection(db,'laboratorios',usuario.uid,'referencias'),s=>{setReferencias(s.docs.map(d=>({id:d.id,...d.data()})));setError('');setCargando(false)},()=>{setError('No se pudieron cargar los intervalos.');setCargando(false)})
  },[usuario])
  return {referencias,error,cargando}
}
export function useInformesLaboratorio(paciente=false) {
  const {usuario}=useAuth(),[datos,setDatos]=useState([]),[error,setError]=useState(''),[cargando,setCargando]=useState(true),[ocupado,setOcupado]=useState('')
  useEffect(()=>{
    if(!usuario)return
    return onSnapshot(query(collection(db,'informesLaboratorio'),where(paciente?'pacienteId':'laboratorioId','==',usuario.uid)),s=>{setDatos(s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(b.fecha?.seconds||0)-(a.fecha?.seconds||0)));setCargando(false);setError('')},()=>{setError('No se pudieron cargar los informes de laboratorio.');setCargando(false)})
  },[usuario,paciente])
  async function descargar(d) {setOcupado(d.id);setError('');try{await descargarInformeLaboratorio(d)}catch(e){setError(e.message || 'No se pudo descargar el informe.')}finally{setOcupado('')}}
  return {datos,error,cargando,ocupado,descargar}
}
export function useInformeLaboratorio(id) {
  const [datos,setDatos]=useState(null),[error,setError]=useState(''),[cargando,setCargando]=useState(!!id)
  useEffect(()=>{
    if(!id)return
    return onSnapshot(doc(db,'informesLaboratorio',id),s=>{setDatos(s.exists()?{id:s.id,...s.data()}:null);setCargando(false);if(!s.exists())setError('No se encontró el informe.')},()=>{setError('No tienes acceso a este informe.');setCargando(false)})
  },[id])
  return {datos,error,cargando}
}
export function useFormularioInformeLaboratorio(inicial,referencias,alGuardar) {
  const [datos,setDatos]=useState(()=>inicial?{...inicial,revisado:false}:{fechaLocal:fechaBolivia(),modo:'formulario',paciente:{nombre:'',documento:'',email:'',nacimiento:'',sexo:'No especificado'},responsable:{nombre:'',registro:'',especialidad:''},resultados:[{...FILA_RESULTADO}],observaciones:'',revisado:false})
  const [archivo,setArchivo]=useState(null),[error,setError]=useState(''),[guardando,setGuardando]=useState(false)
  const campo=(k,v)=>setDatos(d=>({...d,[k]:v,revisado:k==='revisado'?v:false}))
  async function guardar(e) {e.preventDefault();if(guardando)return;setError('');setGuardando(true);try{await guardarInformeLaboratorio(datos,referencias,archivo,inicial);alGuardar()}catch(e){setError(e.message || 'No se pudo emitir el informe.')}finally{setGuardando(false)}}
  return {datos,campo,archivo,setArchivo,error,guardando,guardar}
}
