import { useFiltrosAtenciones } from '@/Controller/compartido/useFiltrosAtenciones.js'
import FiltrosAtenciones from '@/View/compartido/componentes/FiltrosAtenciones.jsx'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useDocumentosPaciente } from '@/Controller/informes/useDocumentosPaciente.js'
import { descargarInformePdf } from '@/Model/informes/utils/informesPdf.js'
import { descargarRecetaPdf } from '@/Model/informes/utils/recetaPdf.js'
import { formatearFecha } from '@/Model/compartido/utils/fechas.js'
import MascotaVacio from '@/View/compartido/componentes/MascotaVacio.jsx'
export default function DocumentosPaciente({ recetas = false, comoAutor = false }) {
  const { datos, cargando, error } = useDocumentosPaciente(recetas ? 'recetas' : 'informes', comoAutor)
  const [descargando, setDescargando] = useState(''), [errorPdf, setErrorPdf] = useState('')
  const filtrosAtenciones = useFiltrosAtenciones(datos)
  const documentos = comoAutor ? datos : filtrosAtenciones.filtrados
  async function descargar(d) {
    setDescargando(d.id); setErrorPdf('')
    try { await (recetas ? descargarRecetaPdf(d) : descargarInformePdf(d)) }
    catch { setErrorPdf('No se pudo generar el PDF. Intenta de nuevo.') }
    finally { setDescargando('') }
  }
  return <div><div className="admin-eyebrow">MIS DOCUMENTOS DE SALUD</div><h1 className="web-h1">{recetas ? 'Mis recetas médicas' : 'Mis informes médicos'}</h1><p className="web-sub">{comoAutor ? 'Recetas emitidas para tus pacientes. Puedes consultarlas, editarlas y descargarlas.' : 'Documentos elaborados por tus doctores. Puedes consultarlos y descargarlos; solo su autor puede editarlos.'}</p>
    {!comoAutor && <div className="chip-row"><Link className={`chip ${!recetas ? 'on' : ''}`} to="/paciente/informes">Informes</Link><Link className={`chip ${recetas ? 'on' : ''}`} to="/paciente/recetas">Recetas</Link><Link className="chip" to="/paciente/laboratorio-informes">Laboratorios</Link></div>}
    {!comoAutor && datos.length > 0 && <FiltrosAtenciones filtros={filtrosAtenciones} />}
    {!cargando && datos.length > 0 && !documentos.length && <p className="web-sub">No hay documentos con estos filtros.</p>}
    {cargando && <p role="status">Cargando…</p>}{(error || errorPdf) && <p role="alert" className="registro-error">{error || errorPdf}</p>}
    {!cargando && !error && !datos.length && <MascotaVacio texto="Aquí aparecerán los documentos que tus doctores elaboren para ti." />}
    <div className="directorio-tarjetas">{documentos.map(d => <article className="directorio-persona" key={d.id}><h2 className="section-title">{recetas ? 'Receta médica' : 'Informe médico'}</h2><p>{comoAutor ? d.pacienteNombre : d.doctorNombre}</p><p className="rank-meta">{d.doctorEspecialidad} · {formatearFecha(d.fecha)}</p>{recetas && <p className="rank-meta">{d.medicamentos?.length || 0} medicamentos indicados</p>}<div className="directorio-acciones">{comoAutor && <Link className="mini-btn" to={`/doctor/recetas/${d.id}/editar`}>Ver / editar receta</Link>}{!recetas && <Link className="mini-btn" to={`/paciente/informes/${d.id}`}>Ver informe</Link>}<button className="mini-btn" onClick={() => descargar(d)} disabled={!!descargando}>{descargando === d.id ? 'Generando…' : 'Descargar PDF'}</button></div></article>)}</div>
  </div>
}
