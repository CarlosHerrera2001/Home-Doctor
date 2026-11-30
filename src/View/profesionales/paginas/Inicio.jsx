import { useInicioController } from '@/Controller/profesionales/InicioController.js'

import { Search, ArrowUpRight } from '@/View/compartido/componentes/Icons.jsx'
import { Link } from 'react-router-dom'

import TarjetaDoctor from '@/View/profesionales/componentes/TarjetaDoctor.jsx'
import FiltrosCarreraEspecialidad from '@/View/compartido/componentes/FiltrosCarreraEspecialidad.jsx'

export default function Inicio() {
  const { carrera, setCarrera, opcionesCarrera, opcionesEspecialidad, especialidad, setEspecialidad, busqueda, setBusqueda, esDoctor, cargando, destacados, primerNombre, saludo } = useInicioController()

  return (
    <div>
      <div className="admin-eyebrow">
        PORTAL DEL PACIENTE
        <span className="vivo"><span className="punto" /> Activo</span>
      </div>
      <h1 className="web-h1">{saludo}{primerNombre ? `, ${primerNombre}` : ''}</h1>
      <p className="web-sub">
        {esDoctor
          ? 'Encuentre a otro especialista para una interconsulta. Todas las consultas son 100% virtuales.'
          : '¿Con quién le gustaría hablar hoy? Todas las consultas son 100% virtuales.'}
      </p>

      <div className="patient-search-card">
        <div className="patient-search-heading"><Search size={22} aria-hidden="true" /><div><strong>Encuentra a quien te escuche</strong><p>Busca un profesional para tu próxima consulta.</p></div></div>
        <input
          type="text"
          aria-label="Buscar profesionales por nombre o especialidad"
          placeholder="Nombre o especialidad…"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          style={{ margin: 0 }}
        />
      </div>

      <FiltrosCarreraEspecialidad carrera={carrera} setCarrera={setCarrera} opcionesCarrera={opcionesCarrera}
        especialidad={especialidad === 'General' ? '' : especialidad} setEspecialidad={valor => setEspecialidad(valor || 'General')}
        opcionesEspecialidad={opcionesEspecialidad} />

      <div className="patient-results-heading"><h2 className="section-title">Profesionales destacados{especialidad !== 'General' ? ` en ${especialidad}` : ''}</h2><Link to={esDoctor ? '/doctor/buscar' : '/paciente/buscar'}>Ver todos <ArrowUpRight size={16} aria-hidden="true" /></Link></div>
      {cargando && <p className="web-sub">Cargando…</p>}
      {!cargando && destacados.length === 0 && <p className="web-sub">No hay profesionales que coincidan con la búsqueda.</p>}
      <div className="web-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        {destacados.map((doctor) => (
          <TarjetaDoctor key={doctor.id} doctor={doctor} columna />
        ))}
      </div>
    </div>
  )
}
