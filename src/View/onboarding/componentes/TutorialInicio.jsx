import { useTutorialInicioController, PASOS_POR_ROL } from "@/Controller/onboarding/components/TutorialInicioController.js"

import Icono from '@/View/compartido/componentes/Icono.jsx'

// Mini-tutorial que se ve una sola vez, la primera vez que la persona entra (solo paciente y
// doctor; el admin no lo necesita). Avanza paso a paso con "Siguiente"; se puede omitir en
// cualquier momento. Una vez cerrado (por "Omitir" o "Comenzar" en el último paso) no vuelve a
// aparecer en ese navegador.
export default function TutorialInicio() {
  const { rol, visible, paso, setPaso, cerrar } = useTutorialInicioController()

  if (!visible || rol === 'administrador') return null

  const pasos = PASOS_POR_ROL[rol] ?? PASOS_POR_ROL.paciente
  const actual = pasos[paso]
  const esUltimo = paso === pasos.length - 1

  return (
    <div className="modal-fondo" onClick={cerrar}>
      <div className="modal-tarjeta" style={{ maxWidth: 420, textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
        <div className="tutorial-icon"><Icono nombre={actual.icono} size={30} /></div>
        <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', color: 'var(--admin-accent-dark)' }}>
          Guía de inicio rápido · Paso {paso + 1} de {pasos.length}
        </div>
        <div className="modal-titulo" style={{ marginTop: 2 }}>{actual.titulo}</div>
        <div className="modal-sub" style={{ marginTop: 6 }}>{actual.texto}</div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginTop: 16 }}>
          {pasos.map((p, i) => (
            <span
              key={p.titulo}
              style={{
                width: i === paso ? 18 : 7, height: 7, borderRadius: 4,
                background: i === paso ? 'var(--admin-accent)' : 'var(--admin-accent-soft)',
                transition: 'width .2s',
              }}
            />
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginTop: 18 }}>
          <button type="button" className="btn btn-outline" onClick={cerrar}>Omitir</button>
          {esUltimo ? (
            <button type="button" className="btn btn-primary" style={{ background: 'var(--admin-accent)' }} onClick={cerrar}>Comenzar</button>
          ) : (
            <button type="button" className="btn btn-primary" style={{ background: 'var(--admin-accent)' }} onClick={() => setPaso((p) => p + 1)}>Siguiente</button>
          )}
        </div>
      </div>
    </div>
  )
}
