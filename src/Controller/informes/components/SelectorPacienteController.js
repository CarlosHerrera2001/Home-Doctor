import { useEffect, useMemo, useState } from 'react'
import { collection, getDocs, query, where } from 'firebase/firestore'
import { db } from '@/Model/servicios/firebase/config'
import { resumenPaciente } from '@/Model/informes/paciente'

import { normalizarTexto } from '@/Model/informes/utils/informes'

export function useSelectorPacienteController() {
  const [pacientes, setPacientes] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(false)
  const [texto, setTexto] = useState('')

  useEffect(() => {
    let vigente = true
    getDocs(query(collection(db, 'usuarios'), where('rol', '==', 'paciente')))
      .then((snap) => {
        if (!vigente) return
        const filas = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .filter((u) => !u.estado || u.estado === 'activo')
          .map(resumenPaciente)
          .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
        setPacientes(filas)
      })
      .catch(() => vigente && setError(true))
      .finally(() => vigente && setCargando(false))
    return () => {
      vigente = false
    }
  }, [])

  const coincidencias = useMemo(() => {
    const buscado = normalizarTexto(texto)
    if (!buscado) return []
    return pacientes.filter((p) => normalizarTexto(p.nombre).includes(buscado)).slice(0, 8)
  }, [pacientes, texto])
  return { pacientes, setPacientes, cargando, setCargando, error, setError, texto, setTexto, coincidencias }
}
