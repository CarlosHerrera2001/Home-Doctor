import { useAccesoController } from "@/Controller/auth/AccesoController.js"
import Logo from '@/View/compartido/componentes/Logo.jsx'

import { Link } from "react-router-dom"

import CampoContrasena from '@/View/compartido/componentes/CampoContrasena.jsx'
import InicioCarrusel from '@/View/compartido/componentes/InicioCarrusel.jsx'
import '@/View/css/auth/paginas/Acceso.css'
import '@/View/css/auth/paginas/AccesoVentana.css'

export default function Acceso() {
  const { correo, setCorreo, contrasena, setContrasena, error, enviando, handleSubmit } = useAccesoController()

  return (
    <div className="acceso-fondo">
      <div className="acceso-tarjeta">
        <div className="acceso-panel">
          <div className="acceso-panel-top">
            <div className="acceso-panel-logo">
              <div className="mark" aria-hidden="true"><Logo size={34} /></div>
              <div>
                <div className="word">Home Doctor</div>
                <div className="sub">Salud digital</div>
              </div>
            </div>
            <div className="acceso-panel-pill">Acceso a tu cuenta</div>
          </div>

          <div className="acceso-panel-tag">Personas que cuidan de personas</div>
          <h1>Qué bueno tenerte por aquí.</h1>
          <p>Habla con un profesional de la salud, resuelve tus dudas y cuídate desde donde estés.</p>

          <figure className="acceso-foto"><InicioCarrusel soloFotos /><figcaption>Tu próxima consulta, desde un lugar cómodo para ti.</figcaption></figure>

          <ul className="acceso-panel-badges" aria-label="Cómo te atendemos">
            <li className="acceso-panel-badge">Profesionales verificados</li>
            <li className="acceso-panel-badge">Chat, llamada o videollamada</li>
            <li className="acceso-panel-badge">Pago directo por QR</li>
          </ul>
        </div>

        <div className="acceso-formulario">
          <div className="acceso-card">
            <div className="acceso-marca">
              <Logo size={46} />
              <div className="acceso-nombre">Home Doctor</div>
              <div className="acceso-slogan">Bienvenido de nuevo — ingresa a tu cuenta</div>
            </div>

            <form onSubmit={handleSubmit}>
              <label className="campo-label" htmlFor="correo">Correo electrónico</label>
              <input
                id="correo"
                type="text"
                placeholder="tu@correo.com"
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                autoComplete="email"
              />

              <label className="campo-label" htmlFor="contrasena">Contraseña</label>
              <CampoContrasena
                id="contrasena"
                placeholder="••••••••"
                value={contrasena}
                onChange={(e) => setContrasena(e.target.value)}
                autoComplete="current-password"
              />

              {error && <div className="acceso-error">{error}</div>}

              <button type="submit" className="btn btn-primary" disabled={enviando}>
                {enviando ? 'Ingresando…' : 'Iniciar sesión →'}
              </button>
            </form>

            <div className="acceso-divisor">¿Aún no tiene cuenta?</div>
            <div className="acceso-crear-cuenta">
              <p>Regístrate gratis como paciente o como profesional de la salud.</p>
            </div>
            <Link to="/registro" className="btn btn-outline" style={{ marginTop: 10 }}>Crear mi cuenta</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
