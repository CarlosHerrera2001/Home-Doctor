import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const catalogo = JSON.parse(readFileSync(new URL('../src/Model/datos/catalogoAnalisisBolivia.json', import.meta.url), 'utf8'))
test('catálogo de análisis: nombres únicos, fuentes verificables y precios a cargo del laboratorio', () => {
  assert(catalogo.analisis.length > 300)
  const ids = new Set()
  for (const a of catalogo.analisis) {
    assert(!ids.has(a.id), a.id); ids.add(a.id)
    assert(a.nombre.length > 2 && a.nombre.length <= 120)
    assert(!a.nombre.includes('\uFFFD'))
    assert(Array.isArray(a.alias))
    assert(a.fuentes.length > 0)
    for (const fuente of a.fuentes) assert(catalogo.fuentes[fuente]?.url.startsWith('https://'))
    assert.equal(a.precio, undefined)
  }
  assert(catalogo.analisis.some(a => a.alias.some(v => v.toLowerCase() === 'glucemia')))
})
