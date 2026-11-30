import { fechaCalendarioBolivia } from '../../compartido/utils/fechaBolivia.js'
export function ampliarMeses(fecha,meses,ahora=new Date()){
  if(!Number.isInteger(meses)||meses<1||meses>24)throw new Error('Elige entre 1 y 24 meses completos.')
  const inicio=new Date(`${fechaCalendarioBolivia(fecha&&fecha>ahora?fecha:ahora)}T12:00:00Z`)
  const mes=inicio.getUTCMonth()+meses,anio=inicio.getUTCFullYear(),ultimo=new Date(Date.UTC(anio,mes+1,0)).getUTCDate()
  return new Date(Date.UTC(anio,mes,Math.min(inicio.getUTCDate(),ultimo),12))
}
