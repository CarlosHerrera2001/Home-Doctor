import { useEffect, useState } from 'react'
import { doc, getDoc, onSnapshot } from 'firebase/firestore'
import { db } from '@/Model/servicios/firebase/config'
import { revisarVencimientoSuscripcion } from '@/Model/consultas/suscripciones'
export function useEstadoMembresia(usuario, estado) {
  const [datosProfesional, setDatosProfesional] = useState(null)
  useEffect(() => {
    if (!usuario || estado !== 'activo') return
    getDoc(doc(db, 'profesionales', usuario.uid))
      .then((snap) => { if (snap.exists()) revisarVencimientoSuscripcion(usuario.uid, snap.data()) })
      .catch(() => {})
  }, [usuario, estado])

  useEffect(() => {
    if (!usuario || estado !== 'activo') return undefined
    return onSnapshot(doc(db, 'profesionales', usuario.uid), (snap) => {
      setDatosProfesional(snap.exists() ? snap.data() : null)
    })
  }, [usuario, estado])

  return datosProfesional
}
