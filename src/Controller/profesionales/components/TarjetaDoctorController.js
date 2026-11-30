
import { useNavigate } from "react-router-dom"
import { useFavoritos } from '@/Controller/profesionales/FavoritosContext'

import { useRutas } from '@/Controller/compartido/useRutas'

const ETIQUETAS_MODALIDAD = ['Chat', 'Llamada', 'Video']

export function useTarjetaDoctorController({ doctor }) {
  const navigate = useNavigate()
  const rutas = useRutas()
  const { esFavorito, alternar } = useFavoritos()
  const favorito = esFavorito(doctor.id)
  const modalidadesActivas = ETIQUETAS_MODALIDAD.filter((_, i) => doctor.modalidades?.[i])
  const rutaPerfil = rutas.perfilDoctor(doctor.id)
  const noPropagar = (e) => e.stopPropagation()
  return { navigate, rutas, esFavorito, alternar, favorito, modalidadesActivas, rutaPerfil, noPropagar }
}

export { ETIQUETAS_MODALIDAD }
