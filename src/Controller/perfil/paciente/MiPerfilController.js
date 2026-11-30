import { useAuth } from '@/Controller/auth/AuthContext'
import { calcularEdad } from '@/Model/compartido/utils/fechas'

export function useMiPerfilController() {
  const { usuario, perfil: datos } = useAuth()
  const edad = datos?.fechaNacimiento ? calcularEdad(datos.fechaNacimiento) : datos?.edad
  const valores = [edad, datos?.sexo, datos?.estatura, datos?.peso, datos?.telefono, datos?.lugar]
  const camposCompletos = valores.filter(v => v != null && String(v).trim() !== '').length
  const nombre = [datos?.nombre, datos?.apellido].filter(Boolean).join(' ') || 'Mi perfil'
  return { usuario, datos, edad, nombre, camposCompletos, totalCampos: valores.length }
}
