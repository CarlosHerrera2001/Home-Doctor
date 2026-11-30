import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { guardarLaboratorio } from '@/Model/laboratorios/laboratorios'
import { validarContrasena, validarCorreo } from '@/Model/compartido/utils/validacion'
import { validarLaboratorio } from '@/Model/laboratorios/validacion'
import { useAuth } from '@/Controller/auth/AuthContext'
import { localizarDireccion,obtenerGPS,mapsConfigurado } from '@/Model/servicios/googleMaps'

export function useFormularioLaboratorio(inicial, registrar) {
  const navigate=useNavigate(),{refrescarRol}=useAuth()
  const [datos,setDatos]=useState(inicial || {nombre:'',ubicacion:'',telefono:'',fundacion:'',analisis:[{nombre:'',precio:''}],redes:[]})
  const [email,setEmail]=useState(''),[contrasena,setContrasena]=useState(''),[confirmar,setConfirmar]=useState(''),[acepta,setAcepta]=useState(false)
  const [foto,setFoto]=useState([]),[galeria,setGaleria]=useState([]),[existentes,setExistentes]=useState(inicial?.galeria || [])
  const [guardando,setGuardando]=useState(false),[error,setError]=useState(''),[aviso,setAviso]=useState('')
  const [ubicando,setUbicando]=useState(false)
  function campo(clave,valor){setDatos(v=>({...v,[clave]:valor,...(clave==='ubicacion'?{coordenadas:null,placeId:''}:{})}))}
  async function localizar(gps=false){setUbicando(true);setError('');try{const r=gps?{coordenadas:await obtenerGPS(),placeId:''}:await localizarDireccion(datos.ubicacion);setDatos(v=>({...v,coordenadas:{lat:r.coordenadas.lat,lng:r.coordenadas.lng},placeId:r.placeId}));setAviso('Ubicación definida. Guarda los cambios para publicarla.')}catch(e){setError(e.message)}finally{setUbicando(false)}}
  async function guardar(e){
    e.preventDefault();if(guardando)return;setError('');setAviso('')
    const problema=validarLaboratorio(datos,!!foto.length||!!datos.fotoUrl)
    if(problema){setError(problema);return}
    if(registrar){const p=validarCorreo(email)||validarContrasena(contrasena);if(p){setError(p);return}if(contrasena!==confirmar){setError('Las contraseñas no coinciden.');return}if(!acepta){setError('Acepta los términos y condiciones.');return}}
    setGuardando(true)
    try{const id=await guardarLaboratorio({datos,foto:foto[0],galeria,existentes,registrar,email,contrasena});if(registrar){await refrescarRol(id);navigate('/laboratorio/suscripcion',{replace:true})}else{setAviso('Perfil del laboratorio actualizado.');setFoto([]);setGaleria([]);navigate('/laboratorio/perfil',{replace:true})}}
    catch(e){setError(e.code==='auth/email-already-in-use'?'Ya existe una cuenta con ese correo.':e.code==='permission-denied'?'Firebase rechazó el registro. Publica las reglas actualizadas.':e.message||'No se pudo guardar el laboratorio.')}
    finally{setGuardando(false)}
  }
  return {ubicando,localizar,mapsConfigurado:mapsConfigurado(),datos,campo,email,setEmail,contrasena,setContrasena,confirmar,setConfirmar,acepta,setAcepta,foto,setFoto,galeria,setGaleria,existentes,setExistentes,guardando,error,aviso,guardar}
}
