import { useBuscarController, MODALIDADES, CALIFICACIONES, ORDENES } from '@/Controller/profesionales/BuscarController.js'
import { Search, Settings, Users, ArrowRight } from '@/View/compartido/componentes/Icons.jsx'
import TarjetaDoctor from '@/View/profesionales/componentes/TarjetaDoctor.jsx'
import FiltrosCarreraEspecialidad from '@/View/compartido/componentes/FiltrosCarreraEspecialidad.jsx'
import '@/View/css/profesionales/paginas/BuscarDirectorio.css'

export default function Buscar() {
  const c = useBuscarController()
  const limpiar = c.limpiarFiltros
  return (
    <div className="buscar-directorio">
      <header className="buscar-directorio-cabecera"><div><span>DIRECTORIO DE SALUD</span><h1>Encuentra a tu próximo especialista</h1></div><div className="buscar-directorio-sello"><Users size={18} /><span>Atención 100 % virtual</span></div></header>

      <section className="buscar-filtros" aria-label="Filtros de búsqueda de doctores">
        <div className="buscar-filtros-principales">
          <div className="buscar-nombre"><label htmlFor="buscar-nombre">Nombre, carrera o especialidad</label><div><Search size={17} /><input id="buscar-nombre" type="search" value={c.texto} placeholder="¿A quién estás buscando?" onChange={e => c.setTexto(e.target.value)} /></div></div>
          <FiltrosCarreraEspecialidad carrera={c.carrera} setCarrera={c.setCarrera} opcionesCarrera={c.opcionesCarrera}
            especialidad={c.especialidad === 'Todas' ? '' : c.especialidad} setEspecialidad={v => c.setEspecialidad(v || 'Todas')} opcionesEspecialidad={c.opcionesEspecialidad} />
        </div>
        <details className="buscar-filtros-adicionales">
          <summary><Settings size={15} /> Más filtros <span>Modalidad, precio y calificación</span></summary>
          <div className="buscar-filtros-secundarios">
            <div><label htmlFor="buscar-modalidad">Tipo de consulta</label><select id="buscar-modalidad" value={c.modalidad} onChange={e => c.setModalidad(e.target.value)}>{MODALIDADES.map(m => <option key={m.clave}>{m.clave}</option>)}</select></div>
            <div><label htmlFor="buscar-calificacion">Calificación mínima</label><select id="buscar-calificacion" value={c.calificacionMinima} onChange={e => c.setCalificacionMinima(Number(e.target.value))}>{CALIFICACIONES.map(o => <option key={o.minimo} value={o.minimo}>{o.etiqueta}</option>)}</select></div>
            <div className="buscar-precio"><label htmlFor="buscar-precio">Hasta Bs {c.precioMax} por consulta</label><input id="buscar-precio" type="range" min="50" max="500" value={c.precioMax} onChange={e => c.setPrecioMax(Number(e.target.value))} /><span>Bs 50 — Bs 500</span></div>
            <label className="buscar-disponible"><input type="checkbox" checked={c.soloEnLinea} onChange={e => c.setSoloEnLinea(e.target.checked)} /><span>Solo en línea ahora</span></label>
          </div>
        </details>
      </section>

      <div className="buscar-resultados-barra"><h2>{c.cargando ? 'Buscando profesionales…' : `${c.resultados.length} profesional${c.resultados.length === 1 ? '' : 'es'}`}</h2><button type="button" onClick={limpiar}>Limpiar filtros</button><div><label htmlFor="buscar-orden">Ordenar por</label><select id="buscar-orden" value={c.orden} onChange={e => c.setOrden(e.target.value)}>{ORDENES.map(o => <option key={o.clave} value={o.clave}>{o.etiqueta}</option>)}</select></div></div>

      <section className="buscar-resultados-scroll" aria-label="Profesionales encontrados" tabIndex={0} aria-busy={c.cargando}>
        {c.cargando ? <div className="buscar-vacio" role="status"><Search size={32} /><h3>Buscando profesionales</h3><p>Estamos cargando el directorio.</p></div> : c.resultados.length === 0 ? <div className="buscar-vacio" role="status"><div><Search size={30} /></div><h3>No encontramos coincidencias</h3><p>Prueba otra carrera o especialidad, o cambia los filtros para ampliar tu búsqueda.</p><button type="button" onClick={limpiar}>Ver todos los profesionales <ArrowRight size={16} /></button></div> : <div className="buscar-tarjetas-grid">{c.resultados.map(doctor => <TarjetaDoctor key={doctor.id} doctor={doctor} columna />)}</div>}
      </section>
    </div>
  )
}
