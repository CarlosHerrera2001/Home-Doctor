import { useEffect, useState } from 'react'
import { urlImagenClinica } from '@/Model/informes/imagenesClinicas.js'
export default function ImagenClinica({foto,alt='Imagen clínica',style}) {
  const [url,setUrl]=useState(''),[error,setError]=useState('')
  const { url:origen,cifrada,clave,iv,longitud,formatoCifrado,tipo }=foto
  useEffect(()=>{
    let vigente=true,liberar=()=>{}
    urlImagenClinica({url:origen,cifrada,clave,iv,longitud,formatoCifrado,tipo}).then(r=>{liberar=r.revocar;if(vigente)setUrl(r.url);else r.revocar()}).catch(()=>{if(vigente)setError('No se pudo cargar esta imagen. Revisa tu conexión.')})
    return ()=>{vigente=false;liberar()}
  },[origen,cifrada,clave,iv,longitud,formatoCifrado,tipo])
  if(error)return <p role="alert">{error}</p>
  if(!url)return <p role="status">Cargando imagen…</p>
  return <img src={url} alt={alt} style={style}/>
}
