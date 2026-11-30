import test from 'node:test'
import assert from 'node:assert/strict'
import { especialidadesProfesional, formacionesProfesional, coincideFormacion } from '../src/Model/profesionales/utils/especialidades.js'
test('conserva perfiles anteriores y ordena la principal sin duplicarla', () => {
  assert.deepEqual(especialidadesProfesional({ especialidad: 'Cardiología' }), ['Cardiología'])
  assert.deepEqual(especialidadesProfesional({ especialidad: 'Cardiología', especialidades: ['Pediatría', 'Cardiología', '', null] }), ['Cardiología', 'Pediatría'])
  assert.deepEqual(especialidadesProfesional({ especialidades: null }), [])
})

test('mantiene cada especialidad en su carrera y evita cruces al filtrar', () => {
  const p = { profesion: 'Médico', especialidad: 'Cardiología', formaciones: [{ profesion: 'Psicólogo', especialidad: 'Psicología clínica' }, { profesion: 'Médico', especialidad: 'Cardiología' }] }
  assert.equal(formacionesProfesional(p).length, 2)
  assert.equal(coincideFormacion(p, 'Psicólogo', 'Psicología clínica'), true)
  assert.equal(coincideFormacion(p, 'Médico', 'Psicología clínica'), false)
  assert.deepEqual(especialidadesProfesional(p), ['Cardiología', 'Psicología clínica'])
})
