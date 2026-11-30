import FormularioDenuncia from '@/View/denuncias/componentes/FormularioDenuncia.jsx'
import { useDenunciaController } from '@/Controller/denuncias/paciente/DenunciaController.js'

export default function Denuncia() {
  let { navigate, doctor, cargandoDoctor, formulario } = useDenunciaController()
  const { enviado } = formulario

  // Los contactos del chat de ejemplo no son cuentas reales: una denuncia contra ellos no se podría resolver.
  if (!cargandoDoctor && !doctor) {
    return (
      <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: 440, background: 'var(--em-bg-ffffff)', borderRadius: 8, padding: 28, textAlign: 'center' }} data-testid="denuncia-no-real">
          <div className="modal-titulo">No se puede denunciar a este contacto</div>
          <p className="web-sub">
            Es un contacto de ejemplo del chat, no una cuenta real. Para denunciar a un profesional, entra a su
            perfil desde Buscar y usa «Denunciar».
          </p>
          <button type="button" className="btn btn-primary" onClick={() => navigate('/paciente/buscar')}>Ir a Buscar</button>
        </div>
      </div>
    )
  }

  if (enviado) {
    return (
      <div className="web-modal-fondo" style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: 420, background: 'var(--em-bg-ffffff)', borderRadius: 8, padding: 28, textAlign: 'center' }}>
          <div className="web-h1">Denuncia enviada</div>
          <p className="web-sub">El equipo de Home Doctor la revisará a la brevedad.</p>
          <button type="button" className="btn btn-primary" onClick={() => navigate('/paciente/mensajes')}>Volver a mensajes</button>
        </div>
      </div>
    )
  }

  return <FormularioDenuncia nombre={doctor?.nombre ?? 'este profesional'} formulario={formulario} />
}
