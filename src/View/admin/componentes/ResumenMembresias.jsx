import { Link } from 'react-router-dom'
import { useSuscripcionesAdmin } from '@/Controller/consultas/useSuscripciones.js'

export default function ResumenMembresias() {
  const {suscripciones,cargando}=useSuscripcionesAdmin()
  const aprobadas=suscripciones.filter(s=>s.estado==='activa')
  const pendientes=suscripciones.filter(s=>s.estado==='pago_en_revision')
  const moneda=valor=>new Intl.NumberFormat('es-BO',{minimumFractionDigits:2,maximumFractionDigits:2}).format(valor)
  const suma=filas=>filas.reduce((total,s)=>total+(Number(s.precio)||0),0)
  return <section style={{marginBottom:20}}><h2 className="section-title">Pagos de doctores a Home Doctor</h2><div className="web-grid" style={{gridTemplateColumns:'repeat(auto-fit,minmax(240px,1fr))'}}>
    <div className="admin-feature-card"><div className="overline">Membresías aprobadas</div><div className="titulo">Ingresos de la plataforma</div><div className="numero">{cargando?'…':`Bs ${moneda(suma(aprobadas))}`}</div><p>{aprobadas.length} pagos aprobados de doctores.</p><Link className="mini-btn" to="/admin/suscripciones?estado=activa">Ver pagos aprobados</Link></div>
    <div className="admin-feature-card c-ambar"><div className="overline">Pendientes de habilitar</div><div className="titulo">Comprobantes por validar</div><div className="numero">{cargando?'…':pendientes.length}</div><p>Bs {moneda(suma(pendientes))} en revisión.</p><Link className="mini-btn" to="/admin/suscripciones?estado=pago_en_revision">Revisar y habilitar doctores</Link></div>
  </div></section>
}
