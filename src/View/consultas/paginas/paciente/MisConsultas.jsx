import { useMisConsultasController, PESTANAS } from '@/Controller/consultas/paciente/MisConsultasController.js'

import { ESTADOS_CONSULTA, MODALIDADES } from '@/Model/consultas/consultas.js'

import MascotaVacio from '@/View/compartido/componentes/MascotaVacio.jsx'
import FiltrosAtenciones from '@/View/compartido/componentes/FiltrosAtenciones.jsx'

export default function MisConsultas() {
  const { filtrosAtenciones, navigate, rutas, consultas, cargando, pestana, setPestana, busqueda, setBusqueda, fechaFiltro, setFechaFiltro, conteos, filtradas } = useMisConsultasController()

  return (
    <div>
      <div className="admin-eyebrow">
        HISTORIAL DE TELEMEDICINA
        <span className="vivo"><span className="punto" /> Sincronización en vivo</span>
      </div>
      <h1 className="web-h1">Mis consultas</h1>
      <p className="web-sub">Solicitudes de consulta, su pago y su estado.</p>
      {consultas.length > 0 && <FiltrosAtenciones filtros={filtrosAtenciones} />}

      {cargando && <p className="web-sub">Cargando…</p>}
      {!cargando && consultas.length === 0 && (
        <MascotaVacio texto='Todavía no solicitaste ninguna consulta. Busca un profesional y toca "Solicitar consulta" en su perfil.' />
      )}

      {consultas.length > 0 && (
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 16 }}>
          <input
            type="text"
            placeholder="Buscar por nombre del doctor…"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            style={{ maxWidth: 300, margin: 0 }}
          />
          <select value={pestana} onChange={(e) => setPestana(e.target.value)} style={{ maxWidth: 220 }} aria-label="Filtrar por estado">
            {PESTANAS.map((p) => (
              <option key={p.clave || 'todas'} value={p.clave}>{p.etiqueta}</option>
            ))}
          </select>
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
      )}

      {consultas.length > 0 && (
        <div className="admin-subtabs" role="tablist" style={{ marginBottom: 20 }}>
          {PESTANAS.map((p) => (
            <button
              type="button"
              role="tab"
              key={p.clave || 'todas'}
              aria-selected={pestana === p.clave}
              className={`admin-subtab${pestana === p.clave ? ' on' : ''}`}
              onClick={() => setPestana(p.clave)}
            >
              {p.etiqueta} <span className="admin-subtab-count">{conteos[p.clave] ?? 0}</span>
            </button>
          ))}
        </div>
      )}

      {consultas.length > 0 && filtradas.length === 0 && <p className="web-sub">No hay consultas en esta categoría.</p>}

      {filtradas.length > 0 && (
        <div className="card-plain admin-list-card">
          {filtradas.map((c) => {
            const estado = ESTADOS_CONSULTA[c.estado] ?? ESTADOS_CONSULTA.pendiente_pago
            return (
              <div className="admin-row" key={c.id} style={{ cursor: 'pointer' }} onClick={() => navigate(rutas.cita(c.id))}>
                <div style={{ display: 'flex', gap: 10 }}>
                  <div className="admin-avatar-row">{(c.doctor?.nombre ?? c.doctorNombre ?? '?')[0].toUpperCase()}</div>
                  <div>
                    <div style={{ fontWeight: 600 }}>{c.doctor?.nombre ?? c.doctorNombre}</div>
                    <div className="rank-meta">
                      {MODALIDADES[c.modalidad]?.icono} {MODALIDADES[c.modalidad]?.etiqueta} · Bs {c.costoConsulta}
                      {c.fecha && ` ·  ${c.fecha} ${c.hora ?? ''}`}
                    </div>
                  </div>
                </div>
                <span className={`status-pill ${estado.clase}`}>{estado.etiqueta}</span>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
