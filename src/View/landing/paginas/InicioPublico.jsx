import { useInicioPublicoController, ICONOS_POR_PALABRA, PASOS, BENEFICIOS } from '@/Controller/landing/InicioPublicoController.js'
import { Link } from "react-router-dom"
import { ArrowUpRight, ClipboardList, Stethoscope, MessagesSquare } from "@/View/compartido/componentes/Icons.jsx"
import Logo from '@/View/compartido/componentes/Logo.jsx'
import MapacheSaludando from '@/View/compartido/componentes/MapacheSaludando.jsx'

import InicioCarrusel from '@/View/compartido/componentes/InicioCarrusel.jsx'
import '@/View/css/landing/paginas/InicioPublico.css'

// Solo decorativo: un ícono aproximado según palabras clave del nombre de la especialidad.

function iconoEspecialidad(nombre = '') {
  const Icono = ICONOS_POR_PALABRA.find(([regex]) => regex.test(nombre))?.[1] ?? Stethoscope
  return <Icono size={25} strokeWidth={1.7} aria-hidden="true" />
}

export default function InicioPublico() {
  const { tipos, tiposVisibles, mostrarTodas, setMostrarTodas, motionRef, solicitudEnviada } = useInicioPublicoController()

  return (
    <div className="landing landing--fullscreen" ref={motionRef}>
      {solicitudEnviada && (
        <div style={{ background: 'var(--esmeralda)', color: 'var(--em-fg-ffffff)', textAlign: 'center', padding: '12px 20px', fontSize: 13.5 }}>
          Tu solicitud de registro fue enviada. El equipo de Home Doctor la revisará y te avisaremos cuando tu cuenta esté activa.
        </div>
      )}
      <header className="landing-nav">
        <div className="landing-logo">
          <Logo color="var(--admin-accent)" />
          <span>Home Doctor</span>
        </div>
        <nav className="landing-nav-links" aria-label="Navegación principal">
          <a href="#como-funciona">Cómo funciona</a>
          <a href="#especialidades">Especialidades</a>
          <Link to="/acceso">Iniciar sesión</Link>
        </nav>
      </header>

      <div className="landing-hero-full">
        <InicioCarrusel pantallaCompleta />
      </div>

      <section className="landing-accesos" aria-label="Accesos rápidos">
        <div className="landing-accesos-inner">
          <div className="landing-accesos-heading" data-motion-item><span>Home Doctor contigo</span><h2>¿Cómo te acompañamos hoy?</h2></div>
          <div className="landing-accesos-grid">
            {[
              { titulo: 'Busco un especialista', texto: 'Crea tu cuenta y encuentra un profesional para tu consulta.', ruta: '/registro/paciente', Icono: Stethoscope },
              { titulo: 'Ya tengo una cuenta', texto: 'Retoma tus mensajes y revisa tus próximas consultas.', ruta: '/acceso', Icono: MessagesSquare },
              { titulo: 'Soy profesional', texto: 'Conoce cómo formar parte de la red de Home Doctor.', ruta: '/registro/profesional', Icono: ClipboardList },
            ].map((acceso, i) => <Link to={acceso.ruta} className="landing-acceso" key={acceso.ruta} data-motion-item style={{ '--motion-delay': `${i * 75}ms` }}>
              <span className="landing-acceso-icon"><acceso.Icono size={25} /></span>
              <span className="landing-acceso-copy"><strong>{acceso.titulo}</strong><span>{acceso.texto}</span></span>
              <ArrowUpRight size={19} aria-hidden="true" />
            </Link>)}
          </div>
        </div>
      </section>

      <section className="landing-section" id="como-funciona">
        <div data-motion-item style={{ textAlign: 'center' }}>
          <div className="landing-section-tag">Paso a paso</div>
          <h2 className="section-title" style={{ marginTop: 0 }}>Menos vueltas. Más cuidado.</h2>
          <p className="landing-section-sub">De la primera búsqueda a tu consulta, a tu ritmo.</p>
        </div>
        <div className="landing-pasos">
          {PASOS.map((paso, i) => (
            <div className="card-plain landing-paso" data-motion-item style={{ '--motion-delay': `${i * 85}ms` }} key={paso.titulo}>
              <div className="landing-paso-numero">{String(i + 1).padStart(2, '0')}</div>
              <div className="landing-paso-icono"><paso.icono size={25} strokeWidth={1.7} aria-hidden="true" /></div>
              <div style={{ fontWeight: 600, fontSize: 15, margin: '12px 0 6px' }}>{paso.titulo}</div>
              <div style={{ fontSize: 13, color: 'var(--gris)' }}>{paso.texto}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="landing-section" id="especialidades">
        <div data-motion-item style={{ textAlign: 'center' }}>
          <div className="landing-section-tag">Cuerpo médico</div>
          <h2 className="section-title" style={{ marginTop: 0 }}>Especialidades disponibles</h2>
          <p className="landing-section-sub">Explora las especialidades y áreas de atención de nuestro catálogo.</p>
        </div>
        {tipos.length === 0 ? (
          <p style={{ textAlign: 'center', color: 'var(--gris)', fontSize: 13, marginTop: 24 }}>Muy pronto vamos a sumar especialidades.</p>
        ) : (
          <div className="landing-especialidades">
            {tiposVisibles.map((t, i) => (
              <Link to="/acceso" className="landing-especialidad" data-motion-item style={{ '--motion-delay': `${(i % 4) * 70}ms` }} key={t.id}>
                <div className="landing-especialidad-icono">{iconoEspecialidad(t.nombre)}</div>
                <div className="landing-especialidad-nombre">{t.nombre}</div>
                <div className="landing-especialidad-desc">{t.profesion} · {t.nombre}</div>
                <div className="landing-especialidad-link">Explorar especialistas <ArrowUpRight size={16} aria-hidden="true" /></div>
              </Link>
            ))}
          </div>
        )}
        {tipos.length > 8 && <div style={{ textAlign: 'center', marginTop: 24 }}>
          <button type="button" className="btn btn-outline btn-auto" aria-expanded={mostrarTodas} onClick={() => setMostrarTodas(v => !v)}>
            {mostrarTodas ? 'Ver menos especialidades' : `Ver las ${tipos.length} especialidades y áreas`}
          </button>
        </div>}
      </section>

      <section className="landing-section" id="beneficios">
        <div data-motion-item style={{ textAlign: 'center' }}>
          <div className="landing-section-tag">Beneficios</div>
          <h2 className="section-title" style={{ marginTop: 0 }}>¿Por qué atenderte en Home Doctor?</h2>
        </div>
        <div className="landing-beneficios">
          {BENEFICIOS.map((b, i) => (
            <div className="landing-beneficio" data-motion-item style={{ '--motion-delay': `${i * 85}ms` }} key={b.titulo}>
              <div className="landing-beneficio-icono"><b.icono size={25} strokeWidth={1.7} aria-hidden="true" /></div>
              <div style={{ fontWeight: 600, fontSize: 14 }}>{b.titulo}</div>
              <div style={{ fontSize: 12.5, color: 'var(--gris)', marginTop: 4 }}>{b.texto}</div>
            </div>
          ))}
        </div>
      </section>

      <div className="landing-cta landing-cta-con-mascota" data-motion-item>
        <div className="landing-cta-copy">
          <h2>Haz espacio para tu bienestar.</h2>
          <p>Regístrate gratis, busca a tu profesional de preferencia y paga de forma directa por QR.</p>
          <div className="landing-hero-botones" data-motion-item style={{ '--motion-delay': '220ms' }}>
            <Link to="/registro/paciente" className="btn btn-gold btn-auto">Registrarme gratis</Link>
            <a href="#como-funciona" className="btn btn-outline btn-auto landing-btn-outline" style={{ borderColor: 'var(--em-border-ffffff)', color: 'var(--em-fg-ffffff)' }}>Conocer cómo funciona</a>
          </div>
        </div>
        <MapacheSaludando />
      </div>

      <footer className="landing-footer">
        <div className="landing-footer-inner">
          <div>
            <div className="landing-footer-logo">
              <Logo color="var(--admin-accent)" />
              <span>Home Doctor</span>
            </div>
            <p className="landing-footer-desc">Plataforma de telemedicina 100% virtual: conectamos pacientes con profesionales de la salud verificados.</p>
          </div>
          <div>
            <div className="landing-footer-titulo">Navegación</div>
            <div className="landing-footer-links">
              <a href="#como-funciona">Cómo funciona</a>
              <a href="#especialidades">Especialidades</a>
              <a href="#beneficios">Beneficios</a>
            </div>
          </div>
          <div>
            <div className="landing-footer-titulo">Cuenta</div>
            <div className="landing-footer-links">
              <Link to="/acceso">Iniciar sesión</Link>
              <Link to="/registro">Crear una cuenta</Link>
            </div>
          </div>
        </div>
        <div className="landing-footer-bottom">© {new Date().getFullYear()} Home Doctor — plataforma de telemedicina 100% virtual.</div>
      </footer>
    </div>
  )
}
