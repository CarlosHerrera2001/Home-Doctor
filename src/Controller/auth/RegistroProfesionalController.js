import { normalizarRedes } from '@/Model/laboratorios/validacion'

import { useEffect, useMemo, useState } from 'react'
import { especialidadesDeCarrera } from '@/Model/compartido/utils/catalogoSalud'
import { useNavigate } from "react-router-dom"
import { createUserWithEmailAndPassword } from 'firebase/auth'
import { doc, serverTimestamp, setDoc } from 'firebase/firestore'
import { auth, db } from '@/Model/servicios/firebase/config'

import { mensajeErrorSubida, nombreSeguro, subirArchivo } from '@/Model/servicios/archivos'
import { validarContrasena, validarCorreo, validarNombre } from "@/Model/compartido/utils/validacion"
import { validarTelefono } from '@/Model/compartido/utils/telefonos'
import { calcularEdad } from '@/Model/compartido/utils/fechas'
import { useTiposProfesion } from '@/Controller/compartido/useTiposProfesion'
import { useProfesiones } from '@/Controller/compartido/useProfesiones'
import { notificarAdmins } from '@/Model/notificaciones/notificaciones'
import { PROFESIONES_BASE } from '@/Model/compartido/utils/profesiones'

const EDAD_MINIMA = 18

const MODALIDADES = [
  { clave: 'chat', etiqueta: 'Chat de texto' },
  { clave: 'llamada', etiqueta: 'Llamada de voz' },
  { clave: 'video', etiqueta: 'Videollamada' },
]

const OBLIGATORIOS = ['email', 'celular', 'contrasena', 'confirmarContrasena', 'nombre', 'fechaNacimiento', 'estatura', 'peso', 'carnet', 'experiencia', 'descripcion', 'costoConsulta']

const HOY = new Date().toISOString().slice(0, 10)

function mensajeError(codigo) {
  switch (codigo) {
    case 'auth/email-already-in-use':
      return 'Ya existe una cuenta con ese correo.'
    case 'auth/weak-password':
      return 'La contraseña debe tener al menos 6 caracteres.'
    default:
      return 'No se pudo crear la cuenta. Intenta de nuevo.'
  }
}

const ESTADO_INICIAL = {
  email: '', celular: '', celularPais: 'BO', contrasena: '', confirmarContrasena: '',
  nombre: '', fechaNacimiento: '', estatura: '', peso: '', profesion: PROFESIONES_BASE[0], especialidad: '',
  experiencia: '', carnet: '', descripcion: '', costoConsulta: '', especialidades: [], formaciones: [], redes: [],
}

