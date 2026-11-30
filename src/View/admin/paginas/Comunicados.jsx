import { useComunicadosController } from '@/Controller/admin/ComunicadosController.js'
import '@/View/css/admin/paginas/Comunicados.css'

export default function Comunicados() {
  const c = useComunicadosController()
  const bloqueado=c.enviando||c.reintentando
  return <div className="comunicados"><div className="admin-eyebrow">COMUNICACIÓN CON PROFESIONALES</div><h1 className="web-h1">Notificaciones a doctores</h1><p className="web-sub">Redacta un aviso y elige quién lo recibirá en su campana de notificaciones.</p>
    {c.aviso&&<div className="banner-ok" role="status">{c.aviso}</div>}{c.error&&<div className="banner-error" role="alert">{c.error}</div>}
    <form className="comunicados-grid" onSubmit={c.enviar}>
      <section className="card-plain"><h2 className="section-title">1. Elige destinatarios</h2>
        <fieldset disabled={bloqueado||c.cargando} style={{border:0,padding:0,margin:0}}><div className="comunicados-filtros">
          <label>Carrera<select value={c.carrera} onChange={e=>c.cambiarCarrera(e.target.value)}><option value="">Todas las carreras</option>{c.carreras.map(v=><option key={v}>{v}</option>)}</select></label>
          <label>Especialidad<select value={c.especialidad} onChange={e=>c.setEspecialidad(e.target.value)}><option value="">Todas las especialidades</option>{c.especialidades.map(v=><option key={v}>{v}</option>)}</select></label>
          <label>Nombre o correo<input placeholder="Buscar doctor…" value={c.nombre} onChange={e=>c.setNombre(e.target.value)}/></label></div>
          <div className="comunicados-acciones"><button type="button" className="mini-btn" onClick={c.seleccionarTodos}>Todos los doctores ({c.doctores.length})</button><button type="button" className="mini-btn" onClick={c.seleccionarFiltrados}>Seleccionar resultados ({c.filtrados.length})</button><button type="button" className="mini-btn" onClick={c.limpiar}>Limpiar selección</button></div>
          <p role="status">{c.seleccion.length} destinatarios seleccionados</p>
          <div className="comunicados-lista">{c.cargando?<p>Cargando doctores…</p>:!c.filtrados.length?<p>No hay doctores con estos filtros.</p>:c.filtrados.map(d=><label className="comunicados-doctor" key={d.id}><input type="checkbox" checked={c.seleccion.includes(d.id)} onChange={()=>c.alternar(d.id)}/><span><strong>{d.nombre||'Profesional'}</strong><small>{d.email}</small><small>{d.formaciones.map(f=>`${f.profesion} · ${f.especialidad}`).join(' / ')}</small></span></label>)}</div>
        </fieldset>
      </section>
      <section className="card-plain"><h2 className="section-title">2. Escribe tu notificación</h2><label>Título<input required maxLength={120} value={c.titulo} disabled={bloqueado} onChange={e=>c.setTitulo(e.target.value)} placeholder="Ej. Aviso importante de la plataforma"/></label><label>Mensaje<textarea required rows={7} maxLength={3000} value={c.mensaje} disabled={bloqueado} onChange={e=>c.setMensaje(e.target.value)} placeholder="Escribe el mensaje para los doctores…"/></label><p className="rank-meta">{c.mensaje.length}/3000 caracteres</p><div className="comunicados-preview"><strong>{c.titulo||'Título de la notificación'}</strong><p>{c.mensaje||'Aquí aparecerá tu mensaje.'}</p></div><p>Se enviará a <strong>{c.seleccion.length} doctores</strong>. Cambiar los filtros conserva la selección; usa «Limpiar selección» para empezar de nuevo.</p><button type="submit" className="btn btn-primary" disabled={c.enviando||c.cargando||!c.seleccion.length}>{c.enviando?'Enviando…':c.reintentando?'Reintentar envío':`Enviar notificación (${c.seleccion.length})`}</button></section>
    </form></div>
}
