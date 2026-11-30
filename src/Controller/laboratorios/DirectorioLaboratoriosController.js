import { useEffect,useState } from 'react'
import { useLocation,useNavigate } from 'react-router-dom'
import { useLaboratorios } from './useLaboratorios'
import { cambiarEstadoLaboratorio } from '@/Model/laboratorios/laboratorios'
import { analisisDelDirectorio,coordenadasValidas,filtrarLaboratorios } from '@/Model/laboratorios/ubicacion'
import { localizarDireccion,mapsConfigurado,obtenerGPS } from '@/Model/servicios/googleMaps'

export function useDirectorioLaboratorios(admin){
  const {datos,cargando,error}=useLaboratorios(admin),[analisis,setAnalisis]=useState(''),[origen,setOrigen]=useState(null),[radio,setRadio]=useState(10),[localizando,setLocalizando]=useState(false),[aviso,setAviso]=useState(''),[ocupado,setOcupado]=useState(''),[coordenadas,setCoordenadas]=useState({}),[resolviendo,setResolviendo]=useState(false),[errorMapas,setErrorMapas]=useState('')
  const {pathname}=useLocation(),navigate=useNavigate(),base=admin?'/admin':pathname.startsWith('/doctor')?'/doctor':'/paciente'
  // El GPS del paciente permanece solo en memoria. Únicamente se resuelven direcciones públicas.
  const clave=origen?datos.filter(l=>!coordenadasValidas(l.coordenadas)).map(l=>`${l.id}:${l.ubicacion}`).join('|'):''
  useEffect(()=>{
    if(!origen||!clave||!mapsConfigurado())return
    let vigente=true,indice=0
    const faltantes=datos.filter(l=>!coordenadasValidas(l.coordenadas))
    setResolviendo(true);setErrorMapas('')
    async function trabajador(){while(vigente&&indice<faltantes.length){const lab=faltantes[indice++];try{const r=await localizarDireccion(lab.ubicacion);if(vigente)setCoordenadas(v=>({...v,[`${lab.id}:${lab.ubicacion}`]:r.coordenadas}))}catch{if(vigente)setErrorMapas('Algunas direcciones no pudieron localizarse. Esos laboratorios no se incluyen en el filtro por distancia.')}}}
    Promise.all([trabajador(),trabajador()]).finally(()=>{if(vigente)setResolviendo(false)})
    return()=>{vigente=false}
  // La clave representa la lista de direcciones que requieren conversión.
  },[clave,!!origen])
  const ubicados=datos.map(l=>({...l,coordenadas:coordenadasValidas(l.coordenadas)?l.coordenadas:coordenadas[`${l.id}:${l.ubicacion}`]}))
  const sinUbicacion=ubicados.filter(l=>!coordenadasValidas(l.coordenadas)).length
  async function usarGPS(){if(localizando)return;setLocalizando(true);setAviso('');try{setOrigen(await obtenerGPS())}catch(e){setAviso(e.message)}finally{setLocalizando(false)}}
  function quitarGPS(){setOrigen(null);setAviso('');setErrorMapas('')}
  async function cambiarEstado(l){setOcupado(l.id);setAviso('');try{await cambiarEstadoLaboratorio(l.id,l.habilitado?'bloqueado':'activo')}catch{setAviso('No se pudo cambiar el estado.')}finally{setOcupado('')}}
  return {base,navigate,datos,cargando,error,analisis,setAnalisis,opcionesAnalisis:analisisDelDirectorio(datos),opcionesLaboratorios:datos.map(l=>({valor:l.id,etiqueta:l.nombre})).sort((a,b)=>a.etiqueta.localeCompare(b.etiqueta,'es')),elegirLaboratorio:id=>id&&navigate(`${base}/laboratorios/${id}`),filas:filtrarLaboratorios(ubicados,{analisis,origen,radio:Number(radio)}),origen,radio,setRadio,localizando,usarGPS,quitarGPS,aviso,ocupado,cambiarEstado,sinUbicacion,resolviendo,errorMapas,mapsConfigurado:mapsConfigurado(),limpiar:()=>{setAnalisis('');quitarGPS()}}
}
