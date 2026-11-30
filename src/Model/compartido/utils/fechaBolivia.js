export function fechaCalendarioBolivia(fecha=new Date()) {
  const partes=new Intl.DateTimeFormat('en-CA',{timeZone:'America/La_Paz',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(fecha)
  const dato=tipo=>partes.find(p=>p.type===tipo).value
  return `${dato('year')}-${dato('month')}-${dato('day')}`
}
