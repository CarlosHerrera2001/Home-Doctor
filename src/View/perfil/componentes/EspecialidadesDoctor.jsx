import { useEspecialidadesDoctorController } from '@/Controller/perfil/components/EspecialidadesDoctorController.js'
import FiltrosCarreraEspecialidad from '@/View/compartido/componentes/FiltrosCarreraEspecialidad.jsx'
import { claveFormacion } from '@/Model/profesionales/utils/especialidades.js'

export default function EspecialidadesDoctor() {
  const c = useEspecialidadesDoctorController()
  return <form className="card-plain" onSubmit={c.guardar}>
    <h2 className="section-title">Mis especialidades</h2>
    <p className="web-sub" style={{ fontSize: 12, marginBottom: 12 }}>Agrega tus carreras con sus especialidades y elige una formación principal.</p>
    {c.perfil && <p className="rank-meta">Carrera: <strong>{c.perfil.profesion || 'Sin carrera asignada'}</strong></p>}
    <fieldset disabled={c.guardando || !c.perfil} style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
      <FiltrosCarreraEspecialidad carrera={c.carrera} setCarrera={c.setCarrera} opcionesCarrera={c.opcionesCarrera}
        especialidad={c.seleccion} setEspecialidad={c.setSeleccion} opcionesEspecialidad={c.opciones} />
      <button type="button" className="btn btn-outline btn-auto" style={{ margin: '10px 0 14px' }} disabled={!c.seleccion} onClick={c.agregar}>Agregar carrera y especialidad</button>
      <div style={{ display: 'grid', gap: 8 }}>
        {c.lista.map(f => {
          const clave = claveFormacion(f)
          return <div key={clave} style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', padding: 10, border: '1px solid var(--marfil-osc)', borderRadius: 10 }}>
            <label style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}><input type="radio" style={{ width: 16, height: 16, minHeight: 16, margin: 0, flexShrink: 0 }} name="especialidad-principal" checked={c.principal === clave} onChange={() => c.setPrincipal(clave)} />{f.profesion} · {f.especialidad}</label>
            {c.principal === clave ? <span className="status-pill status-active">Principal</span> : <button type="button" className="mini-btn danger" onClick={() => c.quitar(clave)} aria-label={`Quitar ${f.profesion}: ${f.especialidad}`}>Quitar</button>}
          </div>
        })}
      </div>
      <button type="submit" className="btn btn-primary btn-auto" style={{ marginTop: 14 }} disabled={!c.lista.length}>{c.guardando ? 'Guardando…' : 'Guardar especialidades'}</button>
    </fieldset>
    {c.mensaje && <p role="status" className="web-sub" style={{ fontSize: 12, marginTop: 12 }}>{c.mensaje}</p>}
  </form>
}
