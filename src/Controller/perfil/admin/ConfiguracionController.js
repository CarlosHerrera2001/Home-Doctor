import { useAuth } from '@/Controller/auth/AuthContext'
import { PRECIOS_SUSCRIPCION, prepararTarifas } from '@/Model/consultas/planes'

import { useEffect, useState } from 'react'

import { doc, getDoc, setDoc } from 'firebase/firestore'
import { db } from "@/Model/servicios/firebase/config"

import { LIMITE_FOTO_MB, mensajeErrorSubida, subirArchivo, validarArchivo } from '@/Model/servicios/archivos'

export function useConfigPagosController() {
  const { esSuperAdmin } = useAuth()
  const [datos, setDatos] = useState({ qrUrl: '', datosPago: '', ...PRECIOS_SUSCRIPCION })
  const [cargando, setCargando] = useState(true)
  const [progreso, setProgreso] = useState(null)
  const [mensaje, setMensaje] = useState(null)
  const [guardando, setGuardando] = useState(false)

  useEffect(() => {
    getDoc(doc(db, 'config', 'pagos'))
      .then((snap) => {
        if (snap.exists()) {
          const d = snap.data()
          setDatos({ ...PRECIOS_SUSCRIPCION, ...d, qrUrl: d.qrUrl ?? '', datosPago: d.datosPago ?? '' })
        }
      })
      .catch(() => setMensaje({ tipo: 'error', texto: 'No se pudo cargar la configuración de pagos.' }))
      .finally(() => setCargando(false))
  }, [])

  async function alElegirQr(e) {
    if (!esSuperAdmin) return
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
      const { url } = await subirArchivo(`config/pagos/qr-${Date.now()}`, archivo, setProgreso)
      await setDoc(doc(db, 'config', 'pagos'), { qrUrl: url }, { merge: true })
      setDatos((d) => ({ ...d, qrUrl: url }))
      setMensaje({ tipo: 'ok', texto: 'QR actualizado.' })
    } catch (err) {
      setMensaje({ tipo: 'error', texto: mensajeErrorSubida(err) })
    } finally {
      setProgreso(null)
    }
  }

  async function guardarTexto(e) {
    e.preventDefault()
    if (!esSuperAdmin) return
    setGuardando(true)
    try {
      await setDoc(doc(db, 'config', 'pagos'), {
        qrUrl: datos.qrUrl,
        datosPago: datos.datosPago,
        ...prepararTarifas(datos),
      }, { merge: true })
      setMensaje({ tipo: 'ok', texto: 'Datos guardados.' })
    } catch (err) {
      setMensaje({ tipo: 'error', texto: err.message?.startsWith('Usa ') || err.message?.startsWith('El precio') ? err.message : 'No se pudo guardar. Intenta de nuevo.' })
    } finally {
      setGuardando(false)
    }
  }
  return { esSuperAdmin, datos, setDatos, cargando, setCargando, progreso, setProgreso, mensaje, setMensaje, guardando, setGuardando, alElegirQr, guardarTexto }
}
