import { useMiPerfilController } from '@/Controller/perfil/paciente/MiPerfilController.js'
import { Link } from 'react-router-dom'
import { CalendarDays, User, Phone, Home, HeartPulse, BarChart3, ArrowRight, Settings, ClipboardList } from '@/View/compartido/componentes/Icons.jsx'
import CambiarFotoPerfil from '@/View/perfil/componentes/CambiarFotoPerfil.jsx'
import MapacheSaludando from '@/View/compartido/componentes/MapacheSaludando.jsx'
import '@/View/css/perfil/paginas/paciente/MiPerfil.css'

function DatoPerfil({ icono: Icono, etiqueta, valor }) {
  return <div className="perfil-dato"><span className="perfil-dato-icono"><Icono size={20} /></span><div><dt>{etiqueta}</dt><dd>{valor || 'Sin completar'}</dd></div></div>
}

export default function MiPerfil() {
  const { datos, edad, nombre, camposCompletos, totalCampos } = useMiPerfilController()
  if (!datos) return <p className="web-sub">Cargando…</p>
  return (
    <div className="mi-perfil-diseno">
      <header className="perfil-portada">
        <div className="perfil-portada-superior"><span><HeartPulse size={15} /> MI ESPACIO DE SALUD</span><span className="perfil-estado"><i />{datos.estado === 'activo' ? 'Cuenta activa' : 'Mi perfil'}</span></div>
        <div className="perfil-identidad">
          <CambiarFotoPerfil compacto />
          <div className="perfil-nombre"><span>PACIENTE</span><h1>{nombre}</h1><p>{datos.email || 'Tu información personal, en un solo lugar.'}</p></div>
          <Link to="/paciente/configuracion?seccion=datos" className="perfil-editar"><Settings size={16} /> Editar mis datos</Link>
        </div>
      </header>

      <div className="perfil-contenido">
        <div className="perfil-informacion">
          <section className="perfil-tarjeta">
            <div className="perfil-seccion-titulo"><span className="perfil-seccion-icono"><HeartPulse size={19} /></span><div><h2>Mi información personal</h2><p>Datos de referencia para tus consultas.</p></div><span className="perfil-mini-etiqueta">MI PERFIL</span></div>
            <dl className="perfil-datos-grid">
              <DatoPerfil icono={CalendarDays} etiqueta="Edad" valor={edad != null ? `${edad} años` : null} />
              <DatoPerfil icono={User} etiqueta="Sexo" valor={datos.sexo} />
              <DatoPerfil icono={BarChart3} etiqueta="Estatura aproximada" valor={datos.estatura} />
              <DatoPerfil icono={HeartPulse} etiqueta="Peso aproximado" valor={datos.peso} />
            </dl>
          </section>
          <section className="perfil-tarjeta">
            <div className="perfil-seccion-titulo"><span className="perfil-seccion-icono"><Phone size={19} /></span><div><h2>Contacto y ubicación</h2><p>Para mantener tu información actualizada.</p></div></div>
            <dl className="perfil-datos-grid"><DatoPerfil icono={Phone} etiqueta="Celular" valor={datos.telefono} /><DatoPerfil icono={Home} etiqueta="Lugar donde vivo" valor={datos.lugar} /></dl>
          </section>
        </div>

        <aside className="perfil-acompanamiento">
          <div className="perfil-acompanamiento-cabecera"><span>TU PERFIL, AL DÍA</span><ClipboardList size={18} /></div>
          <MapacheSaludando className="perfil-acompanamiento-mascota" />
          <h2>Conocerte nos ayuda<br />a cuidarte mejor.</h2>
          <p>Revisa tus datos antes de una consulta y actualízalos cuando cambien.</p>
          <div className="perfil-datos-estado"><div><span>Datos completados</span><strong>{camposCompletos} de {totalCampos}</strong></div><progress value={camposCompletos} max={totalCampos} aria-label="Datos del perfil completados" /></div>
          <Link to="/paciente/configuracion?seccion=datos">Actualizar mi información <ArrowRight size={16} /></Link>
        </aside>
      </div>
      <div className="perfil-nota"><ClipboardList size={16} /><span>Tu próxima atención, en un solo lugar.</span><Link to="/paciente/consultas">Ir a mis consultas <ArrowRight size={15} /></Link></div>
    </div>
  )
}
