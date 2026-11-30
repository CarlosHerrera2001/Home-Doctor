import { useState } from 'react'
import { useAuth } from '@/Controller/auth/AuthContext'
import { useMembresiasLaboratorio } from '@/Controller/laboratorios/useMembresiasLaboratorio'
import { useLaboratorio } from '@/Controller/laboratorios/useLaboratorios'
import { solicitarMembresiaLaboratorio, subirPagoLaboratorio, tarifasLaboratorio } from '@/Model/laboratorios/membresias'
import { laboratorioVigente } from '@/Model/laboratorios/validacion'
import { validarArchivo } from '@/Model/servicios/archivos'
import { formatearBs } from '@/Model/consultas/planes'
import { ESTADOS_SUSCRIPCION } from '@/Model/consultas/suscripciones'

export default function SuscripcionLaboratorio(){
  const {usuario,perfil}=useAuth(),{datos,cargando,error,config}=useMembresiasLaboratorio(usuario.uid),{laboratorio}=useLaboratorio(usuario.uid)
  const [ocupado,setOcupado]=useState(false),[aviso,setAviso]=useState(''),[problema,setProblema]=useState('')
  const enCurso=datos.find(m=>['pendiente_pago','pago_en_revision','rechazada'].includes(m.estado))
  async function solicitar(plan){setOcupado(true);setProblema('');try{await solicitarMembresiaLaboratorio(usuario.uid,perfil.nombre,plan,tarifasLaboratorio(config)[plan].precio)}catch(e){setProblema(e.message)}finally{setOcupado(false)}}
  async function subir(e){const f=e.target.files?.[0];e.target.value='';if(!f)return;const p=validarArchivo(f,{solo:'imagen',maxMB:5});if(p){setProblema(p);return}setOcupado(true);setProblema('');try{await subirPagoLaboratorio(enCurso,f);setAviso('Comprobante enviado para revisión.')}catch{setProblema('No se pudo enviar el comprobante.')}finally{setOcupado(false)}}
  if(cargando||!config)return <p role="status">{error||'Cargando membresía…'}</p>
  return <div className="laboratorios"><h1 className="web-h1">Membresía del laboratorio</h1><p className="web-sub">La plataforma cobra al laboratorio por su publicación. Los pacientes pueden contactarte sin pagar una consulta.</p><div className="lab-nota">{laboratorioVigente(laboratorio)?`Membresía activa hasta ${laboratorio.suscripcionVenceEl}`:'Tu laboratorio se publicará cuando el administrador apruebe tu membresía.'}</div>
    {(problema||error)&&<p className="banner-error" role="alert">{problema||error}</p>}{aviso&&<p className="banner-ok" role="status">{aviso}</p>}
    <div className="lab-directorio">{Object.entries(tarifasLaboratorio(config)).map(([id,p])=><article className="card-plain" key={id}><h2>{p.etiqueta}</h2><strong style={{fontSize:30}}>{formatearBs(p.precio)}</strong><p>{p.meses} mes{p.meses>1?'es':''} de publicación</p>{p.descuento>0&&<p>{p.descuento.toLocaleString('es-BO',{maximumFractionDigits:2})}% de descuento · Ahorras {formatearBs(p.base-p.precio)}</p>}<button className="btn btn-primary" disabled={ocupado||!!enCurso} onClick={()=>solicitar(id)}>Elegir plan</button></article>)}</div>
    {enCurso&&<section className="card-plain"><h2>Pago de membresía</h2><p>{enCurso.nombreLaboratorio} · {enCurso.plan} · {formatearBs(enCurso.precio)}</p><strong>{ESTADOS_SUSCRIPCION[enCurso.estado]?.etiqueta}</strong>{enCurso.motivoRechazo&&<p>{enCurso.motivoRechazo}</p>}{enCurso.estado!=='pago_en_revision'&&<>{config.qrUrl?<img className="lab-foto-perfil" style={{width:220,height:220,objectFit:'contain'}} src={config.qrUrl} alt="QR de pago a la plataforma"/>:<p>El administrador aún no configuró el QR de cobro.</p>}<p>{config.datosPago}</p><label>Enviar comprobante<input type="file" accept="image/png,image/jpeg" disabled={ocupado} onChange={subir}/></label></>}{enCurso.comprobanteUrl&&<a href={enCurso.comprobanteUrl} target="_blank" rel="noopener noreferrer">Ver comprobante enviado</a>}</section>}
    <section className="card-plain"><h2>Historial de pagos</h2>{datos.map(m=><div className="admin-row" key={m.id}><span>{m.plan}</span><strong>{formatearBs(m.precio)}</strong><span>{ESTADOS_SUSCRIPCION[m.estado]?.etiqueta}</span></div>)}{!datos.length&&<p>Aún no tienes pagos registrados.</p>}</section>
  </div>
}
