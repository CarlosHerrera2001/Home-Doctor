import { useEffect, useState } from 'react'
import { useAuth } from '@/Controller/auth/AuthContext'

const PASOS_POR_ROL = {
  paciente: [
    { icono: 'hand', titulo: 'Bienvenido a Home Doctor', texto: 'Encuentra especialistas verificados y atiéndete de forma 100% virtual, sin salir de casa.' },
    { icono: 'search', titulo: 'Busca y agenda', texto: 'Busca un doctor, elige la modalidad (chat, llamada o video) y la fecha y hora de tu consulta.' },
    { icono: 'card', titulo: 'Paga y confirma', texto: 'Paga por QR y sube la foto de tu comprobante. El doctor lo revisa y habilita tu consulta.' },
    { icono: 'chat', titulo: 'Conéctate', texto: 'Cuando esté habilitada, chatea, llama o haz videollamada con tu doctor, y luego califica tu experiencia.' },
  ],
  profesional: [
    { icono: 'hand', titulo: 'Bienvenido a Home Doctor', texto: 'Atiende pacientes de forma 100% virtual desde donde estés.' },
    { icono: 'settings', titulo: 'Configura tu perfil', texto: 'En "Panel principal" define tu precio de consulta, tus modalidades y tus horarios de atención.' },
    { icono: 'clipboard', titulo: 'Atiende consultas', texto: 'Revisa las solicitudes de tus pacientes en "Mis consultas" y mira tu día a día en "Agenda".' },
    { icono: 'chat', titulo: 'Conéctate', texto: 'Chatea, llama o haz videollamada con tus pacientes una vez que su pago esté habilitado.' },
  ],
}

function claveVisto(uid) {
  return `escuadron_mapache_tutorial_visto_${uid}`
}

export function useTutorialInicioController() {
  const { usuario, rol } = useAuth()
  const [visible, setVisible] = useState(false)
  const [paso, setPaso] = useState(0)

  useEffect(() => {
    if (!usuario || !rol || rol === 'administrador') return
    const yaVisto = localStorage.getItem(claveVisto(usuario.uid))
    if (!yaVisto) {
      setPaso(0)
      setVisible(true)
    }
  }, [usuario, rol])

  function cerrar() {
    if (usuario) localStorage.setItem(claveVisto(usuario.uid), '1')
    setVisible(false)
  }
  return { usuario, rol, visible, setVisible, paso, setPaso, cerrar }
}

export { PASOS_POR_ROL, claveVisto }
