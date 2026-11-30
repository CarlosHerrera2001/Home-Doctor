import Logo from '@/View/compartido/componentes/Logo.jsx'
export default function MarcaPortal({ portal }) {
  return <div className="admin-logo-row"><div className="admin-logo-mark"><Logo size={39} /></div><div><div className="admin-logo-word">Home Doctor</div><div className="admin-logo-sub">{portal}</div></div></div>
}
