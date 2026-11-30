import { useRedesDoctor } from '@/Controller/perfil/RedesDoctorController'
import RedesSociales from '@/View/compartido/componentes/RedesSociales'
import '@/View/css/laboratorios.css'
export default function RedesDoctor(){const c=useRedesDoctor();return <form className="card-plain" onSubmit={c.guardar}><h2 className="section-title">Mis redes sociales</h2><RedesSociales valor={c.redes} onChange={c.setRedes} deshabilitado={c.guardando}/><button className="btn btn-primary btn-auto" disabled={c.guardando}>Guardar redes</button>{c.aviso&&<p role="status">{c.aviso}</p>}</form>}
