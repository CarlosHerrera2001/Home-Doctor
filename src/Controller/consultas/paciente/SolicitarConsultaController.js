import { useReservas } from '@/Controller/consultas/useReservas'
import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '@/Controller/auth/AuthContext'
import { useProfesional } from '@/Controller/profesionales/useProfesionalesActivos'
import { useConsultasPaciente } from '@/Controller/consultas/useConsultas'
import { useRutas } from '@/Controller/compartido/useRutas'

const HOY = new Date().toISOString().slice(0, 10)

const ESTADOS_QUE_OCUPAN_HORARIO = ['pendiente_pago', 'pago_en_revision', 'habilitada', 'finalizada']

const ESTADOS_ACTIVOS_DEL_PACIENTE = ['pendiente_pago', 'pago_en_revision', 'habilitada']

export function useSolicitarConsultaController() {
  const { id } = useParams()
  const navigate = useNavigate()
  const rutas = useRutas()
  const { usuario, perfil } = useAuth()
  const { profesional: doctor, cargando } = useProfesional(id)
  const { consultas: consultasDelDoctor } = useConsultasPaciente(usuario?.uid)
  const { reservas, cargando: cargandoReservas, error: errorReservas } = useReservas(id)
  const [modalidad, setModalidad] = useState('')
  const [fecha, setFecha] = useState('')
  const [hora, setHora] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  // Horas que ese doctor ya tiene comprometidas ese día con otra consulta (de cualquier
  // paciente) — no deberían volver a ofrecerse, aunque caigan dentro de su horario normal. Va
  // antes de los "return" de abajo porque los Hooks de React siempre deben llamarse en el mismo
  // orden en cada render, nunca después de un return condicional.
  const horasOcupadas = useMemo(
    () => new Set(
      reservas
        .filter((c) => c.fecha === fecha)
        .map((c) => c.hora)
    ),
    [reservas, fecha]
  )

  // Si este paciente ya tiene una solicitud viva con este mismo doctor, no se le deja crear otra
  // — se le manda a resolver esa en vez de acumular solicitudes sueltas a distintas horas.
  const miConsultaActiva = useMemo(
    () => consultasDelDoctor.find((c) => c.doctorId === id && c.pacienteId === usuario?.uid && ESTADOS_ACTIVOS_DEL_PACIENTE.includes(c.estado)),
    [consultasDelDoctor, usuario?.uid, id]
  )
  return { cargandoReservas, errorReservas, id, navigate, rutas, usuario, perfil, doctor, cargando, consultasDelDoctor, modalidad, setModalidad, fecha, setFecha, hora, setHora, error, setError, enviando, setEnviando, horasOcupadas, miConsultaActiva }
}

export { HOY, ESTADOS_QUE_OCUPAN_HORARIO, ESTADOS_ACTIVOS_DEL_PACIENTE }
