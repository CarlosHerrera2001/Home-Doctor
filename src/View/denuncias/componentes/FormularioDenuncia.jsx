import SelectorFotos from '@/View/compartido/componentes/SelectorFotos.jsx'
import { MOTIVOS } from '@/Model/denuncias/denuncias.js'
export default function FormularioDenuncia({ nombre, formulario }) {
  const { motivo, setMotivo, descripcion, setDescripcion, evidencias, setEvidencias, enviando, error, enviarDenuncia } = formulario
  return (
    <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <form onSubmit={enviarDenuncia} style={{ width: 440, background: 'var(--em-bg-ffffff)', borderRadius: 8, padding: 28 }}>
        <div className="modal-titulo" style={{ color: 'var(--alerta)' }}>Denunciar a {nombre}</div>
        <div className="modal-sub">Su reporte es confidencial y será revisado por el equipo de Home Doctor.</div>

        <label className="campo-label">Motivo</label>
        {MOTIVOS.map((m) => (
          <div className="admin-row" key={m}>
            <label style={{ fontSize: 13 }}>
              <input type="radio" name="motivo" checked={motivo === m} onChange={() => setMotivo(m)} /> {m}
            </label>
          </div>
        ))}

        <label className="campo-label" htmlFor="descripcion">Describa lo sucedido</label>
        <textarea id="descripcion" rows="3" value={descripcion} onChange={(e) => setDescripcion(e.target.value)} required />

        <label className="campo-label">Evidencia (opcional)</label>
        <SelectorFotos
          archivos={evidencias}
          onChange={setEvidencias}
          maximo={5}
          textoBoton="Subir foto"
          ayuda="Elija capturas o fotos desde su galería como prueba (hasta 5, máximo 5 MB cada una)."
          deshabilitado={enviando}
        />

        {error && <div className="registro-error">{error}</div>}

        <button type="submit" className="btn btn-danger" style={{ marginTop: 16 }} disabled={enviando}>
          {enviando ? 'Enviando…' : 'Enviar denuncia'}
        </button>
      </form>
    </div>
  )
}
