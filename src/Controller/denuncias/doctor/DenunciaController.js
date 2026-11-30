import { useNavigate, useParams } from 'react-router-dom'
import { nombreCompleto, usePaciente } from '@/Controller/pacientes/usePaciente'
import { useFormularioDenuncia } from '@/Controller/denuncias/useFormularioDenuncia'
export function useDenunciaController() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { paciente, cargando: cargandoPaciente } = usePaciente(id)
  const formulario = useFormularioDenuncia(id, paciente ? nombreCompleto(paciente) : 'un paciente')
  return { navigate, paciente, cargandoPaciente, formulario }
}
