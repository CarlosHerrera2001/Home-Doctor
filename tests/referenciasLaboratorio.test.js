import test from 'node:test'
import assert from 'node:assert/strict'
import {edadEnFecha,fechaBolivia,validarReferencia,resolverReferencia,validarInformeLaboratorio} from '../src/Model/laboratorios/referencias.js'
const rango={id:'sintetico',prueba:'Prueba sintética',unidad:'U/L',metodo:'Método de prueba',muestra:'Muestra de prueba',contexto:'general',sexo:'todos',edadUnidad:'dias',min:0,max:30,referencia:'Intervalo sintético; no usar clínicamente',fuente:'Validación ficticia de prueba',validado:true}
const fila={...rango,resultado:'Resultado sintético'}
const paciente={nombre:'Paciente sintético',documento:'PRUEBA',nacimiento:'2026-11-01',sexo:'Femenino'}
test('edad civil exacta, límites neonatales y fecha en Bolivia',()=>{
  assert.deepEqual(edadEnFecha('2026-11-01','2026-11-30'),{dias:29,meses:0,anos:0})
  assert.equal(edadEnFecha('2026-02-30','2026-11-30'),null)
  assert.equal(edadEnFecha('2027-01-01','2026-11-30'),null)
  assert.equal(fechaBolivia(new Date('2026-12-01T01:00:00Z')),'2026-11-30')
  assert.equal(resolverReferencia([rango],fila,paciente,'2026-11-30').estado,'valido')
  assert.equal(resolverReferencia([rango],fila,paciente,'2026-12-01').estado,'sin_intervalo')
})
test('nunca inventa rangos: distingue unidad, método, población, sexo y validación',()=>{
  for(const cambios of [{unidad:'mg/dL'},{metodo:'Otro equipo'},{muestra:'Otra muestra'},{contexto:'embarazo'}])assert.equal(resolverReferencia([rango],{...fila,...cambios},paciente,'2026-11-30').estado,'sin_intervalo')
  assert.equal(resolverReferencia([{...rango,sexo:'Masculino'}],fila,paciente,'2026-11-30').estado,'sin_intervalo')
  assert.equal(resolverReferencia([{...rango,validado:false}],fila,paciente,'2026-11-30').estado,'sin_intervalo')
  assert.equal(resolverReferencia([rango,rango],fila,paciente,'2026-11-30').estado,'ambiguo')
  assert(validarReferencia({...rango,max:0}))
})
test('un rango independiente de edad funciona sin extrapolar ni calcular límites clínicos',()=>{
  const r={...rango,edadUnidad:'anos',max:''}
  const res=resolverReferencia([r],fila,{...paciente,nacimiento:'1940-01-01'},'2026-11-30')
  assert.equal(res.texto,r.referencia)
  r.referencia='Nueva versión'
  assert.notEqual(res.configuracion.referencia,r.referencia)
})
test('la emisión exige revisión, responsable y referencia explícita; controla intervalos ambiguos',()=>{
  const informe={modo:'formulario',paciente,responsable:{nombre:'Responsable sintético',registro:'PRUEBA'},fechaLocal:'2026-11-30',resultados:[fila],revisado:true}
  assert.equal(validarInformeLaboratorio(informe,[rango]),'')
  assert(validarInformeLaboratorio({...informe,revisado:false},[rango]))
  assert(validarInformeLaboratorio(informe,[]))
  assert.equal(validarInformeLaboratorio({...informe,resultados:[{...fila,sinReferencia:true}]},[]),'')
  assert(validarInformeLaboratorio({...informe,resultados:[{...fila,sinReferencia:true}]},[rango,rango]))
})
