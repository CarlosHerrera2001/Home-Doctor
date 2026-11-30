import test from 'node:test'
import assert from 'node:assert/strict'
import { tarifasLaboratorio } from '../src/Model/laboratorios/planes.js'
import { ampliarMeses } from '../src/Model/admin/utils/beneficios.js'
import { validarLaboratorio, normalizarRedes, laboratorioVigente } from '../src/Model/laboratorios/validacion.js'
import { distanciaKm,coordenadasValidas,enlaceComoLlegar,analisisDelDirectorio,filtrarLaboratorios } from '../src/Model/laboratorios/ubicacion.js'

test('los precios de laboratorio son 100, 500 y 1000 Bs, con descuento de un sexto para semestral y anual',()=>{
  const p=tarifasLaboratorio()
  assert.equal(p.mensual.precio,100);assert.equal(p.semestral.precio,500);assert.equal(p.anual.precio,1000)
  assert.equal(p.semestral.base,600);assert.equal(p.anual.base,1200)
  assert.equal(p.semestral.descuento.toFixed(2),'16.67');assert.equal(p.anual.descuento.toFixed(2),'16.67')
  assert.equal(tarifasLaboratorio({laboratorios:{precioMensual:120,precioSemestral:600}}).semestral.base,720)
})
test('el laboratorio exige foto y análisis con precios válidos; impide URLs ejecutables en redes',()=>{
  const datos={nombre:'Laboratorio',ubicacion:'Cochabamba, Bolivia',telefono:'64922968',fundacion:2000,analisis:[{nombre:'Hemograma',precio:50}],redes:['https://example.com/perfil']}
  assert.equal(validarLaboratorio(datos,true),'')
  assert.match(validarLaboratorio(datos,false),/foto/)
  assert.match(validarLaboratorio({...datos,analisis:[{nombre:'Hemograma',precio:-1}]},true),/precio/)
  assert.match(validarLaboratorio({...datos,analisis:[...datos.analisis,...datos.analisis]},true),/repitas/)
  assert.throws(()=>normalizarRedes(['javascript:alert(1)']))
})
test('la membresía del laboratorio caduca y no permite autohabilitación',()=>{
  const ahora=10000
  assert.equal(laboratorioVigente({habilitado:true,membresiaHasta:{toMillis:()=>11000}},ahora),true)
  assert.equal(laboratorioVigente({habilitado:true,membresiaHasta:{toMillis:()=>9000}},ahora),false)
  assert.equal(laboratorioVigente({habilitado:false,membresiaHasta:{toMillis:()=>11000}},ahora),false)
})
test('los meses regalados se suman al vencimiento vigente y ajustan el último día de febrero',()=>{
  const ahora=new Date('2028-01-01T12:00:00Z')
  assert.equal(ampliarMeses(new Date('2028-01-31T12:00:00Z'),1,ahora).toISOString().slice(0,10),'2028-02-29')
  assert.equal(ampliarMeses(new Date('2027-01-01T12:00:00Z'),1,ahora).toISOString().slice(0,10),'2028-02-01')
  assert.throws(()=>ampliarMeses(null,0,ahora));assert.throws(()=>ampliarMeses(null,1.5,ahora))
  assert.equal(ampliarMeses(null,1,new Date('2026-11-30T02:00:00Z')).toISOString().slice(0,10),'2026-12-29')
})
test('la distancia ignora coordenadas ausentes, ordena por cercanía y aplica el radio combinado con el análisis',()=>{
  const origen={lat:-17.39,lng:-66.16},cerca={lat:-17.391,lng:-66.161},lejos={lat:-16.5,lng:-68.15}
  assert.equal(distanciaKm(origen,origen),0)
  assert.equal(distanciaKm(origen,null),null)
  assert.equal(coordenadasValidas({lat:200,lng:0}),false)
  assert(distanciaKm(origen,cerca)<1)
  const datos=[{id:'lejos',nombre:'Lejano',coordenadas:lejos,analisis:[{nombre:'Hemograma'}]},{id:'cerca',nombre:'Cercano',coordenadas:cerca,analisis:[{nombre:'Hemograma'}]},{id:'otro',nombre:'Otro',coordenadas:cerca,analisis:[{nombre:'Glucosa'}]},{id:'sin',nombre:'Sin coordenadas',analisis:[{nombre:'Hemograma'}]}]
  assert.deepEqual(filtrarLaboratorios(datos,{analisis:'hemograma',origen,radio:10}).map(l=>l.id),['cerca'])
  assert.equal(filtrarLaboratorios(datos,{analisis:'Hemograma'}).length,3)
})
test('el combo de análisis unifica tildes, mayúsculas y repeticiones del mismo laboratorio',()=>{
  const opciones=analisisDelDirectorio([{analisis:[{nombre:'Análisis de sangre'},{nombre:'ANALISIS DE SANGRE'}]},{analisis:[{nombre:'Analisis de sangre'}]}])
  assert.equal(opciones.length,1);assert.equal(opciones[0].total,2)
})
test('las rutas abren Google Maps con el transporte indicado sin inventar tiempos de viaje',()=>{
  const lab={nombre:'Prueba',ubicacion:'Cochabamba, Bolivia',coordenadas:{lat:-17.4,lng:-66.2}}
  const auto=new URL(enlaceComoLlegar(lab,'driving'))
  assert.equal(auto.searchParams.get('travelmode'),'driving')
  assert.equal(auto.searchParams.get('destination'),'-17.4,-66.2')
  const pie=new URL(enlaceComoLlegar(lab,'walking',{lat:-17.3,lng:-66.1}))
  assert.equal(pie.searchParams.get('travelmode'),'walking');assert.equal(pie.searchParams.get('origin'),'-17.3,-66.1')
})
