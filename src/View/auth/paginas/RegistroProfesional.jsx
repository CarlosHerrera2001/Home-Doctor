import RedesSociales from '@/View/compartido/componentes/RedesSociales'
import '@/View/css/laboratorios.css'
import CabeceraRegistro from '@/View/auth/componentes/CabeceraRegistro.jsx'
import FiltrosCarreraEspecialidad from '@/View/compartido/componentes/FiltrosCarreraEspecialidad.jsx'
import '@/View/css/auth/paginas/RegistroFormulario.css'
import { useRegistroProfesionalController, MODALIDADES, HOY } from "@/Controller/auth/RegistroProfesionalController.js"
import Icono from '@/View/compartido/componentes/Icono.jsx'

import { Link } from "react-router-dom"

import SelectorFotos from '@/View/compartido/componentes/SelectorFotos.jsx'
import CampoContrasena from '@/View/compartido/componentes/CampoContrasena.jsx'
import CampoFecha from '@/View/compartido/componentes/CampoFecha.jsx'
import CampoTelefono from '@/View/compartido/componentes/CampoTelefono.jsx'
import EtiquetaCampo from '@/View/compartido/componentes/EtiquetaCampo.jsx'

import { AYUDA_CONTRASENA } from "@/Model/compartido/utils/validacion.js"

function CampoError({ campo, faltantes }) {
  if (!faltantes.includes(campo)) return null
  return <div style={{ fontSize: 11, color: 'var(--alerta)', marginTop: 4 }}>Este campo es obligatorio.</div>
}

