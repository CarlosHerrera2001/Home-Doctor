import CabeceraRegistro from '@/View/auth/componentes/CabeceraRegistro.jsx'
import '@/View/css/auth/paginas/RegistroFormulario.css'
import { useRegistroPacienteController, HOY } from "@/Controller/auth/RegistroPacienteController.js"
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

export default function RegistroPaciente() {
  let { datos, fotos, setFotos, aceptaTerminos, setAceptaTerminos, mostrarTerminos, setMostrarTerminos, error, faltantes, enviando, actualizarCampo, actualizarTelefono, handleSubmit } = useRegistroPacienteController()

  return (
    <div className="registro-fondo registro-formulario">
      <div className="registro-card">
        <CabeceraRegistro  />
        <div className="admin-eyebrow">
          <span className="vivo" style={{ color: 'var(--admin-accent-dark)' }}><Icono nombre="shield" size={19} /> PROTOCOLO DE REGISTRO CLÍNICO</span>
        </div>
        <h1 className="registro-titulo">Registro de paciente</h1>
        <p className="registro-sub">Sus datos se usan para que el doctor pueda emitir su informe médico.</p>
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
                    <input id="email" type="email" placeholder="tu@correo.com" value={datos.email} onChange={actualizarCampo('email')} />
                    <CampoError campo="email" faltantes={faltantes} />
                  </div>
                  <div>
                    <EtiquetaCampo htmlFor="celular">Celular</EtiquetaCampo>
                    <CampoTelefono id="celular" value={{ pais: datos.celularPais, numero: datos.celular }} onChange={actualizarTelefono} />
                    <CampoError campo="celular" faltantes={faltantes} />
                  </div>
                  <div>
                    <EtiquetaCampo htmlFor="contrasena">Contraseña</EtiquetaCampo>
                    <CampoContrasena id="contrasena" placeholder="••••••••" value={datos.contrasena} onChange={actualizarCampo('contrasena')} />
                    <div style={{ fontSize: 10.5, color: 'var(--gris)', marginTop: 4 }}>{AYUDA_CONTRASENA}</div>
                    <CampoError campo="contrasena" faltantes={faltantes} />
                  </div>
                  <div>
                    <EtiquetaCampo htmlFor="confirmarContrasena">Confirmar contraseña</EtiquetaCampo>
                    <CampoContrasena id="confirmarContrasena" placeholder="Repita la contraseña" value={datos.confirmarContrasena} onChange={actualizarCampo('confirmarContrasena')} />
                    <CampoError campo="confirmarContrasena" faltantes={faltantes} />
                  </div>
                </div>
              </div>

              <div className="registro-seccion">
                <h2 className="seccion-titulo"><Icono nombre="document" size={19} /> Datos personales</h2>
                <div className="campos-2col">
                  <div>
                    <EtiquetaCampo htmlFor="nombre">Nombre</EtiquetaCampo>
                    <input id="nombre" type="text" placeholder="Camila" value={datos.nombre} onChange={actualizarCampo('nombre')} />
                    <CampoError campo="nombre" faltantes={faltantes} />
                  </div>
                  <div>
                    <EtiquetaCampo htmlFor="apellido">Apellido</EtiquetaCampo>
                    <input id="apellido" type="text" placeholder="Rojas Peña" value={datos.apellido} onChange={actualizarCampo('apellido')} />
                    <CampoError campo="apellido" faltantes={faltantes} />
                  </div>
                  <div>
                    <EtiquetaCampo htmlFor="fechaNacimiento">Fecha de nacimiento</EtiquetaCampo>
                    <CampoFecha id="fechaNacimiento" max={HOY} value={datos.fechaNacimiento} onChange={actualizarCampo('fechaNacimiento')} />
                    <CampoError campo="fechaNacimiento" faltantes={faltantes} />
                  </div>
                  <div>
                    <EtiquetaCampo htmlFor="sexo" opcional>Sexo</EtiquetaCampo>
                    <select id="sexo" value={datos.sexo} onChange={actualizarCampo('sexo')}>
                      <option>Femenino</option>
                      <option>Masculino</option>
                    </select>
                  </div>
                  <div>
                    <EtiquetaCampo htmlFor="estatura">Estatura aprox.</EtiquetaCampo>
                    <input id="estatura" type="text" placeholder="1.63 m" value={datos.estatura} onChange={actualizarCampo('estatura')} />
                    <CampoError campo="estatura" faltantes={faltantes} />
                  </div>
                  <div>
                    <EtiquetaCampo htmlFor="peso">Peso aprox.</EtiquetaCampo>
                    <input id="peso" type="text" placeholder="58 kg" value={datos.peso} onChange={actualizarCampo('peso')} />
                    <CampoError campo="peso" faltantes={faltantes} />
                  </div>
                </div>
                <EtiquetaCampo htmlFor="lugar">Lugar donde vive</EtiquetaCampo>
                <input id="lugar" type="text" placeholder="Quillacollo, Cochabamba" value={datos.lugar} onChange={actualizarCampo('lugar')} />
                <CampoError campo="lugar" faltantes={faltantes} />
              </div>
            </div>

            <div>
              <div className="registro-seccion">
                <h2 className="seccion-titulo"><Icono nombre="image" size={19} /> Foto de perfil (obligatoria)</h2>
                <SelectorFotos
                  archivos={fotos}
                  onChange={setFotos}
                  maximo={1}
                  textoBoton="Subir foto de perfil"
                  obligatoria
                  resaltar={faltantes.includes('foto')}
                  nombre="La foto de perfil"
                  ayuda="JPG o PNG, máximo 5 MB. Podrás cambiarla después en Configuración."
                  deshabilitado={enviando}
                />
              </div>

              <div style={{ fontSize: 12.5, color: 'var(--gris)', marginBottom: 12 }}>
                <span style={{ color: 'var(--alerta)', fontSize: '1.3em', fontWeight: 700 }}>*</span> Campo obligatorio
              </div>

              <div className="terminos-row">
                <input
                  type="checkbox"
                  id="chk-terminos"
                  checked={aceptaTerminos}
                  onChange={(e) => setAceptaTerminos(e.target.checked)}
                />
                <div>
                  <label htmlFor="chk-terminos">Acepto los términos y condiciones.</label>
                  <div style={{ marginTop: 6 }}>
                    <span className="terminos-link" onClick={() => setMostrarTerminos(true)}>Ver términos y condiciones</span>
                  </div>
                </div>
              </div>

              <button type="submit" className="btn btn-primary" disabled={enviando} style={{ marginTop: 12 }}>
                {enviando ? 'Creando cuenta…' : 'Crear mi cuenta'}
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
              1. Home Doctor es una plataforma de intermediación: conecta pacientes con profesionales verificados,
              pero no presta servicios médicos ni se responsabiliza por diagnósticos o tratamientos.
              <br /><br />
              2. Los datos de salud que comparta (edad, peso, estatura) se usan para que el profesional pueda
              elaborar su informe médico y no se venden a terceros.
              <br /><br />
              3. El paciente se compromete a un trato respetuoso. Denuncias confirmadas por acoso derivan en
              la suspensión de la cuenta.
              <br /><br />
              4. Los pagos por consulta se acuerdan directamente con el profesional; Home Doctor no interviene en ese cobro.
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
