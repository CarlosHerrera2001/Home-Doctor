import { Children, useId, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import '@/View/css/perfil/componentes/CuentaModerna.css'
import { Image, KeyRound, User, Bell, LogOut, ClipboardCheck, ArrowRight, ShieldCheck, CreditCard } from '@/View/compartido/componentes/Icons.jsx'
import MapacheSaludando from '@/View/compartido/componentes/MapacheSaludando.jsx'

const ICONOS = { 'Foto de perfil': Image, Seguridad: KeyRound, 'Mis datos': User, Especialidades: ClipboardCheck, Documentos: ClipboardCheck, 'Pagos y membresías': CreditCard, Notificaciones: Bell, Sesión: LogOut }
const CONSEJOS = {
  'Foto de perfil': ['Una imagen que te represente', 'Elige una foto clara y bien iluminada, donde se vea tu rostro.', 'Puedes cambiarla cuando quieras. Se admite JPG o PNG de hasta 5 MB.'],
  Seguridad: ['Tu tranquilidad empieza aquí', 'Usa una contraseña única y evita compartir tus datos de acceso.', 'Para actualizarla necesitas confirmar tu contraseña actual.'],
  'Mis datos': ['Conocerte ayuda a cuidarte', 'Mantén tus datos personales y tu teléfono actualizados.', 'Revisa la información y pulsa Guardar para aplicar tus cambios.'],
  Especialidades: ['Tu formación, en un solo perfil', 'Añade las especialidades que forman parte de tu trayectoria profesional.', 'Selecciona una principal y guarda los cambios. Los pacientes podrán encontrarte por cualquiera de ellas.'],
  Documentos: ['Tu experiencia, respaldada', 'Organiza tus títulos y documentos profesionales en tu perfil.', 'Comprueba que las fotografías se lean claramente antes de subirlas.'],
  'Pagos y membresías': ['Pagos claros y organizados', 'Administra el QR y los datos de pago de las suscripciones profesionales.', 'Las tarifas mensual, semestral y anual se muestran junto al QR. Guarda los cambios para actualizar los datos de pago.'],
  Notificaciones: ['Mantente al tanto', 'Aquí encuentras las opciones de avisos de tu cuenta.', 'Revisa también la campanita del portal para consultar los avisos recibidos.'],
  Sesión: ['Cuida el acceso a tu cuenta', 'Cierra tu sesión cuando utilices un equipo compartido.', 'Podrás volver a entrar con tu correo y contraseña.'],
}

export default function PanelesCuenta({ children, etiquetas }) {
  const [params] = useSearchParams()
  const [activo, setActivo] = useState(() => params.get('seccion') === 'datos' ? Math.max(0, etiquetas.indexOf('Mis datos')) : 0)
  const id = useId()
  const paneles = Children.toArray(children).flatMap(columna => Children.toArray(columna.props.children))
  const consejo = CONSEJOS[etiquetas[activo]] || CONSEJOS['Mis datos']
  return (
    <div className="cuenta-paneles">
      <nav className="cuenta-pestanas" aria-label="Secciones de configuración">
        {etiquetas.map((nombre, i) => {
          const Icono = ICONOS[nombre] || User
          return <button key={nombre} type="button" aria-pressed={activo === i}
            aria-controls={`${id}-panel-${i}`} className={activo === i ? 'activa' : ''} onClick={() => setActivo(i)}><Icono size={17} /><span>{nombre}</span></button>
        })}
      </nav>
      <div className={`cuenta-contenido-diseno${etiquetas[activo] === 'Pagos y membresías' ? ' cuenta-contenido-pagos' : ''}`}>
        <div className="cuenta-edicion">
          <div className="cuenta-edicion-etiqueta"><span>PERSONALIZA TU EXPERIENCIA</span><ArrowRight size={16} /></div>
          {paneles.map((panel, i) => <section key={i} id={`${id}-panel-${i}`} hidden={activo !== i} className="cuenta-panel" aria-label={etiquetas[i]}>{panel}</section>)}
          <div className="cuenta-edicion-pie"><ShieldCheck size={16} /><span>Administra tu información desde tu cuenta.</span></div>
        </div>
        <aside className="cuenta-consejo" aria-label="Consejo para tu perfil">
          <div className="cuenta-consejo-insignia">TE ACOMPAÑAMOS</div>
          <MapacheSaludando className="cuenta-consejo-mascota" />
          <h2>{consejo[0]}</h2><p>{consejo[1]}</p><div className="cuenta-consejo-nota">{consejo[2]}</div>
        </aside>
      </div>
    </div>
  )
}
