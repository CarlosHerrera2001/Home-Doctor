import { useGestionTitulosController } from '@/Controller/perfil/components/GestionTitulosController.js'

// Títulos del doctor que inició sesión: ve los que ya subió y puede agregar más. Todos se muestran
// a los pacientes en su perfil público.
export default function GestionTitulos() {
  const { inputRef, titulos, cargando, subiendo, mensaje, alElegir } = useGestionTitulosController()

  return (
    <div className="card-plain">
      <h2 className="section-title">Mis títulos y certificados</h2>
      <p style={{ fontSize: 12, color: 'var(--gris)', marginTop: 0 }}>
        Los pacientes ven estas fotos en su perfil: mientras más títulos muestre, más confianza genera.
      </p>
      {!cargando && titulos.length === 0 && <p style={{ fontSize: 12.5, color: 'var(--gris)' }}>Aún no subió ningún título.</p>}
      {titulos.length > 0 && (
        <div className="doc-thumbs" style={{ marginBottom: 12 }}>
          {titulos.map((url, i) => (
            <a className="doc-thumb" href={url} target="_blank" rel="noreferrer" key={url}>
              <img src={url} alt={`Título ${i + 1}`} />Título {i + 1}
            </a>
          ))}
        </div>
      )}
      <input ref={inputRef} type="file" accept="image/*" multiple hidden onChange={alElegir} aria-label="Elegir fotos de títulos" />
      <button type="button" className="btn btn-outline btn-auto" onClick={() => inputRef.current?.click()} disabled={subiendo || cargando}>
        {subiendo ? 'Subiendo…' : ' Agregar título'}
      </button>
      {mensaje && <div style={{ fontSize: 12, marginTop: 8, color: mensaje.tipo === 'ok' ? 'var(--esmeralda)' : 'var(--alerta)' }}>{mensaje.texto}</div>}
    </div>
  )
}