export function useRegistroProfesionalController() {
  const [datos, setDatos] = useState(ESTADO_INICIAL)
  const [carreraAdicional, cambiarCarreraAdicional] = useState('')
  const [especialidadAdicional, setEspecialidadAdicional] = useState('')
  const tiposProfesion = useTiposProfesion()
  const { profesiones } = useProfesiones()
  const [fotoPerfil, setFotoPerfil] = useState([])
  const [fotoPortada, setFotoPortada] = useState([])
  const [fotosTitulos, setFotosTitulos] = useState([])
  const [fotoCarnet, setFotoCarnet] = useState([])
  const [modalidades, setModalidades] = useState({ chat: true, llamada: true, video: false })
  const [aceptaTerminos, setAceptaTerminos] = useState(false)
  const [mostrarTerminos, setMostrarTerminos] = useState(false)
  const [error, setError] = useState('')
  const [faltantes, setFaltantes] = useState([])
  const [enviando, setEnviando] = useState(false)

  const navigate = useNavigate()

  // Solo las especialidades que el admin asignó a la profesión elegida (ver Categorías, admin).
  const especialidadesDeLaProfesion = useMemo(
    () => especialidadesDeCarrera(tiposProfesion, datos.profesion),
    [tiposProfesion, datos.profesion]
  )

  // Si cambia la profesión (o recién cargan las especialidades), la especialidad elegida se
  // reinicia a la primera que sí pertenece a esa profesión.
  useEffect(() => {
    if (especialidadesDeLaProfesion.length === 0) return
    const siguePerteneciendo = especialidadesDeLaProfesion.some((t) => t.nombre === datos.especialidad)
    if (!siguePerteneciendo) {
      setDatos((prev) => ({ ...prev, especialidad: especialidadesDeLaProfesion[0].nombre }))
    }
  }, [datos.profesion, datos.especialidad, especialidadesDeLaProfesion])

  function actualizarCampo(campo) {
    return (e) => {
      const valor = e.target.value
      if (campo === 'profesion' || campo === 'especialidad') setEspecialidadAdicional('')
      setDatos(prev => ({ ...prev, [campo]: valor,
        ...(campo === 'profesion' ? { especialidad: '', especialidades: [] } : {}),
        ...(campo === 'especialidad' ? { especialidades: prev.especialidades.filter(nombre => nombre !== valor) } : {}),
      }))
    }
  }

  function setCarreraAdicional(valor) { cambiarCarreraAdicional(valor); setEspecialidadAdicional('') }
  const opcionesAdicionales = especialidadesDeCarrera(tiposProfesion, carreraAdicional).filter(t =>
    !(t.nombre === datos.especialidad && carreraAdicional === datos.profesion) &&
    !datos.formaciones.some(f => f.profesion === carreraAdicional && f.especialidad === t.nombre)
  ).map(t => ({ valor: t.nombre, etiqueta: t.nombre }))
  function agregarEspecialidad() {
    if (!profesiones.includes(carreraAdicional) || !opcionesAdicionales.some(o => o.valor === especialidadAdicional)) return
    setDatos(prev => ({ ...prev, formaciones: [...prev.formaciones, { profesion: carreraAdicional, especialidad: especialidadAdicional }] }))
    setEspecialidadAdicional('')
  }
  function quitarEspecialidad(profesion, especialidad) {
    setDatos(prev => ({ ...prev, formaciones: prev.formaciones.filter(f => f.profesion !== profesion || f.especialidad !== especialidad) }))
  }

  function actualizarTelefono(valor) {
    setDatos((prev) => ({ ...prev, celularPais: valor.pais, celular: valor.numero }))
  }

  async function subirSiExiste(archivo, uid, etiqueta) {
    if (!archivo) return ''
    const { url } = await subirArchivo(`profesionales/${uid}/${etiqueta}-${Date.now()}-${nombreSeguro(archivo.name)}`, archivo)
    return url
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    const camposFaltantes = OBLIGATORIOS.filter((campo) => !String(datos[campo]).trim())
    if (!profesiones.includes(datos.profesion)) camposFaltantes.push('profesion')
    if (!especialidadesDeLaProfesion.some(t => t.nombre === datos.especialidad)) camposFaltantes.push('especialidad')
    if (datos.formaciones.some(f => !profesiones.includes(f.profesion) || !tiposProfesion.some(t => t.profesion === f.profesion && t.nombre === f.especialidad))) camposFaltantes.push('especialidades')
    if (fotoPortada.length === 0) camposFaltantes.push('fotoPortada')
    if (fotoPerfil.length === 0) camposFaltantes.push('fotoPerfil')
    if (fotosTitulos.length === 0) camposFaltantes.push('fotosTitulos')
    if (fotoCarnet.length === 0) camposFaltantes.push('fotoCarnet')
    setFaltantes(camposFaltantes)
    if (camposFaltantes.length > 0) {
      setError('Complete todos los campos obligatorios antes de enviar la solicitud (marcados en rojo).')
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    const errorNombre = validarNombre(datos.nombre)
    if (errorNombre) {
      setError(errorNombre)
      setFaltantes(['nombre'])
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    const errorCorreo = validarCorreo(datos.email)
    if (errorCorreo) {
      setError(errorCorreo)
      setFaltantes(['email'])
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    const errorTelefono = validarTelefono(datos.celularPais, datos.celular)
    if (errorTelefono) {
      setError(errorTelefono)
      setFaltantes(['celular'])
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    if (datos.fechaNacimiento > HOY) {
      setError('La fecha de nacimiento no puede ser futura.')
      setFaltantes(['fechaNacimiento'])
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    if (calcularEdad(datos.fechaNacimiento) < EDAD_MINIMA) {
      setError(`Debe ser mayor de edad (${EDAD_MINIMA} años) para registrarse como profesional.`)
      setFaltantes(['fechaNacimiento'])
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    const errorContrasena = validarContrasena(datos.contrasena)
    if (errorContrasena) {
      setError(errorContrasena)
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    if (datos.contrasena !== datos.confirmarContrasena) {
      setError('Las contraseñas no coinciden.')
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    if (!aceptaTerminos) {
      setError('Debe aceptar los términos y condiciones para continuar.')
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    try { normalizarRedes(datos.redes) } catch(e) { setError(e.message); return }
    setEnviando(true)
    try {
      const credencial = await createUserWithEmailAndPassword(auth, datos.email, datos.contrasena)
      const uid = credencial.user.uid

      let fotoUrl
      let titulosUrls
      let fotoPortadaUrl
      let fotoCarnetUrl
      try {
        ;[fotoUrl, titulosUrls, fotoCarnetUrl, fotoPortadaUrl] = await Promise.all([
          subirSiExiste(fotoPerfil[0], uid, 'perfil'),
          Promise.all(fotosTitulos.map((foto, i) => subirSiExiste(foto, uid, `titulo-${i + 1}`))),
          subirSiExiste(fotoCarnet[0], uid, 'carnet'),
          subirSiExiste(fotoPortada[0], uid, 'portada'),
        ])
      } catch (errSubida) {
        // Sin las fotos la solicitud no se puede revisar: se anula la cuenta recién creada para que
        // pueda reintentar con el mismo correo en vez de quedar una cuenta a medias.
        await credencial.user.delete().catch(() => {})
        setError(`No se pudieron subir las fotos. ${mensajeErrorSubida(errSubida)}`)
        setEnviando(false)
        window.scrollTo({ top: 0, behavior: 'smooth' })
        return
      }

      await setDoc(doc(db, 'usuarios', uid), {
        email: datos.email,
        nombre: datos.nombre,
        telefono: datos.celular,
        fechaNacimiento: datos.fechaNacimiento,
        edad: calcularEdad(datos.fechaNacimiento),
        estatura: datos.estatura,
        peso: datos.peso,
        rol: 'profesional',
        estado: 'pendiente',
        fotoUrl,
        fechaRegistro: serverTimestamp(),
      })

      await setDoc(doc(db, 'profesionales', uid), {
        fotoPortadaUrl,
        redes: normalizarRedes(datos.redes),
        profesion: datos.profesion,
        especialidad: datos.especialidad,
        especialidades: [...new Set([datos.especialidad, ...datos.formaciones.filter(f => f.profesion === datos.profesion).map(f => f.especialidad)])],
        formaciones: [{ profesion: datos.profesion, especialidad: datos.especialidad }, ...datos.formaciones.filter(f => f.profesion !== datos.profesion || f.especialidad !== datos.especialidad)],
        experiencia: datos.experiencia,
        descripcion: datos.descripcion,
        carnet: datos.carnet,
        costoConsulta: datos.costoConsulta ? Number(datos.costoConsulta) : 0,
        calificacionPromedio: 0,
        verificado: false,
        disponibleAhora: false,
        modalidades: [modalidades.chat, modalidades.llamada, modalidades.video],
        disponibilidad: {},
        titulos: titulosUrls,
        documentosVerificacion: [...titulosUrls, fotoCarnetUrl].filter(Boolean),
      })

      notificarAdmins({
        tipo: 'nueva_solicitud',
        texto: `${datos.nombre} envió una solicitud de registro como profesional.`,
        enlace: '/admin/solicitudes',
      }).catch(() => {})

      navigate('/', { state: { solicitudEnviada: true } })
    } catch (err) {
      setError(mensajeError(err.code))
      setEnviando(false)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }
  return { carreraAdicional, setCarreraAdicional, especialidadAdicional, setEspecialidadAdicional, opcionesAdicionales, agregarEspecialidad, quitarEspecialidad, fotoPortada, setFotoPortada, datos, setDatos, tiposProfesion, profesiones, fotoPerfil, setFotoPerfil, fotosTitulos, setFotosTitulos, fotoCarnet, setFotoCarnet, modalidades, setModalidades, aceptaTerminos, setAceptaTerminos, mostrarTerminos, setMostrarTerminos, error, setError, faltantes, setFaltantes, enviando, setEnviando, navigate, especialidadesDeLaProfesion, actualizarCampo, actualizarTelefono, subirSiExiste, handleSubmit }
}

export { EDAD_MINIMA, MODALIDADES, OBLIGATORIOS, HOY, mensajeError, ESTADO_INICIAL }
