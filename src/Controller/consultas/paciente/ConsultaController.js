
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { doc, getDoc } from 'firebase/firestore'
import { db } from '@/Model/servicios/firebase/config'
import { useAuth } from '@/Controller/auth/AuthContext'
import { useConsulta } from '@/Controller/consultas/useConsultas'
import { useRutas } from '@/Controller/compartido/useRutas'

import { useInformesConsulta } from '@/Controller/informes/useInformes'

export function useConsultaController() {
  const { id } = useParams()
  const navigate = useNavigate()
  const rutas = useRutas()
  const { usuario } = useAuth()
  const { consulta, cargando } = useConsulta(id)
  const [qr, setQr] = useState(null)
  const [progreso, setProgreso] = useState(null)
  const [mensaje, setMensaje] = useState(null)
  const [aceptaPolitica,setAceptaPolitica] = useState(false)
  const [cancelando, setCancelando] = useState(false)
  const { informes } = useInformesConsulta(consulta?.doctorId, usuario?.uid)

  useEffect(() => {
    if (!consulta?.doctorId) return
    getDoc(doc(db, 'profesionales', consulta.doctorId)).then((snap) => setQr(snap.exists() ? snap.data() : {}))
  }, [consulta?.doctorId])
  return { aceptaPolitica,setAceptaPolitica,id, navigate, rutas, usuario, consulta, cargando, qr, setQr, progreso, setProgreso, mensaje, setMensaje, cancelando, setCancelando, informes }
}
