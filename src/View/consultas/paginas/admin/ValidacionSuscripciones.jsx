import { useValidacionSuscripcionesController, PESTANAS } from '@/Controller/consultas/admin/ValidacionSuscripcionesController.js'

import { ESTADOS_SUSCRIPCION, PLANES } from "@/Model/consultas/suscripciones.js"

import { formatearFecha } from '@/Model/compartido/utils/fechas.js'
import VisorImagen from '@/View/compartido/componentes/VisorImagen.jsx'

export default function ValidacionSuscripciones() {
  const { cargando, pestana, setPestana, visor, setVisor, modal, setModal, seleccion, setSeleccion, motivo, setMotivo, aviso, errorAccion, guardando, conteos, filtradas, aprobar, rechazar } = useValidacionSuscripcionesController()

  return (
    <div>
      <div className="admin-eyebrow">
        MEMBRESÍAS DE DOCTORES
        <span className="vivo"><span className="punto" /> Sincronización en vivo</span>
      </div>
      <h1 className="web-h1">Suscripciones de doctores</h1>
      <p className="web-sub">Revisa los comprobantes de pago de la suscripción mensual, semestral o anual y habilita a cada doctor.</p>
      {aviso && <div className="banner-ok" role="status">{aviso}</div>}
      {errorAccion && <div className="banner-error" role="alert">{errorAccion}</div>}

      <div className="admin-subtabs" role="tablist">
        {PESTANAS.map((p) => (
          <button
            type="button"
            role="tab"
            key={p.clave}
            aria-selected={pestana === p.clave}
            className={`admin-subtab${pestana === p.clave ? ' on' : ''}`}
            onClick={() => setPestana(p.clave)}
          >
            {p.etiqueta} <span className="admin-subtab-count">{conteos[p.clave]}</span>
          </button>
        ))}
      </div>

      {cargando && <p className="web-sub">Cargando…</p>}
      {!cargando && filtradas.length === 0 && <p className="web-sub">No hay suscripciones en esta categoría.</p>}

      <div className="web-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
        {filtradas.map((s) => {
          const estado = ESTADOS_SUSCRIPCION[s.estado] ?? ESTADOS_SUSCRIPCION.pendiente_pago
          return (
            <div className="card-plain admin-list-card" key={s.id}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <div className="admin-avatar-row">{(s.doctorNombre?.[0] ?? '?').toUpperCase()}</div>
                  <div style={{ fontSize: 12.5, fontWeight: 600 }}>{s.doctorNombre}</div>
                </div>
                <span className={`status-pill ${estado.clase}`}>{estado.etiqueta}</span>
              </div>
              <div style={{ fontSize: 11, color: 'var(--gris)', margin: '4px 0 10px' }}>
                {PLANES[s.plan]?.etiqueta} · Bs {s.precio} · Solicitada el {formatearFecha(s.fechaSolicitud)}
              </div>

              {s.comprobanteUrl ? (
                <div className="doc-thumbs" style={{ marginBottom: 12 }}>
                  <a className="doc-thumb" href={s.comprobanteUrl} onClick={(e) => { e.preventDefault(); setVisor({ imagenes: [{ url: s.comprobanteUrl, etiqueta: 'Comprobante de suscripción' }], indice: 0 }) }}>
                    <img src={s.comprobanteUrl} alt="Comprobante" />Ver comprobante
                  </a>
                </div>
              ) : (
                <p style={{ fontSize: 12, color: 'var(--gris)' }}>Todavía no subió comprobante.</p>
              )}

              {s.estado === 'rechazada' && s.motivoRechazo && (
                <div className="registro-error" style={{ marginTop: 0, marginBottom: 8 }}>Motivo del rechazo: {s.motivoRechazo}</div>
              )}

              {s.estado === 'pago_en_revision' && (
                <div className="btn-grid-4" style={{ gridTemplateColumns: '1fr 1fr' }}>
                  <button type="button" className="btn btn-ok" disabled={guardando} onClick={() => aprobar(s)}>Aprobar</button>
                  <button type="button" className="btn btn-danger" disabled={guardando} onClick={() => { setSeleccion(s); setMotivo(''); setModal('rechazar') }}>Rechazar</button>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {modal === 'rechazar' && seleccion && (
        <div className="modal-fondo" onClick={() => setModal(null)}>
          <div className="modal-tarjeta" onClick={(e) => e.stopPropagation()}>
            <div className="modal-titulo" style={{ color: 'var(--alerta)' }}>Rechazar comprobante</div>
            <div className="modal-sub">El doctor podrá subir otro comprobante.</div>
            <label className="campo-label">Motivo del rechazo</label>
            <textarea rows="3" value={motivo} onChange={(e) => setMotivo(e.target.value)} placeholder="Ej. El monto no coincide con el plan elegido…" />
            <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
              <button type="button" className="btn btn-outline" onClick={() => setModal(null)}>Cancelar</button>
              <button type="button" className="btn btn-danger" disabled={guardando} onClick={rechazar}>Rechazar comprobante</button>
            </div>
          </div>
        </div>
      )}

      {visor && (
        <VisorImagen imagenes={visor.imagenes} indice={visor.indice} onCerrar={() => setVisor(null)} onCambiar={(indice) => setVisor({ ...visor, indice })} />
      )}
    </div>
  )
}
