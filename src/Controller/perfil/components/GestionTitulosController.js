import { useEffect, useRef, useState } from 'react'
import { arrayUnion, doc, getDoc, updateDoc } from 'firebase/firestore'
import { db } from '@/Model/servicios/firebase/config'
import { useAuth } from '@/Controller/auth/AuthContext'
import { LIMITE_FOTO_MB, mensajeErrorSubida, nombreSeguro, subirArchivo, validarArchivo } from '@/Model/servicios/archivos'
import { obtenerTitulos } from '@/Model/profesionales/utils/documentosDoctor'

export function useGestionTitulosController() {
  const { usuario } = useAuth()
  const inputRef = useRef(null)
  const [titulos, setTitulos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [subiendo, setSubiendo] = useState(false)
  const [mensaje, setMensaje] = useState(null)

  useEffect(() => {
    if (!usuario) return
    getDoc(doc(db, 'profesionales', usuario.uid))
      .then((snap) => snap.exists() && setTitulos(obtenerTitulos(snap.data())))
      .finally(() => setCargando(false))
  }, [usuario])

  async function alElegir(e) {
    const elegidos = Array.from(e.target.files ?? [])
    e.target.value = ''
    if (elegidos.length === 0) return

    const errores = []
    const validos = elegidos.filter((archivo) => {
      const problema = validarArchivo(archivo, { solo: 'imagen', maxMB: LIMITE_FOTO_MB })
      if (problema) errores.push(problema)
      return !problema
    })
    if (validos.length === 0) {
      setMensaje({ tipo: 'error', texto: errores.join(' ') })
      return
    }

    setMensaje(null)
    setSubiendo(true)
    try {
      const marca = Date.now()
      const subidas = await Promise.all(
        validos.map((archivo, i) => subirArchivo(`profesionales/${usuario.uid}/titulo-${marca}-${i}-${nombreSeguro(archivo.name)}`, archivo))
      )
      const urls = subidas.map((s) => s.url)
      await updateDoc(doc(db, 'profesionales', usuario.uid), { titulos: arrayUnion(...urls) })
      setTitulos((prev) => [...prev, ...urls])
      setMensaje({
        tipo: errores.length ? 'error' : 'ok',
        texto: errores.length ? `Se agregaron ${urls.length}, pero: ${errores.join(' ')}` : (urls.length > 1 ? `Se agregaron ${urls.length} fotos.` : 'Se agregó 1 foto.'),
      })
    } catch (err) {
      setMensaje({ tipo: 'error', texto: (err?.code?.startsWith('storage/') || err?.message?.startsWith('cloudinary/')) ? mensajeErrorSubida(err) : 'No se pudieron guardar los títulos. Intenta de nuevo.' })
    } finally {
      setSubiendo(false)
    }
  }
  return { usuario, inputRef, titulos, setTitulos, cargando, setCargando, subiendo, setSubiendo, mensaje, setMensaje, alElegir }
}
