import { mapaHorasPublicadas } from '@/Model/profesionales/utils/horarios'
import { useState } from 'react'
import { doc, updateDoc } from 'firebase/firestore'
import { db } from '@/Model/servicios/firebase/config'
import { DIAS, FRANJA_NUEVA, normalizarDisponibilidad, validarHorarios } from '@/Model/profesionales/utils/horarios'

export function useHorariosAtencionController({ uid, disponibilidadInicial }) {
  const [horarios, setHorarios] = useState(() => normalizarDisponibilidad(disponibilidadInicial))
  const [guardando, setGuardando] = useState(false)
  const [mensaje, setMensaje] = useState(null)

  function cambiar(nuevo) {
    setHorarios(nuevo)
    setMensaje(null)
  }

  function alternarDia(clave) {
    const dia = horarios[clave]
    if (dia.activo) {
      cambiar({ ...horarios, [clave]: { ...dia, activo: false } })
    } else {
      cambiar({ ...horarios, [clave]: { activo: true, franjas: dia.franjas.length ? dia.franjas : [{ ...FRANJA_NUEVA }] } })
    }
  }

  function cambiarFranja(clave, indice, campo, valor) {
    const franjas = horarios[clave].franjas.map((f, i) => (i === indice ? { ...f, [campo]: valor } : f))
    cambiar({ ...horarios, [clave]: { ...horarios[clave], franjas } })
  }

  function agregarFranja(clave) {
    const franjas = horarios[clave].franjas
    const ultima = franjas[franjas.length - 1]
    // La nueva franja arranca donde terminó la anterior (dos horas), para no tener que escribir todo.
    let nueva = { ...FRANJA_NUEVA }
    if (ultima?.hasta) {
      const [h, m] = ultima.hasta.split(':').map(Number)
      const inicio = Math.min(h + 1, 22)
      nueva = { desde: `${String(inicio).padStart(2, '0')}:${String(m || 0).padStart(2, '0')}`, hasta: `${String(Math.min(inicio + 3, 23)).padStart(2, '0')}:${String(m || 0).padStart(2, '0')}` }
    }
    cambiar({ ...horarios, [clave]: { ...horarios[clave], franjas: [...franjas, nueva] } })
  }

  function quitarFranja(clave, indice) {
    const franjas = horarios[clave].franjas.filter((_, i) => i !== indice)
    cambiar({ ...horarios, [clave]: { activo: franjas.length > 0, franjas } })
  }

  async function guardar(e) {
    e.preventDefault()
    const error = validarHorarios(horarios)
    if (error) {
      setMensaje({ tipo: 'error', texto: error })
      return
    }
    setGuardando(true)
    setMensaje(null)
    try {
      // Los días apagados se guardan vacíos para que no queden horarios "fantasma" guardados.
      const limpio = Object.fromEntries(
        DIAS.map(({ clave }) => [clave, horarios[clave].activo ? horarios[clave] : { activo: false, franjas: [] }])
      )
      await updateDoc(doc(db, 'profesionales', uid), { disponibilidad: limpio, horasPorDia: mapaHorasPublicadas(limpio) })
      setHorarios(normalizarDisponibilidad(limpio))
      setMensaje({ tipo: 'ok', texto: 'Horarios guardados. Los pacientes ya los ven en tu perfil.' })
    } catch {
      setMensaje({ tipo: 'error', texto: 'No se pudieron guardar los horarios. Intenta de nuevo.' })
    } finally {
      setGuardando(false)
    }
  }
  return { horarios, setHorarios, guardando, setGuardando, mensaje, setMensaje, cambiar, alternarDia, cambiarFranja, agregarFranja, quitarFranja, guardar }
}
