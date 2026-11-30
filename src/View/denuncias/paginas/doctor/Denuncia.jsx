import FormularioDenuncia from '@/View/denuncias/componentes/FormularioDenuncia.jsx'
import { useDenunciaController } from '@/Controller/denuncias/doctor/DenunciaController.js'

import { nombreCompleto } from "@/Controller/pacientes/usePaciente.js"

export default function Denuncia() {
  let { navigate, paciente, cargandoPaciente, formulario } = useDenunciaController()
  const { enviado } = formulario

  // Los pacientes del chat de ejemplo no son cuentas reales: una denuncia contra ellos no se podría resolver.
  if (!cargandoPaciente && (!paciente || paciente.esEjemplo)) {
    return (
      <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: 440, background: 'var(--em-bg-ffffff)', borderRadius: 8, padding: 28, textAlign: 'center' }} data-testid="denuncia-no-real">
          <div className="modal-titulo">No se puede denunciar a este contacto</div>
          <p className="web-sub">Es un contacto de ejemplo del chat, no una cuenta real, así que no hay una cuenta que revisar. Para denunciar a un doctor, entra a su perfil desde Buscar doctores.</p>
          <button type="button" className="btn btn-primary" onClick={() => navigate('/doctor/mensajes')}>Volver a mensajes</button>
        </div>
      </div>
    )
  }

  if (enviado) {
    return (
      <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: 420, background: 'var(--em-bg-ffffff)', borderRadius: 8, padding: 28, textAlign: 'center' }}>
          <div className="web-h1">Denuncia enviada</div>
          <p className="web-sub">El equipo de Home Doctor la revisará a la brevedad.</p>
          <button type="button" className="btn btn-primary" onClick={() => navigate('/doctor/mensajes')}>Volver a mensajes</button>
        </div>
      </div>
    )
  }

  return <FormularioDenuncia nombre={nombreCompleto(paciente) || 'esta persona'} formulario={formulario} />
}
