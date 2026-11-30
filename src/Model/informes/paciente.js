import { nombreCompleto } from '@/Model/compartido/utils/texto'

export function resumenPaciente(usuario) {
  return { id: usuario.id, nombre: nombreCompleto(usuario) || 'Paciente', edad: usuario.edad ?? null, sexo: usuario.sexo ?? '' }
}
