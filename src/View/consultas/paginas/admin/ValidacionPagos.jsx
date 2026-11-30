import { useValidacionPagosController, COLUMNAS_EXPORTAR, PESTANAS } from '@/Controller/consultas/admin/ValidacionPagosController.js'
import Icono from '@/View/compartido/componentes/Icono.jsx'

import { ESTADOS_CONSULTA, MODALIDADES } from "@/Model/consultas/consultas.js"
import { descargarCSV } from '@/Model/compartido/utils/exportar.js'

import VisorImagen from '@/View/compartido/componentes/VisorImagen.jsx'

export default function ValidacionPagos() {
  const { cargando, pestana, setPestana, busqueda, setBusqueda, fechaFiltro, setFechaFiltro, visor, setVisor, aviso, errorAccion, conteos, filtradas, filasExportar } = useValidacionPagosController()

  return (
    <div>
      <div className="admin-eyebrow">
        PAGOS Y COBROS QR
        <span className="vivo"><span className="punto" /> Sincronización en vivo</span>
      </div>
      <p className="registro-aviso">Vista de seguimiento. El pago de una consulta solo puede aprobarlo el doctor que la atenderá.</p>
      <h1 className="web-h1">Validación de pagos</h1>
      <p className="web-sub">Revisa los comprobantes de pago que suben los pacientes y habilita o rechaza cada consulta.</p>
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

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', margin: '14px 0' }}>
        <input
          type="text"
          placeholder="Buscar por nombre de paciente o doctor…"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          style={{ maxWidth: 300, margin: 0 }}
        />
        <input
          type="date"
          value={fechaFiltro}
          onChange={(e) => setFechaFiltro(e.target.value)}
          style={{ margin: 0 }}
          aria-label="Filtrar por fecha"
        />
        {fechaFiltro && (
          <button type="button" className="mini-btn" onClick={() => setFechaFiltro('')}>Quitar fecha</button>
        )}
      </div>

      {filtradas.length > 0 && (
        <button type="button" className="btn btn-outline btn-auto" style={{ marginBottom: 14 }} onClick={() => descargarCSV(`consultas-${pestana}-escuadron_mapache`, COLUMNAS_EXPORTAR, filasExportar)}>
          <Icono nombre="chart" size={19} /> Exportar esta lista a Excel
        </button>
      )}

      {cargando && <p className="web-sub">Cargando…</p>}
      {!cargando && filtradas.length === 0 && <p className="web-sub">No hay consultas en esta categoría.</p>}

      <div className="web-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
        {filtradas.map((c) => {
          const estado = ESTADOS_CONSULTA[c.estado] ?? ESTADOS_CONSULTA.pendiente_pago
          return (
            <div className="card-plain admin-list-card" key={c.id}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <div style={{ fontSize: 12.5, fontWeight: 600 }}>{c.paciente?.nombre ?? c.pacienteNombre} → {c.doctor?.nombre ?? c.doctorNombre}</div>
                <span className={`status-pill ${estado.clase}`}>{estado.etiqueta}</span>
              </div>
              <div style={{ fontSize: 11, color: 'var(--gris)', margin: '4px 0 10px' }}>
                {MODALIDADES[c.modalidad]?.icono} {MODALIDADES[c.modalidad]?.etiqueta} · Bs {c.costoConsulta}
                {c.fecha && ` ·  ${c.fecha} ${c.hora ?? ''}`}
              </div>

              {c.comprobanteUrl ? (
                <div className="doc-thumbs" style={{ marginBottom: 12 }}>
                  <a className="doc-thumb" href={c.comprobanteUrl} onClick={(e) => { e.preventDefault(); setVisor({ imagenes: [{ url: c.comprobanteUrl, etiqueta: 'Comprobante de pago' }], indice: 0 }) }}>
                    <img src={c.comprobanteUrl} alt="Comprobante de pago" />Ver comprobante
                  </a>
                </div>
              ) : (
                <p style={{ fontSize: 12, color: 'var(--gris)' }}>Todavía no subió comprobante.</p>
              )}

              {c.estado === 'rechazada' && c.motivoRechazo && (
                <div className="registro-error" style={{ marginTop: 0, marginBottom: 8 }}>Motivo del rechazo: {c.motivoRechazo}</div>
              )}

            </div>
          )
        })}
      </div>

      {visor && (
        <VisorImagen imagenes={visor.imagenes} indice={visor.indice} onCerrar={() => setVisor(null)} onCambiar={(indice) => setVisor({ ...visor, indice })} />
      )}
    </div>
  )
}
