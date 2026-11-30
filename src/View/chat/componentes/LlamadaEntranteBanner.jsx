import { useLlamadaEntranteBannerController } from '@/Controller/chat/components/LlamadaEntranteBannerController.js'
import Icono from '@/View/compartido/componentes/Icono.jsx'

// Aviso fijo arriba de la pantalla cuando alguien llama y la persona no tiene ese chat abierto.
// Al tocar "Ver" se abre esa conversación, donde ChatVentana ya sabe mostrar la pantalla de llamada.
export default function LlamadaEntranteBanner({ base }) {
  const { navigate, entrante } = useLlamadaEntranteBannerController({ base })

  if (!entrante) return null

  return (
    <div className="llamada-banner" onClick={() => navigate(`${base}/mensajes/${entrante.llamanteId}`)}>
      <span>{entrante.tipo === 'video' ? <Icono nombre="video" size={19} /> : <Icono nombre="phone" size={19} />} {entrante.nombre} te está llamando…</span>
      <button type="button" className="btn btn-ok btn-auto">Ver</button>
    </div>
  )
}
