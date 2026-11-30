import { useHorariosAtencionController } from '@/Controller/profesionales/components/HorariosAtencionController.js'

import { DIAS } from "@/Model/profesionales/utils/horarios.js"

// Tarjeta del panel del doctor: elige qué días atiende y en qué horarios (una o varias franjas por día).
// Los pacientes ven estos horarios en su perfil público.
export default function HorariosAtencion({ uid, disponibilidadInicial }) {
  // Un día "activo" sin franjas no existe: al reabrir queda apagado (lo resuelve normalizarDisponibilidad).
  const { horarios, guardando, mensaje, alternarDia, cambiarFranja, agregarFranja, quitarFranja, guardar } = useHorariosAtencionController({ uid, disponibilidadInicial })

  return (
    <form className="card-plain" onSubmit={guardar}>
      <h2 className="section-title">Días y horarios de atención</h2>
      <p style={{ fontSize: 12, color: 'var(--gris)', marginTop: 0 }}>
        Elige los días que atiendes y a qué hora. Puedes agregar más de un horario por día (por ejemplo mañana y tarde).
      </p>
      {DIAS.map(({ clave, etiqueta }, i) => {
        const dia = horarios[clave]
        return (
          <div className="horario-dia" key={clave} style={i === DIAS.length - 1 ? { borderBottom: 'none' } : undefined}>
            <div className="horario-dia-cabecera">
              <div
                className={`switch${dia.activo ? ' on' : ''}`}
                role="switch"
                tabIndex={0}
                aria-checked={dia.activo}
                aria-label={`Atiendo el ${etiqueta.toLowerCase()}`}
                onClick={() => alternarDia(clave)}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), alternarDia(clave))}
              ></div>
              <span className="horario-dia-nombre">{etiqueta}</span>
              {!dia.activo && <span className="horario-dia-libre">No atiendo</span>}
            </div>
            {dia.activo && (
              <div className="horario-franjas">
                {dia.franjas.map((f, indice) => (
                  <div className="horario-franja" key={indice}>
                    <label>
                      <span>Desde</span>
                      <input type="time" value={f.desde} onChange={(e) => cambiarFranja(clave, indice, 'desde', e.target.value)} required />
                    </label>
                    <label>
                      <span>Hasta</span>
                      <input type="time" value={f.hasta} onChange={(e) => cambiarFranja(clave, indice, 'hasta', e.target.value)} required />
                    </label>
                    <button
                      type="button"
                      className="horario-quitar"
                      aria-label={`Quitar el horario ${indice + 1} del ${etiqueta.toLowerCase()}`}
                      onClick={() => quitarFranja(clave, indice)}
                    >
                      ×
                    </button>
                  </div>
                ))}
                <button type="button" className="horario-agregar" onClick={() => agregarFranja(clave)}>+ Agregar otro horario</button>
              </div>
            )}
          </div>
        )
      })}
      {mensaje && (
        <div role="status" style={{ fontSize: 12, marginTop: 8, color: mensaje.tipo === 'ok' ? 'var(--esmeralda)' : 'var(--alerta)' }}>{mensaje.texto}</div>
      )}
      <button type="submit" className="btn btn-primary btn-auto" style={{ marginTop: 10 }} disabled={guardando}>
        {guardando ? 'Guardando…' : 'Guardar horarios'}
      </button>
    </form>
  )
}
