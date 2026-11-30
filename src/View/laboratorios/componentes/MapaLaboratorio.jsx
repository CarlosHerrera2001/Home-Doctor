import { useState } from 'react'
import { Car,Footprints,Navigation } from 'lucide-react'
import { coordenadasValidas,enlaceComoLlegar } from '@/Model/laboratorios/ubicacion'
export default function MapaLaboratorio({ubicacion,nombre,coordenadas,placeId}) {
  const key=import.meta.env.VITE_GOOGLE_MAPS_API_KEY
  const [modo,setModo]=useState('driving')
  const destino=coordenadasValidas(coordenadas)?`${coordenadas.lat},${coordenadas.lng}`:`${nombre}, ${ubicacion}`
  return <section className="lab-mapa"><h2>Ubicación y cómo llegar</h2><p>{ubicacion}</p>{key?<iframe title={`Ubicación de ${nombre}`} width="100%" height="280" loading="lazy" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" src={`https://www.google.com/maps/embed/v1/place?key=${encodeURIComponent(key)}&q=${encodeURIComponent(placeId?`place_id:${placeId}`:destino)}`}/>:<p className="lab-nota">El mapa integrado estará disponible cuando se configure Google Maps. Puedes consultar la ruta con el botón de abajo.</p>}<div className="lab-modos-ruta" role="group" aria-label="Medio de transporte"><button type="button" aria-pressed={modo==='driving'} onClick={()=>setModo('driving')}><Car size={19}/>En auto</button><button type="button" aria-pressed={modo==='walking'} onClick={()=>setModo('walking')}><Footprints size={19}/>A pie</button></div><a className="lab-ruta-boton" href={enlaceComoLlegar({nombre,ubicacion,coordenadas,placeId},modo)} target="_blank" rel="noopener noreferrer"><Navigation size={18}/>Cómo llegar {modo==='walking'?'a pie':'en auto'}</a><p className="rank-meta">Google Maps se abrirá con la ruta, la distancia de recorrido y el tiempo estimado. Puede solicitar tu ubicación para usarla como punto de partida.</p></section>
}
