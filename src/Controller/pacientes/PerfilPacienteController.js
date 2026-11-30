import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { usePaciente } from "@/Controller/pacientes/usePaciente"

export function usePerfilPacienteController() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { key } = useLocation()
  const { paciente, cargando } = usePaciente(id)

  const volver = () => (key !== 'default' ? navigate(-1) : navigate('/doctor/mensajes'))
  return { id, navigate, key, paciente, cargando, volver }
}
