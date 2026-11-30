import { NavLink,Outlet } from 'react-router-dom'
import { useAuth } from '@/Controller/auth/AuthContext'
import { useCerrarSesion } from '@/Controller/auth/useCerrarSesion'
import MarcaPortal from '@/View/compartido/componentes/MarcaPortal'
import CuentaRestringida from '@/View/auth/componentes/CuentaRestringida'
import NotificacionesBell from '@/View/notificaciones/componentes/NotificacionesBell'
import LlamadaEntranteBanner from '@/View/chat/componentes/LlamadaEntranteBanner'
import '@/View/css/laboratorios.css'

export default function LaboratorioLayout(){
  const {estado,perfil}=useAuth(),cerrar=useCerrarSesion()
  if(!['activo','pendiente'].includes(estado))return <CuentaRestringida/>
  return <div className="admin-shell" data-portal="laboratorio"><aside className="admin-sidebar"><MarcaPortal portal="Portal laboratorio"/><nav className="admin-nav">{[['/laboratorio/perfil','Mi laboratorio'],['/laboratorio/editar','Editar perfil y análisis'],['/laboratorio/informes','Informes y resultados'],['/laboratorio/referencias','Intervalos de referencia'],['/laboratorio/mensajes','Mensajes'],['/laboratorio/suscripcion','Membresía y pagos']].map(([to,label])=><NavLink key={to} to={to} className={({isActive})=>`admin-nav-item${isActive?' on':''}`}>{label}</NavLink>)}</nav><div style={{marginTop:'auto',padding:20}}><strong>{perfil?.nombre}</strong><button type="button" className="mini-btn" onClick={cerrar}>Cerrar sesión</button></div></aside><main className="admin-main"><header className="admin-topbar"><strong>Mi laboratorio · Home Doctor</strong><NotificacionesBell/></header><div className="admin-content"><nav className="lab-navegacion lab-nav-movil">{[['/laboratorio/perfil','Mi laboratorio'],['/laboratorio/editar','Editar perfil'],['/laboratorio/informes','Informes y resultados'],['/laboratorio/referencias','Intervalos de referencia'],['/laboratorio/mensajes','Mensajes'],['/laboratorio/suscripcion','Membresía']].map(([to,label])=><NavLink key={to} to={to}>{label}</NavLink>)}</nav><Outlet/></div></main><LlamadaEntranteBanner base="/laboratorio"/></div>
}
