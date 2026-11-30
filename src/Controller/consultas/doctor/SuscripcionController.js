import { planesConfigurados } from '@/Model/consultas/planes'
import { solicitarSuscripcion, subirComprobanteSuscripcion } from '@/Model/consultas/suscripciones'
import { LIMITE_FOTO_MB, mensajeErrorSubida, validarArchivo } from '@/Model/servicios/archivos'

import { useEffect, useState } from 'react'
import { doc, getDoc, onSnapshot } from 'firebase/firestore'

import { db } from '@/Model/servicios/firebase/config'
import { useAuth } from '@/Controller/auth/AuthContext'
import { useSuscripcionesDoctor } from '@/Controller/consultas/useSuscripciones'

export function useSuscripcionController() {
  const { usuario, perfil } = useAuth()
  const { suscripciones, cargando } = useSuscripcionesDoctor(usuario?.uid)
  const [datosProfesional, setDatosProfesional] = useState(null)
  const [configPago, setConfigPago] = useState(null)
  const [plan, setPlan] = useState('mensual')
  const [enviando, setEnviando] = useState(false)
  const [progreso, setProgreso] = useState(null)
  const [mensaje, setMensaje] = useState(null)

  useEffect(() => {
    if (!usuario) return
    getDoc(doc(db, 'profesionales', usuario.uid)).then((snap) => setDatosProfesional(snap.exists() ? snap.data() : {}))
    return onSnapshot(doc(db, 'config', 'pagos'), snap => setConfigPago(snap.exists() ? snap.data() : {}), () => setMensaje({ tipo: 'error', texto: 'No se pudieron cargar las tarifas actuales.' }))
  }, [usuario])
  const enCurso = suscripciones.find(s => ['pendiente_pago', 'pago_en_revision', 'rechazada'].includes(s.estado))

  async function solicitar() {
    if (enviando || enCurso || !configPago) return
    setMensaje(null)
    setEnviando(true)
    try {
      await solicitarSuscripcion({ doctorId: usuario.uid, doctorNombre: perfil?.nombre ?? '', plan, precioEsperado: planesConfigurados(configPago)[plan].precio })
    } catch (err) {
      setMensaje({ tipo: 'error', texto: err.message?.startsWith('Las tarifas') ? err.message : 'No se pudo crear la solicitud. Intenta de nuevo.' })
    } finally {
      setEnviando(false)
    }
  }

  async function alElegirComprobante(e) {
    const archivo = e.target.files?.[0]
    e.target.value = ''
    if (!archivo || !enCurso) return

    const problema = validarArchivo(archivo, { solo: 'imagen', maxMB: LIMITE_FOTO_MB })
    if (problema) {
      setMensaje({ tipo: 'error', texto: problema })
      return
    }

    setMensaje(null)
    setProgreso(0)
    try {
      await subirComprobanteSuscripcion(enCurso, archivo, setProgreso)
      setMensaje({ tipo: 'ok', texto: 'Comprobante enviado. El administrador lo revisará pronto.' })
    } catch (err) {
      setMensaje({ tipo: 'error', texto: mensajeErrorSubida(err) })
    } finally {
      setProgreso(null)
    }
  }

  return { usuario, perfil, suscripciones, cargando, datosProfesional, setDatosProfesional, configPago, setConfigPago, plan, setPlan, enviando, setEnviando, progreso, setProgreso, mensaje, setMensaje, solicitar, alElegirComprobante }
}
