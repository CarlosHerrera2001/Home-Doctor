import CabeceraCuenta from '@/View/perfil/componentes/CabeceraCuenta.jsx'
import PanelesCuenta from '@/View/perfil/componentes/PanelesCuenta.jsx'
import CambiarFotoPerfil from '@/View/perfil/componentes/CambiarFotoPerfil.jsx'
import { planesConfigurados, calcularPrecio, formatearBs } from '@/Model/consultas/planes.js'
import { useCerrarSesion } from '@/Controller/auth/useCerrarSesion.js'
import { useConfigPagosController } from '@/Controller/perfil/admin/ConfiguracionController.js'




import CambiarContrasena from '@/View/perfil/componentes/CambiarContrasena.jsx'

function ConfigPagos() {
  const { esSuperAdmin, datos, setDatos, cargando, progreso, mensaje, guardando, alElegirQr, guardarTexto } = useConfigPagosController()

  if (cargando) return <p className="web-sub">Cargando configuración de pagos…</p>
  const planes = planesConfigurados(datos)
  return (
    <form className="card-plain cuenta-pagos" onSubmit={guardarTexto}>
      <div className="pagos-encabezado"><div><h2 className="section-title">Pagos y membresías</h2><p>Tarifas en bolivianos para nuevas suscripciones.</p></div><span>{esSuperAdmin ? 'SUPERADMINISTRADOR' : 'SOLO LECTURA'}</span></div>
      <fieldset disabled={!esSuperAdmin || guardando}>
        <div className="pagos-distribucion">
          <section className="pagos-tarifas" aria-label="Editar tarifas y descuentos">
            {Object.entries(planes).map(([clave, plan]) => {
              const sufijo = plan.campoPrecio.slice(6)
              let total = 'Revisa los valores'
              try { total = formatearBs(calcularPrecio(plan.base, plan.descuento)) } catch { /* Se valida al guardar. */ }
              return <div className="pagos-plan" key={clave}>
                <div className="pagos-plan-nombre"><strong>{plan.etiqueta}</strong><span>{plan.meses} {plan.meses === 1 ? 'mes' : 'meses'}</span></div>
                <label htmlFor={`base-${clave}`}>Importe base (Bs)<input id={`base-${clave}`} type="number" min="0.01" step="0.01" required value={datos[`base${sufijo}`] ?? Math.round(plan.base * 100) / 100} onChange={e => setDatos({ ...datos, [`base${sufijo}`]: e.target.value })} /></label>
                <label htmlFor={`descuento-${clave}`}>Descuento (%)<input id={`descuento-${clave}`} type="number" min="0" max="99.99" step="0.01" required value={datos[`descuento${sufijo}`] ?? plan.descuento} onChange={e => setDatos({ ...datos, [`base${sufijo}`]: datos[`base${sufijo}`] ?? plan.base, [`descuento${sufijo}`]: e.target.value })} /></label>
                <div className="pagos-plan-total"><small>Total a pagar</small><strong>{total}</strong></div>
              </div>
            })}
            <p className="pagos-aclaracion">El importe base es el precio del período completo antes del descuento. Los cambios no modifican las solicitudes ya creadas.</p>
          </section>
          <section className="pagos-receptor" aria-label="QR y datos de pago">
            <div className="pagos-qr">
              {datos.qrUrl ? <img src={datos.qrUrl} alt="QR para pagar la suscripción" /> : <span>Agrega tu QR de cobro</span>}
              <label className="pagos-elegir-qr">{progreso !== null ? `Subiendo ${Math.round(progreso * 100)} %` : 'Cambiar QR'}<input aria-label="Subir QR de suscripción" type="file" accept="image/*" onChange={alElegirQr} disabled={progreso !== null} /></label>
            </div>
            <label className="campo-label" htmlFor="datosPago">Datos de pago para el doctor</label>
            <textarea id="datosPago" rows="3" value={datos.datosPago} onChange={e => setDatos({ ...datos, datosPago: e.target.value })} placeholder="Banco, titular y número de cuenta…" />
            <p className="pagos-aclaracion">Las consultas se pagan directamente al QR de cada doctor.</p>
          </section>
        </div>
      </fieldset>
      <div className="pagos-pie">
        {mensaje && <div role="status" className={mensaje.tipo === 'error' ? 'registro-error' : 'web-sub'}>{mensaje.texto}</div>}
        {esSuperAdmin ? <button type="submit" className="btn btn-primary btn-auto" disabled={guardando || progreso !== null}>{guardando ? 'Guardando…' : 'Guardar tarifas y datos'}</button> : <p>Solo el superadministrador puede modificar estos valores.</p>}
      </div>
    </form>
  )
}

export default function Configuracion() {


  const cerrarSesion = useCerrarSesion()

  return (
    <div className="cuenta-moderna">
      <CabeceraCuenta />
      <PanelesCuenta etiquetas={["Foto de perfil", "Seguridad", "Pagos y membresías", "Notificaciones", "Sesión"]}>
        <div>
          <div className="card-plain">
            <h2 className="section-title">Foto de perfil</h2>
            <CambiarFotoPerfil />
          </div>
          <CambiarContrasena mostrarCorreo textoBoton="Guardar cambios" />
          <ConfigPagos />
          <div className="card-plain">
            <h2 className="section-title">Notificaciones</h2>
            <div className="admin-row"><div style={{ fontSize: 12 }}>Nuevas solicitudes</div><div className="switch on" onClick={(e) => e.currentTarget.classList.toggle('on')}></div></div>
            <div className="admin-row" style={{ borderBottom: 'none' }}><div style={{ fontSize: 12 }}>Nuevas denuncias</div><div className="switch on" onClick={(e) => e.currentTarget.classList.toggle('on')}></div></div>
          </div>
          <button type="button" className="btn btn-danger btn-auto" onClick={cerrarSesion}>Cerrar sesión</button>
        </div>
      </PanelesCuenta>
    </div>
  )
}
