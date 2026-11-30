export function grupoDelContacto(contacto) {
  if (contacto?.rol === 'profesional') return 'doctores'
  if (contacto?.rol === 'paciente') return 'pacientes'
  if (contacto?.rol === 'laboratorio') return 'laboratorios'
  return null
}
export function organizarConversaciones({ filas, contactos, id = null, grupo = null, esPaciente = false, rol = null }) {
  const grupos = esPaciente ? ['doctores','laboratorios'] : rol === 'laboratorio' ? ['pacientes','doctores'] : ['pacientes','doctores','laboratorios']
  const grupoContacto = grupoDelContacto(contactos[id])
  const grupoActivo = grupos.includes(grupoContacto) ? grupoContacto : grupos.includes(grupo) ? grupo : grupos[0]
  const filasGrupo = filas.filter(fila => grupoDelContacto(contactos[fila.otroId]) === grupoActivo)
  const contadores = { pacientes: 0, doctores: 0, laboratorios: 0 }
  filas.forEach(fila => { const categoria = grupoDelContacto(contactos[fila.otroId]); if (categoria && !fila.nueva) contadores[categoria] += 1 })
  return { grupos, grupoActivo, filasGrupo, contadores, idActivo: id ?? filasGrupo[0]?.otroId ?? null }
}
