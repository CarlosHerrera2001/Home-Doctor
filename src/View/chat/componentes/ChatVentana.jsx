import { mostrarAviso } from '@/Controller/compartido/mostrarAviso.js'
import { useChatVentanaController } from '@/Controller/chat/components/ChatVentanaController.js'

import { Paperclip, Image, Mic, MessageSquareText, Phone, Video, Flag, ArrowLeft, ArrowDown, Send, Trash2, ClipboardList, FileText } from '@/View/compartido/componentes/Icons.jsx'

import VisorImagen from '@/View/compartido/componentes/VisorImagen.jsx'
import Burbuja, { formatearSegundos } from '@/View/chat/componentes/Burbuja.jsx'
import LlamadaPanel from '@/View/chat/componentes/LlamadaPanel.jsx'

// Conversación abierta con una persona: cabecera (foto y nombre llevan a su perfil), mensajes en
// tiempo real y barra para escribir y enviar archivos, documentos, fotos, videos y audios.
export default function ChatVentana({ miUid, miRol, otro, rutaPerfil, rutaDenuncia, subtitulo, onVolver }) {
  let { acceso,navigate, mensajes, cargando, errorLectura, grabadora, llamada, texto, setTexto, subidas, aviso, visor, setVisor, cuerpoRef, seguirFinRef, mostrarIrAlFinal, setMostrarIrAlFinal, archivosRef, galeriaRef, quitarSubida, enviarTexto, alElegirArchivos, empezarGrabacion, enviarGrabacion } = useChatVentanaController({ miUid, miRol, otro, rutaPerfil, rutaDenuncia, subtitulo, onVolver })

  return (
    <div className="web-pane-chat">
      <div className="chat-header">
        {onVolver && <button type="button" className="chat-back chat-action" onClick={onVolver} aria-label="Volver a conversaciones"><ArrowLeft size={19} /></button>}
        <button type="button" className="chat-person" onClick={() => navigate(rutaPerfil)} aria-label={`Ver perfil de ${otro.nombre}`}>
          {otro.fotoUrl ? <img src={otro.fotoUrl} alt="" /> : <span className="avatar-vacio chico" aria-hidden="true">{otro.nombre[0]}</span>}
          <span className="chat-person-copy"><span className="name">{otro.nombre}</span><span className="status">{subtitulo}</span></span>
        </button>
        <div className="chat-header-actions">
          {miRol === 'profesional' && otro.rol === 'paciente' && <button type="button" className="chat-action chat-receta" title="Crear receta médica" aria-label="Crear receta médica para este paciente" onClick={() => navigate(`/doctor/recetas/nueva?paciente=${encodeURIComponent(otro.id)}`)}><ClipboardList size={18}/><span>Crear receta</span></button>}
          <button type="button" className="chat-profile-link" onClick={() => navigate(rutaPerfil)}>Ver perfil</button>
          {miRol === 'profesional' && otro.rol === 'paciente' && <button type="button" className="chat-action chat-receta" title="Crear informe médico" aria-label="Crear informe médico para este paciente" onClick={() => navigate(`/doctor/informes/nuevo?paciente=${encodeURIComponent(otro.id)}${acceso.consulta?.id ? `&consulta=${acceso.consulta.id}` : ''}`)}><FileText size={18}/><span>Crear informe</span></button>}
          <button type="button" className="chat-action" title="Llamada de voz" aria-label="Iniciar llamada de voz" disabled={!!llamada.llamada} onClick={() => acceso.puedeLlamar ? llamada.iniciar('audio') : mostrarAviso(acceso.aviso)}><Phone size={18} /></button>
          {miRol !== 'laboratorio' && otro.rol !== 'laboratorio' && <button type="button" className="chat-action chat-video-action" title="Iniciar videollamada" aria-label="Iniciar videollamada" disabled={!!llamada.llamada} onClick={() => acceso.puedeLlamar ? llamada.iniciar('video') : mostrarAviso(acceso.aviso)}><Video size={18} /><span>Videollamada</span></button>}
          {miRol !== 'laboratorio' && otro.rol !== 'laboratorio' && <button type="button" className="chat-action chat-report" title="Denunciar" aria-label="Denunciar conversación" onClick={() => navigate(rutaDenuncia)}><Flag size={16} /></button>}
        </div>
      </div>
      <div role="status" style={{padding:'10px 16px',fontSize:12,lineHeight:1.6,background:'var(--admin-accent-soft)',color:'var(--texto)'}}>{acceso.aviso}{acceso.consulta?.estado === 'pago_en_revision' && !acceso.consulta?.doctorRespondio && <strong> · Mensajes disponibles: {acceso.restantes}</strong>}</div>

      <div className="chat-history">
      <div className="chat-body" ref={cuerpoRef} role="region" aria-label={`Mensajes con ${otro.nombre}`} tabIndex={0}
        onScroll={event => {
          const body = event.currentTarget
          const cerca = body.scrollHeight - body.scrollTop - body.clientHeight < 100
          seguirFinRef.current = cerca
          setMostrarIrAlFinal(!cerca)
        }}
        onLoadCapture={() => { const body = cuerpoRef.current; if (body && seguirFinRef.current) body.scrollTop = body.scrollHeight }}>
        <div className="chat-system">Tu espacio de conversación</div>
        {errorLectura === 'permission-denied' && (
          <div className="registro-error">No pudimos cargar los mensajes. Vuelve a abrir esta conversación en unos momentos.</div>
        )}
        {!cargando && !errorLectura && mensajes.length === 0 && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, color: 'var(--gris)' }}>
            <div style={{ width: 56, height: 56, borderRadius: 16, background: 'var(--em-bg-ffffff)', color: 'var(--admin-accent-dark)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <MessageSquareText size={26} strokeWidth={1.6} />
            </div>
            <div style={{ fontSize: 13 }}>Aún no hay mensajes. Escriba el primero.</div>
          </div>
        )}
        {mensajes.map((m) => (
          <Burbuja
            key={m.id}
            mensaje={m}
            propio={m.de === miUid}
            onVerImagen={(archivo) => setVisor({ url: archivo.url, etiqueta: archivo.nombre ?? 'Foto' })}
          />
        ))}
        <div className="chat-scroll-end" aria-hidden="true" />
      </div>
      {mostrarIrAlFinal && <button type="button" className="chat-jump-bottom" onClick={() => { seguirFinRef.current = true; cuerpoRef.current?.scrollTo({ top: cuerpoRef.current.scrollHeight, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }) }}><ArrowDown size={15} /> Ir al final</button>}
      </div>

      {(subidas.length > 0 || aviso) && (
        <div className="chat-avisos">
          {subidas.map((s) => (
            <div className={`subida${s.error ? ' con-error' : ''}`} key={s.id}>
              <span className="subida-nombre">{s.nombre}</span>
              {s.error ? (
                <>
                  <span className="subida-error">{s.error}</span>
                  <button type="button" className="subida-cerrar" onClick={() => quitarSubida(s.id)} aria-label="Descartar">×</button>
                </>
              ) : (
                <>
                  <span className="subida-barra"><span style={{ width: `${Math.round(s.progreso * 100)}%` }} /></span>
                  <span className="subida-pct">{Math.round(s.progreso * 100)}%</span>
                </>
              )}
            </div>
          ))}
          {aviso && <div className="registro-error" style={{ margin: 0 }}>{aviso}</div>}
        </div>
      )}

      <form className="chat-composer" onSubmit={enviarTexto}>
        <input ref={archivosRef} type="file" multiple hidden onChange={alElegirArchivos} aria-label="Elegir documentos o archivos" />
        <input ref={galeriaRef} type="file" accept="image/*,video/*" multiple hidden onChange={alElegirArchivos} aria-label="Elegir fotos o videos" />

        {grabadora.grabando ? (
          <>
            <button type="button" className="attach-btn" title="Cancelar grabación" aria-label="Cancelar grabación" onClick={grabadora.cancelar}><Trash2 size={17} /></button>
            <div className="grabando"><span className="grabando-punto" />Grabando {formatearSegundos(grabadora.segundos)}</div>
            <button type="button" className="btn btn-primary btn-auto" onClick={enviarGrabacion}>Enviar audio</button>
          </>
        ) : (
          <>
            <button type="button" className="attach-btn" title="Enviar documentos o archivos" aria-label="Adjuntar archivo" onClick={() => archivosRef.current?.click()}><Paperclip size={16} /></button>
            <button type="button" className="attach-btn" title="Enviar fotos o videos" aria-label="Adjuntar foto o video" onClick={() => galeriaRef.current?.click()}><Image size={16} /></button>
            <button type="button" className="attach-btn" title="Grabar audio" aria-label="Grabar audio" onClick={empezarGrabacion}><Mic size={16} /></button>
            <input type="text" aria-label="Escribe un mensaje" placeholder="Escribe un mensaje…" value={texto} onChange={(e) => setTexto(e.target.value)} />
            <button type="submit" className="btn btn-primary btn-auto" disabled={!texto.trim()} aria-label="Enviar mensaje"><span>Enviar</span><Send size={16} aria-hidden="true" /></button>
          </>
        )}
      </form>

      {visor && <VisorImagen imagenes={[visor]} indice={0} onCerrar={() => setVisor(null)} onCambiar={() => {}} />}

      <LlamadaPanel
        llamada={llamada.llamada}
        soyLlamante={llamada.soyLlamante}
        localStream={llamada.localStream}
        remoteStream={llamada.remoteStream}
        error={llamada.error}
        onAceptar={llamada.aceptar}
        onRechazar={llamada.rechazar}
        onColgar={llamada.colgar}
        onDescartarError={llamada.descartarError}
        otro={otro}
      />
    </div>
  )
}
