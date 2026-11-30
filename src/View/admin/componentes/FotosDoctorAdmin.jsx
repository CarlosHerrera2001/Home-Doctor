import { useFotosDoctorAdminController } from '@/Controller/admin/components/FotosDoctorAdminController.js'

import VisorImagen from '@/View/compartido/componentes/VisorImagen.jsx'

// Fotos que subió el doctor al registrarse (perfil, títulos y carnet) para el panel de administración:
// miniaturas grandes que se abren en el visor, y el botón para bajar su currículum en PDF, que
// incluye esas mismas fotos. `doctor` es el documento de "usuarios" con `profesional` adjunto.
export default function FotosDoctorAdmin({ doctor, conPdf = true }) {
  const { visor, setVisor, generando, aviso, fotos, descargarPdf } = useFotosDoctorAdminController({ doctor, conPdf })

  return (
    <div style={{ marginTop: 14 }} data-testid="fotos-doctor-admin">
      <div style={{ color: 'var(--gris)', fontSize: 13, marginBottom: 6 }}>
        Fotos que subió el doctor {fotos.length > 0 && `(${fotos.length})`}
      </div>

      {fotos.length === 0 ? (
        <div className="registro-error" style={{ marginTop: 0 }}>Este doctor no subió ninguna foto.</div>
      ) : (
        <div className="titulos-grid">
          {fotos.map((foto, i) => (
            <button type="button" className="titulo-thumb" key={foto.url} onClick={() => setVisor(i)} title="Ver en grande">
              <img src={foto.url} alt={foto.etiqueta} />
              {foto.etiqueta}
            </button>
          ))}
        </div>
      )}

      {conPdf && (
        <div style={{ marginTop: 12 }}>
          <button type="button" className="btn btn-outline btn-auto" onClick={descargarPdf} disabled={generando}>
            {generando ? 'Generando PDF…' : 'Descargar PDF con fotos'}
          </button>
        </div>
      )}
      {aviso && <div className="registro-error" style={{ marginTop: 12 }}>{aviso}</div>}

      {visor !== null && (
        <VisorImagen imagenes={fotos} indice={visor} onCerrar={() => setVisor(null)} onCambiar={setVisor} />
      )}
    </div>
  )
}
