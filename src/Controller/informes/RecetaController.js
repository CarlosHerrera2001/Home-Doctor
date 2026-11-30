import { formacionesProfesional } from '@/Model/profesionales/utils/especialidades'
import { useEffect, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { addDoc, collection, doc, getDoc, serverTimestamp, updateDoc } from 'firebase/firestore'
import { db } from '@/Model/servicios/firebase/config'
import { useAuth } from '@/Controller/auth/AuthContext'
import { MEDICAMENTO_VACIO, validarMedicamentos } from '@/Model/informes/utils/recetas'
import { fechaAInput, fechaDesdeInput, hoyInput } from '@/Model/informes/utils/informes'
import { nombreCompleto } from '@/Model/compartido/utils/texto'
import { descargarRecetaPdf } from '@/Model/informes/utils/recetaPdf'

export function useRecetaController() {
  const { usuario, rol } = useAuth(), navigate = useNavigate(), { id } = useParams(), [params] = useSearchParams()
  const pacienteId = params.get('paciente')
  const [datos, setDatos] = useState(null), [guardando, setGuardando] = useState(false), [error, setError] = useState(''), [aviso, setAviso] = useState('')
  useEffect(() => {
    if (!usuario || rol !== 'profesional') return
    let vigente = true
    async function cargar() {
      if (id) {
        const snap = await getDoc(doc(db, 'recetas', id))
        if (!snap.exists() || snap.data().doctorId !== usuario.uid) throw new Error('No se encontró una receta propia.')
        if (vigente) setDatos({ ...snap.data(), id, fecha: fechaAInput(snap.data().fecha) })
      } else {
        if (!pacienteId) throw new Error('Abre la conversación del paciente para crear su receta.')
        const [u,p,paciente] = await Promise.all([getDoc(doc(db,'usuarios',usuario.uid)),getDoc(doc(db,'profesionales',usuario.uid)),getDoc(doc(db,'usuarios',pacienteId))])
        if (!paciente.exists() || paciente.data().rol !== 'paciente') throw new Error('No se encontró al paciente de esta receta.')
        const du=u.data() || {}, dp=p.data() || {}, pa=paciente.data()
        if (vigente) setDatos({ doctorId:usuario.uid, doctorNombre:nombreCompleto(du), doctorEspecialidad:formacionesProfesional(dp).map(f=>`${f.profesion}: ${f.especialidad}`).join(' / '), doctorProfesion:dp.profesion || '', doctorCarnet:dp.carnet || '', doctorEmail:du.email || '', doctorTelefono:du.telefono || '', doctorLugar:du.lugar || '', pacienteId, pacienteNombre:nombreCompleto(pa), pacienteEdad:pa.edad ?? null, pacienteSexo:pa.sexo || '', fecha:hoyInput(), diagnostico:'', indicaciones:'', medicamentos:[{...MEDICAMENTO_VACIO}] })
      }
    }
    cargar().catch(err => { if (vigente) setError(err.message || 'No se pudieron cargar los datos.') })
    return () => { vigente = false }
  }, [usuario, rol, id, pacienteId])
  function medicamento(indice,campo,valor) { setDatos(prev => ({...prev, medicamentos:prev.medicamentos.map((m,i)=>i===indice?{...m,[campo]:valor}:m)})) }
  async function guardar(e) {
    e.preventDefault(); if (!datos || guardando) return
    const problema=validarMedicamentos(datos.medicamentos)
    if (problema) return setError(problema)
    if (!datos.fecha || datos.fecha > hoyInput()) return setError('Indica una fecha válida, no futura.')
    setGuardando(true); setError(''); setAviso('')
    try {
      const campos={fecha:fechaDesdeInput(datos.fecha), diagnostico:datos.diagnostico.trim(), indicaciones:datos.indicaciones.trim(), medicamentos:datos.medicamentos.map(m=>Object.fromEntries(Object.entries(m).map(([k,v])=>[k,String(v).trim()]))), actualizadoEn:serverTimestamp()}
      let recetaId=id
      if (id) await updateDoc(doc(db,'recetas',id),campos)
      else {
        const ref=await addDoc(collection(db,'recetas'),{...datos,...campos,creadoEn:serverTimestamp()}); recetaId=ref.id
      }
      setAviso('Receta guardada. El paciente ya puede descargarla desde sus documentos.')
      if (!id) navigate(`/doctor/recetas/${recetaId}/editar`,{replace:true})
    } catch { setError('No se pudo guardar. Revisa la conexión y publica las reglas actualizadas de Firebase.') }
    finally { setGuardando(false) }
  }
  async function descargar() {
    if (!id) return
    setGuardando(true); setError('')
    try { const snap=await getDoc(doc(db,'recetas',id)); await descargarRecetaPdf({...snap.data(),id}) }
    catch { setError('No se pudo descargar la receta guardada.') }
    finally { setGuardando(false) }
  }
  return { datos,setDatos,guardando,error,aviso,medicamento,guardar,descargar,id,navigate }
}
