import '@/View/css/admin/paginas/DirectorioPersonas.css'
import FotoUsuario from '@/View/compartido/componentes/FotoUsuario.jsx'
import VentanaModal from '@/View/compartido/componentes/VentanaModal.jsx'
import { useUsuariosController, COLUMNAS_EXPORTAR, FILTROS_ESTADO, POR_PAGINA } from '@/Controller/admin/UsuariosController.js'
import Icono from '@/View/compartido/componentes/Icono.jsx'

import ModalBloqueo from '@/View/bloqueos/componentes/ModalBloqueo.jsx'
import { esBloqueo } from '@/Model/bloqueos/utils/bloqueos.js'
import { formatearFecha } from '@/Model/compartido/utils/fechas.js'
import { descargarCSV } from '@/Model/compartido/utils/exportar.js'

export default function Usuarios() {
  const { usuarios, cargando, busqueda, setBusqueda, estadoSel, setEstadoSel, pagina, setPagina, modal, setModal, seleccion, setSeleccion, aviso, setAviso, errorAccion, setErrorAccion, motivoCongelar, setMotivoCongelar, conteoEstado, filtrados, totalPaginas, paginados, aplicarBloqueo, reactivar, congelarUsuarioAccion } = useUsuariosController()

  if (cargando) return <p className="web-sub">Cargando…</p>

  return (
    <div className="directorio-personas">
      <div className="admin-eyebrow">
        GESTIÓN DE PACIENTES
        <span className="vivo"><span className="punto" /> Sincronización en vivo</span>
      </div>
      <h1 className="web-h1" style={{ display: 'flex', justifyContent: 'space-between' }}>
        <span>Usuarios registrados</span>
        <span className="admin-total-pill"><Icono nombre="users" size={19} /> {usuarios.length} en total</span>
      </h1>

      <div className="admin-metric-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: 16 }}>
        <div className="admin-metric-card">
          <div className="icono"><Icono nombre="users" size={19} /></div>
          <div className="overline">Total pacientes</div>
          <div className="numero">{usuarios.length}</div>
          <div className="caption">Cuentas registradas</div>
        </div>
        <div className="admin-metric-card c-azul">
          <div className="icono"><Icono nombre="check" size={19} /></div>
          <div className="overline">Activos</div>
          <div className="numero">{conteoEstado.activo ?? 0}</div>
          <div className="caption">Cuentas sin bloqueo</div>
        </div>
        <div className="admin-metric-card c-ambar">
          <div className="icono"><Icono nombre="clock" size={19} /></div>
          <div className="overline">Bloqueados temporalmente</div>
          <div className="numero">{conteoEstado.bloqueado_temporal ?? 0}</div>
          <div className="caption">Con fecha de reactivación</div>
        </div>
        <div className="admin-metric-card c-onyx">
          <div className="icono"><Icono nombre="ban" size={19} /></div>
          <div className="overline">Bloqueados permanentemente</div>
          <div className="numero">{conteoEstado.bloqueado ?? 0}</div>
          <div className="caption">Sin acceso a la plataforma</div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 20 }}>
        <input
          type="text"
          placeholder="Buscar por nombre, correo o celular…"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          style={{ maxWidth: 420, margin: 0 }}
        />
        <button type="button" className="btn btn-outline btn-auto" onClick={() => descargarCSV('pacientes-escuadron_mapache', COLUMNAS_EXPORTAR, filtrados)}>
          <Icono nombre="chart" size={19} /> Exportar a Excel
        </button>
      </div>

      {aviso && <div className="banner-ok" role="status" data-testid="aviso-ok">{aviso}</div>}
      {errorAccion && <div className="banner-error" role="alert" data-testid="aviso-error">{errorAccion}</div>}

      <div className="chip-row" style={{ marginBottom: 20 }} role="group" aria-label="Filtrar por estado">
        {FILTROS_ESTADO.map((f) => (
          <button type="button" key={f.clave || 'todos'} className={`chip${estadoSel === f.clave ? ' on' : ''}`} onClick={() => setEstadoSel(f.clave)}>
            {f.etiqueta}<span className="chip-count">{conteoEstado[f.clave] ?? 0}</span>
          </button>
        ))}
      </div>

      <div className="directorio-tarjetas">
        {paginados.map((u) => (
          <div className="directorio-persona" key={u.id}>
            <div className="directorio-identidad">
              <FotoUsuario fotoUrl={u.fotoUrl} nombre={`${u.nombre ?? ''} ${u.apellido ?? ''}`} />
              <div>
                {u.nombre} {u.apellido}
                <div className="rank-meta">{u.email}{u.telefono && ` · ${u.telefono}`}</div>
              </div>
            </div>
            <div className="directorio-acciones">
              <span className={`status-pill ${u.estado === 'activo' ? 'status-active' : 'status-blocked'}`}>
                {u.estado === 'bloqueado_temporal'
                  ? `Bloqueado temporal · hasta ${formatearFecha(u.bloqueadoHasta)}`
                  : u.estado === 'bloqueado' ? 'Bloqueado permanente'
                  : u.estado === 'congelada' ? 'Congelada' : 'Activo'}
              </span>
              <button type="button" className="mini-btn" onClick={() => { setSeleccion(u); setModal('detalle') }}>Ver detalle</button>
              {esBloqueo(u.estado) ? (
                <button type="button" className="mini-btn" onClick={() => reactivar(u)}>Levantar bloqueo</button>
              ) : (
                <button type="button" className="mini-btn danger" onClick={() => { setSeleccion(u); setAviso(''); setErrorAccion(''); setModal('bloquear') }}>Bloquear</button>
              )}
              <button type="button" className="mini-btn danger" onClick={() => { setSeleccion(u); setMotivoCongelar(''); setModal('congelar') }}>Congelar</button>
            </div>
          </div>
        ))}
        {filtrados.length === 0 && (
          <p className="web-sub" style={{ marginBottom: 0 }}>
            {usuarios.length === 0 ? 'Aún no hay pacientes registrados.' : 'No hay pacientes que coincidan con el filtro.'}
          </p>
        )}
      </div>

      {filtrados.length > POR_PAGINA && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
          <button type="button" className="mini-btn" disabled={pagina <= 1} onClick={() => setPagina((p) => p - 1)}>← Anterior</button>
          <span className="rank-meta">Página {pagina} de {totalPaginas}</span>
          <button type="button" className="mini-btn" disabled={pagina >= totalPaginas} onClick={() => setPagina((p) => p + 1)}>Siguiente →</button>
        </div>
      )}

      {modal === 'bloquear' && seleccion && (
        <ModalBloqueo
          key={seleccion.id}
          nombre={`${seleccion.nombre ?? ''} ${seleccion.apellido ?? ''}`.trim()}
          onCerrar={() => setModal(null)}
          onConfirmar={(datos) => aplicarBloqueo(seleccion, datos)}
        />
      )}

      {modal === 'detalle' && seleccion && (
        <VentanaModal cerrar={() => setModal(null)}>
          <div className="modal-tarjeta" style={{ maxWidth: 480 }} onClick={(e) => e.stopPropagation()}>
            <div className="directorio-detalle-foto"><FotoUsuario fotoUrl={seleccion.fotoUrl} nombre={seleccion.nombre} grande /></div>
            <div className="modal-titulo">{seleccion.nombre} {seleccion.apellido}</div>
            <div className="modal-sub">Paciente</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, fontSize: 13 }}>
              <div><div style={{ color: 'var(--gris)' }}>Correo</div><div style={{ fontWeight: 600 }}>{seleccion.email}</div></div>
              <div><div style={{ color: 'var(--gris)' }}>Celular</div><div style={{ fontWeight: 600 }}>{seleccion.telefono}</div></div>
              <div><div style={{ color: 'var(--gris)' }}>Edad</div><div style={{ fontWeight: 600 }}>{seleccion.edad ?? '—'}</div></div>
              <div><div style={{ color: 'var(--gris)' }}>Sexo</div><div style={{ fontWeight: 600 }}>{seleccion.sexo ?? '—'}</div></div>
              <div style={{ gridColumn: '1/3' }}><div style={{ color: 'var(--gris)' }}>Lugar donde vive</div><div style={{ fontWeight: 600 }}>{seleccion.lugar ?? '—'}</div></div>
              {esBloqueo(seleccion.estado) && (
                <div style={{ gridColumn: '1/3' }}>
                  <div style={{ color: 'var(--gris)' }}>Bloqueo</div>
                  <div style={{ fontWeight: 600 }}>
                    {seleccion.estado === 'bloqueado_temporal' ? `Temporal, hasta el ${formatearFecha(seleccion.bloqueadoHasta)}` : 'Permanente'}
                    {seleccion.motivoBloqueo && ` · ${seleccion.motivoBloqueo}`}
                  </div>
                </div>
              )}
            </div>
            <button type="button" className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => setModal(null)}>Cerrar</button>
          </div>
        </VentanaModal>
      )}

      {modal === 'congelar' && seleccion && (
        <VentanaModal cerrar={() => setModal(null)}>
          <div className="modal-tarjeta" onClick={(e) => e.stopPropagation()}>
            <div className="modal-titulo" style={{ color: 'var(--alerta)' }}>¿Congelar la cuenta de {seleccion.nombre}?</div>
            <div className="modal-sub">
              Ya no podrá entrar a Home Doctor, pero su historial se conserva. Las cuentas nunca se borran de la plataforma.
            </div>
            <label className="campo-label">Motivo (lo verá si intenta entrar)</label>
            <textarea rows="3" value={motivoCongelar} onChange={(e) => setMotivoCongelar(e.target.value)} placeholder="Ej. Cuenta duplicada, a pedido del usuario…" />
            <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
              <button type="button" className="btn btn-outline" onClick={() => setModal(null)}>Cancelar</button>
              <button type="button" className="btn btn-danger" disabled={!motivoCongelar.trim()} onClick={congelarUsuarioAccion}>Sí, congelar</button>
            </div>
          </div>
        </VentanaModal>
      )}
    </div>
  )
}
