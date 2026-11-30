import { Children, useState } from 'react'

export default function SeccionesPanelDoctor({ children }) {
  const [activo, setActivo] = useState(0)
  const etiquetas = ['Disponibilidad', 'Horarios', 'Acreditación', 'Pacientes', 'Perfil y tarifa', 'Cobros y QR']
  const paneles = Children.toArray(children).flatMap(col => Children.toArray(col.props.children))
  return <section className="doctor-herramientas">
    <nav className="doctor-pestanas" aria-label="Herramientas de mi consulta">{etiquetas.map((nombre, i) => <button type="button" key={nombre} aria-pressed={activo === i} className={activo === i ? 'activa' : ''} onClick={() => setActivo(i)}>{nombre}</button>)}</nav>
    {paneles.map((panel, i) => <section key={etiquetas[i]} hidden={activo !== i} aria-label={etiquetas[i]}>{panel}</section>)}
  </section>
}
