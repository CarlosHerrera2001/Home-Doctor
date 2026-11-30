import { useEffect, useState } from 'react'
import { collection, onSnapshot } from 'firebase/firestore'
import { db } from '@/Model/servicios/firebase/config'
import { PROFESIONES_BASE } from '@/Model/compartido/utils/profesiones'
import { ordenarCarreras } from '@/Model/compartido/utils/catalogoSalud'

// Las carreras renombradas sustituyen su nombre base en todos los selectores.
export function useProfesiones() {
  const [extra, setExtra] = useState([])

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'carreras'), (snap) => {
      setExtra(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    })
    return unsubscribe
  }, [])

  const nombres = ordenarCarreras(PROFESIONES_BASE.filter(nombre => !extra.some(c => c.nombreOriginal === nombre)), extra.map(c => c.nombre).sort((a, b) => (a ?? '').localeCompare(b ?? '', 'es')))
  return { profesiones: nombres, extra }
}
