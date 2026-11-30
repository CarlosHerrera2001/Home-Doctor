import { useNavigate, useParams } from 'react-router-dom'
import { useProfesional } from '@/Controller/profesionales/useProfesionalesActivos'
import { useFormularioDenuncia } from '@/Controller/denuncias/useFormularioDenuncia'
export function useDenunciaController() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { profesional: doctor, cargando: cargandoDoctor } = useProfesional(id)
  const formulario = useFormularioDenuncia(id, doctor?.nombre ?? 'un profesional')
  return { navigate, doctor, cargandoDoctor, formulario }
}
