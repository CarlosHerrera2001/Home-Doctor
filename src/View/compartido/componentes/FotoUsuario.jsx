import { useState } from 'react'

export default function FotoUsuario({ fotoUrl, nombre = '', grande = false }) {
  const [fallida, setFallida] = useState(null)
  return <div className={`directorio-foto${grande ? ' directorio-foto-grande' : ''}`}>
    {fotoUrl && fallida !== fotoUrl
      ? <img src={fotoUrl} alt={`Foto de ${nombre || 'perfil'}`} onError={() => setFallida(fotoUrl)} />
      : <span aria-label="Sin foto de perfil">{(nombre.trim()[0] || '?').toUpperCase()}</span>}
  </div>
}
