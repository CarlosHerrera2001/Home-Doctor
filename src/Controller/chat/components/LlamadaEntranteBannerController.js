
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/Controller/auth/AuthContext'
import { useLlamadaEntrante } from '@/Controller/chat/useLlamadaEntrante'

export function useLlamadaEntranteBannerController() {
  const navigate = useNavigate()
  const { usuario } = useAuth()
  const entrante = useLlamadaEntrante(usuario?.uid)
  return { navigate, usuario, entrante }
}
