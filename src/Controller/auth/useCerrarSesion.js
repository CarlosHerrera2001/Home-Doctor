import { useNavigate } from 'react-router-dom'
import { cerrarSesion } from '@/Model/auth/sesion'

export function useCerrarSesion() {
  const navigate = useNavigate()
  return async () => {
    await cerrarSesion()
    navigate('/acceso', { replace: true })
  }
}
