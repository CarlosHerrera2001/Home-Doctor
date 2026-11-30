import { useCuentaPresentacion } from '@/Controller/perfil/useCuentaPresentacion.js'
import { Settings, ShieldCheck } from '@/View/compartido/componentes/Icons.jsx'

export default function CabeceraCuenta() {
  const cuenta = useCuentaPresentacion()
  return (
    <header className="cuenta-cabecera">
      <div className="cuenta-cabecera-superior"><span><Settings size={14} /> TU ESPACIO PERSONAL</span><span className="cuenta-etiqueta-estado"><span />{cuenta.activo ? 'Cuenta activa' : 'Mi cuenta'}</span></div>
      <div className="cuenta-cabecera-perfil">
        <div className="cuenta-avatar-principal">{cuenta.foto ? <img src={cuenta.foto} alt="" /> : cuenta.iniciales}<span><ShieldCheck size={15} /></span></div>
        <div className="cuenta-cabecera-nombre"><h1>Configuración de cuenta</h1><p>{cuenta.nombre}</p><span>{cuenta.correo}</span></div>
        <div className="cuenta-tipo-perfil"><span>MI PERFIL</span><strong>{cuenta.tipo}</strong><small>Home Doctor</small></div>
      </div>
    </header>
  )
}