export default function RegistroProfesional() {
  let { carreraAdicional, setCarreraAdicional, especialidadAdicional, setEspecialidadAdicional, opcionesAdicionales, agregarEspecialidad, quitarEspecialidad, fotoPortada, setFotoPortada, datos, setDatos, profesiones, fotoPerfil, setFotoPerfil, fotosTitulos, setFotosTitulos, fotoCarnet, setFotoCarnet, modalidades, setModalidades, aceptaTerminos, setAceptaTerminos, mostrarTerminos, setMostrarTerminos, error, faltantes, enviando, especialidadesDeLaProfesion, actualizarCampo, actualizarTelefono, handleSubmit } = useRegistroProfesionalController()

  return (
    <div className="registro-fondo registro-formulario">
      <div className="registro-card">
        <CabeceraRegistro profesional />
        <div className="admin-eyebrow">
          <span className="vivo" style={{ color: 'var(--admin-accent-dark)' }}><Icono nombre="medical" size={19} /> PORTAL DE COLEGIADOS Y ESPECIALISTAS</span>
        </div>
        <h1 className="registro-titulo">Registro profesional</h1>
        <p className="registro-sub">Home Doctor es 100% virtual: complete sus datos para atender consultas a distancia.</p>
        {error && (
          <div style={{ background: 'var(--em-bg-f7eceb)', borderLeft: '3px solid var(--alerta)', padding: 14, marginBottom: 20, color: 'var(--em-fg-5c3330)', fontSize: 13.5 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="registro-grid">
            <div>
              <div className="registro-seccion">
                <h2 className="seccion-titulo"><Icono nombre="key" size={19} /> Datos de acceso</h2>
                <div className="campos-2col">
                  <div>
                    <EtiquetaCampo htmlFor="email">Correo electrónico</EtiquetaCampo>
                    <input id="email" type="email" value={datos.email} onChange={actualizarCampo('email')} />
                    <CampoError campo="email" faltantes={faltantes} />
                  </div>
                  <div>
                    <EtiquetaCampo htmlFor="celular">Celular</EtiquetaCampo>
                    <CampoTelefono id="celular" value={{ pais: datos.celularPais, numero: datos.celular }} onChange={actualizarTelefono} />
                    <CampoError campo="celular" faltantes={faltantes} />
                  </div>
                  <div>
                    <EtiquetaCampo htmlFor="contrasena">Contraseña</EtiquetaCampo>
                    <CampoContrasena id="contrasena" value={datos.contrasena} onChange={actualizarCampo('contrasena')} />
                    <div style={{ fontSize: 10.5, color: 'var(--gris)', marginTop: 4 }}>{AYUDA_CONTRASENA}</div>
                    <CampoError campo="contrasena" faltantes={faltantes} />
                  </div>
                  <div>
                    <EtiquetaCampo htmlFor="confirmarContrasena">Confirmar contraseña</EtiquetaCampo>
                    <CampoContrasena id="confirmarContrasena" value={datos.confirmarContrasena} onChange={actualizarCampo('confirmarContrasena')} />
                    <CampoError campo="confirmarContrasena" faltantes={faltantes} />
                  </div>
                </div>
              </div>

              <div className="registro-seccion">
                <h2 className="seccion-titulo"><Icono nombre="medical" size={19} /> Datos profesionales y acreditación</h2>
                <EtiquetaCampo htmlFor="nombre">Nombre completo</EtiquetaCampo>
                <input id="nombre" type="text" placeholder="Dr./Dra. Nombre Apellido" value={datos.nombre} onChange={actualizarCampo('nombre')} />
                <CampoError campo="nombre" faltantes={faltantes} />
                <div className="campos-2col">
                  <div style={{ gridColumn: '1 / -1' }}>
                    <FiltrosCarreraEspecialidad carrera={datos.profesion}
                      setCarrera={valor => actualizarCampo('profesion')({ target: { value: valor } })}
                      opcionesCarrera={[{ valor: '', etiqueta: 'Elige una carrera' }, ...profesiones.map(nombre => ({ valor: nombre, etiqueta: nombre }))]}
                      especialidad={datos.especialidad}
                      setEspecialidad={valor => actualizarCampo('especialidad')({ target: { value: valor } })}
                      opcionesEspecialidad={[{ valor: '', etiqueta: 'Elige una especialidad' }, ...especialidadesDeLaProfesion.map(t => ({ valor: t.nombre, etiqueta: t.nombre }))]} />
                    <CampoError campo="profesion" faltantes={faltantes} />
                    <CampoError campo="especialidad" faltantes={faltantes} />
                    <p className="selector-ayuda">Arriba eliges tu carrera y especialidad principales. Aquí puedes agregar otras carreras con sus especialidades.</p>
                    <div className="registro-agregar-formacion">
                      <FiltrosCarreraEspecialidad carrera={carreraAdicional} setCarrera={setCarreraAdicional}
                        opcionesCarrera={[{ valor: '', etiqueta: 'Elige otra carrera' }, ...profesiones.map(nombre => ({ valor: nombre, etiqueta: nombre }))]}
                        especialidad={especialidadAdicional} setEspecialidad={setEspecialidadAdicional} opcionesEspecialidad={opcionesAdicionales} />
                      <button type="button" className="btn btn-outline btn-auto" disabled={!carreraAdicional || !especialidadAdicional || enviando} onClick={agregarEspecialidad}>+ Agregar carrera y especialidad</button>
                    </div>
                    <div className="registro-especialidades-elegidas">
                      {datos.especialidad && <span className="status-pill status-active">{datos.profesion} · {datos.especialidad} · Principal</span>}
                      {datos.formaciones.filter(f => f.profesion !== datos.profesion || f.especialidad !== datos.especialidad).map(f => <span className="registro-especialidad-extra" key={`${f.profesion}-${f.especialidad}`}>{f.profesion} · {f.especialidad}<button type="button" disabled={enviando} aria-label={`Quitar ${f.profesion}: ${f.especialidad}`} onClick={() => quitarEspecialidad(f.profesion, f.especialidad)}>×</button></span>)}
                    </div>
                    <CampoError campo="especialidades" faltantes={faltantes} />
                  </div>
                  <div>
                    <EtiquetaCampo htmlFor="carnet">Carnet profesional</EtiquetaCampo>
                    <input id="carnet" type="text" placeholder="CP-4821-CB" value={datos.carnet} onChange={actualizarCampo('carnet')} />
                    <CampoError campo="carnet" faltantes={faltantes} />
                  </div>
                  <div>
                    <EtiquetaCampo htmlFor="experiencia">Experiencia</EtiquetaCampo>
                    <input id="experiencia" type="text" placeholder="5 años de experiencia clínica" value={datos.experiencia} onChange={actualizarCampo('experiencia')} />
                    <CampoError campo="experiencia" faltantes={faltantes} />
                  </div>
                </div>
                <EtiquetaCampo htmlFor="descripcion">Descripción profesional</EtiquetaCampo>
                <textarea id="descripcion" rows="3" placeholder="Cuénteles a sus pacientes en qué se especializa…" value={datos.descripcion} onChange={actualizarCampo('descripcion')} />
                <CampoError campo="descripcion" faltantes={faltantes} />
                <EtiquetaCampo htmlFor="costoConsulta">Costo de la consulta (Bs)</EtiquetaCampo>
                <input id="costoConsulta" type="number" placeholder="150" value={datos.costoConsulta} onChange={actualizarCampo('costoConsulta')} />
                <CampoError campo="costoConsulta" faltantes={faltantes} />
              </div>
            </div>

            <div>
              <div className="registro-seccion">
                <h2 className="seccion-titulo"><Icono nombre="document" size={19} /> Datos personales</h2>
                <div className="campos-2col">
                  <div>
                    <EtiquetaCampo htmlFor="fechaNacimiento">Fecha de nacimiento</EtiquetaCampo>
                    <CampoFecha id="fechaNacimiento" max={HOY} value={datos.fechaNacimiento} onChange={actualizarCampo('fechaNacimiento')} />
                    <CampoError campo="fechaNacimiento" faltantes={faltantes} />
                  </div>
                  <div>
                    <EtiquetaCampo htmlFor="estatura">Estatura aprox.</EtiquetaCampo>
                    <input id="estatura" type="text" placeholder="1.70 m" value={datos.estatura} onChange={actualizarCampo('estatura')} />
                    <CampoError campo="estatura" faltantes={faltantes} />
                  </div>
                  <div>
                    <EtiquetaCampo htmlFor="peso">Peso aprox.</EtiquetaCampo>
                    <input id="peso" type="text" placeholder="72 kg" value={datos.peso} onChange={actualizarCampo('peso')} />
                    <CampoError campo="peso" faltantes={faltantes} />
                  </div>
                </div>
              </div>

              <div className="registro-seccion registro-documentos">
                <h2 className="seccion-titulo"><Icono nombre="document" size={19} /> Documentos y acreditación</h2>
                <div style={{ marginTop: 4 }}>
                  <label className="campo-label">Foto de perfil (obligatoria)</label>
                  <SelectorFotos
                    archivos={fotoPerfil}
                    onChange={setFotoPerfil}
                    maximo={1}
                    textoBoton="Subir foto de perfil"
                    obligatoria
                    resaltar={faltantes.includes('fotoPerfil')}
                    nombre="La foto de perfil"
                    deshabilitado={enviando}
                  />
                </div>
                <div>
                  <label className="campo-label">Foto de portada (obligatoria)</label>
                  <SelectorFotos archivos={fotoPortada} onChange={setFotoPortada} maximo={1} textoBoton="Subir foto de portada"
                    obligatoria resaltar={faltantes.includes('fotoPortada')} nombre="La foto de portada"
                    ayuda="Imagen horizontal recomendada: 1600 × 600 px. JPG o PNG, máximo 5 MB." deshabilitado={enviando} />
                </div>
                <div style={{ marginTop: 14 }}>
                  <label className="campo-label">Fotos de sus títulos (obligatorias)</label>
                  <SelectorFotos
                    archivos={fotosTitulos}
                    onChange={setFotosTitulos}
                    maximo={6}
                    textoBoton="Subir fotos de títulos"
                    obligatoria
                    resaltar={faltantes.includes('fotosTitulos')}
                    nombre="Las fotos de sus títulos"
                    ayuda="Puede subir varios títulos o certificados; los pacientes los verán en su perfil."
                    deshabilitado={enviando}
                  />
                </div>
                <div style={{ marginTop: 14 }}>
                  <label className="campo-label">Foto del carnet profesional (obligatoria)</label>
                  <SelectorFotos
                    archivos={fotoCarnet}
                    onChange={setFotoCarnet}
                    maximo={1}
                    textoBoton="Subir foto del carnet"
                    obligatoria
                    resaltar={faltantes.includes('fotoCarnet')}
                    nombre="La foto del carnet profesional"
                    deshabilitado={enviando}
                  />
                </div>
              </div>

              <div className="registro-seccion registro-modalidades" style={{ borderColor: 'var(--admin-accent)' }}>
                <h2 className="seccion-titulo"><Icono nombre="monitor" size={19} /> Modalidades de atención</h2>
                {MODALIDADES.map((m) => (
                  <div className="admin-row" key={m.clave}>
                    <label style={{ fontSize: 12.5 }}>
                      <input
                        type="checkbox"
                        checked={modalidades[m.clave]}
                        onChange={(e) => setModalidades((prev) => ({ ...prev, [m.clave]: e.target.checked }))}
                      /> {m.etiqueta}
                    </label>
                  </div>
                ))}
              </div>

              <div style={{ background: 'var(--admin-accent-soft)', borderLeft: `2px solid var(--admin-accent)`, padding: 12, fontSize: 11.5, lineHeight: 1.6, color: 'var(--em-fg-4d1d24)' }}>
                Registro sin costo. La membresía profesional se activa por separado. Un administrador de Home Doctor revisará su carnet
                profesional y sus documentos antes de activar su cuenta.
              </div>

              <div style={{ fontSize: 12.5, color: 'var(--gris)', margin: '12px 0' }}>
                <span style={{ color: 'var(--alerta)', fontSize: '1.3em', fontWeight: 700 }}>*</span> Campo obligatorio
              </div>

              <div className="terms-row">
                <input type="checkbox" id="chk-terminos" checked={aceptaTerminos} onChange={(e) => setAceptaTerminos(e.target.checked)} />
                <div>
                  <label htmlFor="chk-terminos">Acepto los términos y condiciones.</label>
                  <div style={{ marginTop: 6 }}>
                    <span className="terminos-link" onClick={() => setMostrarTerminos(true)}>Ver términos y condiciones</span>
                  </div>
                </div>
              </div>

              <RedesSociales valor={datos.redes} onChange={redes=>setDatos(v=>({...v,redes}))} deshabilitado={enviando}/>
              <button type="submit" className="btn btn-primary" disabled={enviando} style={{ marginTop: 12 }}>
                {enviando ? 'Enviando…' : 'Enviar solicitud de registro'}
              </button>
              <div style={{ textAlign: 'center', marginTop: 12 }}>
                <Link to="/acceso" className="terminos-link">¿Ya tiene cuenta? Inicie sesión</Link>
              </div>
            </div>
          </div>
        </form>
      </div>

      {mostrarTerminos && (
        <div className="modal-fondo" onClick={() => setMostrarTerminos(false)}>
          <div className="modal-tarjeta" onClick={(e) => e.stopPropagation()}>
            <h2 className="seccion-titulo" style={{ marginTop: 0 }}>Términos y condiciones</h2>
            <p className="terminos-texto">
              1. Home Doctor es una plataforma de intermediación 100% virtual: no presta servicios médicos ni se
              responsabiliza por diagnósticos o tratamientos acordados entre doctor y paciente.
              <br /><br />
              2. El profesional declara que los datos, título y carnet subidos son auténticos. La falsificación
              implica la anulación definitiva de la cuenta.
              <br /><br />
              3. El registro no tiene costo. El paciente paga por cada consulta directamente al momento de
              solicitarla.
              <br /><br />
              4. El profesional se compromete a un trato respetuoso. Denuncias confirmadas por acoso derivan
              en bloqueo definitivo.
              <br /><br />
              5. Las conversaciones pueden ser revisadas por el equipo de Home Doctor únicamente ante una denuncia formal.
            </p>
            <button type="button" className="btn btn-primary" onClick={() => setMostrarTerminos(false)}>Entendido</button>
          </div>
        </div>
      )}
    </div>
  )
}
