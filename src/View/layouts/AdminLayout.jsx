import { FlaskConical, Gift } from 'lucide-react'
import { useCerrarSesion } from '@/Controller/auth/useCerrarSesion.js'
import { useContadoresAdmin } from '@/Controller/admin/useContadoresAdmin.js'
import MarcaPortal from '@/View/compartido/componentes/MarcaPortal.jsx'
import { iniciales } from '@/Model/compartido/utils/texto.js'
import '@/View/css/globales/admin-compact.css'
import '@/View/css/globales/estadisticas.css'
import { Fragment, useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutGrid, ClipboardCheck, Tags, Stethoscope, Users, CreditCard,
  Wallet, ShieldAlert, KeyRound, Settings, LogOut, Search, MessageSquareWarning,
} from '@/View/compartido/componentes/Icons.jsx'
import CuentaRestringida from '@/View/auth/componentes/CuentaRestringida.jsx'
import { useAuth } from '@/Controller/auth/AuthContext.jsx'
import NotificacionesBell from '@/View/notificaciones/componentes/NotificacionesBell.jsx'
import { encontrarSeccion } from '@/Model/compartido/utils/texto.js'

const ITEMS = [

  { to: '/admin/inicio', label: 'Inicio y estadísticas', Icono: LayoutGrid },
  { to: '/admin/solicitudes', label: 'Solicitudes de registro', Icono: ClipboardCheck, contador: 'solicitudes' },
  { to: '/admin/categorias', label: 'Categorías de especialidad', Icono: Tags },
  { to: '/admin/doctores', label: 'Doctores registrados', Icono: Stethoscope },
  { to: '/admin/laboratorios', label: 'Laboratorios', Icono: FlaskConical, contador:'laboratorios' },
  { to: '/admin/usuarios', label: 'Usuarios y pacientes', Icono: Users },
  { to: '/admin/suscripciones', label: 'Pagos y membresías de doctores', Icono: CreditCard, contador: 'suscripciones' },
  { to: '/admin/pagos', label: 'Pagos de consultas', Icono: Wallet },
  { to: '/admin/denuncias', label: 'Denuncias y moderación', Icono: ShieldAlert, contador: 'denuncias' },
  { to: '/admin/comentarios-denunciados', label: 'Comentarios denunciados', Icono: MessageSquareWarning, contador: 'comentarios' },
  { to: '/admin/roles', label: 'Roles y permisos', Icono: KeyRound },
  { to: '/admin/comunicados', label: 'Notificaciones a doctores', Icono: MessageSquareWarning },
  { to: '/admin/beneficios', label: 'Meses gratis', Icono: Gift },
  { to: '/admin/configuracion', label: 'Configuración', Icono: Settings },
]

const GRUPOS = { '/admin/inicio': 'Vista general', '/admin/doctores': 'Personas y actividad', '/admin/denuncias': 'Supervisión', '/admin/comunicados': 'Comunicación', '/admin/configuracion': 'Tu espacio' }

// Cuántas solicitudes y denuncias están pendientes, para los contadores de la barra lateral.
export default function AdminLayout() {
  const cerrarSesion = useCerrarSesion()
  const { estado, perfil, usuario, esSuperAdmin } = useAuth()
  const navigate = useNavigate()
  const contadores = useContadoresAdmin()
  const [busqueda, setBusqueda] = useState('')

  // Un admin solo puede estar 'activo' o 'congelada' (ver cuentas que nunca se borran) — se
  // compara directo contra 'activo' en vez de esBloqueo(), que no cubre "congelada".
  if (estado !== 'activo') return <CuentaRestringida />



  function buscar(e) {
    e.preventDefault()
    if (!busqueda.trim()) return
    // Si lo escrito es el nombre de una sección del menú (ej. "categorías"), va directo ahí;
    // si no, busca doctores por nombre/especialidad como antes.
    const ruta = encontrarSeccion(ITEMS, busqueda)
    navigate(ruta ?? `/admin/doctores?q=${encodeURIComponent(busqueda.trim())}`)
  }

  return (
    <div className="admin-shell" data-portal={esSuperAdmin ? 'superadmin' : 'admin'}>
      <aside className="admin-sidebar">
        <MarcaPortal portal="Admin Central" />
        <div className="admin-rol-linea">
          <span className="punto" />
          {esSuperAdmin ? 'Super administrador' : 'Administrador'}
        </div>

        {ITEMS.map((item, index) => {
          const conteo = contadores[item.contador] || 0
          return (
            <Fragment key={item.to}>
            {GRUPOS[item.to] && <div className="portal-nav-group">{GRUPOS[item.to]}</div>}
            <NavLink key={item.to} to={item.to} style={{ '--nav-delay': `${index * 30}ms` }} className={({ isActive }) => `admin-nav-item${isActive ? ' on' : ''}`}>
              <span className="admin-nav-icon"><item.Icono size={17} strokeWidth={2} /></span>
              <span className="admin-nav-label">{item.label}</span>
              {item.contador && conteo > 0 && (
                <span className={`admin-nav-badge ${item.contador === 'solicitudes' ? 'alerta' : 'ambar'}`}>{conteo}</span>
              )}
            </NavLink>
            </Fragment>
          )
        })}

        <div className="admin-sidebar-footer">
          <div className="admin-avatar">{iniciales(perfil?.nombre)}</div>
          <div className="admin-footer-info">
            <div className="admin-footer-nombre">{perfil?.nombre ?? 'Administrador'}</div>
            <div className="admin-footer-email">{usuario?.email}</div>
          </div>
          <button type="button" className="admin-logout-btn" onClick={cerrarSesion} aria-label="Cerrar sesión" title="Cerrar sesión"><LogOut size={16} /></button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <form className="admin-topbar-search" onSubmit={buscar}>
            <Search size={15} />
            <input type="text" placeholder="Buscar doctor por nombre o especialidad…" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
          </form>
          <div className="admin-topbar-spacer" />
          <div className="admin-topbar-pill"><span className="punto" /> Sistema en línea</div>
          <NotificacionesBell />
          <NavLink to="/admin/configuracion" className="admin-topbar-icon" aria-label="Configuración" title="Configuración"><Settings size={16} /></NavLink>
        </header>
        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
