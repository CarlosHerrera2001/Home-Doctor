import { especialidadesProfesional } from '@/Model/profesionales/utils/especialidades.js'
import { useTarjetaDoctorController } from "@/Controller/profesionales/components/TarjetaDoctorController.js"
import Icono from '@/View/compartido/componentes/Icono.jsx'
import { Link } from "react-router-dom"

import Estrellas from '@/View/compartido/componentes/Estrellas.jsx'

// Tarjeta de un doctor. Tocar la tarjeta, su foto o su nombre abre su perfil completo.
export default function TarjetaDoctor({ doctor, columna = false }) {
  const { navigate, alternar, favorito, modalidadesActivas, rutaPerfil, noPropagar } = useTarjetaDoctorController({ doctor, columna })

  return (
    <div
      className="doc-card"
      style={columna ? { flexDirection: 'column' } : undefined}
      onClick={() => navigate(rutaPerfil)}
    >
      {doctor.destacado && <div className="rank-badge">TOP {doctor.destacado}</div>}
      <button type="button" aria-label={favorito ? 'Quitar de favoritos' : 'Guardar en favoritos'} aria-pressed={favorito}
        className={`fav-heart${favorito ? ' on' : ''}`}
        onClick={(e) => {
          e.stopPropagation()
          alternar(doctor.id)
        }}
      >
        <Icono nombre="heart" size={21} fill={favorito ? 'currentColor' : 'none'} />
      </button>
      <Link to={rutaPerfil} onClick={noPropagar} className="doc-link" aria-label={`Ver perfil de ${doctor.nombre}`} style={{ display: 'contents' }}>
        {doctor.fotoUrl ? (
          <img
            className="avatar"
            src={doctor.fotoUrl}
            alt={doctor.nombre}
            style={columna ? { width: '100%', height: 130, marginTop: 20 } : undefined}
          />
        ) : (
          <div className="avatar avatar-vacia">{(doctor.nombre?.[0] || '?').toUpperCase()}</div>
        )}
      </Link>
      <div className="doc-card-datos">
        <div className="doc-name">
          <Link to={rutaPerfil} onClick={noPropagar} className="doc-link">{doctor.nombre}</Link> <span className="seal">✓</span>
        </div>
        <div className="doc-spec">{especialidadesProfesional(doctor).join(' · ')}</div>
        <Estrellas valor={doctor.calificacionPromedio} />
        <div className="doc-meta">Bs {doctor.costoConsulta} · {modalidadesActivas.join(' · ') || 'Sin modalidades activas'}</div>
        <div className={`doc-status ${doctor.disponibleAhora ? 'is-on' : 'is-off'}`}>
          ● {doctor.disponibleAhora ? 'En línea' : 'Desconectado'}
        </div>
      </div>
      <div className="doc-card-pie"><Link to={rutaPerfil} onClick={noPropagar} className="btn">Ver perfil</Link></div>
    </div>
  )
}
