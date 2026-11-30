import { FlaskConical } from 'lucide-react'
import { useCerrarSesion } from '@/Controller/auth/useCerrarSesion.js'
import { useRevisionesConsultas } from '@/Controller/compartido/useRevisionesConsultas.js'
import MarcaPortal from '@/View/compartido/componentes/MarcaPortal.jsx'
import { iniciales } from '@/Model/compartido/utils/texto.js'
import { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { Home, Search, Heart, CalendarDays, ClipboardList, MessageSquare, User, Settings, LogOut } from '@/View/compartido/componentes/Icons.jsx'

import CuentaRestringida from '@/View/auth/componentes/CuentaRestringida.jsx'
import LlamadaEntranteBanner from '@/View/chat/componentes/LlamadaEntranteBanner.jsx'
import NotificacionesBell from '@/View/notificaciones/componentes/NotificacionesBell.jsx'
import TutorialInicio from '@/View/onboarding/componentes/TutorialInicio.jsx'
import { useAuth } from '@/Controller/auth/AuthContext.jsx'
import { encontrarSeccion } from '@/Model/compartido/utils/texto.js'

const ITEMS = [

  { to: '/paciente/inicio', label: 'Inicio', Icono: Home },
  { to: '/paciente/buscar', label: 'Buscar doctores', Icono: Search },
  { to: '/paciente/laboratorios', label: 'Laboratorios', Icono: FlaskConical },
  { to: '/paciente/favoritos', label: 'Mis doctores', Icono: Heart },
  { to: '/paciente/consultas', label: 'Mis consultas', Icono: CalendarDays },
  { to: '/paciente/informes', label: 'Mis informes y recetas', Icono: ClipboardList },
    { to: '/paciente/laboratorio-informes', label: 'Resultados de laboratorio', Icono: ClipboardList },
  { to: '/paciente/mensajes', label: 'Mensajes', Icono: MessageSquare },
  { to: '/paciente/perfil', label: 'Mi perfil', Icono: User },
  { to: '/paciente/configuracion', label: 'Configuración', Icono: Settings },
]

export default function PacienteLayout() {
  const cerrarSesion = useCerrarSesion()
  const { estado, perfil, usuario } = useAuth()
  useRevisionesConsultas(usuario, estado)
  const navigate = useNavigate()
  const [busqueda, setBusqueda] = useState('')

  // Perezoso (sin backend/cron): avisa una sola vez por consulta si tiene una habilitada para
  // hoy o mañana. Va antes del return de abajo porque los Hooks no pueden ser condicionales.

  // Perezoso también: cancela solicitudes con más de 24h sin comprobante de pago.

  // Perezoso también: una consulta habilitada cuya fecha ya pasó se marca sola como finalizada.

  // Antes solo miraba esBloqueo(estado) (bloqueado/bloqueado_temporal) — un paciente nunca tenía
  // otro estado "no activo" posible. Ahora también existe "congelada" (ver sección de cuentas que
  // nunca se borran), así que se compara contra 'activo' directamente para no dejarla pasar.
  if (estado !== 'activo') return <CuentaRestringida />



  function buscar(e) {
    e.preventDefault()
    if (!busqueda.trim()) return
    // Si lo escrito es el nombre de una sección del menú (ej. "mi perfil"), va directo ahí;
    // si no, busca doctores por nombre/especialidad como antes.
    const ruta = encontrarSeccion(ITEMS, busqueda)
    navigate(ruta ?? `/paciente/buscar?q=${encodeURIComponent(busqueda.trim())}`)
  }

  return (
    <div className="admin-shell" data-portal="paciente">
      <LlamadaEntranteBanner base="/paciente" />
      <aside className="admin-sidebar">
        <MarcaPortal portal="Portal paciente" />

        {ITEMS.map((item) => (
          <NavLink key={item.to} to={item.to} className={({ isActive }) => `admin-nav-item${isActive ? ' on' : ''}`}>
            <span className="admin-nav-icon"><item.Icono size={17} strokeWidth={2} /></span>
            <span className="admin-nav-label">{item.label}</span>
          </NavLink>
        ))}

        <div className="admin-sidebar-footer">
          <div className="admin-avatar">{iniciales(perfil?.nombre)}</div>
          <div className="admin-footer-info">
            <div className="admin-footer-nombre">{perfil?.nombre ?? 'Paciente'}</div>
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
          <div className="admin-topbar-pill"><span className="punto" /> Sincronización en vivo</div>
          <NotificacionesBell />
        </header>
        <main className="admin-content">
          <Outlet />
        </main>
      </div>
      <TutorialInicio />
    </div>
  )
}
