import { useState } from 'react'
import { useRolesController } from '@/Controller/admin/RolesController.js'
import Icono from '@/View/compartido/componentes/Icono.jsx'
import FotoUsuario from '@/View/compartido/componentes/FotoUsuario.jsx'
import VentanaModal from '@/View/compartido/componentes/VentanaModal.jsx'
import CampoContrasena from '@/View/compartido/componentes/CampoContrasena.jsx'
import { AYUDA_CONTRASENA } from '@/Model/compartido/utils/validacion.js'
import { formatearFecha } from '@/Model/compartido/utils/fechas.js'
import '@/View/css/admin/paginas/DirectorioPersonas.css'
import '@/View/css/admin/paginas/Roles.css'

const ROLES = [
  { nombre: 'Paciente', icono: 'user', descripcion: 'Su atención y seguimiento.', permisos: ['Buscar profesionales y solicitar consultas', 'Mensajes y atención virtual', 'Calificar y enviar denuncias', 'Gestionar sus datos personales'] },
  { nombre: 'Doctor', icono: 'medical', descripcion: 'Su espacio de atención profesional.', permisos: ['Gestionar perfil, títulos y horarios', 'Atender consultas y enviar informes', 'Mensajes y atención virtual', 'Administrar su membresía'] },
  { nombre: 'Administrador', icono: 'key', descripcion: 'La gestión diaria de la plataforma.', permisos: ['Revisar registros y comprobantes', 'Gestionar pacientes y doctores', 'Administrar carreras y especialidades', 'Revisar denuncias y moderación'] },
  { nombre: 'Superadministrador', icono: 'shield', descripcion: 'La administración y los accesos.', permisos: ['Todas las funciones del administrador', 'Crear cuentas de administrador', 'Retirar acceso a otros administradores', 'Editar QR, tarifas y descuentos'] },
]

