import { useProfesionalesActivos } from '@/Controller/profesionales/useProfesionalesActivos'
import { useFavoritos } from '@/Controller/profesionales/FavoritosContext'

export function useFavoritosController() {
  const { favoritos } = useFavoritos()
  const { profesionales, cargando } = useProfesionalesActivos()
  const doctores = profesionales.filter((p) => favoritos.includes(p.id))
  return { favoritos, profesionales, cargando, doctores }
}
