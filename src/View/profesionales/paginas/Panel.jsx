import { Link } from 'react-router-dom'
import SeccionesPanelDoctor from '@/View/profesionales/componentes/SeccionesPanelDoctor.jsx'
import VentanaModal from '@/View/compartido/componentes/VentanaModal.jsx'
import { usePanelController, MODALIDADES } from "@/Controller/profesionales/PanelController.js"
import Icono from '@/View/compartido/componentes/Icono.jsx'

import HorariosAtencion from '@/View/profesionales/componentes/HorariosAtencion.jsx'
import CampoContrasena from '@/View/compartido/componentes/CampoContrasena.jsx'
import { AYUDA_CONTRASENA } from "@/Model/compartido/utils/validacion.js"

export default function Panel() {
  const { usuario, datosUsuario, datosProfesional, costoConsulta, setCostoConsulta, descripcion, setDescripcion, mensaje, datosPago, setDatosPago, progresoQr, mensajeQr, mostrarPaciente, setMostrarPaciente, nuevoPaciente, setNuevoPaciente, errorPaciente, enviandoPaciente, alternarDisponible, alternarModalidad, guardarPrecioYDescripcion, alElegirQrPago, guardarDatosPago, abrirNuevoPaciente, crearPaciente, consultasEsteMes } = usePanelController()

  if (!datosUsuario || !datosProfesional) return <p className="web-sub">Cargando…</p>

  return (
    <div className="doctor-panel">
      <div className="admin-eyebrow">
        PANEL DE ESPECIALISTA
        <span className="vivo"><span className="punto" /> Sincronización en vivo</span>
      </div>
      <div className="doctor-bienvenida">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
          <div>
            <div className="overline" style={{ color: 'var(--admin-accent-dark)' }}>BIENVENIDO</div>
            <div className="web-h1" style={{ marginBottom: 4 }}>{datosUsuario.nombre}</div>
            <div className="web-sub" style={{ marginBottom: 0 }}>
              {datosProfesional.profesion} · {datosProfesional.especialidad}
              {' · '}
              <span className={`status-pill ${datosProfesional.verificado ? 'status-active' : 'status-pending'}`}>
                {datosProfesional.verificado ? 'Cuenta verificada' : 'En revisión'}
              </span>
            </div>
          </div>
          {datosUsuario.fotoUrl && (
            <img src={datosUsuario.fotoUrl} alt={datosUsuario.nombre} style={{ width: 56, height: 56, borderRadius: 10, border: `2px solid var(--admin-accent)`, objectFit: 'cover' }} />
          )}
        </div>
      </div>

      <div className="admin-metric-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: 24 }}>
        <div className="admin-metric-card c-ambar">
          <div className="icono"><Icono nombre="star" size={19} /></div>
          <div className="overline">Calificación médica</div>
          <div className="numero">{datosProfesional.calificacionPromedio ?? 0}</div>
          <div className="caption">{datosProfesional.totalCalificaciones ?? 0} opiniones de pacientes</div>
        </div>
        <div className="admin-metric-card">
          <div className="icono"><Icono nombre="card" size={19} /></div>
          <div className="overline">Honorario por sesión</div>
          <div className="numero">Bs {datosProfesional.costoConsulta ?? 0}</div>
          <div className="caption">Tarifa activa</div>
        </div>
        <div className="admin-metric-card c-azul">
          <div className="icono"><Icono nombre="shield" size={19} /></div>
          <div className="overline">Acreditación</div>
          <div className="numero" style={{ fontSize: 20 }}>{datosProfesional.verificado ? 'Verificado' : 'En revisión'}</div>
          <div className="caption">Mat. {datosProfesional.carnet || '—'}</div>
        </div>
        <div className="admin-metric-card c-onyx">
          <div className="icono"><Icono nombre="video" size={19} /></div>
          <div className="overline">Consultas este mes</div>
          <div className="numero">{consultasEsteMes}</div>
          <div className="caption">Habilitadas o finalizadas</div>
        </div>
      </div>

      <div className="doctor-accesos">
        <Link to="/doctor/agenda"><Icono nombre="calendar" size={21} /><span>Ver mi agenda<small>Próximas atenciones</small></span><span>→</span></Link>
        <Link to="/doctor/consultas"><Icono nombre="medical" size={21} /><span>Mis consultas<small>Pacientes y solicitudes</small></span><span>→</span></Link>
        <Link to="/doctor/mensajes"><Icono nombre="users" size={21} /><span>Mensajes<small>Conversaciones clínicas</small></span><span>→</span></Link>
        <Link to="/doctor/informes"><Icono nombre="document" size={21} /><span>Informes médicos<small>Seguimiento del paciente</small></span><span>→</span></Link>
      </div>
      <SeccionesPanelDoctor>
        <div>
          <div className="card-plain admin-list-card">
            <h2 className="section-title"><Icono nombre="clock" size={19} /> Disponibilidad y modalidades</h2>
            <div className="admin-row">
              <div style={{ fontSize: 12.5 }}>Disponible ahora (visible para pacientes)</div>
              <button type="button" role="switch" aria-checked={Boolean(datosProfesional.disponibleAhora)} aria-label="Disponible ahora" className={`switch${datosProfesional.disponibleAhora ? ' on' : ''}`} onClick={alternarDisponible} />
            </div>
            {MODALIDADES.map((m, i) => (
              <div className="admin-row" key={m.clave} style={i === MODALIDADES.length - 1 ? { borderBottom: 'none' } : undefined}>
                <div style={{ fontSize: 12.5 }}>{m.etiqueta}</div>
                <button type="button" role="switch" aria-checked={Boolean(datosProfesional.modalidades?.[i])} aria-label={m.etiqueta} className={`switch${datosProfesional.modalidades?.[i] ? ' on' : ''}`} onClick={() => alternarModalidad(i)} />
              </div>
            ))}
          </div>

          <HorariosAtencion uid={usuario.uid} disponibilidadInicial={datosProfesional.disponibilidad} />

          <div className="card-plain admin-list-card">
            <h2 className="section-title"><Icono nombre="document" size={19} /> Carnet profesional</h2>
            <p style={{ fontSize: 12.5, fontFamily: 'var(--mono)', color: 'var(--gris)' }}>{datosProfesional.carnet || 'No registrado'}</p>
            <p style={{ fontSize: 11.5, color: 'var(--gris)' }}>{datosProfesional.experiencia}</p>
          </div>

          <div className="card-plain admin-list-card">
            <h2 className="section-title"><Icono nombre="users" size={19} /> Pacientes</h2>
            <p style={{ fontSize: 12.5, color: 'var(--gris)' }}>
              ¿Un paciente no puede registrarse por su cuenta? Puedes crearle una cuenta aquí.
            </p>
            <button type="button" className="btn btn-outline btn-auto" onClick={abrirNuevoPaciente}>+ Registrar paciente nuevo</button>
          </div>
        </div>

        <div>
          <form className="card-plain admin-list-card" onSubmit={guardarPrecioYDescripcion}>
            <h2 className="section-title"><Icono nombre="document" size={19} /> Mi perfil público y tarifa</h2>
            <label className="campo-label" htmlFor="costo">Costo de la consulta (Bs)</label>
            <input id="costo" type="number" value={costoConsulta} onChange={(e) => setCostoConsulta(e.target.value)} />
            <label className="campo-label" htmlFor="descripcion">Descripción</label>
            <textarea id="descripcion" rows="3" value={descripcion} onChange={(e) => setDescripcion(e.target.value)} />
            {mensaje && <div style={{ fontSize: 12, marginTop: 8, color: 'var(--esmeralda)' }}>{mensaje}</div>}
            <button type="submit" className="btn btn-primary btn-auto" style={{ marginTop: 8 }}>Guardar</button>
          </form>

          <form className="card-plain admin-list-card" onSubmit={guardarDatosPago}>
            <h2 className="section-title" style={{ marginTop: 0 }}><Icono nombre="qr" size={19} /> Cobro y QR de pago</h2>
            <p style={{ fontSize: 12.5, color: 'var(--gris)', marginTop: 0 }}>Este QR se le muestra a tus pacientes cuando pagan su consulta — el pago te llega directo a ti.</p>
            {datosProfesional.qrPagoUrl && (
              <div style={{ textAlign: 'center', marginBottom: 10 }}>
                <img src={datosProfesional.qrPagoUrl} alt="Mi QR de pago" style={{ width: 160, height: 160, objectFit: 'contain', border: '1px solid var(--marfil-osc)', borderRadius: 6 }} />
              </div>
            )}
            <input type="file" accept="image/*" onChange={alElegirQrPago} disabled={progresoQr !== null} />
            {progresoQr !== null && <div style={{ fontSize: 12, marginTop: 8 }}>Subiendo… {Math.round(progresoQr * 100)}%</div>}

            <label className="campo-label" htmlFor="datosPago" style={{ marginTop: 12, display: 'block' }}>Datos de pago (texto que ve el paciente)</label>
            <textarea id="datosPago" rows="3" value={datosPago} onChange={(e) => setDatosPago(e.target.value)} placeholder="Ej. Cuenta Banco Unión, titular…" />

            {mensajeQr && <div style={{ fontSize: 12, marginTop: 8, color: mensajeQr.tipo === 'ok' ? 'var(--esmeralda)' : 'var(--alerta)' }}>{mensajeQr.texto}</div>}
            <button type="submit" className="btn btn-primary btn-auto" style={{ marginTop: 8 }}>Guardar datos de pago</button>
          </form>
        </div>
      </SeccionesPanelDoctor>

      {mostrarPaciente && (
        <VentanaModal cerrar={() => !enviandoPaciente && setMostrarPaciente(false)}>
          <form className="modal-tarjeta" style={{ maxWidth: 560 }} onClick={(e) => e.stopPropagation()} onSubmit={crearPaciente}>
            <div className="modal-titulo">Registrar paciente</div>
            <div className="modal-sub">Se crea con acceso activo de inmediato.</div>
            <div className="campos-2col">
              <div><label className="campo-label">Nombre</label><input type="text" value={nuevoPaciente.nombre} onChange={(e) => setNuevoPaciente({ ...nuevoPaciente, nombre: e.target.value })} required /></div>
              <div><label className="campo-label">Apellido</label><input type="text" value={nuevoPaciente.apellido} onChange={(e) => setNuevoPaciente({ ...nuevoPaciente, apellido: e.target.value })} required /></div>
              <div><label className="campo-label">Correo</label><input type="email" value={nuevoPaciente.email} onChange={(e) => setNuevoPaciente({ ...nuevoPaciente, email: e.target.value })} required /></div>
              <div>
                <label className="campo-label">Contraseña inicial</label>
                <CampoContrasena value={nuevoPaciente.contrasena} onChange={(e) => setNuevoPaciente({ ...nuevoPaciente, contrasena: e.target.value })} required />
                <div style={{ fontSize: 10.5, color: 'var(--gris)', marginTop: 4 }}>{AYUDA_CONTRASENA}</div>
              </div>
              <div><label className="campo-label">Celular (8 dígitos)</label><input type="text" inputMode="numeric" value={nuevoPaciente.telefono} onChange={(e) => setNuevoPaciente({ ...nuevoPaciente, telefono: e.target.value.replace(/\D/g, '').slice(0, 8) })} required /></div>
              <div><label className="campo-label">Edad</label><input type="number" value={nuevoPaciente.edad} onChange={(e) => setNuevoPaciente({ ...nuevoPaciente, edad: e.target.value })} required /></div>
              <div>
                <label className="campo-label">Sexo</label>
                <select value={nuevoPaciente.sexo} onChange={(e) => setNuevoPaciente({ ...nuevoPaciente, sexo: e.target.value })}>
                  <option>Femenino</option>
                  <option>Masculino</option>
                </select>
              </div>
              <div><label className="campo-label">Estatura aprox.</label><input type="text" value={nuevoPaciente.estatura} onChange={(e) => setNuevoPaciente({ ...nuevoPaciente, estatura: e.target.value })} required /></div>
              <div><label className="campo-label">Peso aprox.</label><input type="text" value={nuevoPaciente.peso} onChange={(e) => setNuevoPaciente({ ...nuevoPaciente, peso: e.target.value })} required /></div>
            </div>
            <label className="campo-label">Lugar donde vive</label>
            <input type="text" value={nuevoPaciente.lugar} onChange={(e) => setNuevoPaciente({ ...nuevoPaciente, lugar: e.target.value })} required />
            {errorPaciente && <div className="registro-error">{errorPaciente}</div>}
            <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
              <button type="button" className="btn btn-outline" onClick={() => setMostrarPaciente(false)}>Cancelar</button>
              <button type="submit" className="btn btn-primary" disabled={enviandoPaciente}>{enviandoPaciente ? 'Creando…' : 'Crear paciente'}</button>
            </div>
          </form>
        </VentanaModal>
      )}
    </div>
  )
}
