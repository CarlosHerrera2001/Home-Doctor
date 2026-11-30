let carga
const cache=new Map()
export const mapsConfigurado=()=>!!import.meta.env.VITE_GOOGLE_MAPS_API_KEY
async function cargarMaps(){
  if(globalThis.google?.maps?.importLibrary)return globalThis.google.maps
  if(!mapsConfigurado())throw new Error('Falta configurar la clave de Google Maps para localizar direcciones.')
  if(!carga)carga=new Promise((resolve,reject)=>{
    const script=document.createElement('script'),callback=`homeDoctorMaps${Date.now()}`
    const timer=setTimeout(()=>fallar(),20000)
    function fallar(){clearTimeout(timer);delete window[callback];script.remove();carga=null;reject(new Error('No se pudo cargar Google Maps. Revisa la clave y las APIs habilitadas.'))}
    window[callback]=()=>{clearTimeout(timer);delete window[callback];resolve(window.google.maps)}
    script.async=true;script.onerror=fallar
    script.src=`https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(import.meta.env.VITE_GOOGLE_MAPS_API_KEY)}&loading=async&v=weekly&language=es&callback=${callback}`
    document.head.appendChild(script)
  })
  return carga
}
export async function localizarDireccion(direccion){
  const clave=direccion.trim();if(!clave)throw new Error('Escribe primero la dirección del laboratorio.')
  if(cache.has(clave))return cache.get(clave)
  const pendiente=(async()=>{
    const maps=await cargarMaps(),{Geocoder}=await maps.importLibrary('geocoding')
    const {results}=await new Geocoder().geocode({address:clave,region:'BO'})
    const resultado=results?.[0]
    if(!resultado)throw new Error('No se encontró esa dirección. Añade calle, número y ciudad.')
    if(resultado.partial_match)throw new Error('La dirección es ambigua. Completa calle, número y ciudad o usa la ubicación GPS del laboratorio.')
    return {coordenadas:{lat:resultado.geometry.location.lat(),lng:resultado.geometry.location.lng()},placeId:resultado.place_id||'',direccion:resultado.formatted_address}
  })()
  cache.set(clave,pendiente)
  try{return await pendiente}catch(e){cache.delete(clave);throw e}
}
export function obtenerGPS(){
  return new Promise((resolve,reject)=>{
    if(!navigator.geolocation){reject(new Error('Tu dispositivo no permite obtener la ubicación.'));return}
    navigator.geolocation.getCurrentPosition(p=>resolve({lat:p.coords.latitude,lng:p.coords.longitude,precision:p.coords.accuracy}),e=>reject(new Error(e.code===1?'No autorizaste el GPS. Puedes seguir buscando por laboratorio o análisis.':e.code===3?'El GPS tardó demasiado. Intenta de nuevo.':'No se pudo obtener tu ubicación. Revisa que el GPS esté activado.')),{enableHighAccuracy:true,timeout:15000,maximumAge:60000})
  })
}
