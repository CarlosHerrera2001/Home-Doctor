import { useCerrarSesion } from '@/Controller/auth/useCerrarSesion'

import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { doc, getDoc, updateDoc } from 'firebase/firestore'
import { db } from "@/Model/servicios/firebase/config"
import { useAuth } from '@/Controller/auth/AuthContext'

import { calcularEdad } from '@/Model/compartido/utils/fechas'

const HOY = new Date().toISOString().slice(0, 10)

export function useConfiguracionController() {
  const { usuario } = useAuth()
  const navigate = useNavigate()

  const [datos, setDatos] = useState({ fechaNacimiento: '', estatura: '', peso: '', telefono: '' })
  const [mensajeDatos, setMensajeDatos] = useState('')
  const [guardandoDatos, setGuardandoDatos] = useState(false)

  useEffect(() => {
    if (!usuario) return
    getDoc(doc(db, 'usuarios', usuario.uid)).then((snap) => {
      if (snap.exists()) {
        const d = snap.data()
        setDatos({ fechaNacimiento: d.fechaNacimiento ?? '', estatura: d.estatura ?? '', peso: d.peso ?? '', telefono: d.telefono ?? '' })
      }
    })
  }, [usuario])

  async function guardarDatos(e) {
    e.preventDefault()
    setMensajeDatos('')
    if (datos.fechaNacimiento && datos.fechaNacimiento > HOY) {
      setMensajeDatos('La fecha de nacimiento no puede ser futura.')
      return
    }
    setGuardandoDatos(true)
    try {
      await updateDoc(doc(db, 'usuarios', usuario.uid), {
        fechaNacimiento: datos.fechaNacimiento || null,
        edad: datos.fechaNacimiento ? calcularEdad(datos.fechaNacimiento) : null,
        estatura: datos.estatura,
        peso: datos.peso,
        telefono: datos.telefono,
      })
      setMensajeDatos('Datos actualizados.')
    } catch {
      setMensajeDatos('No se pudo guardar. Intenta de nuevo.')
    } finally {
      setGuardandoDatos(false)
    }
  }

  const cerrarSesion = useCerrarSesion()
  return { usuario, navigate, datos, setDatos, mensajeDatos, setMensajeDatos, guardandoDatos, setGuardandoDatos, guardarDatos, cerrarSesion }
}

export { HOY }
