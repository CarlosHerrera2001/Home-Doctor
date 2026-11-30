import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { addDoc, collection } from 'firebase/firestore'
import { db } from '@/Model/servicios/firebase/config'
import { useProfesiones } from '@/Controller/compartido/useProfesiones'

export function useNuevaCategoriaController() {
  const { profesiones } = useProfesiones()
  const [nombre, setNombre] = useState('')
  const [profesion, setProfesion] = useState(profesiones[0])
  const [enviando, setEnviando] = useState(false)
  const navigate = useNavigate()

  async function guardar(e) {
    e.preventDefault()
    if (!nombre.trim()) return
    setEnviando(true)
    await addDoc(collection(db, 'tiposProfesion'), { nombre: nombre.trim(), profesion })
    navigate('/admin/categorias')
  }
  return { profesiones, nombre, setNombre, profesion, setProfesion, enviando, setEnviando, navigate, guardar }
}
