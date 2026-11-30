import RedesDoctor from '@/View/perfil/componentes/RedesDoctor'
import EspecialidadesDoctor from '@/View/perfil/componentes/EspecialidadesDoctor.jsx'
import CabeceraCuenta from '@/View/perfil/componentes/CabeceraCuenta.jsx'
import PanelesCuenta from '@/View/perfil/componentes/PanelesCuenta.jsx'
import { useConfiguracionController, HOY } from '@/Controller/perfil/doctor/ConfiguracionController.js'

import CambiarFotoPerfil from '@/View/perfil/componentes/CambiarFotoPerfil.jsx'
import CambiarContrasena from '@/View/perfil/componentes/CambiarContrasena.jsx'
import GestionTitulos from '@/View/perfil/componentes/GestionTitulos.jsx'
import { calcularEdad } from '@/Model/compartido/utils/fechas.js'

export default function Configuracion() {
  const { datos, setDatos, mensajeDatos, guardandoDatos, guardarDatos, cerrarSesion } = useConfiguracionController()

  return (
    <div className="cuenta-moderna">
      <CabeceraCuenta />
      <PanelesCuenta etiquetas={["Foto de perfil", "Seguridad", "Mis datos", "Especialidades", "Redes sociales", "Documentos", "Notificaciones", "Sesión"]}>
        <div>
          <div className="card-plain">
            <h2 className="section-title">Foto de perfil</h2>
            <CambiarFotoPerfil />
          </div>

          <CambiarContrasena />

          <form className="card-plain" onSubmit={guardarDatos}>
            <h2 className="section-title">Mis datos</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div>
                <label className="campo-label" htmlFor="fechaNacimiento">Fecha de nacimiento</label>
                <input id="fechaNacimiento" type="date" max={HOY} value={datos.fechaNacimiento} onChange={(e) => setDatos({ ...datos, fechaNacimiento: e.target.value })} />
                {datos.fechaNacimiento && <div style={{ fontSize: 11, color: 'var(--gris)', marginTop: 4 }}>Edad: {calcularEdad(datos.fechaNacimiento)} años</div>}
              </div>
              <div><label className="campo-label" htmlFor="estatura">Estatura aprox.</label><input id="estatura" type="text" value={datos.estatura} onChange={(e) => setDatos({ ...datos, estatura: e.target.value })} /></div>
              <div><label className="campo-label" htmlFor="peso">Peso aprox.</label><input id="peso" type="text" value={datos.peso} onChange={(e) => setDatos({ ...datos, peso: e.target.value })} /></div>
              <div><label className="campo-label" htmlFor="telefono">Celular (8 dígitos)</label><input id="telefono" type="text" inputMode="numeric" value={datos.telefono} onChange={(e) => setDatos({ ...datos, telefono: e.target.value.replace(/\D/g, '').slice(0, 8) })} /></div>
            </div>
            {mensajeDatos && <div style={{ fontSize: 12, marginTop: 8, color: 'var(--esmeralda)' }}>{mensajeDatos}</div>}
            <button type="submit" className="btn btn-primary btn-auto" style={{ marginTop: 10 }} disabled={guardandoDatos}>Guardar cambios</button>
          </form>
        </div>

        <div>
          <EspecialidadesDoctor />
          <RedesDoctor />
          <GestionTitulos />
          <div className="card-plain">
            <h2 className="section-title">Notificaciones</h2>
            <div className="admin-row"><div style={{ fontSize: 12 }}>Mensajes de pacientes</div><div className="switch on" onClick={(e) => e.currentTarget.classList.toggle('on')}></div></div>
            <div className="admin-row" style={{ borderBottom: 'none' }}><div style={{ fontSize: 12 }}>Recordatorio de citas</div><div className="switch on" onClick={(e) => e.currentTarget.classList.toggle('on')}></div></div>
          </div>
          <button type="button" className="btn btn-danger btn-auto" onClick={cerrarSesion}>Cerrar sesión</button>
        </div>
      </PanelesCuenta>
    </div>
  )
}
