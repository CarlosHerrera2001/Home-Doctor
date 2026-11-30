import test from 'node:test'
import assert from 'node:assert/strict'
import { PLANES, PRECIOS_SUSCRIPCION, vencimientoPlan, planesConfigurados, calcularPrecio, prepararTarifas } from '../src/Model/consultas/planes.js'

test('los tres precios coinciden con los descuentos sobre la mensualidad de Bs 250', () => {
  assert.deepEqual(Object.keys(PLANES), ['mensual', 'semestral', 'anual'])
  assert.deepEqual(PRECIOS_SUSCRIPCION, { precioMensual: 250, precioSemestral: 1125, precioAnual: 1950 })
  for (const plan of Object.values(PLANES)) {
    assert.equal(plan.precio, 250 * plan.meses * (1 - plan.descuento / 100))
  }
})
test('las vigencias cubren uno, seis y doce meses', () => {
  const inicio = new Date('2026-11-26T12:00:00Z')
  assert.equal(vencimientoPlan('mensual', inicio), '2026-12-26')
  assert.equal(vencimientoPlan('semestral', inicio), '2027-05-26')
  assert.equal(vencimientoPlan('anual', inicio), '2027-11-26')
})
test('la fecha se ajusta al último día del mes sin desbordar febrero', () => {
  assert.equal(vencimientoPlan('mensual', '2027-01-31T12:00:00Z'), '2027-02-28')
  assert.equal(vencimientoPlan('anual', '2024-02-29T12:00:00Z'), '2025-02-28')
  assert.equal(vencimientoPlan('semestral', '2026-08-31T12:00:00Z'), '2027-02-28')
  assert.throws(() => vencimientoPlan('otro'), /no válido/)
})

test('las tarifas editadas aplican descuentos y se guardan con dos decimales', () => {
  const datos = prepararTarifas({ baseMensual: 300, descuentoMensual: 10, baseSemestral: 1800, descuentoSemestral: 20, baseAnual: 3600, descuentoAnual: 30 })
  assert.equal(datos.precioMensual, 270)
  assert.equal(datos.precioSemestral, 1440)
  assert.equal(datos.precioAnual, 2520)
  assert.equal(planesConfigurados(datos).anual.descuento, 30)
  assert.equal(calcularPrecio(123.45, 12.5), 108.02)
  assert.equal(planesConfigurados({ precioSemestral: 900 }).semestral.precio, 900)
})
test('rechaza tarifas inválidas sin generar precios gratuitos o negativos', () => {
  for (const [base, descuento] of [[0, 0], [-1, 10], [100, 100], [100, -5], [Infinity, 0], [100, NaN], [0.001, 99]]) {
    assert.throws(() => calcularPrecio(base, descuento))
  }
})
