
import { useEffect, useState } from 'react'
import { useNavigate } from "react-router-dom"
import { createUserWithEmailAndPassword } from 'firebase/auth'
import { doc, serverTimestamp, setDoc } from 'firebase/firestore'
import { auth, db } from '@/Model/servicios/firebase/config'
import { useAuth } from '@/Controller/auth/AuthContext'

import { mensajeErrorSubida, nombreSeguro, subirArchivo } from '@/Model/servicios/archivos'
import { validarContrasena, validarCorreo, validarNombre } from "@/Model/compartido/utils/validacion"
import { validarTelefono } from '@/Model/compartido/utils/telefonos'
import { calcularEdad } from '@/Model/compartido/utils/fechas'

const EDAD_MINIMA = 18

function mensajeError(codigo) {
  switch (codigo) {
    case 'auth/email-already-in-use':
      return 'Ya existe una cuenta con ese correo.'
    case 'auth/invalid-email':
      return 'El correo no es válido.'
    case 'auth/weak-password':
      return 'La contraseña debe tener al menos 6 caracteres.'
    default:
      return 'No se pudo crear la cuenta. Intenta de nuevo.'
  }
}

const OBLIGATORIOS = ['email', 'celular', 'contrasena', 'confirmarContrasena', 'nombre', 'apellido', 'fechaNacimiento', 'estatura', 'peso', 'lugar']

const HOY = new Date().toISOString().slice(0, 10)

const ESTADO_INICIAL = {
  email: '',
  celular: '',
  celularPais: 'BO',
  contrasena: '',
  confirmarContrasena: '',
  nombre: '',
  apellido: '',
  fechaNacimiento: '',
  sexo: 'Femenino',
  estatura: '',
  peso: '',
  lugar: '',
}

export function useRegistroPacienteController() {
  const [datos, setDatos] = useState(ESTADO_INICIAL)
  const [fotos, setFotos] = useState([])
  const [aceptaTerminos, setAceptaTerminos] = useState(false)
  const [mostrarTerminos, setMostrarTerminos] = useState(false)
  const [error, setError] = useState('')
  const [faltantes, setFaltantes] = useState([])
  const [enviando, setEnviando] = useState(false)

  const navigate = useNavigate()
  const { usuario, rol, cargando, refrescarRol } = useAuth()

  useEffect(() => {
    // Mientras se está creando la cuenta, el propio submit decide a dónde ir.
    if (!cargando && usuario && rol === 'paciente' && !enviando) {
      navigate('/paciente', { replace: true })
    }
  }, [usuario, rol, cargando, enviando, navigate])

  function actualizarCampo(campo) {
    return (e) => setDatos((prev) => ({ ...prev, [campo]: e.target.value }))
  }

  function actualizarTelefono(valor) {
    setDatos((prev) => ({ ...prev, celularPais: valor.pais, celular: valor.numero }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    const camposFaltantes = OBLIGATORIOS.filter((campo) => !String(datos[campo]).trim())
    if (fotos.length === 0) camposFaltantes.push('foto')
    setFaltantes(camposFaltantes)
    if (camposFaltantes.length > 0) {
      setError(
        camposFaltantes.includes('foto') && camposFaltantes.length === 1
          ? 'La foto de perfil es obligatoria. Suba una foto suya para poder crear la cuenta.'
          : 'Complete todos los campos obligatorios antes de continuar (marcados en rojo).'
      )
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    const errorNombre = validarNombre(datos.nombre) || validarNombre(datos.apellido)
    if (errorNombre) {
      setError(errorNombre)
      setFaltantes(['nombre', 'apellido'])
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
      setError(`Debe ser mayor de edad (${EDAD_MINIMA} años) para registrarse.`)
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

    setEnviando(true)
    try {
      const credencial = await createUserWithEmailAndPassword(auth, datos.email, datos.contrasena)
      const uid = credencial.user.uid

      // La foto es obligatoria: si no se puede subir se anula la cuenta recién creada para que
      // pueda reintentar con el mismo correo en vez de quedar una cuenta sin foto.
      let fotoUrl
      try {
        const subida = await subirArchivo(`usuarios/${uid}/perfil-${Date.now()}-${nombreSeguro(fotos[0].name)}`, fotos[0])
        fotoUrl = subida.url
      } catch (errSubida) {
        await credencial.user.delete().catch(() => {})
        setError(`No se pudo subir la foto, por eso la cuenta no se creó. ${mensajeErrorSubida(errSubida)}`)
        setEnviando(false)
        window.scrollTo({ top: 0, behavior: 'smooth' })
        return
      }

      await setDoc(doc(db, 'usuarios', uid), {
        email: datos.email,
        nombre: datos.nombre,
        apellido: datos.apellido,
        telefono: datos.celular,
        fechaNacimiento: datos.fechaNacimiento,
        edad: calcularEdad(datos.fechaNacimiento),
        sexo: datos.sexo,
        estatura: datos.estatura,
        peso: datos.peso,
        lugar: datos.lugar,
        rol: 'paciente',
        estado: 'activo',
        fotoUrl,
        fechaRegistro: serverTimestamp(),
      })

      await refrescarRol(uid)
      navigate('/paciente', { replace: true })
    } catch (err) {
      setError(mensajeError(err.code))
      setEnviando(false)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }
  return { datos, setDatos, fotos, setFotos, aceptaTerminos, setAceptaTerminos, mostrarTerminos, setMostrarTerminos, error, setError, faltantes, setFaltantes, enviando, setEnviando, navigate, usuario, rol, cargando, refrescarRol, actualizarCampo, actualizarTelefono, handleSubmit }
}

export { EDAD_MINIMA, mensajeError, OBLIGATORIOS, HOY, ESTADO_INICIAL }
