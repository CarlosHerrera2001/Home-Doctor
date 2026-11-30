import { useApelacionController, useCuentaRestringidaController } from "@/Controller/auth/components/CuentaRestringidaController.js"

import { esBloqueo } from '@/Model/bloqueos/utils/bloqueos.js'
import { diasRestantes, formatearFecha } from "@/Model/compartido/utils/fechas.js"

// Pantalla que reemplaza al panel cuando la cuenta no está activa: en revisión, rechazada o bloqueada.
// Si está bloqueada, la persona ve el motivo y hasta cuándo, y puede enviar una apelación que el admin
// resuelve desde Denuncias → Apelaciones.

function Apelacion({ usuario, perfil }) {
  const { mensaje, setMensaje, enviando, error, pendiente, ultimaRechazada, enviar } = useApelacionController({ usuario, perfil })

  if (pendiente) {
    return (
      <div className="registro-aviso" style={{ marginTop: 16, textAlign: 'left' }} data-testid="apelacion-pendiente">
        <strong>Tu apelación está en revisión.</strong> Te avisaremos cuando el equipo de Home Doctor responda.
        <p style={{ margin: '8px 0 0', color: 'var(--gris)' }}>Enviada el {formatearFecha(pendiente.fecha)}: “{pendiente.mensaje}”</p>
      </div>
    )
  }

  return (
    <form onSubmit={enviar} style={{ marginTop: 16, textAlign: 'left' }}>
      {ultimaRechazada && (
        <div className="registro-error" style={{ marginTop: 0, marginBottom: 12 }}>
          Tu última apelación fue rechazada{ultimaRechazada.notaAdmin ? `: ${ultimaRechazada.notaAdmin}` : '.'} Puedes enviar otra con nueva información.
        </div>
      )}
      <label className="campo-label" htmlFor="apelacion-mensaje">¿Crees que es un error? Envía una apelación</label>
      <textarea
        id="apelacion-mensaje"
        rows="3"
        value={mensaje}
        onChange={(e) => setMensaje(e.target.value)}
        placeholder="Explica lo sucedido…"
        disabled={enviando}
      />
      {error && <div className="registro-error">{error}</div>}
      <button type="submit" className="btn btn-primary" style={{ marginTop: 12 }} disabled={enviando}>
        {enviando ? 'Enviando…' : 'Enviar apelación'}
      </button>
    </form>
  )
}

export default function CuentaRestringida() {
  let { usuario, perfil, estado, motivoRechazo, rechazada, cerrarSesion, titulo } = useCuentaRestringidaController()
  let cuerpo = <p className="web-sub">Por ahora no puedes usar Home Doctor con esta cuenta. Si crees que es un error, comunícate con el equipo de Home Doctor.</p>

  if (estado === 'pendiente') {
    titulo = 'Cuenta en revisión'
    cuerpo = (
      <p className="web-sub">
        Tu solicitud está siendo verificada por el equipo de Home Doctor. Te avisaremos por correo o WhatsApp
        en cuanto tu cuenta esté activa.
      </p>
    )
  } else if (rechazada) {
    titulo = estado === 'rechazado_temporal' ? 'Solicitud rechazada por ahora' : 'Solicitud rechazada'
    cuerpo = (
      <p className="web-sub">
        {estado === 'rechazado_temporal'
          ? 'El equipo de Home Doctor encontró algo que corregir en tu solicitud.'
          : 'El equipo de Home Doctor no pudo aprobar tu solicitud de registro.'}
        {motivoRechazo && <><br /><strong>Motivo:</strong> {motivoRechazo}</>}
      </p>
    )
  } else if (esBloqueo(estado)) {
    const temporal = estado === 'bloqueado_temporal'
    const dias = diasRestantes(perfil?.bloqueadoHasta)
    titulo = temporal ? 'Cuenta bloqueada temporalmente' : 'Cuenta bloqueada'
    cuerpo = (
      <>
        <p className="web-sub" data-testid="bloqueo-detalle">
          {temporal
            ? `Tu cuenta está bloqueada hasta el ${formatearFecha(perfil?.bloqueadoHasta)}${dias > 0 ? ` (faltan ${dias} día${dias === 1 ? '' : 's'})` : ''}. Después se reactiva sola.`
            : 'Tu cuenta fue bloqueada de forma permanente por el equipo de Home Doctor.'}
          {perfil?.motivoBloqueo && <><br /><strong>Motivo:</strong> {perfil.motivoBloqueo}</>}
        </p>
        {usuario && perfil && <Apelacion usuario={usuario} perfil={perfil} />}
      </>
    )
  } else if (estado === 'congelada') {
    titulo = 'Cuenta congelada'
    cuerpo = (
      <p className="web-sub" data-testid="congelada-detalle">
        Tu cuenta fue congelada por el equipo de Home Doctor y ya no puedes usarla para entrar.
        {perfil?.motivoBloqueo && <><br /><strong>Motivo:</strong> {perfil.motivoBloqueo}</>}
      </p>
    )
  }

  return (
    <div className="web-auth">
      <div className="web-auth-card" style={{ textAlign: 'center' }} data-testid="cuenta-restringida">
        <div className="modal-titulo" style={esBloqueo(estado) || estado === 'congelada' ? { color: 'var(--alerta)' } : undefined}>{titulo}</div>
        {cuerpo}
        <button type="button" className="btn btn-outline" style={{ marginTop: 16 }} onClick={cerrarSesion}>Cerrar sesión</button>
      </div>
    </div>
  )
}
