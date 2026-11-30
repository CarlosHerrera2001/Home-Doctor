import { mostrarAviso } from '@/Controller/compartido/mostrarAviso'
import { useAccesoConsulta } from '@/Controller/chat/useAccesoConsulta'

import { useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '@/Controller/auth/AuthContext'
import { useProfesional } from '@/Controller/profesionales/useProfesionalesActivos'
import { useCalificaciones } from '@/Controller/profesionales/useCalificaciones'
import { useConsultaFinalizada } from '@/Controller/consultas/useConsultas'
import { useRutas } from '@/Controller/compartido/useRutas'
import { useFavoritos } from '@/Controller/profesionales/FavoritosContext'

const ETIQUETAS_MODALIDAD = ['Chat de texto', 'Llamada de voz', 'Videollamada']

export function usePerfilDoctorController() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { key } = useLocation()
  const rutas = useRutas()
  const { usuario } = useAuth()
  const { esFavorito, alternar } = useFavoritos()
  const [visor, setVisor] = useState(null)

  const { profesional: doctor, cargando } = useProfesional(id)
  const convId = usuario?.uid && id ? (rutas.esDoctor ? [usuario.uid,id].sort().join('_') : `${usuario.uid}_${id}`) : ''
  const acceso = useAccesoConsulta(convId,usuario?.uid)
  async function abrirAtencion(tipo) {
    const permitido = tipo === 'chat' ? acceso.puedeMensaje : acceso.puedeLlamar
    if(!permitido || acceso.consulta?.estado === 'pago_en_revision') await mostrarAviso(acceso.aviso)
    if(permitido)navigate(`${rutas.mensajesDoctor(id)}${tipo === 'chat' ? '' : `?accion=${tipo}`}`)
  }
  const resenas = useCalificaciones(id)
  const consultaFinalizadaId = useConsultaFinalizada(usuario?.uid, id)

  // Vuelve a donde estaba el paciente (inicio, favoritos, chat…); si abrió el perfil directo, a la búsqueda.
  function volver() {
    if (key !== 'default') navigate(-1)
    else navigate(rutas.buscar)
  }
  return { abrirAtencion,id, navigate, key, rutas, usuario, esFavorito, alternar, visor, setVisor, doctor, cargando, resenas, consultaFinalizadaId, volver }
}

export { ETIQUETAS_MODALIDAD }
