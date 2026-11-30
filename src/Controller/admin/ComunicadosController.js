import { useEffect, useRef, useState } from 'react'
import { collection, onSnapshot, query, where } from 'firebase/firestore'
import { db } from '@/Model/servicios/firebase/config'
import { useAuth } from '@/Controller/auth/AuthContext'
import { formacionesProfesional } from '@/Model/profesionales/utils/especialidades'
import { coincideTexto } from '@/Model/compartido/utils/texto'
import { enviarComunicado } from '@/Model/notificaciones/comunicados'

export function useComunicadosController() {
  const { usuario } = useAuth()
  const [usuarios, setUsuarios] = useState([]), [perfiles, setPerfiles] = useState([])
  const [listos, setListos] = useState({usuarios:false, perfiles:false}), [error, setError] = useState('')
  const [carrera, setCarrera] = useState(''), [especialidad, setEspecialidad] = useState(''), [nombre, setNombre] = useState('')
  const [seleccion, setSeleccion] = useState([]), [titulo, setTitulo] = useState(''), [mensaje, setMensaje] = useState('')
  const [enviando, setEnviando] = useState(false), [aviso, setAviso] = useState('')
  const pendiente = useRef(null)
  useEffect(() => {
    const fallo = () => setError('No se pudieron cargar los doctores. Recarga la página para intentar de nuevo.')
    const a = onSnapshot(query(collection(db,'usuarios'),where('rol','==','profesional')), s => {setUsuarios(s.docs.map(d=>({...d.data(),id:d.id})));setListos(v=>({...v,usuarios:true}))}, fallo)
    const b = onSnapshot(collection(db,'profesionales'), s => {setPerfiles(s.docs.map(d=>({...d.data(),id:d.id})));setListos(v=>({...v,perfiles:true}))}, fallo)
    return () => {a();b()}
  }, [])
  const doctores = usuarios.map(u=>({...u, formaciones:formacionesProfesional(perfiles.find(p=>p.id===u.id)||{})}))
  const carreras = [...new Set(doctores.flatMap(d=>d.formaciones.map(f=>f.profesion)).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'es'))
  const especialidades = [...new Set(doctores.flatMap(d=>d.formaciones.filter(f=>!carrera||f.profesion===carrera).map(f=>f.especialidad)).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'es'))
  const filtrados = doctores.filter(d=>(!carrera&&!especialidad||d.formaciones.some(f=>(!carrera||f.profesion===carrera)&&(!especialidad||f.especialidad===especialidad)))&&coincideTexto(`${d.nombre} ${d.email}`,nombre))
  function alternar(id) {setSeleccion(v=>v.includes(id)?v.filter(x=>x!==id):[...v,id])}
  async function enviar(e) {
    e.preventDefault()
    if(enviando)return
    setError('');setAviso('')
    const ids = pendiente.current?.ids || seleccion.filter(id=>doctores.some(d=>d.id===id))
    if(!titulo.trim()||!mensaje.trim()||!ids.length){setError('Escribe el título, el mensaje y selecciona al menos un doctor.');return}
    const envio = pendiente.current || {envioId:crypto.randomUUID(),titulo,mensaje,ids:[...ids],total:ids.length}
    pendiente.current = envio
    setEnviando(true)
    try {
      await enviarComunicado({...envio, destinatarios:[...envio.ids], autorId:usuario.uid, alProgresar:enviados=>{envio.ids=envio.ids.filter(id=>!enviados.includes(id))}})
      setAviso(`Notificación enviada a ${envio.total} doctor${envio.total===1?'':'es'}.`)
      pendiente.current=null;setSeleccion([]);setTitulo('');setMensaje('')
    } catch {setError('No se completó el envío. Pulsa Reintentar envío para enviar solo a los destinatarios pendientes.')}
    finally {setEnviando(false)}
  }
  return {doctores,filtrados,carreras,especialidades,carrera,especialidad,nombre,setNombre,cambiarCarrera:v=>{setCarrera(v);setEspecialidad('')},setEspecialidad,seleccion,alternar,seleccionarTodos:()=>setSeleccion(doctores.map(d=>d.id)),seleccionarFiltrados:()=>setSeleccion(v=>[...new Set([...v,...filtrados.map(d=>d.id)])]),limpiar:()=>setSeleccion([]),titulo,setTitulo,mensaje,setMensaje,enviando,aviso,error,enviar,cargando:!listos.usuarios||!listos.perfiles,reintentando:!!pendiente.current}
}
