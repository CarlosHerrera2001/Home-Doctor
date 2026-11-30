import { useState } from 'react'
import PlanesSuscripcion from '@/View/consultas/componentes/PlanesSuscripcion.jsx'
import { useSuscripcionController } from '@/Controller/consultas/doctor/SuscripcionController.js'
import Icono from '@/View/compartido/componentes/Icono.jsx'
import { ESTADOS_SUSCRIPCION, PLANES } from '@/Model/consultas/suscripciones.js'
import { formatearBs } from '@/Model/consultas/planes.js'
import { LIMITE_FOTO_MB } from '@/Model/servicios/archivos.js'
import { formatearFecha } from '@/Model/compartido/utils/fechas.js'

export default function Suscripcion() {
  const c = useSuscripcionController()
  const [historial, setHistorial] = useState(false)
  if (c.cargando || !c.datosProfesional || !c.configPago) return <p className="web-sub" role="status">{c.mensaje?.texto || 'Cargando membresía…'}</p>
  const { datosProfesional: datos, configPago: config, suscripciones } = c
  const enCurso = suscripciones.find(s => ['pendiente_pago', 'pago_en_revision', 'rechazada'].includes(s.estado))
  const hoy = new Date().toISOString().slice(0, 10)
  const activa = datos.suscripcionActiva && datos.suscripcionVenceEl >= hoy
  const dias = datos.suscripcionVenceEl ? Math.ceil((new Date(datos.suscripcionVenceEl + 'T00:00:00') - new Date(hoy + 'T00:00:00')) / 86400000) : null
  const estado = activa ? (dias <= 3 ? 'Por vencer' : 'Membresía activa') : datos.suscripcionVenceEl ? 'Membresía vencida' : 'Sin membresía activa'
  return <div className="doctor-suscripcion">
    <header className="doctor-membresia-cabecera"><div><span className="doctor-sobrelinea">TU ESPACIO PROFESIONAL</span><h1>Mi suscripción</h1><p>Elige tu plan, realiza el pago y continúa atendiendo a tus pacientes.</p></div><div className={`doctor-membresia-estado ${activa ? 'vigente' : ''}`}><Icono nombre="shield" size={22} /><strong>{estado}</strong><small>{activa ? `Vigente hasta ${datos.suscripcionVenceEl}` : 'Actívala para aparecer en las búsquedas'}</small></div></header>
    <div className="doctor-membresia-pasos"><span className={!enCurso ? 'actual' : ''}><b>1</b> Elige tu plan</span><span className={enCurso && enCurso.estado !== 'pago_en_revision' ? 'actual' : ''}><b>2</b> Paga y envía el comprobante</span><span className={enCurso?.estado === 'pago_en_revision' ? 'actual' : ''}><b>3</b> Revisión y activación</span></div>
    <nav className="doctor-pestanas" aria-label="Suscripción"><button type="button" className={!historial ? 'activa' : ''} aria-pressed={!historial} onClick={() => setHistorial(false)}>Mi membresía</button><button type="button" className={historial ? 'activa' : ''} aria-pressed={historial} onClick={() => setHistorial(true)}>Historial de pagos ({suscripciones.length})</button></nav>
    {historial ? <section className="doctor-historial"><h2>Historial de pagos</h2>{suscripciones.length ? suscripciones.map(s => <article className="admin-row" key={s.id}><div><strong>{PLANES[s.plan]?.etiqueta || s.plan}</strong><p className="rank-meta">Solicitada el {formatearFecha(s.fechaSolicitud)}</p></div><strong>{formatearBs(s.precio)}</strong><span className={`status-pill ${ESTADOS_SUSCRIPCION[s.estado]?.clase}`}>{ESTADOS_SUSCRIPCION[s.estado]?.etiqueta || s.estado}</span></article>) : <p className="web-sub">Todavía no tienes solicitudes de suscripción.</p>}</section> : <>
      {c.mensaje && <div role="status" className={c.mensaje.tipo === 'error' ? 'banner-error' : 'banner-ok'}>{c.mensaje.texto}</div>}
      <div className="doctor-membresia-distribucion">
        <section className="doctor-planes"><div className="doctor-seccion-titulo"><h2>{enCurso ? 'Planes disponibles' : activa ? 'Renueva tu membresía' : 'Elige cómo comenzar'}</h2><p>Precios vigentes en bolivianos, definidos por el superadministrador.</p></div>
          <PlanesSuscripcion config={config} seleccionado={enCurso?.plan || c.plan} onSeleccionar={enCurso ? undefined : c.setPlan} deshabilitado={c.enviando} />
          {!enCurso && <button type="button" className="btn btn-primary btn-auto" disabled={c.enviando} onClick={c.solicitar}>{c.enviando ? 'Creando solicitud…' : `Continuar con el plan ${PLANES[c.plan]?.etiqueta.toLowerCase()}`}</button>}
          {enCurso && <p className="doctor-nota">Tu solicitud conserva el precio de {formatearBs(enCurso.precio)}, aunque las tarifas vigentes cambien.</p>}
        </section>
        <aside className="doctor-pago-panel"><span className="doctor-sobrelinea">PAGO SEGURO POR QR</span><h2>{enCurso ? 'Tu solicitud' : '¿Cómo se activa?'}</h2>
          {enCurso ? <><div className="doctor-pago-resumen"><strong>{PLANES[enCurso.plan]?.etiqueta}</strong><strong>{formatearBs(enCurso.precio)}</strong></div><span className={`status-pill ${ESTADOS_SUSCRIPCION[enCurso.estado]?.clase}`}>{ESTADOS_SUSCRIPCION[enCurso.estado]?.etiqueta}</span>
            {enCurso.estado === 'rechazada' && <p className="registro-error">{enCurso.motivoRechazo || 'Revisa tu comprobante.'} Puedes enviar otro.</p>}
            {enCurso.estado === 'pago_en_revision' ? <div className="doctor-revision"><Icono nombre="clock" size={34} /><h3>Estamos revisando tu pago</h3><p>Te notificaremos cuando el administrador valide el comprobante.</p></div> : <>
              {config.qrUrl ? <img className="doctor-qr-suscripcion" src={config.qrUrl} alt="QR para pagar tu suscripción" /> : <p className="doctor-nota">El administrador todavía no configuró el QR de cobro.</p>}
              {config.datosPago && <p className="doctor-datos-banco">{config.datosPago}</p>}
              <label className="doctor-subir-comprobante">Enviar comprobante<input type="file" accept="image/*" onChange={c.alElegirComprobante} disabled={c.progreso !== null} /></label><p className="doctor-nota">Imagen de hasta {LIMITE_FOTO_MB} MB.</p>{c.progreso !== null && <p role="status">Subiendo… {Math.round(c.progreso * 100)} %</p>}
            </>}
          </> : <><ol className="doctor-pago-instrucciones"><li>Selecciona un plan y crea tu solicitud.</li><li>Escanea el QR y paga el importe indicado.</li><li>Sube una foto del comprobante para su revisión.</li></ol><p className="doctor-nota">La activación se realiza cuando el administrador aprueba tu pago. Tus pacientes pagan las consultas directamente a tu propio QR.</p></>}
        </aside>
      </div>
    </>}
  </div>
}
