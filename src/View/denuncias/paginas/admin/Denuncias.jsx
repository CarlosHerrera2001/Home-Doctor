import { useDenunciasController, ETIQUETA_ROL, ETIQUETA_ESTADO, PESTANAS, ESTILO_REPORTE, ESTILO_APELACION } from "@/Controller/denuncias/admin/DenunciasController.js"
import Icono from '@/View/compartido/componentes/Icono.jsx'

import ListaBloqueos from '@/View/bloqueos/componentes/ListaBloqueos.jsx'
import ModalBloqueo from '@/View/bloqueos/componentes/ModalBloqueo.jsx'
import { formatearFecha } from "@/Model/compartido/utils/fechas.js"
import { estadoEfectivo } from '@/Model/bloqueos/utils/bloqueos.js'

// Lee un usuario sin que un id faltante, un documento borrado o un error de permisos rompa la pantalla.

// Historial completo de reportes por denunciado (cualquier estado), para detectar reincidentes y
// que el admin pueda ver motivo y fecha de denuncias anteriores antes de decidir.

// Apelaciones de usuarios bloqueados: colección "apelaciones"
//   { usuarioId, reporteId?, mensaje, estado: 'pendiente' | 'aceptada' | 'rechazada', fecha, notaAdmin? }

export default function Denuncias() {
  let { pestana, setPestana, denuncias, cargando, errorCarga, temporales, permanentes, apelaciones, cargandoApelaciones, historialDenuncias, seleccion, setSeleccion, modal, setModal, motivo, setMotivo, aviso, setAviso, errorAccion, setErrorAccion, perfilViendo, setPerfilViendo, verPerfil, diasDesde, descartar, aplicarBloqueo, aceptarApelacion, rechazarApelacion, pendientes, conteos } = useDenunciasController()

  return (
    <div>
      <div className="admin-eyebrow">
        DENUNCIAS Y MODERACIÓN
        <span className="vivo"><span className="punto" /> Sincronización en vivo</span>
      </div>
      <h1 className="web-h1">Denuncias</h1>
      <p className="web-sub">Denuncias recibidas, bloqueos aplicados y apelaciones de los usuarios bloqueados.</p>
      {aviso && <div className="banner-ok" role="status" data-testid="aviso-ok">{aviso}</div>}
      {errorAccion && <div className="banner-error" role="alert" data-testid="aviso-error">{errorAccion}</div>}

      <div className="admin-metric-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 16 }}>
        <div className="admin-metric-card c-rojo">
          <div className="icono"><Icono nombre="shield" size={19} /></div>
          <div className="overline">Denuncias pendientes</div>
          <div className="numero">{denuncias.length}</div>
          <div className="caption">Por revisar</div>
        </div>
        <div className="admin-metric-card c-onyx">
          <div className="icono"><Icono nombre="ban" size={19} /></div>
          <div className="overline">Bloqueos aplicados</div>
          <div className="numero">{temporales.bloqueados.length + permanentes.bloqueados.length}</div>
          <div className="caption">Temporal + permanente</div>
        </div>
        <div className="admin-metric-card c-ambar">
          <div className="icono"><Icono nombre="send" size={19} /></div>
          <div className="overline">Apelaciones pendientes</div>
          <div className="numero">{pendientes}</div>
          <div className="caption">De usuarios bloqueados</div>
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
            {p.etiqueta} <span className="admin-subtab-count">{conteos[p.clave]}</span>
          </button>
        ))}
      </div>

      {pestana === 'temporales' && <ListaBloqueos {...temporales} temporal />}
      {pestana === 'permanentes' && <ListaBloqueos {...permanentes} />}
      {pestana === 'apelaciones' && (
        <ListaApelaciones
          apelaciones={apelaciones}
          cargando={cargandoApelaciones}
          onAceptar={(a) => { setSeleccion(a); setModal('apel-aceptar') }}
          onRechazar={(a) => { setSeleccion(a); setMotivo(''); setModal('apel-rechazar') }}
        />
      )}

      {pestana === 'denuncias' && cargando && <p className="web-sub">Cargando…</p>}
      {pestana === 'denuncias' && errorCarga && (
        <div className="registro-error" style={{ marginTop: 0 }}>No se pudieron cargar las denuncias ({errorCarga}).</div>
      )}
      {pestana === 'denuncias' && !cargando && !errorCarga && denuncias.length === 0 && <p className="web-sub">No hay denuncias pendientes.</p>}

      {pestana === 'denuncias' && (
        <div className="web-grid admin-moderation-grid">
          {denuncias.map((d) => (
            <div className="card-plain admin-list-card admin-moderation-card" key={d.id}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <div style={{ fontSize: 12.5, fontWeight: 600 }}>{d.motivo}</div>
                <span className="status-pill status-pending">Pendiente</span>
              </div>
              <div style={{ fontSize: 11, color: 'var(--gris)', margin: '4px 0' }}>
                Denunciado: {d.denunciado?.nombre ?? '—'}
                {d.denunciado && ` (${ETIQUETA_ROL[d.denunciado.rol] ?? d.denunciado.rol})`}
                {d.denunciado && estadoEfectivo(d.denunciado) !== 'activo' && ` · cuenta ${ETIQUETA_ESTADO[estadoEfectivo(d.denunciado)] ?? d.denunciado.estado}`}
                {d.denunciado && <span className="terminos-link" style={{ marginLeft: 6 }} onClick={() => verPerfil(d.denunciado, d.denunciadoId)}>Ver perfil</span>}
                {(historialDenuncias.get(d.denunciadoId)?.length ?? 0) > 1 && (
                  <>
                    {' · '}
                    <span style={{ color: 'var(--alerta)', fontWeight: 600 }}>
                      <Icono nombre="shield-alert" size={19} /> {historialDenuncias.get(d.denunciadoId).length - 1} denuncia{historialDenuncias.get(d.denunciadoId).length - 1 === 1 ? '' : 's'} anterior{historialDenuncias.get(d.denunciadoId).length - 1 === 1 ? '' : 'es'}
                    </span>
                  </>
                )}
                <br />
                Denunciante: {d.denunciante?.nombre ?? '—'}
                {d.denunciante && <span className="terminos-link" style={{ marginLeft: 6 }} onClick={() => verPerfil(d.denunciante, d.denuncianteId)}>Ver perfil</span>}
              </div>
              {!d.denunciado && (
                <div className="registro-error" style={{ marginTop: 0, marginBottom: 6 }}>
                  La cuenta denunciada ya no existe, así que no se puede bloquear. Descarta la denuncia.
                </div>
              )}
              <div className="btn-grid-4">
                <button type="button" className="btn btn-outline" onClick={() => { setSeleccion(d); setModal('info') }}>Info de denuncia</button>
                <button type="button" className="btn btn-outline" onClick={() => { setSeleccion(d); setModal('descartar') }}>Descartar</button>
                <button type="button" className="btn btn-warn" disabled={!d.denunciado} onClick={() => { setSeleccion(d); setAviso(''); setErrorAccion(''); setModal('bloq-temp') }}>Bloqueo temporal</button>
                <button type="button" className="btn btn-danger" disabled={!d.denunciado} onClick={() => { setSeleccion(d); setAviso(''); setErrorAccion(''); setModal('bloq-def') }}>Bloqueo definitivo</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal === 'info' && seleccion && (
        <div className="modal-fondo" onClick={() => setModal(null)}>
          <div className="modal-tarjeta" style={{ maxWidth: 480 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-titulo">Información de la denuncia</div>
            <div className="modal-sub">{seleccion.motivo}</div>
            <div className="card-plain" style={{ marginTop: 12 }}>
              <div className="admin-row">
                <div>Denunciante</div>
                <div style={{ fontWeight: 600 }}>
                  {seleccion.denunciante?.nombre ?? '—'}
                  {seleccion.denunciante && <span className="terminos-link" style={{ marginLeft: 8, fontWeight: 500 }} onClick={() => verPerfil(seleccion.denunciante, seleccion.denuncianteId)}>Ver perfil</span>}
                </div>
              </div>
              <div className="admin-row" style={{ borderBottom: 'none' }}>
                <div>Denunciado</div>
                <div style={{ fontWeight: 600 }}>
                  {seleccion.denunciado?.nombre ?? '—'}
                  {seleccion.denunciado && <span className="terminos-link" style={{ marginLeft: 8, fontWeight: 500 }} onClick={() => verPerfil(seleccion.denunciado, seleccion.denunciadoId)}>Ver perfil</span>}
                </div>
              </div>
            </div>
            <div className="section-title">Descripción del denunciante</div>
            <p style={{ fontSize: 12, lineHeight: 1.7, color: 'var(--em-fg-3a4750)', background: 'var(--marfil)', padding: 12 }}>{seleccion.descripcion}</p>
            <div className="section-title">Evidencia</div>
            {(seleccion.evidencias ?? []).length === 0 ? (
              <p style={{ fontSize: 12, color: 'var(--gris)', marginTop: 0 }}>El denunciante no adjuntó fotos.</p>
            ) : (
              <div className="doc-thumbs" style={{ marginBottom: 16 }}>
                {seleccion.evidencias.map((url, i) => (
                  <a className="doc-thumb" href={url} target="_blank" rel="noreferrer" key={url}>
                    <img src={url} alt={`Evidencia ${i + 1}`} />Evidencia {i + 1}
                  </a>
                ))}
              </div>
            )}
            <button type="button" className="btn btn-primary" onClick={() => setModal(null)}>Cerrar</button>
          </div>
        </div>
      )}

      {perfilViendo && (
        <div className="modal-fondo" onClick={() => setPerfilViendo(null)}>
          <div className="modal-tarjeta" style={{ maxWidth: 480 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-titulo">{perfilViendo.nombre ?? '—'}</div>
            <div className="modal-sub">{ETIQUETA_ROL[perfilViendo.rol] ?? perfilViendo.rol}</div>
            <div className="card-plain" style={{ marginTop: 12 }}>
              <div className="admin-row"><div>Correo</div><div style={{ fontWeight: 600 }}>{perfilViendo.email ?? '—'}</div></div>
              <div className="admin-row"><div>Celular</div><div style={{ fontWeight: 600 }}>{perfilViendo.telefono ?? '—'}</div></div>
              <div className="admin-row" style={{ borderBottom: perfilViendo.rol === 'profesional' ? undefined : 'none' }}>
                <div>Estado de la cuenta</div>
                <div style={{ fontWeight: 600 }}>{ETIQUETA_ESTADO[estadoEfectivo(perfilViendo)] ?? 'activa'}</div>
              </div>
              {perfilViendo.rol === 'profesional' && (
                perfilViendo.cargandoExtra ? (
                  <div className="admin-row" style={{ borderBottom: 'none' }}><div>Cargando datos profesionales…</div><div /></div>
                ) : (
                  <>
                    <div className="admin-row"><div>Profesión</div><div style={{ fontWeight: 600 }}>{perfilViendo.profesional?.profesion ?? '—'} · {perfilViendo.profesional?.especialidad ?? '—'}</div></div>
                    <div className="admin-row" style={{ borderBottom: 'none' }}><div>Calificación</div><div style={{ fontWeight: 600 }}>{perfilViendo.profesional?.calificacionPromedio ?? 0} / 5 ({perfilViendo.profesional?.totalCalificaciones ?? 0})</div></div>
                  </>
                )
              )}
            </div>

            <div className="section-title">Historial de denuncias recibidas</div>
            {(historialDenuncias.get(perfilViendo.id)?.length ?? 0) === 0 ? (
              <p style={{ fontSize: 12, color: 'var(--gris)', marginTop: 0 }}>Sin denuncias anteriores.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
                {historialDenuncias.get(perfilViendo.id).map((r) => {
                  const estilo = ESTILO_REPORTE[r.estado] ?? ESTILO_REPORTE.pendiente
                  const dias = diasDesde(r.fecha)
                  return (
                    <div key={r.id} style={{ background: 'var(--marfil)', borderRadius: 8, padding: 10 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                        <div style={{ fontSize: 12.5, fontWeight: 600 }}>{r.motivo}</div>
                        <span className={`status-pill ${estilo.clase}`}>{estilo.texto}</span>
                      </div>
                      <div className="rank-meta" style={{ marginTop: 2 }}>
                        {formatearFecha(r.fecha)}{dias !== null && ` · hace ${dias} día${dias === 1 ? '' : 's'}`}
                      </div>
                      {r.notaAdmin && <div style={{ fontSize: 11.5, color: 'var(--gris)', marginTop: 4 }}>Resolución: {r.notaAdmin}</div>}
                    </div>
                  )
                })}
              </div>
            )}
            <button type="button" className="btn btn-primary" onClick={() => setPerfilViendo(null)}>Cerrar</button>
          </div>
        </div>
      )}

      {modal === 'descartar' && seleccion && (
        <div className="modal-fondo" onClick={() => setModal(null)}>
          <div className="modal-tarjeta" onClick={(e) => e.stopPropagation()}>
            <div className="modal-titulo">¿Descartar esta denuncia?</div>
            <div className="modal-sub">Se archiva y no se toma ninguna acción contra el denunciado.</div>
            <label className="campo-label">Motivo del descarte</label>
            <textarea rows="3" value={motivo} onChange={(e) => setMotivo(e.target.value)} placeholder="Ej. Pruebas insuficientes…" />
            <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
              <button type="button" className="btn btn-outline" onClick={() => setModal(null)}>Cancelar</button>
              <button type="button" className="btn btn-primary" onClick={() => descartar(seleccion)}>Descartar denuncia</button>
            </div>
          </div>
        </div>
      )}

      {(modal === 'bloq-temp' || modal === 'bloq-def') && seleccion && (
        <ModalBloqueo
          key={`${seleccion.id}-${modal}`}
          nombre={seleccion.denunciado?.nombre ?? 'La cuenta denunciada'}
          tipoInicial={modal === 'bloq-temp' ? 'temporal' : 'permanente'}
          tipoFijo
          motivoInicial={seleccion.motivo ?? ''}
          onCerrar={() => setModal(null)}
          onConfirmar={(datos) => aplicarBloqueo(seleccion, datos)}
        />
      )}

      {modal === 'apel-aceptar' && seleccion && (
        <div className="modal-fondo" onClick={() => setModal(null)}>
          <div className="modal-tarjeta" onClick={(e) => e.stopPropagation()}>
            <div className="modal-titulo" style={{ color: 'var(--esmeralda)' }}>Aceptar apelación</div>
            <div className="modal-sub">Se levanta el bloqueo de {seleccion.usuario?.nombre ?? 'este usuario'} y su cuenta vuelve a estar activa.</div>
            <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
              <button type="button" className="btn btn-outline" onClick={() => setModal(null)}>Cancelar</button>
              <button type="button" className="btn btn-ok" onClick={() => aceptarApelacion(seleccion)}>Aceptar y desbloquear</button>
            </div>
          </div>
        </div>
      )}

      {modal === 'apel-rechazar' && seleccion && (
        <div className="modal-fondo" onClick={() => setModal(null)}>
          <div className="modal-tarjeta" onClick={(e) => e.stopPropagation()}>
            <div className="modal-titulo" style={{ color: 'var(--alerta)' }}>Rechazar apelación</div>
            <div className="modal-sub">El bloqueo de {seleccion.usuario?.nombre ?? 'este usuario'} se mantiene.</div>
            <label className="campo-label">Motivo del rechazo</label>
            <textarea rows="3" value={motivo} onChange={(e) => setMotivo(e.target.value)} placeholder="Ej. Las pruebas de la denuncia se mantienen…" />
            <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
              <button type="button" className="btn btn-outline" onClick={() => setModal(null)}>Cancelar</button>
              <button type="button" className="btn btn-danger" onClick={() => rechazarApelacion(seleccion)}>Rechazar apelación</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function ListaApelaciones({ apelaciones, cargando, onAceptar, onRechazar }) {
  if (cargando) return <p className="web-sub">Cargando…</p>

  return (
    <div className="card-plain" style={{ maxWidth: 960 }}>
      {apelaciones.length === 0 && <p className="web-sub" style={{ marginBottom: 0 }}>No hay apelaciones.</p>}
      {apelaciones.map((a) => {
        const estilo = ESTILO_APELACION[a.estado] ?? ESTILO_APELACION.pendiente
        const nombre = [a.usuario?.nombre, a.usuario?.apellido].filter(Boolean).join(' ') || '—'
        return (
          <div className="admin-row" key={a.id} style={{ alignItems: 'flex-start', gap: 16 }}>
            <div style={{ flex: 1 }}>
              <div>
                {nombre}
                {a.usuario?.rol && <span className="status-pill status-pending" style={{ marginLeft: 8 }}>{ETIQUETA_ROL[a.usuario.rol] ?? a.usuario.rol}</span>}
              </div>
              <div className="rank-meta">{formatearFecha(a.fecha)}</div>
              <p style={{ fontSize: 13, lineHeight: 1.6, color: 'var(--em-fg-3a4750)', background: 'var(--marfil)', padding: 10, margin: '8px 0 0' }}>{a.mensaje}</p>
              {a.estado === 'rechazada' && a.notaAdmin && <div className="rank-meta" style={{ marginTop: 6 }}>Motivo del rechazo: {a.notaAdmin}</div>}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className={`status-pill ${estilo.clase}`}>{estilo.texto}</span>
              {a.estado === 'pendiente' && (
                <>
                  <button type="button" className="mini-btn" onClick={() => onAceptar(a)}>Aceptar</button>
                  <button type="button" className="mini-btn danger" onClick={() => onRechazar(a)}>Rechazar</button>
                </>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
