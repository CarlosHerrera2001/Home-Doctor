import MapacheSaludando from '@/View/compartido/componentes/MapacheSaludando.jsx'

// Mascota de Home Doctor (el mapache doctor) para pantallas vacías o mensajes de éxito/error — le da
// identidad propia a la app en vez de solo un texto gris. `texto` es el mensaje que acompaña a
// la imagen; `tamano` controla qué tan grande se ve (más chico para espacios reducidos).
export default function MascotaVacio({ texto, tamano = 220 }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, padding: '24px 0', textAlign: 'center' }}>
      <MapacheSaludando className="mascota-vacio-saludo" style={{ width: tamano, height: tamano }} />
      {texto && <p className="web-sub" style={{ margin: 0, maxWidth: 480, fontSize: 17, lineHeight: 1.7 }}>{texto}</p>}
    </div>
  )
}
