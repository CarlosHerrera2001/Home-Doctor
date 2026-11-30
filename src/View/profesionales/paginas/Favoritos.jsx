import { useFavoritosController } from '@/Controller/profesionales/FavoritosController.js'

import TarjetaDoctor from '@/View/profesionales/componentes/TarjetaDoctor.jsx'
import MascotaVacio from '@/View/compartido/componentes/MascotaVacio.jsx'

export default function Favoritos() {
  const { cargando, doctores } = useFavoritosController()

  return (
    <div>
      <div className="admin-eyebrow">
        RED MÉDICA DE CONFIANZA
        <span className="vivo"><span className="punto" /> Sincronización en vivo</span>
      </div>
      <h1 className="web-h1">Mis doctores de confianza</h1>
      {cargando && <p className="web-sub">Cargando…</p>}
      {!cargando && doctores.length === 0 ? (
        <MascotaVacio texto="Aún no marcaste ningún profesional como favorito — toca el ♥ en su tarjeta para guardarlo aquí." />
      ) : (
        <div className="web-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginTop: 20 }}>
          {doctores.map((doctor) => (
            <TarjetaDoctor key={doctor.id} doctor={doctor} />
          ))}
        </div>
      )}
    </div>
  )
}
