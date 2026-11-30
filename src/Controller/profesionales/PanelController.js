
import { useEffect, useMemo, useState } from 'react'
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore'
import { db } from '@/Model/servicios/firebase/config'
import { crearUsuarioAuxiliar } from '@/Model/servicios/firebase/crearUsuarioSecundario'
import { useAuth } from '@/Controller/auth/AuthContext'
import { useConsultasDoctor } from '@/Controller/consultas/useConsultas'

import { validarContrasena } from "@/Model/compartido/utils/validacion"
import { LIMITE_FOTO_MB, mensajeErrorSubida, subirArchivo, validarArchivo } from '@/Model/servicios/archivos'

const MODALIDADES = [
  { clave: 'chat', etiqueta: 'Chat de texto' },
  { clave: 'llamada', etiqueta: 'Llamada de voz' },
  { clave: 'video', etiqueta: 'Videollamada' },
]

const PACIENTE_INICIAL = {
  nombre: '', apellido: '', email: '', contrasena: '', telefono: '',
  edad: '', sexo: 'Femenino', estatura: '', peso: '', lugar: '',
}

export function usePanelController() {
  const { usuario } = useAuth()
  const { consultas } = useConsultasDoctor(usuario?.uid)
  const [datosUsuario, setDatosUsuario] = useState(null)
  const [datosProfesional, setDatosProfesional] = useState(null)
  const [costoConsulta, setCostoConsulta] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [datosPago, setDatosPago] = useState('')
  const [progresoQr, setProgresoQr] = useState(null)
  const [mensajeQr, setMensajeQr] = useState(null)

  const [mostrarPaciente, setMostrarPaciente] = useState(false)
  const [nuevoPaciente, setNuevoPaciente] = useState(PACIENTE_INICIAL)
  const [errorPaciente, setErrorPaciente] = useState('')
  const [enviandoPaciente, setEnviandoPaciente] = useState(false)

  useEffect(() => {
    if (!usuario) return
    getDoc(doc(db, 'usuarios', usuario.uid)).then((snap) => snap.exists() && setDatosUsuario(snap.data()))
    getDoc(doc(db, 'profesionales', usuario.uid)).then((snap) => {
      if (snap.exists()) {
        const datos = snap.data()
        setDatosProfesional(datos)
        setCostoConsulta(datos.costoConsulta ?? '')
        setDescripcion(datos.descripcion ?? '')
        setDatosPago(datos.datosPago ?? '')
      }
    })
  }, [usuario])

  async function alternarDisponible() {
    const nuevoValor = !datosProfesional.disponibleAhora
    setDatosProfesional((prev) => ({ ...prev, disponibleAhora: nuevoValor }))
    await updateDoc(doc(db, 'profesionales', usuario.uid), { disponibleAhora: nuevoValor })
  }

  async function alternarModalidad(indice) {
    const nuevasModalidades = [...datosProfesional.modalidades]
    nuevasModalidades[indice] = !nuevasModalidades[indice]
    setDatosProfesional((prev) => ({ ...prev, modalidades: nuevasModalidades }))
    await updateDoc(doc(db, 'profesionales', usuario.uid), { modalidades: nuevasModalidades })
  }

  async function guardarPrecioYDescripcion(e) {
    e.preventDefault()
    setMensaje('')
    await updateDoc(doc(db, 'profesionales', usuario.uid), {
      costoConsulta: Number(costoConsulta),
      descripcion,
    })
    setMensaje('Guardado.')
  }

  async function alElegirQrPago(e) {
    const archivo = e.target.files?.[0]
    e.target.value = ''
    if (!archivo) return

    const problema = validarArchivo(archivo, { solo: 'imagen', maxMB: LIMITE_FOTO_MB })
    if (problema) {
      setMensajeQr({ tipo: 'error', texto: problema })
      return
    }

    setMensajeQr(null)
    setProgresoQr(0)
    try {
      const { url } = await subirArchivo(`profesionales/${usuario.uid}/qr-pago-${Date.now()}`, archivo, setProgresoQr)
      await updateDoc(doc(db, 'profesionales', usuario.uid), { qrPagoUrl: url })
      setDatosProfesional((prev) => ({ ...prev, qrPagoUrl: url }))
      setMensajeQr({ tipo: 'ok', texto: 'QR actualizado.' })
    } catch (err) {
      setMensajeQr({ tipo: 'error', texto: mensajeErrorSubida(err) })
    } finally {
      setProgresoQr(null)
    }
  }

  async function guardarDatosPago(e) {
    e.preventDefault()
    setMensajeQr(null)
    try {
      await updateDoc(doc(db, 'profesionales', usuario.uid), { datosPago })
      setMensajeQr({ tipo: 'ok', texto: 'Datos de pago guardados.' })
    } catch {
      setMensajeQr({ tipo: 'error', texto: 'No se pudo guardar. Intenta de nuevo.' })
    }
  }

  function abrirNuevoPaciente() {
    setNuevoPaciente(PACIENTE_INICIAL)
    setErrorPaciente('')
    setMostrarPaciente(true)
  }

  async function crearPaciente(e) {
    e.preventDefault()
    setErrorPaciente('')
    const errorContrasena = validarContrasena(nuevoPaciente.contrasena)
    if (errorContrasena) {
      setErrorPaciente(errorContrasena)
      return
    }
    setEnviandoPaciente(true)
    try {
      const uid = await crearUsuarioAuxiliar(nuevoPaciente.email, nuevoPaciente.contrasena)
      await setDoc(doc(db, 'usuarios', uid), {
        email: nuevoPaciente.email,
        nombre: nuevoPaciente.nombre,
        apellido: nuevoPaciente.apellido,
        telefono: nuevoPaciente.telefono,
        edad: nuevoPaciente.edad ? Number(nuevoPaciente.edad) : null,
        sexo: nuevoPaciente.sexo,
        estatura: nuevoPaciente.estatura,
        peso: nuevoPaciente.peso,
        lugar: nuevoPaciente.lugar,
        rol: 'paciente',
        estado: 'activo',
        fotoUrl: '',
        fechaRegistro: serverTimestamp(),
      })
      setMostrarPaciente(false)
    } catch (err) {
      setErrorPaciente(err.code === 'auth/email-already-in-use' ? 'Ya existe una cuenta con ese correo.' : 'No se pudo crear el paciente.')
    } finally {
      setEnviandoPaciente(false)
    }
  }

  const consultasEsteMes = useMemo(() => {
    const hoy = new Date()
    return consultas.filter((c) => {
      if (c.estado !== 'habilitada' && c.estado !== 'finalizada') return false
      const fecha = c.fecha ? new Date(`${c.fecha}T00:00:00`) : null
      return fecha && fecha.getMonth() === hoy.getMonth() && fecha.getFullYear() === hoy.getFullYear()
    }).length
  }, [consultas])
  return { usuario, consultas, datosUsuario, setDatosUsuario, datosProfesional, setDatosProfesional, costoConsulta, setCostoConsulta, descripcion, setDescripcion, mensaje, setMensaje, datosPago, setDatosPago, progresoQr, setProgresoQr, mensajeQr, setMensajeQr, mostrarPaciente, setMostrarPaciente, nuevoPaciente, setNuevoPaciente, errorPaciente, setErrorPaciente, enviandoPaciente, setEnviandoPaciente, alternarDisponible, alternarModalidad, guardarPrecioYDescripcion, alElegirQrPago, guardarDatosPago, abrirNuevoPaciente, crearPaciente, consultasEsteMes }
}

export { MODALIDADES, PACIENTE_INICIAL }
