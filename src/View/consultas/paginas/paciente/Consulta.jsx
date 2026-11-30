import { mostrarAviso } from '@/Controller/compartido/mostrarAviso.js'
import { evaluarAcceso } from '@/Model/consultas/utils/acceso.js'
import ReprogramarCita from '@/View/consultas/componentes/ReprogramarCita.jsx'
import { useConsultaController } from '@/Controller/consultas/paciente/ConsultaController.js'
import Icono from '@/View/compartido/componentes/Icono.jsx'

import { cancelarConsulta, ESTADOS_CONSULTA, HORAS_LIMITE_PAGO, MODALIDADES, subirComprobante } from '@/Model/consultas/consultas.js'
import { LIMITE_FOTO_MB, mensajeErrorSubida, validarArchivo } from '@/Model/servicios/archivos.js'
import { aFecha, formatearFecha } from '@/Model/compartido/utils/fechas.js'
import { descargarComprobanteConsulta } from '@/Model/consultas/utils/comprobantePdf.js'

export default function Consulta() {
  const { aceptaPolitica,setAceptaPolitica,navigate, rutas, usuario, consulta, cargando, qr, progreso, setProgreso, mensaje, setMensaje, cancelando, setCancelando, informes } = useConsultaController()

  if (cargando) return <p className="web-sub">Cargando…</p>
  if (!consulta || consulta.pacienteId !== usuario?.uid) {
    return (
      <div>
        <span className="back-link" onClick={() => navigate(rutas.misCitas)}>← Volver</span>
        <p>No se encontró esa consulta.</p>
      </div>
    )
  }

  const estado = ESTADOS_CONSULTA[consulta.estado] ?? ESTADOS_CONSULTA.pendiente_pago
  const puedeSubirComprobante = consulta.estado === 'pendiente_pago' || consulta.estado === 'rechazada'
  const solicitada = aFecha(consulta.fechaSolicitud)
  const vencimientoPago = consulta.estado === 'pendiente_pago' && solicitada
    ? new Date(solicitada.getTime() + HORAS_LIMITE_PAGO * 3600000)
    : null

  async function abrirChat() {
    const permiso=evaluarAcceso(consulta,usuario.uid)
    if(!permiso.puedeMensaje || consulta.estado==='pago_en_revision')await mostrarAviso(permiso.aviso)
    if(permiso.puedeMensaje)navigate(rutas.mensajesDoctor(consulta.doctorId))
  }

  async function alElegirComprobante(e) {
    const archivo = e.target.files?.[0]
    e.target.value = ''
    if (!archivo) return

    const problema = validarArchivo(archivo, { solo: 'imagen', maxMB: LIMITE_FOTO_MB })
    if (problema) {
      setMensaje({ tipo: 'error', texto: problema })
      return
    }

    setMensaje(null)
    setProgreso(0)
    try {
      await subirComprobante(consulta, archivo, setProgreso, aceptaPolitica)
      setMensaje({ tipo: 'ok', texto: 'Comprobante enviado. Tu doctor lo revisará pronto.' })
    } catch (err) {
      setMensaje({ tipo: 'error', texto: mensajeErrorSubida(err) })
    } finally {
      setProgreso(null)
    }
  }

  async function cancelar() {
    setCancelando(true)
    try {
      await cancelarConsulta(consulta.id)
    } finally {
      setCancelando(false)
    }
  }

  return (
    <div>
      <span className="back-link" onClick={() => navigate(rutas.misCitas)}>← Volver a mis consultas</span>
      <h1 className="web-h1">Consulta con {consulta.doctor?.nombre ?? consulta.doctorNombre}</h1>
      <span className={`status-pill ${estado.clase}`}>{estado.etiqueta}</span>

      <div className="web-2col" style={{ maxWidth: 820, marginTop: 16 }}>
        <div>
          <div className="card-plain">
            <h2 className="section-title" style={{ marginTop: 0 }}>Detalle de la consulta</h2>
            <div className="ficha">
              <div><span>Modalidad</span>{MODALIDADES[consulta.modalidad]?.icono} {MODALIDADES[consulta.modalidad]?.etiqueta}</div>
              <div><span>Costo</span>Bs {consulta.costoConsulta}</div>
              {consulta.fecha && <div><span>Fecha y hora agendada</span><Icono nombre="calendar" size={19} /> {consulta.fecha} {consulta.hora}</div>}
              <div><span>Solicitada el</span>{formatearFecha(consulta.fechaSolicitud)}</div>
            </div>
            {['pago_en_revision','habilitada','rechazada'].includes(consulta.estado) && <ReprogramarCita consulta={consulta} disponibilidad={qr?.disponibilidad} />}
            {(consulta.estado === 'habilitada' || consulta.estado === 'finalizada') && (
              <button type="button" className="btn btn-outline btn-auto" style={{ marginTop: 10 }} onClick={() => descargarComprobanteConsulta(consulta)}>
                <Icono nombre="document" size={19} /> Descargar comprobante
              </button>
            )}
          </div>

          {consulta.estado === 'rechazada' && consulta.motivoRechazo && (
            <div className="registro-error" style={{ marginTop: 0 }}>El comprobante fue rechazado: {consulta.motivoRechazo}. Puedes subir otro.</div>
          )}

          {puedeSubirComprobante && (
            <div className="card-plain">
              <h2 className="section-title" style={{ marginTop: 0 }}>Pago por QR</h2>
              <div style={{padding:14,border:'1px solid var(--admin-accent)',borderRadius:12,marginBottom:14}}><strong>No se realizan devoluciones.</strong><p className="selector-ayuda">Si no puedes asistir, podrás reprogramar tu cita a un horario disponible del mismo doctor, conservando el pago.</p><label style={{display:'flex',gap:10,alignItems:'flex-start',fontSize:13}}><input type="checkbox" checked={aceptaPolitica} onChange={e=>setAceptaPolitica(e.target.checked)}/>Acepto la política de no devoluciones y reprogramación.</label></div>
              <div hidden={!aceptaPolitica}>
              {qr?.qrPagoUrl ? (
                <div style={{ textAlign: 'center' }}>
                  <img src={qr.qrPagoUrl} alt="QR de pago del doctor" style={{ width: 200, height: 200, objectFit: 'contain', border: '1px solid var(--marfil-osc)', borderRadius: 6 }} />
                </div>
              ) : (
                <p style={{ fontSize: 12.5, color: 'var(--gris)' }}>Este doctor todavía no configuró su QR de pago. Vuelve más tarde.</p>
              )}
              {qr?.datosPago && <p style={{ fontSize: 12.5, whiteSpace: 'pre-wrap', textAlign: 'center' }}>{qr.datosPago}</p>}

              </div>
              <h2 className="section-title">Subir comprobante de pago</h2>
              {vencimientoPago && (
                <p style={{ fontSize: 11.5, color: 'var(--alerta)', marginTop: -4 }}>
                  Tienes hasta el {vencimientoPago.toLocaleString('es-BO', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })} para subir tu comprobante. Si no lo subes a tiempo, la solicitud se cancela sola.
                </p>
              )}
              <input type="file" accept="image/*" onChange={alElegirComprobante} disabled={progreso !== null || !aceptaPolitica} />
              <div className="selector-ayuda">Foto o captura del comprobante, máximo {LIMITE_FOTO_MB} MB.</div>
              {progreso !== null && <div style={{ fontSize: 12, marginTop: 8 }}>Subiendo… {Math.round(progreso * 100)}%</div>}
              {mensaje && (
                <div style={{ fontSize: 12, marginTop: 8, color: mensaje.tipo === 'ok' ? 'var(--esmeralda)' : 'var(--alerta)' }}>{mensaje.texto}</div>
              )}

              {consulta.estado === 'pendiente_pago' && (
                <button type="button" className="btn btn-outline btn-auto" style={{ marginTop: 10 }} disabled={cancelando} onClick={cancelar}>
                  Cancelar solicitud
                </button>
              )}
            </div>
          )}

          {consulta.estado === 'pago_en_revision' && (
            <div className="card-plain">
              <p style={{ fontSize: 12.5, color: 'var(--gris)', margin: 0 }}>Tu comprobante está en revisión. Te avisaremos cuando tu doctor lo valide.</p>
            </div>
          )}

          {consulta.estado === 'pago_en_revision' && <button type="button" className="btn btn-outline btn-auto" onClick={abrirChat}>Enviar mensaje al doctor</button>}
          {consulta.estado === 'habilitada' && (
            <div className="card-plain">
              <p style={{ fontSize: 12.5, margin: 0 }}>✓ Pago aprobado. Espera la fecha y hora acordada para las llamadas. Si el doctor responde, puedes continuar por mensajes.</p>
              <button type="button" className="btn btn-primary btn-auto" style={{ marginTop: 10 }} onClick={abrirChat}>
                Ir a la consulta
              </button>
            </div>
          )}

          {consulta.estado === 'finalizada' && (
            <div className="card-plain">
              <p style={{ fontSize: 12.5, color: 'var(--gris)', margin: 0 }}>Esta consulta ya finalizó.</p>
            </div>
          )}

          {(consulta.estado === 'habilitada' || consulta.estado === 'finalizada') && informes.length > 0 && (
            <div className="card-plain">
              <h2 className="section-title" style={{ marginTop: 0 }}>Cómo fue tu consulta</h2>
              {informes.map((informe) => (
                <div key={informe.id} style={{ marginBottom: 12 }}>
                  <div className="rank-meta">{formatearFecha(informe.fecha)}</div>
                  <div style={{ fontSize: 13, marginTop: 4 }}><b>Motivo:</b> {informe.motivo}</div>
                  <div style={{ fontSize: 13, marginTop: 4 }}><b>Diagnóstico:</b> {informe.diagnostico}</div>
                  {informe.tratamiento && <div style={{ fontSize: 13, marginTop: 4 }}><b>Tratamiento recetado:</b> {informe.tratamiento}</div>}
                </div>
              ))}
            </div>
          )}

          {consulta.estado === 'cancelada' && (
            <div className="card-plain">
              <p style={{ fontSize: 12.5, color: 'var(--gris)', margin: 0 }}>Esta solicitud fue cancelada.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
