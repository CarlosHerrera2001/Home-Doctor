import { useEffect, useState } from 'react'
import { collection, onSnapshot, query, where } from 'firebase/firestore'
import { db } from '@/Model/servicios/firebase/config'
import { useAuth } from '@/Controller/auth/AuthContext'
import { aFecha } from '@/Model/compartido/utils/fechas'
export function useDocumentosPaciente(coleccion, comoAutor = false) {
  const { usuario } = useAuth()
  const [datos, setDatos] = useState([]), [cargando, setCargando] = useState(true), [error, setError] = useState('')
  useEffect(() => {
    if (!usuario) return
    setCargando(true); setDatos([]); setError('')
    return onSnapshot(query(collection(db, coleccion), where(comoAutor ? 'doctorId' : 'pacienteId', '==', usuario.uid)), snap => {
      setDatos(snap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a,b) => (aFecha(b.fecha)?.getTime() || 0) - (aFecha(a.fecha)?.getTime() || 0)))
      setCargando(false)
    }, () => { setError('No se pudieron cargar tus documentos. Revisa la conexión y las reglas de Firebase.'); setCargando(false) })
  }, [usuario, coleccion, comoAutor])
  return { datos, cargando, error }
}
