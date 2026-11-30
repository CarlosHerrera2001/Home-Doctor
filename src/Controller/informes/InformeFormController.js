import { useConsulta } from '@/Controller/consultas/useConsultas'
import { subirImagenClinica } from '@/Model/informes/imagenesClinicas'
import { useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { addDoc, collection, doc, getDoc, serverTimestamp, updateDoc } from 'firebase/firestore'
import { db } from '@/Model/servicios/firebase/config'
import { useAuth } from '@/Controller/auth/AuthContext'
import { useInforme } from '@/Controller/informes/useInformes'
import { usePaciente } from "@/Controller/pacientes/usePaciente"

import { fechaAInput, fechaDesdeInput, hoyInput } from '@/Model/informes/utils/informes'

export function useFormularioController({ inicial, informeId, pacientePrefijado, consultaPrefijada }) {
  const { usuario } = useAuth()
  const navigate = useNavigate()
  const editando = Boolean(informeId)

  const [paciente, setPaciente] = useState(inicial ? { id: inicial.pacienteId, nombre: inicial.pacienteNombre, edad: inicial.pacienteEdad, sexo: inicial.pacienteSexo } : pacientePrefijado)
  const [fecha, setFecha] = useState(inicial ? fechaAInput(inicial.fecha) : consultaPrefijada?.fecha || hoyInput())
  const [hora,setHora] = useState(inicial?.hora || consultaPrefijada?.hora || new Intl.DateTimeFormat('es-BO',{timeZone:'America/La_Paz',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date()))
  const [motivo, setMotivo] = useState(inicial?.motivo ?? '')
  const [diagnostico, setDiagnostico] = useState(inicial?.diagnostico ?? '')
  const [tratamiento, setTratamiento] = useState(inicial?.tratamiento ?? '')
  const [observaciones, setObservaciones] = useState(inicial?.observaciones ?? '')
  const [imagenes, setImagenes] = useState(inicial?.imagenes ?? [])
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')

  async function guardar(e) {
    e.preventDefault()
    setError('')
    if (!paciente) return setError('Elige el paciente al que corresponde el informe.')
    if (!fechaDesdeInput(fecha)) return setError('Indica la fecha de la consulta.')
    if (!motivo.trim()) return setError('Escribe el motivo de la consulta.')
    if (!diagnostico.trim()) return setError('Escribe el diagnóstico.')

    if (enviando) return
    if (imagenes.some(f => !f.explicacion?.trim())) return setError('Añade una explicación a cada imagen clínica.')
    setEnviando(true)
    try {
      const imagenesGuardadas = await Promise.all(imagenes.map(async foto => {
        if (foto.url) return { ...foto, explicacion: foto.explicacion.trim() }
        const subida = await subirImagenClinica(foto.archivo, `informes/${usuario.uid}/${crypto.randomUUID()}`)
        return { ...subida, explicacion: foto.explicacion.trim() }
      }))
      const campos = {
        imagenes: imagenesGuardadas,
        fecha: fechaDesdeInput(fecha),
        hora,
        motivo: motivo.trim(),
        diagnostico: diagnostico.trim(),
        tratamiento: tratamiento.trim(),
        observaciones: observaciones.trim(),
      }
      if (editando) {
        await updateDoc(doc(db, 'informes', informeId), { ...campos, actualizadoEn: serverTimestamp() })
        navigate(`/doctor/informes/${informeId}`, { replace: true })
        return
      }
      // Se guardan los datos del doctor y del paciente dentro del informe: así el PDF siempre sale completo.
      const [usuarioSnap, profSnap] = await Promise.all([getDoc(doc(db, 'usuarios', usuario.uid)), getDoc(doc(db, 'profesionales', usuario.uid))])
      const datosUsuario = usuarioSnap.exists() ? usuarioSnap.data() : {}
      const datosProf = profSnap.exists() ? profSnap.data() : {}
      const referencia = await addDoc(collection(db, 'informes'), {
        doctorId: usuario.uid,
        doctorNombre: datosUsuario.nombre ?? '',
        doctorEspecialidad: datosProf.especialidad ?? '',
        doctorCarnet: datosProf.carnet ?? '',
        doctorEmail: datosUsuario.email ?? '',
        doctorTelefono: datosUsuario.telefono ?? '',
        doctorProfesion: datosProf.profesion ?? '',
        consultaId: consultaPrefijada?.pacienteId === paciente.id ? consultaPrefijada.id : null,
        pacienteId: paciente.id,
        pacienteNombre: paciente.nombre,
        pacienteEdad: paciente.edad ?? null,
        pacienteSexo: paciente.sexo ?? '',
        ...campos,
        creadoEn: serverTimestamp(),
      })
      navigate(`/doctor/informes/${referencia.id}`, { replace: true })
    } catch (err) {
      setError(
        err?.code === 'permission-denied'
          ? 'Firestore rechazó el informe: hay que publicar las reglas de firestore.rules (ver README).'
          : 'No se pudo guardar el informe. Intenta de nuevo.'
      )
      setEnviando(false)
    }
  }
  return { hora,setHora,imagenes, setImagenes, usuario, navigate, editando, paciente, setPaciente, fecha, setFecha, motivo, setMotivo, diagnostico, setDiagnostico, tratamiento, setTratamiento, observaciones, setObservaciones, enviando, setEnviando, error, setError, guardar }
}

export function useInformeFormController() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const { usuario } = useAuth()
  const { informe, cargando } = useInforme(id, usuario?.uid)
  const idPaciente = id ? null : params.get('paciente')
  const { paciente, cargando: cargandoPaciente } = usePaciente(idPaciente)
  const { consulta,cargando:cargandoConsulta } = useConsulta(params.get('consulta'))
  const consultaPrefijada = consulta?.doctorId === usuario?.uid && consulta?.pacienteId === idPaciente ? consulta : null
  return { consultaPrefijada,cargandoConsulta,idConsulta:params.get('consulta'),id, params, usuario, informe, cargando, idPaciente, paciente, cargandoPaciente }
}
