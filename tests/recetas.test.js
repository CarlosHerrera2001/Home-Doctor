import test from 'node:test'
import assert from 'node:assert/strict'
import { validarMedicamentos } from '../src/Model/informes/utils/recetas.js'
test('la receta exige instrucciones completas para cada medicamento',()=>{
 assert.match(validarMedicamentos([]),/al menos/)
 assert.match(validarMedicamentos([{nombre:'Ejemplo'}]),/fila 1/)
 assert.equal(validarMedicamentos([{nombre:'Ejemplo sintético',dosis:'Indicación',frecuencia:'Indicación',via:'Indicación',duracion:'Indicación'}]),'')
})

import { cifrarImagen, descifrarImagen } from '../src/Model/informes/utils/cifradoImagen.js'
test('las imágenes clínicas se cifran antes de enviarse y no admiten datos alterados',async()=>{
 const original=new TextEncoder().encode('imagen clínica de prueba')
 const foto=await cifrarImagen(original)
 assert.notDeepEqual(new Uint8Array(foto.cifrado),original)
 assert.deepEqual(new Uint8Array(await descifrarImagen(foto.cifrado,foto)),original)
 const alterada=new Uint8Array(foto.cifrado);alterada[0]^=1
 await assert.rejects(descifrarImagen(alterada,foto))
})

import { empaquetarPixeles, desempaquetarPixeles } from '../src/Model/informes/utils/contenedorImagen.js'
test('el contenedor PNG conserva exactamente los bytes cifrados',()=>{
 for(const longitud of [1,2,3,4,100,1025]) {const original=crypto.getRandomValues(new Uint8Array(longitud));const c=empaquetarPixeles(original);assert.deepEqual(desempaquetarPixeles(c.pixeles,longitud),original)}
})
