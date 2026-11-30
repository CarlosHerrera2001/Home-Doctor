import { useCambiarFotoPerfilController, iniciales } from '@/Controller/perfil/components/CambiarFotoPerfilController.js'

import { LIMITE_FOTO_MB } from "@/Model/servicios/archivos.js"

// Foto de perfil de la cuenta que inició sesión, con botón para cambiarla por otra
// (funciona igual para paciente y doctor: la foto vive en `usuarios/{uid}.fotoUrl`).
export default function CambiarFotoPerfil({ compacto = false }) {
  const { inputRef, nombre, fotoUrl, cargando, progreso, mensaje, alElegir, tamano, subiendo } = useCambiarFotoPerfilController({ compacto })

  return (
    <div className={compacto ? 'foto-perfil compacto' : 'foto-perfil'}>
      {fotoUrl ? (
        <img src={fotoUrl} alt="Mi foto de perfil" style={{ width: tamano, height: tamano }} />
      ) : (
        <div className="foto-perfil-vacia" style={{ width: tamano, height: tamano }} aria-hidden="true">
          {cargando ? '' : iniciales(nombre)}
        </div>
      )}
      <div>
        <input ref={inputRef} type="file" accept="image/*" hidden onChange={alElegir} aria-label="Elegir foto de perfil" />
        <button type="button" className="btn btn-outline btn-auto" onClick={() => inputRef.current?.click()} disabled={subiendo || cargando}>
          {subiendo ? `Subiendo… ${Math.round(progreso * 100)}%` : fotoUrl ? ' Cambiar foto' : ' Subir foto'}
        </button>
        {!compacto && <div className="selector-ayuda">JPG o PNG, máximo {LIMITE_FOTO_MB} MB.</div>}
        {mensaje && (
          <div style={{ fontSize: 12, marginTop: 8, color: mensaje.tipo === 'ok' ? 'var(--esmeralda)' : 'var(--alerta)' }}>{mensaje.texto}</div>
        )}
      </div>
    </div>
  )
}
