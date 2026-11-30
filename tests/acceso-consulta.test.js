import test from 'node:test'
import assert from 'node:assert/strict'
import { evaluarAcceso,inicioCita,idReserva } from '../src/Model/consultas/utils/acceso.js'
import { horasDisponibles } from '../src/Model/profesionales/utils/horarios.js'
const inicio=inicioCita('2030-01-07','09:00'),c={pacienteId:'p',doctorId:'d',estado:'pago_en_revision',inicio,fin:inicio+3600000,mensajesPrevios:0,doctorRespondio:false}
test('el paciente paga antes de acceder y tiene tres mensajes antes de la aprobación',()=>{
 assert.equal(evaluarAcceso(null,'p',inicio).puedeMensaje,false)
 assert.equal(evaluarAcceso({...c,estado:'pendiente_pago'},'p',inicio).puedeMensaje,false)
 assert.equal(evaluarAcceso(c,'p',inicio-1000).restantes,3)
 assert.equal(evaluarAcceso({...c,mensajesPrevios:3},'p',inicio-1000).puedeMensaje,false)
 assert.equal(evaluarAcceso({...c,mensajesPrevios:3,doctorRespondio:true},'p',inicio-1000).puedeMensaje,true)
 assert.equal(evaluarAcceso(c,'d',inicio-1000).puedeMensaje,true)
})
test('las llamadas exigen aprobación y el intervalo exacto de la cita',()=>{
 assert.equal(evaluarAcceso(c,'p',inicio).puedeLlamar,false)
 assert.equal(evaluarAcceso({...c,estado:'habilitada'},'p',inicio-1).puedeLlamar,false)
 assert.equal(evaluarAcceso({...c,estado:'habilitada'},'p',inicio).puedeLlamar,true)
 assert.equal(evaluarAcceso({...c,estado:'habilitada'},'p',inicio+3600000).puedeLlamar,false)
 assert.equal(inicio,new Date('2030-01-07T13:00:00Z').getTime())
 assert.equal(idReserva('d','2030-01-07','09:00'),'d_2030-01-07_09:00')
})
test('no ofrece bloques fuera de las franjas del doctor ni duplica horas',()=>{
 const disponibilidad={lunes:{activo:true,franjas:[{desde:'08:30',hasta:'12:30'},{desde:'10:00',hasta:'12:00'}]}}
 assert.deepEqual(horasDisponibles(disponibilidad,'2030-01-07'),['09:00','10:00','11:00'])
})
