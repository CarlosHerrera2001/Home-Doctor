import { useCambiarContrasenaController } from "@/Controller/perfil/components/CambiarContrasenaController.js"

import CampoContrasena from '@/View/compartido/componentes/CampoContrasena.jsx'
import { AYUDA_CONTRASENA } from "@/Model/compartido/utils/validacion.js"

// Cambio de contraseña para cualquier cuenta (paciente, doctor o admin): primero pide la contraseña
// actual y la verifica con Firebase; solo si es correcta se guarda la nueva.
export default function CambiarContrasena({ mostrarCorreo = false, textoBoton = 'Guardar contraseña' }) {
  const { usuario, actual, setActual, nueva, setNueva, confirmar, setConfirmar, mensaje, guardando, guardar } = useCambiarContrasenaController({ mostrarCorreo, textoBoton })

  return (
    <form className="card-plain" onSubmit={guardar}>
      <h2 className="section-title">Contraseña</h2>
      {mostrarCorreo && (
        <>
          <label className="campo-label">Correo</label>
          <input type="text" value={usuario?.email ?? ''} readOnly style={{ opacity: 0.7 }} />
        </>
      )}
      <label className="campo-label" htmlFor="contrasena-actual">Contraseña actual</label>
      <CampoContrasena
        id="contrasena-actual"
        autoComplete="current-password"
        placeholder="Tu contraseña de ahora"
        value={actual}
        onChange={(e) => setActual(e.target.value)}
      />
      <label className="campo-label" htmlFor="contrasena-nueva">Nueva contraseña</label>
      <CampoContrasena id="contrasena-nueva" autoComplete="new-password" value={nueva} onChange={(e) => setNueva(e.target.value)} />
      <div style={{ fontSize: 10.5, color: 'var(--gris)', marginTop: 4 }}>{AYUDA_CONTRASENA}</div>
      <label className="campo-label" htmlFor="contrasena-confirmar">Confirmar nueva contraseña</label>
      <CampoContrasena
        id="contrasena-confirmar"
        autoComplete="new-password"
        placeholder="Repita la contraseña"
        value={confirmar}
        onChange={(e) => setConfirmar(e.target.value)}
      />
      {mensaje && (
        <div role="status" style={{ fontSize: 12, marginTop: 8, color: mensaje.tipo === 'ok' ? 'var(--esmeralda)' : 'var(--alerta)' }}>
          {mensaje.texto}
        </div>
      )}
      <button type="submit" className="btn btn-primary btn-auto" style={{ marginTop: 10 }} disabled={guardando}>
        {guardando ? 'Guardando…' : textoBoton}
      </button>
    </form>
  )
}
