export const PLANES = Object.freeze({
  mensual: { etiqueta: 'Mensual', meses: 1, precio: 250, descuento: 0, campoPrecio: 'precioMensual' },
  semestral: { etiqueta: 'Semestral', meses: 6, precio: 1125, descuento: 25, campoPrecio: 'precioSemestral' },
  anual: { etiqueta: 'Anual', meses: 12, precio: 1950, descuento: 35, campoPrecio: 'precioAnual' },
})

export const PRECIOS_SUSCRIPCION = Object.fromEntries(Object.values(PLANES).map(p => [p.campoPrecio, p.precio]))
export const formatearBs = valor => `Bs ${new Intl.NumberFormat('es-BO', { maximumFractionDigits: 2 }).format(valor)}`

export function vencimientoPlan(plan, desde = new Date()) {
  const info = PLANES[plan]
  if (!info) throw new Error('Plan de suscripción no válido.')
  const fecha = new Date(desde)
  if (Number.isNaN(fecha.getTime())) throw new Error('Fecha no válida.')
  const anio = fecha.getUTCFullYear(), mes = fecha.getUTCMonth() + info.meses
  const ultimoDia = new Date(Date.UTC(anio, mes + 1, 0)).getUTCDate()
  return new Date(Date.UTC(anio, mes, Math.min(fecha.getUTCDate(), ultimoDia))).toISOString().slice(0, 10)
}


export function planesConfigurados(config = {}) {
  return Object.fromEntries(Object.entries(PLANES).map(([clave, plan]) => {
    const sufijo = plan.campoPrecio.slice(6)
    const precio = Number(config[plan.campoPrecio] ?? plan.precio)
    const descuento = Number(config[`descuento${sufijo}`] ?? plan.descuento)
    const base = Number(config[`base${sufijo}`] ?? precio / (1 - descuento / 100))
    return [clave, { ...plan, precio, descuento, base }]
  }))
}

export function calcularPrecio(base, descuento) {
  const importe = Number(base), porcentaje = Number(descuento)
  if (!Number.isFinite(importe) || importe <= 0 || !Number.isFinite(porcentaje) || porcentaje < 0 || porcentaje >= 100) {
    throw new Error('Usa importes mayores a cero y descuentos entre 0 y 99,99 %.')
  }
  const total = Math.round(importe * (1 - porcentaje / 100) * 100) / 100
  if (total <= 0) throw new Error('El precio final debe ser mayor a cero.')
  return total
}

export function prepararTarifas(config) {
  const resultado = {}
  for (const plan of Object.values(planesConfigurados(config))) {
    const sufijo = plan.campoPrecio.slice(6)
    resultado[`base${sufijo}`] = Number(plan.base)
    resultado[`descuento${sufijo}`] = Number(plan.descuento)
    resultado[plan.campoPrecio] = calcularPrecio(plan.base, plan.descuento)
  }
  return resultado
}
