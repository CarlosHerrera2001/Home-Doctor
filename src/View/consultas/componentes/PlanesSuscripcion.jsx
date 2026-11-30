import { planesConfigurados, formatearBs } from '@/Model/consultas/planes.js'
import '@/View/css/consultas/componentes/PlanesSuscripcion.css'

export default function PlanesSuscripcion({ seleccionado, onSeleccionar, deshabilitado = false, config }) {
  return (
    <div className="planes-suscripcion" role={onSeleccionar ? 'radiogroup' : undefined} aria-label="Planes de membresía profesional">
      {Object.entries(planesConfigurados(config)).map(([clave, info]) => {
        const base = info.base
        return (
          <article key={clave} className={`plan-membresia${seleccionado === clave ? ' seleccionado' : ''}${clave === 'anual' ? ' destacado' : ''}`}>
            <div className="plan-insignia">{info.descuento ? `${info.descuento} % de descuento` : 'Pago mensual'}</div>
            <h3>{info.etiqueta}</h3>
            <div className="plan-precio">{formatearBs(info.precio)}</div>
            <p className="plan-periodo">Pago por {info.meses === 1 ? '1 mes' : `${info.meses} meses`}</p>
            <div className="plan-ahorro">{info.descuento ? <><s>{formatearBs(base)}</s><span>Ahorras {formatearBs(base - info.precio)}</span></> : <span>Sin descuento</span>}</div>
            <ul>
              <li>Perfil visible en las búsquedas</li>
              <li>Recepción de consultas virtuales</li>
              <li>Chat, llamadas y videollamadas</li>
            </ul>
            {onSeleccionar && <button type="button" role="radio" aria-checked={seleccionado === clave}
              className="btn plan-elegir" onClick={() => onSeleccionar(clave)} disabled={deshabilitado}>
              {seleccionado === clave ? 'Plan seleccionado' : `Elegir ${info.etiqueta.toLowerCase()}`}
            </button>}
          </article>
        )
      })}
    </div>
  )
}
