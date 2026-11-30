import '@/View/css/admin/paginas/Categorias.css'
import VentanaModal from '@/View/compartido/componentes/VentanaModal.jsx'
import FiltrosCarreraEspecialidad from '@/View/compartido/componentes/FiltrosCarreraEspecialidad.jsx'
import { useCategoriasController, iconoCategoria } from "@/Controller/admin/CategoriasController.js"

import { Tags, Stethoscope, Star } from "@/View/compartido/componentes/Icons.jsx"

import { PROFESIONES_BASE } from '@/Model/compartido/utils/profesiones.js'

// Solo decorativo: un ícono aproximado según palabras clave del nombre de la categoría.

export default function Categorias() {
  const { carreraFiltro, setCarreraFiltro, especialidadFiltro, setEspecialidadFiltro, carreraEdicion, setCarreraEdicion, nombreCarrera, setNombreCarrera, errorCarrera, setErrorCarrera, guardarCarrera, profesiones, carrerasExtra, categorias, busqueda, setBusqueda, editando, setEditando, nombreEdicion, setNombreEdicion, profesionEdicion, setProfesionEdicion, aEliminar, setAEliminar, nuevaCarrera, setNuevaCarrera, guardandoCarrera, navigate, agregarCarrera, quitarCarrera, medicosPorCategoria, masSolicitada, filtradas, guardarEdicion, confirmarEliminar } = useCategoriasController()

  return (
    <div className="catalogo-admin">
      <div className="admin-eyebrow">
        CATÁLOGO CLÍNICO
        <span className="vivo"><span className="punto" /> Sincronización en vivo</span>
      </div>
      <h1 className="web-h1" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span>Categorías de especialidad</span>
        <button type="button" className="btn btn-primary btn-auto" onClick={() => navigate('/admin/categorias/nueva')}>
          + Nueva categoría
        </button>
      </h1>
      <p className="web-sub">Especialidades disponibles para búsqueda de pacientes y registro de doctores.</p>

      <div className="admin-metric-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 16 }}>
        <div className="admin-metric-card">
          <div className="icono"><Tags size={16} strokeWidth={2} /></div>
          <div className="overline">Total categorías</div>
          <div className="numero">{categorias.length}</div>
          <div className="caption">Registradas en el catálogo</div>
        </div>
        <div className="admin-metric-card c-azul">
          <div className="icono"><Stethoscope size={16} strokeWidth={2} /></div>
          <div className="overline">Con médicos activos</div>
          <div className="numero">{categorias.filter((c) => (medicosPorCategoria.get(c.nombre) ?? 0) > 0).length}</div>
          <div className="caption">De {categorias.length} categorías</div>
        </div>
        <div className="admin-metric-card c-ambar">
          <div className="icono"><Star size={16} strokeWidth={2} /></div>
          <div className="overline">Especialidad más solicitada</div>
          <div className="numero" style={{ fontSize: 20 }}>{masSolicitada?.nombre ?? '—'}</div>
          <div className="caption">{masSolicitada ? `${masSolicitada.total} médico${masSolicitada.total === 1 ? '' : 's'}` : 'Sin datos todavía'}</div>
        </div>
      </div>

      <div className="catalogo-distribucion">
        <aside className="catalogo-carreras">
          <div className="catalogo-panel-cabecera"><div><span className="catalogo-sobrelinea">ORGANIZA EL CATÁLOGO</span><h2>Carreras</h2></div><span className="catalogo-contador">{profesiones.length}</span></div>
          <p className="catalogo-ayuda">Selecciona una carrera para ver sus especialidades.</p>
          <button type="button" className={`catalogo-carrera-todas ${!carreraFiltro ? 'seleccionada' : ''}`} onClick={() => { setCarreraFiltro(''); setEspecialidadFiltro('') }}>
            <Tags size={18} /> Todas las carreras <span>{categorias.length}</span>
          </button>
          <div className="catalogo-carreras-lista">
            {profesiones.map(nombre => {
              const carrera = carrerasExtra.find(c => c.nombre === nombre)
              const cantidad = categorias.filter(c => c.profesion === nombre).length
              return <div key={nombre} className={`catalogo-carrera ${carreraFiltro === nombre ? 'seleccionada' : ''}`}>
                <button type="button" className="catalogo-carrera-elegir" onClick={() => { setCarreraFiltro(nombre); setEspecialidadFiltro('') }}>
                  <strong>{nombre}</strong><span>{cantidad} especialidad{cantidad === 1 ? '' : 'es'}</span>
                </button>
                <div className="catalogo-carrera-acciones">
                  <button type="button" className="mini-btn" aria-label={`Editar carrera ${nombre}`} onClick={() => { setCarreraEdicion(carrera ?? { nombre }); setNombreCarrera(nombre); setErrorCarrera('') }}>Editar</button>
                  {!PROFESIONES_BASE.includes(nombre) && carrera && <button type="button" className="mini-btn danger" aria-label={`Quitar carrera ${nombre}`} onClick={() => quitarCarrera(carrera)}>×</button>}
                </div>
              </div>
            })}
          </div>
          <form onSubmit={agregarCarrera} className="catalogo-agregar-carrera">
            <label htmlFor="nueva-carrera">Agregar una carrera</label>
            <input id="nueva-carrera" type="text" placeholder="Ej. Farmacéutico" value={nuevaCarrera} onChange={e => setNuevaCarrera(e.target.value)} />
            <button type="submit" className="btn btn-outline" disabled={guardandoCarrera || !nuevaCarrera.trim()}>{guardandoCarrera ? 'Guardando…' : '+ Agregar carrera'}</button>
          </form>
        </aside>
        <section className="catalogo-especialidades" aria-label="Especialidades del catálogo">
          <div className="catalogo-filtros">
            <div className="catalogo-panel-cabecera"><div><span className="catalogo-sobrelinea">EXPLORA Y ADMINISTRA</span><h2>Especialidades</h2></div>
              <button type="button" className="mini-btn" onClick={() => { setCarreraFiltro(''); setEspecialidadFiltro(''); setBusqueda('') }}>Limpiar filtros</button>
            </div>
            <FiltrosCarreraEspecialidad carrera={carreraFiltro} setCarrera={valor => { setCarreraFiltro(valor); setEspecialidadFiltro('') }}
              opcionesCarrera={[{ valor: '', etiqueta: 'Todas las carreras' }, ...profesiones.map(p => ({ valor: p, etiqueta: p }))]}
              especialidad={especialidadFiltro} setEspecialidad={setEspecialidadFiltro}
              opcionesEspecialidad={[{ valor: '', etiqueta: 'Todas las especialidades' }, ...categorias.filter(c => c.profesion === carreraFiltro).map(c => ({ valor: c.nombre, etiqueta: c.nombre }))]} />
            <label className="catalogo-busqueda"><Tags size={17} /><input aria-label="Buscar especialidad" type="search" placeholder="Buscar una especialidad por nombre…" value={busqueda} onChange={e => setBusqueda(e.target.value)} /></label>
          </div>
          <div className="catalogo-resultados"><strong>{carreraFiltro || 'Todas las carreras'}</strong><span>{filtradas.length} resultados</span></div>
          <div className="catalogo-tarjetas">
            {filtradas.length === 0 && <div className="catalogo-vacio"><Tags size={28} /><h3>No encontramos especialidades</h3><p>Prueba otra carrera o cambia los filtros.</p></div>}
            {filtradas.map(c => {
              const Icono = iconoCategoria(c.nombre)
              const total = medicosPorCategoria.get(c.nombre) ?? 0
              return <article className="catalogo-tarjeta" key={c.id}>
                <div className="catalogo-tarjeta-superior"><div className="admin-cat-icon"><Icono size={20} /></div><span className={`status-pill ${total > 0 ? 'status-active' : 'status-pending'}`}>{total} médico{total === 1 ? '' : 's'}</span></div>
                <div className="catalogo-tarjeta-datos"><h3>{c.nombre}</h3><p>{c.profesion ?? 'Sin carrera asignada'}</p></div>
                <div className="catalogo-tarjeta-acciones">
                  <button type="button" className="mini-btn" aria-label={`Editar ${c.nombre}`} onClick={() => { setEditando(c); setNombreEdicion(c.nombre); setProfesionEdicion(c.profesion ?? profesiones[0]) }}>Editar</button>
                  <button type="button" className="mini-btn danger" aria-label={`Eliminar ${c.nombre}`} onClick={() => setAEliminar(c)}>Eliminar</button>
                </div>
              </article>
            })}
          </div>
        </section>
      </div>

      {carreraEdicion && <VentanaModal cerrar={() => !guardandoCarrera && setCarreraEdicion(null)}>
        <div className="modal-tarjeta">
          <h2 className="modal-titulo">Editar carrera</h2>
          <p className="modal-sub">Se actualizará el catálogo y sus especialidades. Los perfiles profesionales existentes conservan sus datos registrados.</p>
          <label className="campo-label" htmlFor="nombre-carrera">Nombre de la carrera</label>
          <input id="nombre-carrera" value={nombreCarrera} onChange={e => setNombreCarrera(e.target.value)} />
          {errorCarrera && <p role="alert">{errorCarrera}</p>}
          <div style={{ display: 'flex', gap: 10, marginTop: 18 }}>
            <button className="btn btn-outline" disabled={guardandoCarrera} onClick={() => setCarreraEdicion(null)}>Cancelar</button>
            <button className="btn btn-primary" disabled={guardandoCarrera} onClick={guardarCarrera}>{guardandoCarrera ? 'Guardando…' : 'Guardar carrera'}</button>
          </div>
        </div>
      </VentanaModal>}
      {editando && (
        <VentanaModal cerrar={() => setEditando(null)}>
          <div className="modal-tarjeta" onClick={(e) => e.stopPropagation()}>
            <div className="modal-titulo">Editar categoría</div>
            <div className="modal-sub">Los doctores ya registrados en esta categoría conservan su especialidad.</div>
            <label className="campo-label">Profesión</label>
            <select value={profesionEdicion} onChange={(e) => setProfesionEdicion(e.target.value)}>
              {profesiones.map((p) => <option key={p}>{p}</option>)}
            </select>
            <label className="campo-label">Nombre de la categoría (especialidad)</label>
            <input type="text" value={nombreEdicion} onChange={(e) => setNombreEdicion(e.target.value)} />
            <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
              <button type="button" className="btn btn-outline" onClick={() => setEditando(null)}>Cancelar</button>
              <button type="button" className="btn btn-primary" onClick={guardarEdicion}>Confirmar</button>
            </div>
          </div>
        </VentanaModal>
      )}

      {aEliminar && (
        <VentanaModal cerrar={() => setAEliminar(null)}>
          <div className="modal-tarjeta" onClick={(e) => e.stopPropagation()}>
            <div className="modal-titulo" style={{ color: 'var(--alerta)' }}>¿Eliminar esta categoría?</div>
            <div className="modal-sub">Está por eliminar "{aEliminar.nombre}".</div>
            <div style={{ background: 'var(--em-bg-f7eceb)', borderLeft: '2px solid var(--alerta)', padding: 12, fontSize: 11.5, lineHeight: 1.6, color: 'var(--em-fg-5c3330)' }}>
              Esta acción no se puede deshacer. Los doctores en esta categoría quedarán sin especialidad asignada
              hasta que se les asigne otra.
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
              <button type="button" className="btn btn-outline" onClick={() => setAEliminar(null)}>Cancelar</button>
              <button type="button" className="btn btn-danger" onClick={confirmarEliminar}>Sí, eliminar</button>
            </div>
          </div>
        </VentanaModal>
      )}
    </div>
  )
}
