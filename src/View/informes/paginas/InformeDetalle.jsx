import ImagenClinica from '@/View/informes/componentes/ImagenClinica.jsx'
import { useInformeDetalleController } from '@/Controller/informes/InformeDetalleController.js'

import { formatearFecha } from '@/Model/compartido/utils/fechas.js'
import { CAMPOS_INFORME } from '@/Model/informes/utils/informes.js'

export default function InformeDetalle() {
  const { soloLectura, baseInformes, id, navigate, informe, cargando, descargando, error, descargar } = useInformeDetalleController()

  if (cargando) return <p className="web-sub">Cargando…</p>
  if (!informe) {
    return (
      <div>
        <span className="back-link" onClick={() => navigate(baseInformes)}>← Volver</span>
        <p>No se encontró ese informe.</p>
      </div>
    )
  }

  return (
    <div>
      <span className="back-link" onClick={() => navigate(baseInformes)}>← Volver a informes</span>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'flex-start' }}>
        <div>
          <div className="web-h1" style={{ marginBottom: 2 }}>Informe de {informe.pacienteNombre}</div>
          <div className="web-sub">Consulta del {formatearFecha(informe.fecha)}{informe.hora ? ` a las ${informe.hora}` : ''}</div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {!soloLectura && <button type="button" className="btn btn-outline btn-auto" onClick={() => navigate(`/doctor/informes/${id}/editar`)}>Editar</button>}
          <button type="button" className="btn btn-primary btn-auto" onClick={descargar} disabled={descargando}>{descargando ? 'Generando…' : 'Descargar PDF'}</button>
        </div>
      </div>
      {error && <div className="registro-error">{error}</div>}

      <div className="card-plain" style={{ maxWidth: 760 }}>
        <div className="ficha" style={{ marginBottom: 6 }}>
          <div><span>Paciente</span>{informe.pacienteNombre}{informe.pacienteEdad ? ` · ${informe.pacienteEdad} años` : ''}{informe.pacienteSexo ? ` · ${informe.pacienteSexo}` : ''}</div>
          <div><span>Profesional</span>{informe.doctorNombre}{informe.doctorEspecialidad ? ` · ${informe.doctorEspecialidad}` : ''}</div>
        </div>
        {CAMPOS_INFORME.map(({ clave, etiqueta }) =>
          informe[clave] || clave !== 'observaciones' ? (
            <div key={clave} style={{ marginTop: 16 }}>
              <div className="campo-label" style={{ marginTop: 0 }}>{etiqueta}</div>
              <p style={{ fontSize: 13.5, whiteSpace: 'pre-wrap', margin: '4px 0 0' }}>{informe[clave] || '—'}</p>
            </div>
          ) : null
        )}
        {informe.imagenes?.map((foto, i) => <figure key={foto.url} style={{ margin: '20px 0' }}><ImagenClinica foto={foto} alt={`Imagen clínica ${i + 1}`} style={{ maxWidth: '100%', maxHeight: 400, objectFit: 'contain', borderRadius: 12 }} /><figcaption style={{ whiteSpace: 'pre-wrap', fontSize: 13, marginTop: 8 }}>{foto.explicacion}</figcaption></figure>)}
      </div>
    </div>
  )
}
