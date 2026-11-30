import { useNotificacionesBellController, hace } from '@/Controller/notificaciones/components/NotificacionesBellController.js'
import Icono from '@/View/compartido/componentes/Icono.jsx'

// Campanita de notificaciones (paciente, doctor y admin): lista las notificaciones de la persona y,
// al tocar una, la marca como leída y navega al lugar relacionado (una consulta, un pago, etc.).
export default function NotificacionesBell() {
  const { alternarCampana, notificaciones, noLeidas, abierto, setAbierto, abrir } = useNotificacionesBellController()

  return (
    <div className="notif-wrap">
      <button type="button" className="notif-campana" onClick={alternarCampana} aria-label="Notificaciones" aria-expanded={abierto}>
        <Icono nombre="bell" size={19} />
        {noLeidas > 0 && <span className="notif-badge">{noLeidas > 9 ? '9+' : noLeidas}</span>}
      </button>

      {abierto && (
        <>
          <div className="notif-fondo" onClick={() => setAbierto(false)} />
          <div className="notif-panel">
            <div className="notif-panel-titulo">Notificaciones</div>
            {notificaciones.length === 0 && <p className="notif-vacio">No tienes notificaciones.</p>}
            {notificaciones.slice(0, 20).map((n) => (
              <div key={n.id} className={`notif-item${n.leida ? '' : ' no-leida'}`} onClick={() => abrir(n)}>
                <div className="notif-texto" style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{n.texto}</div>
                <div className="notif-hace">{hace(n.fecha)}</div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
