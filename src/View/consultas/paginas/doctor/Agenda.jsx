import { useAgendaController, formatearFechaLarga } from "@/Controller/consultas/doctor/AgendaController.js"
import Icono from '@/View/compartido/componentes/Icono.jsx'

import { MODALIDADES } from '@/Model/consultas/consultas.js'

// Agenda del doctor: solo las consultas ya habilitadas (pago aprobado), ordenadas por fecha y hora,
// agrupadas por día. Las que aún esperan pago se ven en "Mis consultas", no aquí.
export default function Agenda() {
  const { navigate, cargando, busqueda, setBusqueda, modalidadSel, setModalidadSel, grupos, consultasHoy } = useAgendaController()

  return (
    <div>
      <div className="admin-eyebrow">
        PLANIFICACIÓN CLÍNICA
        <span className="vivo"><span className="punto" /> Sincronización en vivo</span>
      </div>
      <h1 className="web-h1">Agenda</h1>
      <p className="web-sub">Tus próximas consultas ya habilitadas (pago aprobado), por fecha.</p>

      <div className="admin-metric-grid" style={{ gridTemplateColumns: 'repeat(1, 220px)', marginBottom: 16 }}>
        <div className="admin-metric-card">
          <div className="icono"><Icono nombre="calendar" size={19} /></div>
          <div className="overline">Consultas de hoy</div>
          <div className="numero">{consultasHoy}</div>
          <div className="caption">Habilitadas para hoy</div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 14, flexWrap: 'wrap' }}>
        <input
          type="text"
          placeholder="Buscar por paciente…"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          style={{ maxWidth: 320, margin: 0 }}
        />
        <div className="chip-row" role="group" aria-label="Filtrar por modalidad">
          <button type="button" className={`chip${modalidadSel === '' ? ' on' : ''}`} onClick={() => setModalidadSel('')}>Todas</button>
          {Object.entries(MODALIDADES).map(([clave, m]) => (
            <button
              type="button"
              key={clave}
              className={`chip${modalidadSel === clave ? ' on' : ''}`}
              onClick={() => setModalidadSel(modalidadSel === clave ? '' : clave)}
            >
              {m.icono} {m.etiqueta}
            </button>
          ))}
        </div>
      </div>

      {cargando && <p className="web-sub">Cargando…</p>}
      {!cargando && grupos.length === 0 && <p className="web-sub">No tienes consultas agendadas por ahora.</p>}

      {grupos.map(([fecha, lista]) => (
        <div key={fecha} className="card-plain admin-list-card">
          <h2 className="section-title" style={{ marginTop: 0 }}>{formatearFechaLarga(fecha)}</h2>
          {lista.map((c) => (
            <div className="admin-row" key={c.id} style={{ cursor: 'pointer' }} onClick={() => navigate(`/doctor/consultas/${c.id}`)}>
              <div style={{ display: 'flex', gap: 10 }}>
                <div className="admin-avatar-row">{(c.paciente?.nombre ?? c.pacienteNombre ?? '?')[0].toUpperCase()}</div>
                <div>
                  <div style={{ fontWeight: 600 }}>{c.hora} · {c.paciente?.nombre ?? c.pacienteNombre}</div>
                  <div className="rank-meta">{MODALIDADES[c.modalidad]?.icono} {MODALIDADES[c.modalidad]?.etiqueta}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}
