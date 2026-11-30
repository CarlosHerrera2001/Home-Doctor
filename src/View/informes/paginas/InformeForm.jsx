import ImagenClinica from '@/View/informes/componentes/ImagenClinica.jsx'
import { useEffect, useState } from 'react'
import SelectorFotos from '@/View/compartido/componentes/SelectorFotos.jsx'
import { useFormularioController, useInformeFormController } from '@/Controller/informes/InformeFormController.js'

import { nombreCompleto } from "@/Controller/pacientes/usePaciente.js"
import SelectorPaciente from '@/View/informes/componentes/SelectorPaciente.jsx'
import { hoyInput } from "@/Model/informes/utils/informes.js"

function VistaImagen({ foto }) {
  const [url, setUrl] = useState(foto.url || '')
  useEffect(() => {
    if (!foto.archivo) return
    const temporal = URL.createObjectURL(foto.archivo); setUrl(temporal)
    return () => URL.revokeObjectURL(temporal)
  }, [foto.archivo])
  if (foto.url) return <ImagenClinica foto={foto} style={{ width: '100%', maxHeight: 220, objectFit: 'contain' }} />
  return <img src={url} alt="Imagen clínica adjunta" style={{ width: '100%', maxHeight: 220, objectFit: 'contain' }} />
}
function Formulario({ inicial, informeId, pacientePrefijado, consultaPrefijada }) {
  let { hora,setHora,imagenes, setImagenes, navigate, editando, paciente, setPaciente, fecha, setFecha, motivo, setMotivo, diagnostico, setDiagnostico, tratamiento, setTratamiento, observaciones, setObservaciones, enviando, error, guardar } = useFormularioController({ inicial, informeId, pacientePrefijado, consultaPrefijada })

  return (
    <div>
      <span className="back-link" onClick={() => navigate(editando ? `/doctor/informes/${informeId}` : '/doctor/informes')}>← Volver</span>
      <div className="web-h1">{editando ? 'Editar informe médico' : 'Nuevo informe médico'}</div>
      <div className="web-sub">Lo que escribas queda guardado en tu menú de informes, y puedes descargarlo en PDF.</div>

      <form className="card-plain" style={{ maxWidth: 760 }} onSubmit={guardar}>
        <label className="campo-label">Paciente</label>
        <SelectorPaciente valor={paciente} onChange={setPaciente} deshabilitado={editando || enviando} />

        <label className="campo-label" htmlFor="informe-fecha">Fecha de la consulta</label>
        <input id="informe-fecha" type="date" value={fecha} max={hoyInput()} onChange={(e) => setFecha(e.target.value)} style={{ maxWidth: 200 }} required />

        <label className="campo-label" htmlFor="informe-hora">Hora de la consulta</label><input id="informe-hora" type="time" required value={hora} onChange={e=>setHora(e.target.value)} style={{maxWidth:200}} />
        <label className="campo-label" htmlFor="informe-motivo">Motivo de la consulta</label>
        <textarea id="informe-motivo" rows="3" value={motivo} onChange={(e) => setMotivo(e.target.value)} placeholder="¿Por qué consultó el paciente?" required />

        <label className="campo-label" htmlFor="informe-diagnostico">Diagnóstico</label>
        <textarea id="informe-diagnostico" rows="3" value={diagnostico} onChange={(e) => setDiagnostico(e.target.value)} required />

        <label className="campo-label" htmlFor="informe-tratamiento">Tratamiento e indicaciones</label>
        <textarea id="informe-tratamiento" rows="4" value={tratamiento} onChange={(e) => setTratamiento(e.target.value)} placeholder="Medicamentos, dosis, reposo, controles…" />

        <label className="campo-label" htmlFor="informe-observaciones">Observaciones (opcional)</label>
        <textarea id="informe-observaciones" rows="3" value={observaciones} onChange={(e) => setObservaciones(e.target.value)} />

        <section className="informe-imagenes" style={{ marginTop: 20 }}><h2 className="section-title">Imágenes clínicas y explicación</h2><p className="selector-ayuda">Agrega hasta 6 imágenes. Cada una debe incluir su explicación; aparecerán en el informe y en el PDF del paciente.</p>
          <SelectorFotos archivos={imagenes.filter(f => f.archivo).map(f => f.archivo)} onChange={archivos => setImagenes(prev => [...prev.filter(f => f.url), ...archivos.map(archivo => prev.find(f => f.archivo === archivo) || { archivo, explicacion: '' })])} maximo={Math.max(0, 6 - imagenes.filter(f => f.url).length)} deshabilitado={enviando || imagenes.filter(f => f.url).length >= 6} textoBoton="Agregar imágenes clínicas" />
          {imagenes.map((foto, i) => <div key={foto.url || `${foto.archivo.name}-${foto.archivo.lastModified}`} style={{ display: 'grid', gap: 8, marginTop: 16, padding: 14, border: '1px solid var(--marfil-osc)', borderRadius: 12 }}>
            <VistaImagen foto={foto} /><label className="campo-label" htmlFor={`explicacion-${i}`}>Explicación de la imagen {i + 1}</label><textarea id={`explicacion-${i}`} rows="2" required disabled={enviando} value={foto.explicacion} onChange={e => setImagenes(prev => prev.map((f,j) => j === i ? { ...f, explicacion: e.target.value } : f))} />
            <button type="button" className="mini-btn danger" disabled={enviando} onClick={() => setImagenes(prev => prev.filter((_,j) => j !== i))}>Quitar imagen</button>
          </div>)}
        </section>
        {error && <div className="registro-error">{error}</div>}
        <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
          <button type="button" className="btn btn-outline btn-auto" onClick={() => navigate(editando ? `/doctor/informes/${informeId}` : '/doctor/informes')} disabled={enviando}>Cancelar</button>
          <button type="submit" className="btn btn-primary btn-auto" disabled={enviando}>{enviando ? 'Guardando…' : editando ? 'Guardar cambios' : 'Guardar informe'}</button>
        </div>
      </form>
    </div>
  )
}

// Crea un informe (/doctor/informes/nuevo, opcionalmente con ?paciente=ID ya elegido) o edita uno existente.
export default function InformeForm() {
  const { consultaPrefijada,cargandoConsulta,idConsulta,id, informe, cargando, idPaciente, paciente, cargandoPaciente } = useInformeFormController()

  if (id) {
    if (cargando) return <p className="web-sub">Cargando…</p>
    if (!informe) return <p>No se encontró ese informe.</p>
    return <Formulario key={id} inicial={informe} informeId={id} />
  }
  if ((idPaciente && cargandoPaciente) || (idConsulta && cargandoConsulta)) return <p className="web-sub">Cargando…</p>
  const prefijado = idPaciente && paciente?.rol === 'paciente' ? { id: paciente.id, nombre: nombreCompleto(paciente), edad: paciente.edad ?? null, sexo: paciente.sexo ?? '' } : null
  return <Formulario key={`${idPaciente || 'nuevo'}-${consultaPrefijada?.id || 'sin-cita'}`} pacientePrefijado={prefijado} consultaPrefijada={consultaPrefijada} />
}

