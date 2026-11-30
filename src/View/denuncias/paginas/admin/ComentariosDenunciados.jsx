import { useComentariosDenunciadosController, PESTANAS, ETIQUETA_ACCION } from "@/Controller/denuncias/admin/ComentariosDenunciadosController.js"

import { MessageSquareWarning } from '@/View/compartido/componentes/Icons.jsx'

import ModalBloqueo from '@/View/bloqueos/componentes/ModalBloqueo.jsx'

import { formatearFecha } from '@/Model/compartido/utils/fechas.js'

// Denuncias de comentarios (el doctor denuncia, nunca puede borrar él mismo — ver
// ResenasDoctor.jsx). El admin decide: ocultar el comentario (no se borra de la base de datos),
// mandar un aviso al paciente, o suspenderlo temporal o definitivamente.
export default function ComentariosDenunciados() {
  const { denuncias, personas, cargando, pestana, setPestana, aviso, errorAccion, modal, setModal, seleccion, setSeleccion, mensajeAviso, setMensajeAviso, procesando, filtradas, conteoPendientes, ocultar, enviarAviso, suspender } = useComentariosDenunciadosController()

  return (
    <div>
      <div className="admin-eyebrow">
        MODERACIÓN DE COMENTARIOS
        <span className="vivo"><span className="punto" /> Sincronización en vivo</span>
      </div>
      <h1 className="web-h1">Comentarios denunciados</h1>
      <p className="web-sub">Comentarios que un doctor marcó como indebidos. El doctor no puede borrarlos: solo tú decides qué hacer.</p>

      {aviso && <div className="banner-ok" role="status">{aviso}</div>}
      {errorAccion && <div className="banner-error" role="alert">{errorAccion}</div>}

      <div className="admin-metric-grid" style={{ gridTemplateColumns: 'repeat(1, 260px)', marginBottom: 16 }}>
        <div className="admin-metric-card c-ambar">
          <div className="icono"><MessageSquareWarning size={16} strokeWidth={2} /></div>
          <div className="overline">Por revisar</div>
          <div className="numero">{conteoPendientes}</div>
          <div className="caption">Comentario{conteoPendientes === 1 ? '' : 's'} denunciado{conteoPendientes === 1 ? '' : 's'}</div>
        </div>
      </div>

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
            {p.etiqueta} <span className="admin-subtab-count">{denuncias.filter((d) => d.estado === p.clave).length}</span>
          </button>
        ))}
      </div>

      {cargando && <p className="web-sub">Cargando…</p>}
      {!cargando && filtradas.length === 0 && <p className="web-sub">No hay denuncias de comentarios en esta categoría.</p>}

      {filtradas.map((d) => {
        const denunciante = personas[d.denuncianteId]
        const denunciado = personas[d.denunciadoId]
        return (
          <div className="card-plain admin-list-card" key={d.id} style={{ maxWidth: 720 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 13.5 }}>Comentario de {denunciado?.nombre ?? 'Paciente'} {denunciado?.apellido ?? ''}</div>
                <div className="rank-meta">Denunciado por Dr./Dra. {denunciante?.nombre ?? '—'} · {formatearFecha(d.fecha)}</div>
              </div>
              {d.estado === 'resuelta' && (
                <span className="status-pill status-active">{ETIQUETA_ACCION[d.accion] ?? 'Resuelta'}</span>
              )}
            </div>
            <p className="resena-texto" style={{ fontStyle: 'italic', margin: '10px 0' }}>"{d.comentarioTexto}"</p>
            <div className="rank-meta">Motivo: {d.motivo}</div>
            {d.estado === 'resuelta' && d.notaAdmin && <div className="rank-meta">Nota: {d.notaAdmin}</div>}

            {d.estado === 'pendiente' && (
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
                <button type="button" className="mini-btn" disabled={procesando} onClick={() => ocultar(d)}>Ocultar comentario</button>
                <button type="button" className="mini-btn" disabled={procesando} onClick={() => { setSeleccion(d); setMensajeAviso(''); setModal('aviso') }}>Enviar aviso</button>
                <button type="button" className="mini-btn danger" disabled={procesando} onClick={() => { setSeleccion(d); setModal('suspender') }}>Suspender paciente</button>
              </div>
            )}
          </div>
        )
      })}

      {modal === 'aviso' && seleccion && (
        <div className="modal-fondo" onClick={() => setModal(null)}>
          <div className="modal-tarjeta" onClick={(e) => e.stopPropagation()}>
            <div className="modal-titulo">Enviar aviso al paciente</div>
            <div className="modal-sub">Le llegará como notificación dentro de la app.</div>
            <label className="campo-label">Mensaje</label>
            <textarea rows="3" value={mensajeAviso} onChange={(e) => setMensajeAviso(e.target.value)} placeholder="Ej. Tu comentario no respetó las normas de la comunidad. Evita este tipo de lenguaje." />
            <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
              <button type="button" className="btn btn-outline" onClick={() => setModal(null)}>Cancelar</button>
              <button type="button" className="btn btn-primary" disabled={procesando || !mensajeAviso.trim()} onClick={enviarAviso}>
                {procesando ? 'Enviando…' : 'Enviar aviso'}
              </button>
            </div>
          </div>
        </div>
      )}

      {modal === 'suspender' && seleccion && (
        <ModalBloqueo
          nombre={personas[seleccion.denunciadoId]?.nombre ?? 'Este paciente'}
          onCerrar={() => setModal(null)}
          onConfirmar={suspender}
        />
      )}
    </div>
  )
}
