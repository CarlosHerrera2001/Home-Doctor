import { useLocation } from "react-router-dom"
import { useState } from 'react'
import { Stethoscope, HeartPulse, Brain, Baby, Apple, Smile, Flower2, HandHeart, Search, Video, QrCode, CircleCheck, Clock3, MessagesSquare } from "@/View/compartido/componentes/Icons.jsx"

import { useTiposProfesion } from '@/Controller/compartido/useTiposProfesion'
import { usePageMotion } from '@/Controller/compartido/usePageMotion'

const ICONOS_POR_PALABRA = [
  [/odont|dent/i, Smile],
  [/cardio/i, HeartPulse],
  [/nutri/i, Apple],
  [/dermat/i, HandHeart],
  [/pediatr/i, Baby],
  [/gineco|obstetr/i, Flower2],
  [/psico|mental/i, Brain],
  [/general|medicina/i, Stethoscope],
]

const PASOS = [
  { icono: Search, titulo: 'Busca a tu profesional', texto: 'Filtra por especialidad, precio y disponibilidad entre profesionales verificados.' },
  { icono: Video, titulo: 'Elige la modalidad', texto: 'Chat de texto, llamada de voz o videollamada — como te sea más cómodo.' },
  { icono: QrCode, titulo: 'Paga por QR', texto: 'Escanea el código del doctor, sube tu comprobante y espera la validación.' },
  { icono: CircleCheck, titulo: 'Atiéndete desde donde estés', texto: 'Sin salas de espera ni traslados: la consulta se habilita apenas se valida tu pago.' },
]

const BENEFICIOS = [
  { icono: Clock3, titulo: 'Sin salas de espera', texto: 'Agenda y atiéndete sin traslados ni filas.' },
  { icono: Stethoscope, titulo: 'Profesionales verificados', texto: 'El equipo de Home Doctor revisa carnet y documentos de cada doctor.' },
  { icono: MessagesSquare, titulo: 'Tres formas de atenderte', texto: 'Chat de texto, llamada de voz o videollamada.' },
  { icono: QrCode, titulo: 'Pago directo por QR', texto: 'Pagas directo al doctor, sin intermediarios.' },
]

export function useInicioPublicoController() {
  const tipos = useTiposProfesion()
  const [mostrarTodas, setMostrarTodas] = useState(false)
  const tiposVisibles = mostrarTodas ? tipos : tipos.slice(0, 8)
  const motionRef = usePageMotion(`${tipos.length}-${mostrarTodas}`)
  const location = useLocation()
  const solicitudEnviada = location.state?.solicitudEnviada
  return { tipos, tiposVisibles, mostrarTodas, setMostrarTodas, motionRef, location, solicitudEnviada }
}

export { ICONOS_POR_PALABRA, PASOS, BENEFICIOS }
