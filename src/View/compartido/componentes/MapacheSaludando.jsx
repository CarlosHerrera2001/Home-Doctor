import { useId } from 'react'
import mapache from '@/View/css/imagenes/mascota/mapache-saludando.png'
import '@/View/css/compartido/componentes/MapacheSaludando.css'

// Dos recortes de la misma ilustración: el cuerpo queda fijo y la mano gira desde la muñeca.
const MANO = 'M884 728 L881 650 L910 608 L935 628 L950 580 L998 580 L1020 612 L1065 612 L1090 682 L1090 742 L1010 798 L951 798 Z'

export default function MapacheSaludando({ className = '', style }) {
  const id = useId().replaceAll(':', '')
  const cuerpoId = `mapache-cuerpo-${id}`
  const manoId = `mapache-mano-${id}`
  return (
    <div className={`mapache-saludo${className ? ` ${className}` : ''}`} style={style} role="img" aria-label="Mapache doctor saludando">
      <svg viewBox="-45 -20 1240 1460" aria-hidden="true" focusable="false">
        <defs>
          <clipPath id={cuerpoId}>
            <path d={`M0 0 H1122 V1402 H0 Z ${MANO}`} clipRule="evenodd" fillRule="evenodd" />
          </clipPath>
          <clipPath id={manoId}><path d={MANO} /></clipPath>
        </defs>
        <image href={mapache} width="1122" height="1402" clipPath={`url(#${cuerpoId})`} />
        <g className="mapache-saludo-mano">
          <image href={mapache} width="1122" height="1402" clipPath={`url(#${manoId})`} />
        </g>
      </svg>
    </div>
  )
}