export default function Roles() {
  const c = useRolesController()
  const [vista, setVista] = useState('equipo')
  const [creacionAbierta, setCreacionAbierta] = useState(false)
  const activos = c.admins.filter(a => a.estado === 'activo').length
  const seleccionado = c.admins.find(a => a.id === c.confirmando)
  async function crear(e) {
    await c.crearAdministrador(e)
    // El formulario se conserva abierto para mostrar el resultado y cualquier error.
  }
  return <div className="roles-pantalla">
    <header className="roles-cabecera">
      <div><div className="admin-eyebrow">SEGURIDAD Y ACCESOS</div><h1>Roles y permisos</h1><p>Organiza tu equipo y consulta los accesos de cada cuenta.</p></div>
      <span className="roles-acceso"><Icono nombre="shield" size={18} />{c.esSuperAdmin ? 'Superadministrador' : 'Administrador'}</span>
    </header>
    <div className="roles-resumen">
      <div><Icono nombre="users" size={22} /><span><strong>{c.admins.length}</strong> Cuentas de administración</span></div>
      <div><Icono nombre="check" size={22} /><span><strong>{activos}</strong> Cuentas activas</span></div>
      <div><Icono nombre="shield" size={22} /><span><strong>{c.admins.filter(a => a.superadmin === true).length}</strong> Superadministradores</span></div>
    </div>
    <nav className="roles-navegacion" aria-label="Secciones de roles">
      <button type="button" aria-pressed={vista === 'equipo'} className={vista === 'equipo' ? 'activa' : ''} onClick={() => setVista('equipo')}>Equipo administrador</button>
      <button type="button" aria-pressed={vista === 'permisos'} className={vista === 'permisos' ? 'activa' : ''} onClick={() => setVista('permisos')}>Permisos por rol</button>
    </nav>
    {!creacionAbierta && c.aviso && <div className="banner-ok" role="status">{c.aviso}</div>}
    {!creacionAbierta && c.error && <div className="banner-error" role="alert">{c.error}</div>}
    {vista === 'equipo' ? <section aria-label="Equipo administrador">
      <div className="roles-seccion-titulo"><div><h2>Personas con acceso</h2><p>Revisa quién administra la plataforma y el estado de cada cuenta.</p></div>
        {c.esSuperAdmin && <button type="button" className="btn btn-primary btn-auto" onClick={() => { c.setError(''); c.setAviso(''); setCreacionAbierta(true) }}>+ Nuevo administrador</button>}
      </div>
      {c.cargando ? <p role="status">Cargando equipo…</p> : <>
        {!c.haySuperAdmin && <div className="banner-error">No hay un superadministrador asignado. Revisa la configuración de las cuentas en Firebase.</div>}
        <div className="roles-equipo">
          {c.admins.map(a => <article className="roles-persona" key={a.id}>
            <div className="roles-persona-identidad"><FotoUsuario fotoUrl={a.fotoUrl} nombre={a.nombre || a.email} /><div><h3>{a.nombre || 'Administrador'}</h3><p>{a.email}</p></div></div>
            <div className="roles-etiquetas"><span className="roles-rol">{a.superadmin === true ? 'Superadministrador' : 'Administrador'}</span><span className={`status-pill ${a.estado === 'activo' ? 'status-active' : 'status-blocked'}`}>{a.estado === 'activo' ? 'Activo' : a.estado === 'congelada' ? 'Acceso retirado' : a.estado || 'Sin estado'}</span></div>
            <p className="roles-fecha">{a.fechaRegistro ? `Registrado el ${formatearFecha(a.fechaRegistro)}` : 'Sin fecha de registro'}</p>
            <div className="roles-persona-pie">{a.superadmin === true ? <span><Icono nombre="shield" size={15} /> Cuenta protegida</span> : c.esSuperAdmin && a.estado === 'activo' ? <button type="button" className="mini-btn danger" onClick={() => { c.setError(''); c.setConfirmando(a.id) }}>Retirar acceso</button> : <span>{a.estado === 'congelada' ? 'Esta cuenta conserva su historial.' : 'Gestión a cargo del superadministrador.'}</span>}</div>
          </article>)}
        </div>
        {c.admins.length === 0 && <p className="web-sub">No hay administradores registrados.</p>}
      </>}
      {!c.esSuperAdmin && <p className="roles-nota"><Icono nombre="lock" size={16} /> Solo el superadministrador puede crear administradores o retirar su acceso.</p>}
    </section> : <section className="roles-permisos" aria-label="Permisos por rol">
      {ROLES.map(rol => <article className="roles-permiso" key={rol.nombre}><div className="admin-cat-icon"><Icono nombre={rol.icono} size={23} /></div><h2>{rol.nombre}</h2><p>{rol.descripcion}</p><ul>{rol.permisos.map(permiso => <li key={permiso}><Icono nombre="check" size={15} />{permiso}</li>)}</ul></article>)}
      <p className="roles-nota">Este resumen describe las funciones de cada rol. Los permisos se aplican mediante las reglas de seguridad de la plataforma.</p>
    </section>}
    {creacionAbierta && <VentanaModal cerrar={() => !c.creando && setCreacionAbierta(false)}>
      <form className="modal-tarjeta roles-formulario" onSubmit={crear} data-testid="form-crear-admin">
        <h2 className="modal-titulo">Nuevo administrador</h2><p className="modal-sub">La cuenta queda activa al crearla. Su titular podrá cambiar la contraseña desde Configuración.</p>
        <div className="campos-2col">
          <div><label className="campo-label" htmlFor="adm-nombre">Nombre completo</label><input id="adm-nombre" required value={c.nuevo.nombre} onChange={e => c.setNuevo({ ...c.nuevo, nombre: e.target.value })} /></div>
          <div><label className="campo-label" htmlFor="adm-telefono">Celular</label><input id="adm-telefono" type="tel" value={c.nuevo.telefono} onChange={e => c.setNuevo({ ...c.nuevo, telefono: e.target.value })} /></div>
        </div>
        <label className="campo-label" htmlFor="adm-email">Correo</label><input id="adm-email" type="email" autoComplete="off" required value={c.nuevo.email} onChange={e => c.setNuevo({ ...c.nuevo, email: e.target.value })} />
        <label className="campo-label" htmlFor="adm-clave">Contraseña inicial</label><CampoContrasena id="adm-clave" required value={c.nuevo.contrasena} onChange={e => c.setNuevo({ ...c.nuevo, contrasena: e.target.value })} /><p className="roles-nota">{AYUDA_CONTRASENA}</p>
        {c.error && <p className="registro-error" role="alert">{c.error}</p>}{c.aviso && <p className="banner-ok" role="status">{c.aviso}</p>}
        <div className="roles-modal-acciones"><button type="button" className="btn btn-outline" disabled={c.creando} onClick={() => setCreacionAbierta(false)}>Cerrar</button><button type="submit" className="btn btn-primary" disabled={c.creando}>{c.creando ? 'Creando…' : 'Crear administrador'}</button></div>
      </form>
    </VentanaModal>}
    {seleccionado && <VentanaModal cerrar={() => !c.retirando && c.setConfirmando(null)}><div className="modal-tarjeta"><h2 className="modal-titulo">¿Retirar acceso?</h2><p className="modal-sub">{seleccionado.nombre || seleccionado.email} dejará de entrar al portal administrador. Su cuenta y su historial se conservarán.</p><div className="roles-modal-acciones"><button type="button" className="btn btn-outline" disabled={c.retirando} onClick={() => c.setConfirmando(null)}>Cancelar</button><button type="button" className="btn btn-danger" disabled={c.retirando} onClick={() => c.quitarAdministrador(seleccionado)}>{c.retirando ? 'Guardando…' : 'Retirar acceso'}</button></div></div></VentanaModal>}
  </div>
}
