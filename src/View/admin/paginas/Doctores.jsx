import '@/View/css/admin/paginas/DirectorioPersonas.css'
import FotoUsuario from '@/View/compartido/componentes/FotoUsuario.jsx'
import VentanaModal from '@/View/compartido/componentes/VentanaModal.jsx'
import { useDoctoresController, COLUMNAS_EXPORTAR, ETIQUETA_ESTADO, FILTROS_ESTADO } from "@/Controller/admin/DoctoresController.js"
import Icono from '@/View/compartido/componentes/Icono.jsx'
import FiltrosCarreraEspecialidad from '@/View/compartido/componentes/FiltrosCarreraEspecialidad.jsx'

import ModalBloqueo from '@/View/bloqueos/componentes/ModalBloqueo.jsx'
import { esBloqueo } from '@/Model/bloqueos/utils/bloqueos.js'
import { diasRestantes, formatearFecha } from '@/Model/compartido/utils/fechas.js'

import FotosDoctorAdmin from '@/View/admin/componentes/FotosDoctorAdmin.jsx'

import { descargarCSV } from '@/Model/compartido/utils/exportar.js'
import { PLANES } from '@/Model/consultas/suscripciones.js'

// Estados de cuenta que se listan aquí (los pendientes y rechazados viven en Solicitudes).

