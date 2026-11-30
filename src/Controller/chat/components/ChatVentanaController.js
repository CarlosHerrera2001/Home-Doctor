import { useAccesoConsulta } from '@/Controller/chat/useAccesoConsulta'
import { useAccesoLaboratorio } from '@/Controller/laboratorios/useAccesoLaboratorio'
import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'

import { useAuth } from '@/Controller/auth/AuthContext'
import { enviarMensaje, idConversacion, mensajeErrorEnvio } from '@/Model/chat/chat'
import { useMensajes } from '@/Controller/chat/useChat'
import { marcarNotificacionesDeChatLeidas } from '@/Model/notificaciones/notificaciones'
import { useGrabadora } from '@/Controller/chat/useGrabadora'
import { useLlamada } from '@/Controller/chat/useLlamada'
import { LIMITE_ADJUNTO_MB, MB, formatearTamano, mensajeErrorSubida, nombreSeguro, subirArchivo, tipoDeArchivo } from '@/Model/servicios/archivos'

export function useChatVentanaController({ miUid, miRol, otro }) {
  const navigate = useNavigate()
  const [parametros] = useSearchParams()
  const accionRealizada = useRef(false)
  const { perfil } = useAuth()
  // Quién es "pacienteId" vs "doctorId" en esta conversación: si alguno de los dos es
  // realmente paciente, ese va en pacienteId (como siempre). Si los dos son profesionales (un
  // doctor consultando a otro, ver "Mis citas"), no hay forma de saber quién iba primero, así
  // que se ordena por uid — así ambos lados calculan siempre la misma conversación, sin
  // importar quién la abre primero. Antes esto asumía "yo (doctor) siempre soy doctorId", lo
  // que hacía que dos doctores chateando calcularan conversaciones distintas entre sí.
  const esChatLaboratorio = miRol === 'laboratorio' || otro.rol === 'laboratorio'
  const laboratorioId = miRol === 'laboratorio' ? miUid : otro.rol === 'laboratorio' ? otro.id : null
  const yoSoyPaciente = miRol === 'paciente'
  const otroEsPaciente = otro.rol === 'paciente'
  let pacienteId
  let doctorId
  if(esChatLaboratorio) {
    doctorId=laboratorioId
    pacienteId=miRol==='laboratorio'?otro.id:miUid
  } else if (yoSoyPaciente) {
    pacienteId = miUid
    doctorId = otro.id
  } else if (otroEsPaciente) {
    pacienteId = otro.id
    doctorId = miUid
  } else if (miUid < otro.id) {
    pacienteId = miUid
    doctorId = otro.id
  } else {
    pacienteId = otro.id
    doctorId = miUid
  }
  const convId = idConversacion(pacienteId, doctorId)
  const accesoMedico = useAccesoConsulta(convId,miUid)
  const accesoLaboratorio = useAccesoLaboratorio(laboratorioId)
  const acceso = esChatLaboratorio ? accesoLaboratorio : accesoMedico
  const pacienteRol = pacienteId === miUid ? miRol : otro.rol

  const { mensajes, cargando, error: errorLectura } = useMensajes(convId)
  const grabadora = useGrabadora()
  const llamada = useLlamada({ convId, pacienteId, doctorId, miUid })

  useEffect(()=>{
    const accion=parametros.get('accion')
    if(!accionRealizada.current && !acceso.cargando && ['llamada','video'].includes(accion)) {
      accionRealizada.current=true
      if(acceso.puedeLlamar)llamada.iniciar(accion === 'video'?'video':'audio')
    }
  },[parametros,acceso.cargando,acceso.puedeLlamar,llamada])

  const [texto, setTexto] = useState('')
  const [subidas, setSubidas] = useState([])
  const [aviso, setAviso] = useState('')
  const [visor, setVisor] = useState(null)
  const cuerpoRef = useRef(null)
  const seguirFinRef = useRef(true)
  const [mostrarIrAlFinal, setMostrarIrAlFinal] = useState(false)
  const archivosRef = useRef(null)
  const galeriaRef = useRef(null)

  useEffect(() => {
    const cuerpo = cuerpoRef.current
    if (cuerpo && seguirFinRef.current) cuerpo.scrollTop = cuerpo.scrollHeight
  }, [mensajes.length, subidas.length])

  // Antes esto solo se revisaba al ENTRAR a la conversación (en PaginaMensajes.jsx): si un
  // mensaje nuevo llegaba mientras el chat ya estaba abierto en pantalla, su notificación se
  // creaba igual pero nunca se marcaba como leída — se quedaba sin leer para siempre a menos que
  // la persona la tocara a mano en la campanita. Al depender de "mensajes" en vez de solo del
  // montaje del componente, esto se vuelve a revisar cada vez que llega un mensaje nuevo mientras
  // la conversación sigue abierta.
  useEffect(() => {
    marcarNotificacionesDeChatLeidas(miUid, otro.id).catch(() => {})
  }, [mensajes.length, miUid, otro.id])

  const actualizarSubida = (id, cambios) => setSubidas((prev) => prev.map((s) => (s.id === id ? { ...s, ...cambios } : s)))
  const quitarSubida = (id) => setSubidas((prev) => prev.filter((s) => s.id !== id))

  async function enviarTexto(e) {
    e?.preventDefault()
    if(!acceso.puedeMensaje){setAviso(acceso.aviso);return}
    const limpio = texto.trim()
    if (!limpio) return
    seguirFinRef.current = true
    setTexto('')
    setAviso('')
    try {
      await enviarMensaje({ conversacionId:convId, pacienteId, doctorId, pacienteRol, de: miUid, deNombre: perfil?.nombre, tipo: 'texto', texto: limpio })
    } catch (err) {
      setTexto(limpio)
      setAviso(mensajeErrorEnvio(err))
    }
  }

  // Sube cada archivo a Storage (con barra de progreso) y luego lo manda como mensaje.
  async function enviarArchivos(lista) {
    if(!acceso.puedeMensaje){setAviso(acceso.aviso);return}
    const errores = []
    const validos = lista.filter((archivo) => {
      if (archivo.size === 0) {
        errores.push(`"${archivo.name}" está vacío.`)
        return false
      }
      if (archivo.size > LIMITE_ADJUNTO_MB * MB) {
        errores.push(`"${archivo.name}" pesa ${formatearTamano(archivo.size)}; el máximo es ${LIMITE_ADJUNTO_MB} MB.`)
        return false
      }
      return true
    })
    setAviso(errores.join(' '))

    await Promise.all(
      validos.map(async (archivo) => {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`
        seguirFinRef.current = true
        setSubidas((prev) => [...prev, { id, nombre: archivo.name, progreso: 0, error: '' }])
        try {
          const subida = await subirArchivo(
            `chats/${convId}/${miUid}/${Date.now()}-${nombreSeguro(archivo.name)}`,
            archivo,
            (progreso) => actualizarSubida(id, { progreso })
          )
          await enviarMensaje({
            conversacionId:convId,
            pacienteId,
            doctorId,
            pacienteRol,
            de: miUid,
            deNombre: perfil?.nombre,
            tipo: tipoDeArchivo(archivo),
            archivo: { url: subida.url, nombre: subida.nombre, tamano: subida.tamano, mime: subida.mime, duracion: archivo.duracion ?? null },
          })
          quitarSubida(id)
        } catch (err) {
          actualizarSubida(id, { error: err?.message?.startsWith('cloudinary/') ? mensajeErrorSubida(err) : mensajeErrorEnvio(err) })
        }
      })
    )
  }

  function alElegirArchivos(e) {
    const lista = Array.from(e.target.files ?? [])
    e.target.value = ''
    if (lista.length > 0) enviarArchivos(lista)
  }

  async function empezarGrabacion() {
    if(!acceso.puedeMensaje){setAviso(acceso.aviso);return}
    setAviso('')
    try {
      await grabadora.iniciar()
    } catch (err) {
      setAviso(err.message)
    }
  }

  async function enviarGrabacion() {
    const audio = await grabadora.detener()
    if (audio) enviarArchivos([audio])
    else setAviso('No se grabó nada de audio.')
  }
  return { acceso, navigate, perfil, yoSoyPaciente, otroEsPaciente, pacienteId, doctorId, convId, pacienteRol, mensajes, cargando, errorLectura, grabadora, llamada, texto, setTexto, subidas, setSubidas, aviso, setAviso, visor, setVisor, cuerpoRef, seguirFinRef, mostrarIrAlFinal, setMostrarIrAlFinal, archivosRef, galeriaRef, actualizarSubida, quitarSubida, enviarTexto, enviarArchivos, alElegirArchivos, empezarGrabacion, enviarGrabacion }
}
