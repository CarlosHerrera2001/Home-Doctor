import { useEffect, useState } from 'react'
import { collection, onSnapshot, query, where } from 'firebase/firestore'
import { db } from '@/Model/servicios/firebase/config'
export function useContadoresAdmin() {
  const [solicitudes, setSolicitudes] = useState(0)
  const [denuncias, setDenuncias] = useState(0)
  const [comentarios, setComentarios] = useState(0)
  const [suscripciones, setSuscripciones] = useState(0)
  const [laboratorios, setLaboratorios] = useState(0)

  useEffect(() => {
    const unsubLaboratorios=onSnapshot(query(collection(db,'membresiasLaboratorios'),where('estado','==','pago_en_revision')),s=>setLaboratorios(s.size))
    const unsubSuscripciones = onSnapshot(query(collection(db, 'suscripciones'), where('estado', '==', 'pago_en_revision')), snap => setSuscripciones(snap.size))
    const qSolicitudes = query(collection(db, 'usuarios'), where('rol', '==', 'profesional'), where('estado', '==', 'pendiente'))
    const unsubSolicitudes = onSnapshot(qSolicitudes, (snap) => setSolicitudes(snap.size))
    const qDenuncias = query(collection(db, 'reportes'), where('estado', '==', 'pendiente'))
    const unsubDenuncias = onSnapshot(qDenuncias, (snap) => setDenuncias(snap.size))
    const qComentarios = query(collection(db, 'reportes'), where('tipoDenuncia', '==', 'comentario'), where('estado', '==', 'pendiente'))
    const unsubComentarios = onSnapshot(qComentarios, (snap) => setComentarios(snap.size))
    return () => {
      unsubLaboratorios()
      unsubSuscripciones()
      unsubSolicitudes()
      unsubDenuncias()
      unsubComentarios()
    }
  }, [])

  return { solicitudes, denuncias, comentarios, suscripciones, laboratorios }
}

