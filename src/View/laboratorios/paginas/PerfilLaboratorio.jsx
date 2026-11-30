import CalificacionLaboratorio from '@/View/laboratorios/componentes/CalificacionLaboratorio'
import { useState } from 'react'
import { useLocation,useNavigate,useParams } from 'react-router-dom'
import { useAuth } from '@/Controller/auth/AuthContext'
import { useLaboratorio } from '@/Controller/laboratorios/useLaboratorios'
import { abrirConversacionLaboratorio } from '@/Model/laboratorios/laboratorios'
import { formatearBs } from '@/Model/consultas/planes'
import { laboratorioVigente } from '@/Model/laboratorios/validacion'
import { EnlacesRedes } from '@/View/compartido/componentes/RedesSociales'
import MapaLaboratorio from '../componentes/MapaLaboratorio'
import '@/View/css/laboratorios.css'

export default function PerfilLaboratorio({propio=false}){
  const {usuario,rol}=useAuth(),{id}=useParams(),{laboratorio:l,cargando,error}=useLaboratorio(propio?usuario.uid:id),[seleccion,setSeleccion]=useState([]),[ocupado,setOcupado]=useState(false),[aviso,setAviso]=useState('')
  const navigate=useNavigate(),{pathname}=useLocation(),base=pathname.startsWith('/doctor')?'/doctor':'/paciente'
  async function contactar(llamar){setOcupado(true);setAviso('');try{await abrirConversacionLaboratorio(l.id);navigate(`${base}/mensajes/${l.id}${llamar?'?accion=llamada':''}`)}catch(e){setAviso(e.message)}finally{setOcupado(false)}}
  if(cargando)return <p>Cargando laboratorio…</p>
  if(error||!l)return <p role="alert">{error||'No se encontró el laboratorio.'}</p>
  const total=l.analisis.reduce((n,a,i)=>n+(seleccion.includes(i)?Number(a.precio):0),0)
  const contacto=rol!=='administrador'&&!propio&&laboratorioVigente(l)
  return <div className="laboratorios"><header className="lab-cabecera"><div><img className="lab-foto-perfil" src={l.fotoUrl} alt={l.nombre}/><h1 className="web-h1">{l.nombre}</h1><p>Fundado en {l.fundacion} · Teléfono: {l.telefono}</p><EnlacesRedes redes={l.redes}/></div>{propio&&<button className="mini-btn" onClick={()=>navigate('/laboratorio/editar')}>Editar laboratorio</button>}</header>
    <CalificacionLaboratorio laboratorio={l}/>
    {aviso&&<p className="banner-error" role="alert">{aviso}</p>}{contacto&&<div className="lab-acciones" style={{marginBottom:24}}><button className="btn btn-primary btn-auto" disabled={ocupado} onClick={()=>contactar(false)}>Enviar mensaje</button><button className="btn btn-outline btn-auto" disabled={ocupado} onClick={()=>contactar(true)}>Llamar al laboratorio</button><a className="mini-btn" href={`tel:${l.telefono.replace(/[^+\d]/g,'')}`}>Llamar por teléfono</a></div>}
    <div className="lab-columnas"><section className="card-plain"><h2>Análisis disponibles</h2><p>Selecciona los análisis que necesitas para consultar el total. Esta selección no realiza cobros ni reservas.</p><div className="lab-lista-analisis">{l.analisis.map((a,i)=><label key={i}><input type="checkbox" checked={seleccion.includes(i)} onChange={()=>setSeleccion(v=>v.includes(i)?v.filter(x=>x!==i):[...v,i])}/><span style={{flex:1}}>{a.nombre}</span><strong>{formatearBs(a.precio)}</strong></label>)}</div><div className="lab-total">Total seleccionado: {formatearBs(total)}</div></section><section className="card-plain"><MapaLaboratorio nombre={l.nombre} ubicacion={l.ubicacion} coordenadas={l.coordenadas} placeId={l.placeId}/></section></div>
    {!!l.galeria?.length&&<section className="card-plain"><h2>Conoce el laboratorio</h2><div className="lab-galeria">{l.galeria.map((url,i)=><a key={url} href={url} target="_blank" rel="noopener noreferrer"><img src={url} alt={`${l.nombre}, fotografía ${i+1}`} loading="lazy"/></a>)}</div></section>}
  </div>
}
