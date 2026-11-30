
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/Controller/auth/AuthContext'
import { useNotificaciones } from '@/Controller/notificaciones/useNotificaciones'
import { marcarNotificacionLeida } from '@/Model/notificaciones/notificaciones'
import { aFecha } from '@/Model/compartido/utils/fechas'

function hace(fecha) {
  const f = aFecha(fecha)
  if (!f) return ''
  const minutos = Math.round((Date.now() - f.getTime()) / 60000)
  if (minutos < 1) return 'ahora'
  if (minutos < 60) return `hace ${minutos} min`
  const horas = Math.round(minutos / 60)
  if (horas < 24) return `hace ${horas} h`
  return `hace ${Math.round(horas / 24)} d`
}

export function useNotificacionesBellController() {
  const navigate = useNavigate()
  const { usuario } = useAuth()
  const { notificaciones } = useNotificaciones(usuario?.uid)
  const [abierto, setAbierto] = useState(false)
  const [revisadas, setRevisadas] = useState({ uid: null, ids: [] })
  const clave = `home-doctor:campana-revisada:${usuario?.uid || ''}`
  let idsRevisados = revisadas.uid === usuario?.uid ? revisadas.ids : []
  if (revisadas.uid !== usuario?.uid) {
    try {
      const guardados = JSON.parse(localStorage.getItem(clave) || '[]')
      if (Array.isArray(guardados)) idsRevisados = guardados
    } catch { /* La campana funciona también sin almacenamiento local. */ }
  }
  const noLeidas = notificaciones.filter(n => !n.leida && !idsRevisados.includes(n.id)).length

  function alternarCampana() {
    if (!abierto) {
      const ids = notificaciones.map(n => n.id)
      setRevisadas({ uid: usuario?.uid, ids })
      try { localStorage.setItem(clave, JSON.stringify(ids)) } catch { /* Solo persiste el contador. */ }
    }
    setAbierto(v => !v)
  }

  function abrir(n) {
    setAbierto(false)
    if (!n.leida) marcarNotificacionLeida(n.id).catch(() => {})
    if (n.enlace) navigate(n.enlace)
  }
  return { alternarCampana, navigate, usuario, notificaciones, noLeidas, abierto, setAbierto, abrir }
}

export { hace }
