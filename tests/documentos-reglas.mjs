import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing'
import { doc, setDoc, getDoc, updateDoc, collection, query, where, getDocs } from 'firebase/firestore'
const env = await initializeTestEnvironment({ projectId: 'demo-home-doctor', firestore: { host: '127.0.0.1', port: 8089, rules: await readFile('firestore.rules','utf8') } })
try {
  await env.withSecurityRulesDisabled(async ctx => {
    const db=ctx.firestore()
    for (const [uid,rol,superadmin] of [['autor','profesional',false],['otro-doctor','profesional',false],['paciente','paciente',false],['ajeno','paciente',false],['super','administrador',true],['admin','administrador',false]]) await setDoc(doc(db,'usuarios',uid),{rol,estado:'activo',superadmin})
  })
  const autor=env.authenticatedContext('autor').firestore(), paciente=env.authenticatedContext('paciente').firestore(), ajeno=env.authenticatedContext('ajeno').firestore(), otro=env.authenticatedContext('otro-doctor').firestore(), superadmin=env.authenticatedContext('super').firestore()
  const comunicado={paraUid:'autor',tipo:'comunicado_admin',texto:'Aviso sintético',leida:false,autorId:'super'}
  await assertSucceeds(setDoc(doc(superadmin,'notificaciones','aviso-prueba'),comunicado))
  await assertSucceeds(getDoc(doc(autor,'notificaciones','aviso-prueba')))
  await assertFails(getDoc(doc(paciente,'notificaciones','aviso-prueba')))
  await assertFails(setDoc(doc(otro,'notificaciones','aviso-falso'),{...comunicado,autorId:'otro-doctor'}))
  await assertSucceeds(updateDoc(doc(autor,'notificaciones','aviso-prueba'),{leida:true}))
  console.log('OK comunicados: admin envía, solo el destinatario lee y el doctor no suplanta al admin')
  for (const tipo of ['informes','recetas']) {
    const datos={doctorId:'autor',pacienteId:'paciente',fecha:new Date(),diagnostico:'Ejemplo sintético',medicamentos:[{nombre:'Ejemplo',dosis:'Escrita por el doctor',frecuencia:'Indicada',via:'Indicada',duracion:'Indicada'}]}
    await assertSucceeds(setDoc(doc(autor,tipo,'documento'),datos))
    await assertSucceeds(getDoc(doc(paciente,tipo,'documento')))
    const lista=await assertSucceeds(getDocs(query(collection(paciente,tipo),where('pacienteId','==','paciente')))); assert.equal(lista.size,1)
    await assertSucceeds(updateDoc(doc(autor,tipo,'documento'),{diagnostico:'Modificado por autor'}))
    await assertFails(updateDoc(doc(paciente,tipo,'documento'),{diagnostico:'Modificación ajena'}))
    await assertFails(updateDoc(doc(otro,tipo,'documento'),{diagnostico:'Modificación ajena'}))
    await assertFails(updateDoc(doc(superadmin,tipo,'documento'),{diagnostico:'Modificación ajena'}))
    await assertFails(getDoc(doc(ajeno,tipo,'documento')))
    await assertFails(updateDoc(doc(autor,tipo,'documento'),{pacienteId:'ajeno'}))
    await assertFails(setDoc(doc(paciente,tipo,'falso'),datos))
    console.log(`OK ${tipo}: autor edita, paciente lee, terceros y administradores no modifican`)
  }
} finally { await env.cleanup() }
