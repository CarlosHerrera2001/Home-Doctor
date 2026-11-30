import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { ordenarCarreras, ordenarEspecialidades, especialidadesDeCarrera } from '../src/Model/compartido/utils/catalogoSalud.js'

const documentos = JSON.parse(readFileSync(new URL('../src/Model/datos/firebase-datos-iniciales.json', import.meta.url), 'utf8')).documentos
const carreras = Object.entries(documentos).filter(([p]) => p.startsWith('carreras/')).map(([,d]) => d.nombre)
const especialidades = Object.entries(documentos).filter(([p]) => p.startsWith('tiposProfesion/')).map(([id,d]) => ({ id, ...d }))
test('cada carrera tiene especialidades y cada especialidad apunta a una carrera existente', () => {
  assert.equal(carreras.length, 10)
  assert.equal(especialidades.length, 145)
  assert.equal(ordenarEspecialidades(especialidades).length, especialidades.length)
  for (const carrera of carreras) assert(especialidadesDeCarrera(especialidades, carrera).length > 0)
  for (const especialidad of especialidades) assert(carreras.includes(especialidad.profesion))
})
test('el selector filtra por carrera y nunca mezcla cardiología con psicología', () => {
  assert(especialidadesDeCarrera(especialidades, 'MEDICO').some(e => e.nombre === 'Cardiología'))
  assert(!especialidadesDeCarrera(especialidades, 'Psicólogo').some(e => e.nombre === 'Cardiología'))
  assert(especialidadesDeCarrera(especialidades, 'Psicólogo').some(e => e.nombre === 'Psicología clínica'))
})
test('los datos remotos duplicados no repiten opciones y se conservan los cuatro IDs iniciales', () => {
  assert.deepEqual(ordenarCarreras(['Médico'], ['Medico', 'Enfermero']), ['Médico', 'Enfermero'])
  assert.equal(ordenarEspecialidades([...especialidades, ...especialidades]).length, 145)
  for (const id of ['medicina-general','odontologia-general','psicologia-clinica','nutricion-clinica']) assert(documentos['tiposProfesion/'+id])
})
