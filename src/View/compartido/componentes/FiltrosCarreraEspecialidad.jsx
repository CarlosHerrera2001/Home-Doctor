import SelectorBuscable from '@/View/compartido/componentes/SelectorBuscable.jsx'

export default function FiltrosCarreraEspecialidad({ carrera, setCarrera, opcionesCarrera, especialidad, setEspecialidad, opcionesEspecialidad }) {
  return (
    <div className="filtros-carrera-especialidad">
      <SelectorBuscable etiqueta="Carrera o profesión" valor={carrera} onChange={setCarrera} opciones={opcionesCarrera} placeholder="Busca una carrera…" />
      <SelectorBuscable key={carrera || 'todas'} etiqueta="Especialidad" valor={especialidad} onChange={setEspecialidad}
        opciones={opcionesEspecialidad} deshabilitado={!carrera} placeholder={carrera ? 'Busca una especialidad…' : 'Primero elige una carrera'} />
    </div>
  )
}
