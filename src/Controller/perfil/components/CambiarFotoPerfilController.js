import { useEffect, useRef, useState } from 'react'
import { doc, getDoc, updateDoc } from 'firebase/firestore'
import { db } from '@/Model/servicios/firebase/config'
import { useAuth } from '@/Controller/auth/AuthContext'
import { LIMITE_FOTO_MB, mensajeErrorSubida, nombreSeguro, subirArchivo, validarArchivo } from '@/Model/servicios/archivos'

function iniciales(nombre = '') {
  const partes = nombre.replace(/^(dr\.?|dra\.?)\s+/i, '').split(/\s+/).filter(Boolean)
  return ((partes[0]?.[0] ?? '') + (partes[1]?.[0] ?? '')).toUpperCase() || '?'
}

export function useCambiarFotoPerfilController({ compacto = false }) {
  const { usuario } = useAuth()
  const inputRef = useRef(null)
  const [nombre, setNombre] = useState('')
  const [fotoUrl, setFotoUrl] = useState('')
  const [cargando, setCargando] = useState(true)
  const [progreso, setProgreso] = useState(null)
  const [mensaje, setMensaje] = useState(null)

  useEffect(() => {
    if (!usuario) return
    getDoc(doc(db, 'usuarios', usuario.uid))
      .then((snap) => {
        if (!snap.exists()) return
        setNombre(snap.data().nombre ?? '')
        setFotoUrl(snap.data().fotoUrl ?? '')
      })
      .finally(() => setCargando(false))
  }, [usuario])

  async function alElegir(e) {
    const archivo = e.target.files?.[0]
    e.target.value = ''
    if (!archivo) return

    const problema = validarArchivo(archivo, { solo: 'imagen', maxMB: LIMITE_FOTO_MB })
    if (problema) {
      setMensaje({ tipo: 'error', texto: problema })
      return
    }

    setMensaje(null)
    setProgreso(0)
    try {
      const { url } = await subirArchivo(`usuarios/${usuario.uid}/perfil-${Date.now()}-${nombreSeguro(archivo.name)}`, archivo, setProgreso)
      await updateDoc(doc(db, 'usuarios', usuario.uid), { fotoUrl: url })
      setFotoUrl(url)
      setMensaje({ tipo: 'ok', texto: 'Foto de perfil actualizada.' })
    } catch (err) {
      setMensaje({ tipo: 'error', texto: (err?.code?.startsWith('storage/') || err?.message?.startsWith('cloudinary/')) ? mensajeErrorSubida(err) : 'No se pudo guardar la foto. Intenta de nuevo.' })
    } finally {
      setProgreso(null)
    }
  }

  const tamano = compacto ? 80 : 96
  const subiendo = progreso !== null
  return { usuario, inputRef, nombre, setNombre, fotoUrl, setFotoUrl, cargando, setCargando, progreso, setProgreso, mensaje, setMensaje, alElegir, tamano, subiendo }
}

export { iniciales }
