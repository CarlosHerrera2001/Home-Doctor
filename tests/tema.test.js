import test from 'node:test'
import assert from 'node:assert/strict'
import { CLAVE_TEMA, leerTema, guardarTema } from '../src/Model/compartido/utils/tema.js'

test('claro es el valor inicial incluso ante una preferencia inválida', () => {
  for (const value of [null, '', 'dark', 'invalido', 'claro']) assert.equal(leerTema({ getItem: () => value }), 'claro')
})
test('la selección oscura se conserva al volver a leer el almacenamiento', () => {
  const values = new Map()
  const storage = { getItem: key => values.get(key), setItem: (key,value) => values.set(key,value) }
  guardarTema(storage, 'oscuro')
  assert.equal(values.get(CLAVE_TEMA), 'oscuro')
  assert.equal(leerTema(storage), 'oscuro')
  guardarTema(storage, 'claro')
  assert.equal(leerTema(storage), 'claro')
})
test('el tema sigue funcionando cuando el navegador bloquea el almacenamiento', () => {
  const blocked = { getItem() { throw new Error('blocked') }, setItem() { throw new Error('blocked') } }
  assert.equal(leerTema(blocked), 'claro')
  assert.doesNotThrow(() => guardarTema(blocked, 'oscuro'))
})