export default function Doctores() {
  const { carrera, setCarrera, opcionesCarrera, opcionesEspecialidad, doctores, cargando, busqueda, setBusqueda, especialidadSel, setEspecialidadSel, estadoSel, setEstadoSel, aviso, setAviso, errorAccion, setErrorAccion, modal, setModal, seleccion, setSeleccion, motivoCongelar, setMotivoCongelar, filtrados, filasExportar, conteoEstado, metricas, abrirDetalle, congelarDoctor, aplicarBloqueo, reactivar } = useDoctoresController()

  if (cargando) return <p className="web-sub">Cargando…</p>

  const porEspecialidad = filtrados.reduce((acc, d) => {
    const clave = d.profesional?.especialidad ?? 'Sin especialidad'
    acc[clave] = acc[clave] ?? []
    acc[clave].push(d)
    return acc
  }, {})

  return (
    <div className="con-fab directorio-personas">
      <div className="admin-eyebrow">
        DIRECTORIO DE PROFESIONALES
        <span className="vivo"><span className="punto" /> Sincronización en vivo</span>
      </div>
      <h1 className="web-h1" style={{ display: 'flex', justifyContent: 'space-between' }}>
        <span>Doctores registrados</span>
        <span className="admin-total-pill"><Icono nombre="medical" size={19} /> {doctores.length} en total</span>
      </h1>

      <div className="admin-metric-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: 16 }}>
        <div className="admin-metric-card">
          <div className="icono"><Icono nombre="medical" size={19} /></div>
          <div className="overline">Doctores activos</div>
          <div className="numero">{conteoEstado.activo ?? 0}</div>
          <div className="caption">Habilitados en la plataforma</div>
        </div>
        <div className="admin-metric-card c-azul">
          <div className="icono"><Icono nombre="card" size={19} /></div>
          <div className="overline">Suscripción vigente</div>
          <div className="numero">{metricas.suscripcionVigente}</div>
          <div className="caption">De {doctores.length} doctores</div>
        </div>
        <div className="admin-metric-card">
          <div className="icono"><Icono nombre="check" size={19} /></div>
          <div className="overline">Disponibles ahora</div>
          <div className="numero">{metricas.disponiblesAhora}</div>
          <div className="caption">Marcados como "disponible ahora"</div>
        </div>
        <div className="admin-metric-card c-onyx">
          <div className="icono"><Icono nombre="ban" size={19} /></div>
          <div className="overline">Bloqueados</div>
          <div className="numero">{(conteoEstado.bloqueado_temporal ?? 0) + (conteoEstado.bloqueado ?? 0)}</div>
          <div className="caption">Temporal + permanente</div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 14 }}>
        <input
          type="text"
          list="sugerencias-doctores-admin"
          aria-label="Buscar doctor por nombre o especialidad"
          placeholder="Buscar por nombre o especialidad…"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          style={{ maxWidth: 420, margin: 0 }}
        />
        <datalist id="sugerencias-doctores-admin">
          {[...new Set(doctores.map(d => d.nombre).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es')).map(nombre => <option key={nombre} value={nombre} />)}
        </datalist>
        <button type="button" className="btn btn-outline btn-auto" onClick={() => descargarCSV('doctores-escuadron_mapache', COLUMNAS_EXPORTAR, filasExportar)}>
          <Icono nombre="chart" size={19} /> Exportar a Excel
        </button>
      </div>

      {aviso && <div className="banner-ok" role="status" data-testid="aviso-ok">{aviso}</div>}
      {errorAccion && <div className="banner-error" role="alert" data-testid="aviso-error">{errorAccion}</div>}

      <div className="chip-row" style={{ marginBottom: 12 }} role="group" aria-label="Filtrar por estado">
        {FILTROS_ESTADO.map((f) => (
          <button type="button" key={f.clave || 'todos'} className={`chip${estadoSel === f.clave ? ' on' : ''}`} onClick={() => setEstadoSel(f.clave)}>
            {f.etiqueta}<span className="chip-count">{conteoEstado[f.clave] ?? 0}</span>
          </button>
        ))}
      </div>

      <FiltrosCarreraEspecialidad carrera={carrera} setCarrera={setCarrera} opcionesCarrera={opcionesCarrera}
        especialidad={especialidadSel} setEspecialidad={setEspecialidadSel} opcionesEspecialidad={opcionesEspecialidad} />

      <div className="directorio-grupos">
        {Object.entries(porEspecialidad).map(([especialidad, lista]) => (
          <div key={especialidad}>
            <div className="spec-group">{especialidad} ({lista.length})</div>
            <div className="directorio-tarjetas">
            {lista.map((d) => {
              const etiqueta = ETIQUETA_ESTADO[d.estado] ?? ETIQUETA_ESTADO.activo
              const bloqueado = esBloqueo(d.estado)
              return (
                <div className="directorio-persona" key={d.id} data-testid={`fila-doctor-${d.id}`}>
                  <div className="directorio-identidad">
                    <FotoUsuario fotoUrl={d.fotoUrl} nombre={d.nombre} />
                    <div>
                      {d.nombre}
                      {d.profesional?.notaEstado && (
                        <span className="status-pill status-warn" style={{ marginLeft: 8 }}>{d.profesional.notaEstado}</span>
                      )}
                      <div className="rank-meta">{d.email}{d.telefono && ` · ${d.telefono}`}</div>
                      <div className="rank-meta">
                        {d.profesional?.suscripcionPlan
                          ? `Plan ${PLANES[d.profesional.suscripcionPlan]?.etiqueta ?? d.profesional.suscripcionPlan}${d.profesional.suscripcionVenceEl ? ` · vence ${d.profesional.suscripcionVenceEl}` : ''}`
                          : 'Sin suscripción activa'}
                      </div>
                      {(bloqueado || d.estado === 'congelada') && d.motivoBloqueo && <div className="rank-meta">Motivo: {d.motivoBloqueo}</div>}
                    </div>
                  </div>
                  <div className="directorio-acciones">
                    <span className={`status-pill ${etiqueta.clase}`}>
                      {etiqueta.texto}
                      {d.estado === 'bloqueado_temporal' && ` · hasta ${formatearFecha(d.bloqueadoHasta)}`}
                    </span>
                    <button type="button" className="mini-btn" onClick={() => abrirDetalle(d)}>Ver detalle</button>
                    {bloqueado ? (
                      <button type="button" className="mini-btn" onClick={() => reactivar(d)}>Levantar bloqueo</button>
                    ) : (
                      <button type="button" className="mini-btn danger" onClick={() => { setSeleccion(d); setAviso(''); setErrorAccion(''); setModal('bloquear') }}>Bloquear</button>
                    )}
                    <button type="button" className="mini-btn danger" onClick={() => { setSeleccion(d); setMotivoCongelar(''); setModal('congelar') }}>Congelar</button>
                  </div>
                </div>
              )
            })}
            </div>
          </div>
        ))}
        {filtrados.length === 0 && (
          <p className="web-sub" style={{ marginBottom: 0 }}>
            {doctores.length === 0 ? 'Aún no hay doctores registrados.' : 'No hay doctores que coincidan con el filtro.'}
          </p>
        )}
      </div>

      {modal === 'bloquear' && seleccion && (
        <ModalBloqueo
          key={seleccion.id}
          nombre={seleccion.nombre}
          onCerrar={() => setModal(null)}
          onConfirmar={(datos) => aplicarBloqueo(seleccion, datos)}
        />
      )}

      {modal === 'detalle' && seleccion && (
        <VentanaModal cerrar={() => setModal(null)}>
          <div className="modal-tarjeta" style={{ maxWidth: 560 }} onClick={(e) => e.stopPropagation()}>
            <div className="directorio-detalle-foto"><FotoUsuario fotoUrl={seleccion.fotoUrl} nombre={seleccion.nombre} grande /></div>
            <div className="modal-titulo">{seleccion.nombre}</div>
            <div className="modal-sub">{seleccion.profesional?.profesion} · {seleccion.profesional?.especialidad}</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, fontSize: 13 }}>
              <div><div style={{ color: 'var(--gris)' }}>Correo</div><div style={{ fontWeight: 600 }}>{seleccion.email}</div></div>
              <div><div style={{ color: 'var(--gris)' }}>Celular</div><div style={{ fontWeight: 600 }}>{seleccion.telefono}</div></div>
              <div><div style={{ color: 'var(--gris)' }}>Carnet</div><div style={{ fontWeight: 600, fontFamily: 'var(--mono)' }}>{seleccion.profesional?.carnet}</div></div>
              <div><div style={{ color: 'var(--gris)' }}>Costo de consulta</div><div style={{ fontWeight: 600 }}>Bs {seleccion.profesional?.costoConsulta}</div></div>
              <div><div style={{ color: 'var(--gris)' }}>Experiencia</div><div style={{ fontWeight: 600 }}>{seleccion.profesional?.experiencia}</div></div>
              <div><div style={{ color: 'var(--gris)' }}>Calificación</div><div style={{ fontWeight: 600 }}>{seleccion.profesional?.calificacionPromedio}</div></div>
              <div><div style={{ color: 'var(--gris)' }}>Edad</div><div style={{ fontWeight: 600 }}>{seleccion.edad ? `${seleccion.edad} años` : '—'}</div></div>
              <div><div style={{ color: 'var(--gris)' }}>Estatura · Peso</div><div style={{ fontWeight: 600 }}>{seleccion.estatura || '—'} · {seleccion.peso || '—'}</div></div>
              <div style={{ gridColumn: '1/3' }}><div style={{ color: 'var(--gris)' }}>Descripción</div><div>{seleccion.profesional?.descripcion || '—'}</div></div>
              {seleccion.profesional?.notaEstado && (
                <div style={{ gridColumn: '1/3' }}><div style={{ color: 'var(--gris)' }}>Nota de estado</div><div style={{ fontWeight: 600 }}>{seleccion.profesional.notaEstado}</div></div>
              )}
            </div>
            {esBloqueo(seleccion.estado) && (
              <div className="banner-error" style={{ marginTop: 14, marginBottom: 0 }}>
                <strong>{seleccion.estado === 'bloqueado_temporal' ? 'Bloqueado temporalmente' : 'Bloqueado permanentemente'}</strong>
                {seleccion.estado === 'bloqueado_temporal' && seleccion.bloqueadoHasta && (
                  <> hasta el {formatearFecha(seleccion.bloqueadoHasta)}
                    {diasRestantes(seleccion.bloqueadoHasta) > 0 ? ` (faltan ${diasRestantes(seleccion.bloqueadoHasta)} días)` : ' (plazo cumplido)'}</>
                )}
                {seleccion.motivoBloqueo && <><br />Motivo: {seleccion.motivoBloqueo}</>}
                {seleccion.bloqueadoEn && <><br />Desde el {formatearFecha(seleccion.bloqueadoEn)}</>}
              </div>
            )}
            <FotosDoctorAdmin doctor={seleccion} />
            <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
              <button type="button" className="btn btn-primary" onClick={() => setModal(null)}>Cerrar</button>
            </div>
          </div>
        </VentanaModal>
      )}

      {modal === 'congelar' && seleccion && (
        <VentanaModal cerrar={() => setModal(null)}>
          <div className="modal-tarjeta" onClick={(e) => e.stopPropagation()}>
            <div className="modal-titulo" style={{ color: 'var(--alerta)' }}>¿Congelar la cuenta de {seleccion.nombre}?</div>
            <div className="modal-sub">
              Ya no podrá entrar a Home Doctor, pero su historial (consultas, pagos, calificaciones) se conserva.
              Las cuentas nunca se borran de la plataforma.
            </div>
            <label className="campo-label">Motivo (lo verá si intenta entrar)</label>
            <textarea rows="3" value={motivoCongelar} onChange={(e) => setMotivoCongelar(e.target.value)} placeholder="Ej. Cuenta duplicada, a pedido del profesional…" />
            <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
              <button type="button" className="btn btn-outline" onClick={() => setModal(null)}>Cancelar</button>
              <button type="button" className="btn btn-danger" disabled={!motivoCongelar.trim()} onClick={congelarDoctor}>Sí, congelar</button>
            </div>
          </div>
        </VentanaModal>
      )}
    </div>
  )
}
