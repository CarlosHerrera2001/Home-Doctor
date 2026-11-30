import { useRecetaController } from '@/Controller/informes/RecetaController.js'
import { MEDICAMENTO_VACIO } from '@/Model/informes/utils/recetas.js'
import { hoyInput } from '@/Model/informes/utils/informes.js'
import Logo from '@/View/compartido/componentes/Logo.jsx'
export default function RecetaForm() {
  const c=useRecetaController()
  if (!c.datos) return <p role="status" className="web-sub">{c.error || 'Cargando receta…'}</p>
  const d=c.datos
  return <div><button type="button" className="mini-btn" onClick={()=>c.navigate(`/doctor/mensajes/${d.pacienteId}`)}>← Volver al chat</button><h1 className="web-h1" style={{marginTop:16}}>{c.id?'Editar receta médica':'Nueva receta médica'}</h1>
    <form className="card-plain" onSubmit={c.guardar}>
      <div style={{display:'flex',gap:12,alignItems:'center',marginBottom:20}}><Logo size={55}/><div><strong>Home Doctor</strong><div className="rank-meta">Doctor en casa · Receta médica</div></div></div>
      <div className="ficha"><div><span>Profesional</span>{d.doctorNombre} · {d.doctorEspecialidad}</div><div><span>Carnet profesional</span>{d.doctorCarnet || 'No registrado'}</div><div><span>Contacto</span>{d.doctorEmail} · {d.doctorTelefono}</div><div><span>Paciente</span>{d.pacienteNombre}</div></div>
      <label className="campo-label" htmlFor="receta-fecha">Fecha de emisión</label><input id="receta-fecha" type="date" max={hoyInput()} required value={d.fecha} onChange={e=>c.setDatos({...d,fecha:e.target.value})}/>
      <label className="campo-label" htmlFor="receta-diagnostico">Diagnóstico o motivo (opcional)</label><textarea id="receta-diagnostico" rows="2" value={d.diagnostico} onChange={e=>c.setDatos({...d,diagnostico:e.target.value})}/>
      <h2 className="section-title" style={{marginTop:20}}>Medicamentos e indicaciones</h2>
      {d.medicamentos.map((m,i)=><fieldset key={i} disabled={c.guardando} style={{border:'1px solid var(--marfil-osc)',padding:16,borderRadius:14,marginBottom:14}}><legend>Medicamento {i+1}</legend><div className="campos-2col">{[['nombre','Medicamento / presentación'],['dosis','Dosis'],['frecuencia','Frecuencia'],['via','Vía de administración'],['duracion','Duración']].map(([campo,etiqueta])=><div key={campo}><label className="campo-label" htmlFor={`med-${i}-${campo}`}>{etiqueta}</label><input id={`med-${i}-${campo}`} required value={m[campo]} onChange={e=>c.medicamento(i,campo,e.target.value)}/></div>)}</div><label className="campo-label" htmlFor={`med-${i}-indicaciones`}>Indicaciones adicionales</label><textarea id={`med-${i}-indicaciones`} rows="2" value={m.indicaciones} onChange={e=>c.medicamento(i,'indicaciones',e.target.value)}/>{d.medicamentos.length>1&&<button type="button" className="mini-btn danger" onClick={()=>c.setDatos({...d,medicamentos:d.medicamentos.filter((_,j)=>j!==i)})}>Quitar medicamento</button>}</fieldset>)}
      <button type="button" className="btn btn-outline btn-auto" disabled={c.guardando||d.medicamentos.length>=30} onClick={()=>c.setDatos({...d,medicamentos:[...d.medicamentos,{...MEDICAMENTO_VACIO}]})}>+ Agregar medicamento</button>
      <label className="campo-label" htmlFor="receta-indicaciones">Indicaciones generales</label><textarea id="receta-indicaciones" rows="3" value={d.indicaciones} onChange={e=>c.setDatos({...d,indicaciones:e.target.value})}/>
      {c.error&&<p role="alert" className="registro-error">{c.error}</p>}{c.aviso&&<p role="status" className="banner-ok">{c.aviso}</p>}
      <div style={{display:'flex',gap:12,flexWrap:'wrap',marginTop:18}}><button type="submit" className="btn btn-primary btn-auto" disabled={c.guardando}>{c.guardando?'Procesando…':'Guardar receta'}</button>{c.id&&<button type="button" className="btn btn-outline btn-auto" disabled={c.guardando} onClick={c.descargar}>Descargar receta guardada</button>}</div><p className="selector-ayuda">La receta se guarda para el paciente. El PDF incluye los datos del profesional y el espacio para su firma y sello; no se agrega una firma automática.</p>
    </form>
  </div>
}
