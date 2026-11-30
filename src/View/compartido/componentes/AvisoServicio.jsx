import { useEffect, useState } from 'react'
import VentanaModal from '@/View/compartido/componentes/VentanaModal.jsx'
import { TriangleAlert } from 'lucide-react'
import '@/View/css/compartido/componentes/AvisoServicio.css'

export default function AvisoServicio() {
  const [aviso, setAviso] = useState(null)
  useEffect(() => {
    const recibir = e => setAviso(e.detail)
    window.addEventListener('home-doctor:aviso', recibir)
    return () => window.removeEventListener('home-doctor:aviso', recibir)
  }, [])
  if (!aviso) return null
  function cerrar() { setAviso(null); aviso.resolver() }
  return <VentanaModal cerrar={cerrar} etiqueta="Acceso al servicio">
    <section className="modal-tarjeta aviso-servicio">
      <div className="aviso-servicio-icono"><TriangleAlert size={32} aria-hidden="true" /></div>
      <h2 className="aviso-servicio-titulo">Advertencia</h2>
      <p className="aviso-servicio-mensaje">{aviso.mensaje}</p>
      <button type="button" className="btn btn-primary aviso-servicio-boton" onClick={cerrar}>Entendido</button>
    </section>
  </VentanaModal>
}
