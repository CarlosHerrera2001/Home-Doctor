import { LOGO_DOCUMENTOS } from './marca'
export const ROJO = [128, 37, 54]
export const ROJO_CLARO = [239, 167, 178]
export function logoPlataforma(pdf, x, yCentro, { lado = 9 } = {}) {
  pdf.addImage(LOGO_DOCUMENTOS, 'PNG', x, yCentro - lado / 2, lado, lado, 'home-doctor', 'FAST')
  return x + lado + 4
}
