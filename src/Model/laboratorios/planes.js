import { PLANES } from '../consultas/planes.js'

export function tarifasLaboratorio(config = {}) {
  const mensual=Number(config.laboratorios?.precioMensual ?? 100)
  return Object.fromEntries(Object.entries(PLANES).map(([id,p])=>{
    const precio=Number(config.laboratorios?.[p.campoPrecio] ?? (id==='mensual'?100:id==='semestral'?500:1000))
    const base=mensual*p.meses
    return [id,{...p,precio,base,descuento:Math.max(0,(1-precio/base)*100)}]
  }))
}
