export function coordenadasValidas(p) {
  return !!p && typeof p.lat==='number' && typeof p.lng==='number' && Number.isFinite(p.lat) && Number.isFinite(p.lng) && Math.abs(p.lat)<=90 && Math.abs(p.lng)<=180
}
export function distanciaKm(origen,destino) {
  if(!coordenadasValidas(origen)||!coordenadasValidas(destino))return null
  const rad=v=>v*Math.PI/180,dLat=rad(destino.lat-origen.lat),dLng=rad(destino.lng-origen.lng)
  const a=Math.sin(dLat/2)**2+Math.cos(rad(origen.lat))*Math.cos(rad(destino.lat))*Math.sin(dLng/2)**2
  return 6371*2*Math.atan2(Math.sqrt(Math.min(1,a)),Math.sqrt(Math.max(0,1-a)))
}
export function enlaceComoLlegar(laboratorio,modo='driving',origen=null) {
  const params=new URLSearchParams({api:'1',destination:coordenadasValidas(laboratorio.coordenadas)?`${laboratorio.coordenadas.lat},${laboratorio.coordenadas.lng}`:`${laboratorio.nombre}, ${laboratorio.ubicacion}`,travelmode:modo==='walking'?'walking':'driving'})
  if(coordenadasValidas(origen))params.set('origin',`${origen.lat},${origen.lng}`)
  if(laboratorio.placeId)params.set('destination_place_id',laboratorio.placeId)
  return `https://www.google.com/maps/dir/?${params}`
}
export const claveAnalisis=nombre=>String(nombre||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLocaleLowerCase().replace(/\s+/g,' ')
export function analisisDelDirectorio(laboratorios) {
  const opciones=new Map()
  for(const lab of laboratorios){const vistos=new Set();for(const a of lab.analisis||[]){const clave=claveAnalisis(a.nombre);if(!clave||vistos.has(clave))continue;vistos.add(clave);const anterior=opciones.get(clave);opciones.set(clave,{valor:clave,etiqueta:anterior?.etiqueta||a.nombre.trim(),total:(anterior?.total||0)+1})}}
  return [...opciones.values()].sort((a,b)=>a.etiqueta.localeCompare(b.etiqueta,'es'))
}
export function filtrarLaboratorios(datos,{analisis='',origen=null,radio=10}={}) {
  return datos.filter(l=>!analisis||(l.analisis||[]).some(a=>claveAnalisis(a.nombre)===claveAnalisis(analisis)))
    .map(l=>({...l,distancia:origen?distanciaKm(origen,l.coordenadas):null}))
    .filter(l=>!origen||(l.distancia!==null&&l.distancia<=radio))
    .sort((a,b)=>origen?a.distancia-b.distancia:a.nombre.localeCompare(b.nombre,'es'))
}
