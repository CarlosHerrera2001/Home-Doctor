import { useSelectorPacienteController } from '@/Controller/informes/components/SelectorPacienteController.js'

// Datos del paciente que se guardan dentro del informe (así el informe conserva el nombre aunque después cambie).

// Busca entre los pacientes registrados en Home Doctor escribiendo su nombre.
export default function SelectorPaciente({ valor, onChange, deshabilitado = false }) {
  const { cargando, error, texto, setTexto, coincidencias } = useSelectorPacienteController({ valor, onChange, deshabilitado })

  if (valor) {
    return (
      <div className="paciente-elegido">
        <div>
          <b>{valor.nombre}</b>
          <span>{[valor.edad ? `${valor.edad} años` : null, valor.sexo || null].filter(Boolean).join(' · ') || 'Paciente registrado'}</span>
        </div>
        {!deshabilitado && (
          <button type="button" className="btn btn-outline btn-auto" onClick={() => onChange(null)}>Cambiar</button>
        )}
      </div>
    )
  }

  return (
    <div className="selector-paciente">
      <input
        type="text"
        placeholder={cargando ? 'Cargando pacientes…' : 'Escribe el nombre del paciente…'}
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        disabled={cargando}
        autoComplete="off"
      />
      {error && <div style={{ fontSize: 12, color: 'var(--alerta)', marginTop: 6 }}>No se pudo cargar la lista de pacientes.</div>}
      {texto && coincidencias.length === 0 && !cargando && !error && (
        <div style={{ fontSize: 12, color: 'var(--gris)', marginTop: 6 }}>No hay pacientes registrados con ese nombre.</div>
      )}
      {coincidencias.length > 0 && (
        <ul className="selector-paciente-lista">
          {coincidencias.map((p) => (
            <li key={p.id}>
              <button type="button" onClick={() => onChange(p)}>
                <b>{p.nombre}</b>
                <span>{[p.edad ? `${p.edad} años` : null, p.sexo || null].filter(Boolean).join(' · ')}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
