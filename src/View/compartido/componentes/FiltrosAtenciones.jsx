import { useId } from 'react'

export default function FiltrosAtenciones({ filtros }) {
  const id = useId()
  return <div className="card-plain" style={{display:'flex',gap:16,flexWrap:'wrap',alignItems:'end',padding:18,marginBottom:20}}>
    <div style={{flex:'1 1 220px'}}><label className="campo-label" htmlFor={`${id}-doctor`}>Doctor</label><select id={`${id}-doctor`} value={filtros.doctor} onChange={e=>filtros.cambiarDoctor(e.target.value)}><option value="">Todos mis doctores</option>{filtros.doctores.map(d=><option key={d.id} value={d.id}>{d.nombre}</option>)}</select></div>
    <div style={{flex:'1 1 220px'}}><label className="campo-label" htmlFor={`${id}-especialidad`}>Especialidad</label><select id={`${id}-especialidad`} value={filtros.especialidad} onChange={e=>filtros.cambiarEspecialidad(e.target.value)}><option value="">Todas las especialidades</option>{filtros.especialidades.map(e=><option key={e} value={e}>{e}</option>)}</select></div>
    {(filtros.doctor || filtros.especialidad) && <button className="mini-btn" type="button" onClick={filtros.limpiar}>Limpiar filtros</button>}
  </div>
}
