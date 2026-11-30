import { usePaginaMensajesController, horaCorta } from '@/Controller/chat/components/PaginaMensajesController.js'

import { Search } from '@/View/compartido/componentes/Icons.jsx'
import '@/View/css/chat/componentes/Mensajes.css'

import MascotaVacio from '@/View/compartido/componentes/MascotaVacio.jsx'
import ChatVentana from '@/View/chat/componentes/ChatVentana.jsx'

function Avatar({ contacto }) {
  return contacto?.fotoUrl ? (
    <img src={contacto.fotoUrl} alt={contacto.nombre} />
  ) : (
    <div className="avatar-vacio" aria-hidden="true">{(contacto?.nombre ?? '?')[0]}</div>
  )
}

// Pantalla de mensajes compartida por paciente y doctor: lista de conversaciones a la izquierda y
// la conversación abierta a la derecha. `rol` es el de quien mira: 'paciente' | 'profesional'.
export default function PaginaMensajes({ rol, encabezadoLista = null }) {
  let { grupos, id, busqueda, setBusqueda, listaId, navigate, usuario, esPaciente, base, conversaciones, error, contactos, grupoActivo, filasGrupo, contadores, idActivo, activo, otroEsProfesional, cargandoLista, filtro, filasVisibles, sufijoGrupo, cambiarGrupo, navegarPestanas } = usePaginaMensajesController({ rol, encabezadoLista })

  return (
    <div className="web-two-pane chat-shell" data-mobile-view={id ? 'chat' : 'list'}>
      <div className="web-pane-list">
        <div className="chat-list-heading">
          <div className="chat-list-title"><h1>Mensajes</h1><span className="admin-subtab-count">{conversaciones.length}</span></div>
          <p>{esPaciente ? 'Un espacio para conversar y cuidarte.' : 'Tus pacientes y colegas, cada uno en su espacio.'}</p>
          {<div className="chat-role-tabs" role="tablist" aria-label="Tipo de contacto">
            {grupos.map(grupo => <button type="button" role="tab" key={grupo}
              id={`${listaId}-${grupo}`} aria-controls={listaId} aria-selected={grupoActivo === grupo}
              tabIndex={grupoActivo === grupo ? 0 : -1}
              onClick={() => cambiarGrupo(grupo)} onKeyDown={event => navegarPestanas(event, grupo)}>
              <span>{grupo === 'pacientes' ? 'Pacientes' : grupo === 'laboratorios' ? 'Laboratorios' : 'Doctores'}</span><span className="chat-role-count">{contadores[grupo]}</span>
            </button>)}
          </div>}
          <label className="chat-contact-search"><Search size={16} aria-hidden="true" /><input type="search" placeholder="Buscar conversación…" aria-label="Buscar conversación por nombre" value={busqueda} onChange={event => setBusqueda(event.target.value)} /></label>
        </div>
        {encabezadoLista}
        <div className="chat-contact-list" id={listaId} role="tabpanel"
          aria-labelledby={`${listaId}-${grupoActivo}`}  aria-busy={cargandoLista} tabIndex={0}>
        {error && (
          <div className="registro-error" style={{ padding: 16 }}>
            {error === 'permission-denied' ? 'No pudimos acceder a tus conversaciones. Vuelve a abrir esta página en unos momentos.' : 'No se pudieron cargar las conversaciones.'}
          </div>
        )}
        {!cargandoLista && !error && filasGrupo.length === 0 && (
          <MascotaVacio
            tamano={72}
            texto={
              esPaciente
                ? grupoActivo === 'laboratorios' ? 'Aquí aparecerán tus conversaciones con laboratorios. Busca uno en el menú Laboratorios y pulsa Enviar mensaje.' : 'Aún no tienes conversaciones con doctores. Busca un especialista para comenzar.'
                : grupoActivo === 'doctores'
                  ? 'Aún no tienes conversaciones con doctores. Busca un especialista y abre su perfil para escribirle.'
                  : 'Aún no tienes conversaciones con pacientes. Aquí aparecerán cuando te escriban.'
            }
          />
        )}
        {cargandoLista && <div className="chat-loading" role="status"><span className="chat-sr-only">Cargando conversaciones…</span>{[0, 1, 2].map(i => <div className="chat-skeleton" key={i}><span /><div><span /><span /></div></div>)}</div>}
        {!cargandoLista && !error && filtro && filasGrupo.length > 0 && filasVisibles.length === 0 && <p className="chat-list-empty">{esPaciente ? 'No encontramos ese nombre. Prueba con otro.' : 'No encontramos ese nombre en esta pestaña. Prueba con otro.'}</p>}
        {filasVisibles.map((fila) => {
          const contacto = contactos[fila.otroId]
          return (
            <button
              type="button"
              key={fila.id}
              className={`chat-row${fila.otroId === idActivo ? ' is-active' : ''}`}
              aria-current={fila.otroId === idActivo ? 'true' : undefined}
              onClick={() => navigate(`${base}/mensajes/${fila.otroId}${sufijoGrupo}`)}
            >
              <div className="avatar-wrap">
                <Avatar contacto={contacto} />
                {contacto?.enLinea !== null && contacto?.enLinea !== undefined && <div className={`status-dot ${contacto.enLinea ? 'on' : 'off'}`}></div>}
              </div>
              <div className="chat-row-body">
                <div className="chat-row-top">
                  <div className="chat-row-name">{contacto?.nombre ?? '…'}</div>
                  <div className="chat-row-time">{horaCorta(fila.ultimaFecha)}</div>
                </div>
                <div className="chat-row-msg">{fila.nueva ? 'Nueva conversación' : fila.ultimoMensaje}</div>
              </div>
            </button>
          )
        })}
        </div>
      </div>

      {activo?.existe ? (
        <ChatVentana
          key={idActivo}
          onVolver={() => navigate(`${base}/mensajes${sufijoGrupo}`)}
          miUid={usuario.uid}
          miRol={rol}
          otro={activo}
          rutaPerfil={
            activo.rol === 'laboratorio' ? `${base}/laboratorios/${idActivo}` : rol === 'laboratorio' ? `/laboratorio/contacto/${idActivo}` : esPaciente || otroEsProfesional ? `${base}/${esPaciente ? 'doctor' : 'especialista'}/${idActivo}` : `/doctor/paciente/${idActivo}`
          }
          rutaDenuncia={`${base}/denuncia/${idActivo}`}
          subtitulo={
            activo.rol === 'laboratorio' ? 'Laboratorio · información sobre análisis y precios' : esPaciente
              ? `${activo.enLinea ? 'En línea' : 'Desconectado'} · toque para ver su perfil`
              : otroEsProfesional
                ? `Doctor · ${activo.enLinea ? 'en línea' : 'desconectado'} · toque para ver su perfil`
                : 'Paciente · toque para ver su perfil'
          }
        />
      ) : (
        <div className="web-pane-chat chat-no-selection">
          <p className="web-sub" style={{ margin: 0 }}>
            {idActivo && activo && !activo.existe ? 'No se encontró a esa persona.' : 'Elija una conversación para empezar.'}
          </p>
        </div>
      )}
    </div>
  )
}
