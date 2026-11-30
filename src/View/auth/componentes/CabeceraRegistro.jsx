import { Link } from 'react-router-dom'
import MapacheSaludando from '@/View/compartido/componentes/MapacheSaludando.jsx'

export default function CabeceraRegistro({ profesional = false }) {
  return <header className="registro-presentacion">
    <div><Link to="/" className="registro-volver">← Volver al inicio</Link>
      <span className="registro-insignia">HOME DOCTOR · SALUD DIGITAL</span>
      <h1>{profesional ? 'Tu vocación, más cerca de las personas.' : 'Tu bienestar empieza aquí.'}</h1>
      <p>{profesional ? 'Crea tu perfil profesional y prepara tu espacio de atención virtual.' : 'Crea tu cuenta y encuentra profesionales para cuidarte desde donde estés.'}</p>
      <div className="registro-etapas"><span>01 · Tu acceso</span><span>02 · Tus datos</span><span>03 · Tu perfil</span></div>
    </div>
    <MapacheSaludando className="registro-presentacion-mascota" />
  </header>
}
