import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, HeartPulse, Stethoscope, Search, CalendarDays, MessagesSquare, ShieldCheck, ClipboardCheck } from '@/View/compartido/componentes/Icons.jsx'
import Logo from '@/View/compartido/componentes/Logo.jsx'
import MapacheSaludando from '@/View/compartido/componentes/MapacheSaludando.jsx'
import '@/View/css/auth/paginas/RegistroBienvenida.css'

export default function Registro() {
  return (
    <div className="registro-bienvenida">
      <header className="registro-bienvenida-nav">
        <Link to="/" className="registro-bienvenida-marca"><Logo size={46} /><span>Home Doctor<small>Tu salud, más cerca</small></span></Link>
        <Link to="/acceso" className="registro-bienvenida-acceso">¿Ya tienes cuenta? <strong>Inicia sesión <ArrowRight size={16} /></strong></Link>
      </header>

      <main className="registro-eleccion">
        <section className="registro-eleccion-presentacion" aria-labelledby="registro-bienvenida-titulo">
          <div className="registro-eleccion-etiqueta"><span /> UN ESPACIO PARA CUIDARNOS</div>
          <h1 id="registro-bienvenida-titulo">El primer paso<br />para estar <em>más cerca.</em></h1>
          <p>Ya sea que busques atención o quieras acompañar a tus pacientes, aquí empieza tu espacio de salud.</p>
          <div className="registro-eleccion-mascota"><MapacheSaludando /><span>¡Bienvenido al escuadrón!</span></div>
          <div className="registro-eleccion-sello"><ShieldCheck size={21} /><div><strong>Personas que cuidan de personas</strong><span>Atención virtual con profesionales verificados.</span></div></div>
        </section>

        <section className="registro-eleccion-opciones" aria-labelledby="registro-elige-titulo">
          <div className="registro-eleccion-pasos" aria-label="Paso 1 de 3: elige tu perfil">
            <span className="actual"><b>1</b> Elige tu perfil</span><i /><span><b>2</b> Tus datos</span><i /><span><b>3</b> Tu cuenta</span>
          </div>
          <div className="registro-eleccion-cabecera"><span>EMPECEMOS POR TI</span><h2 id="registro-elige-titulo">¿Cómo quieres registrarte?</h2><p>Elige la opción que mejor te representa.</p></div>

          <Link to="/registro/paciente" className="registro-rol registro-rol-paciente">
            <div className="registro-rol-icono"><HeartPulse size={29} /></div>
            <div className="registro-rol-contenido"><span className="registro-rol-etiqueta">QUIERO CUIDARME</span><h3>Soy paciente</h3><p>Encuentra a tu profesional y recibe atención desde donde estés.</p><ul><li><Search size={15} />Busca por especialidad</li><li><CalendarDays size={15} />Solicita tu consulta</li><li><MessagesSquare size={15} />Conversa a distancia</li></ul><span className="registro-rol-continuar">Crear mi cuenta de paciente <ArrowRight size={18} /></span></div>
          </Link>

          <Link to="/registro/profesional" className="registro-rol registro-rol-profesional">
            <div className="registro-rol-icono"><Stethoscope size={29} /></div>
            <div className="registro-rol-contenido"><span className="registro-rol-etiqueta">QUIERO BRINDAR ATENCIÓN</span><h3>Soy profesional de la salud</h3><p>Comparte tu experiencia y conecta con pacientes en un solo lugar.</p><ul><li><ClipboardCheck size={15} />Presenta tus acreditaciones</li><li><CalendarDays size={15} />Organiza tu agenda</li><li><MessagesSquare size={15} />Atiende de forma virtual</li></ul><span className="registro-rol-continuar">Comenzar mi registro profesional <ArrowRight size={18} /></span></div>
          </Link>

          <Link to="/registro/laboratorio" className="registro-rol registro-rol-profesional"><div className="registro-rol-icono"><Search size={29}/></div><div className="registro-rol-contenido"><span className="registro-rol-etiqueta">ANÁLISIS CLÍNICOS</span><h3>Soy un laboratorio</h3><p>Publica tus análisis, precios y ubicación, y recibe consultas de los pacientes.</p><span className="registro-rol-continuar">Registrar mi laboratorio <ArrowRight size={18}/></span></div></Link>
          <p className="registro-eleccion-nota"><ShieldCheck size={17} /> Los perfiles profesionales se revisan antes de su activación.</p>
        </section>
      </main>
      <footer className="registro-bienvenida-pie"><Link to="/"><ArrowLeft size={15} /> Volver al inicio</Link><span>Chat · Llamada · Videollamada</span></footer>
    </div>
  )
}
