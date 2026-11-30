import { useAuth } from '@/Controller/auth/AuthContext'
import { iniciales } from '@/Model/compartido/utils/texto'

export function useCuentaPresentacion() {
  const { perfil, usuario, rol, estado } = useAuth()
  const nombre = [perfil?.nombre, perfil?.apellido].filter(Boolean).join(' ') || 'Mi cuenta'
  const tipo = rol === 'profesional' ? 'Profesional de la salud' : rol === 'administrador' ? 'Administrador' : 'Paciente'
  return { nombre, iniciales: iniciales(nombre), foto: perfil?.fotoUrl, correo: usuario?.email || perfil?.email || '', tipo, activo: estado === 'activo' }
}
