import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

export default function VentanaModal({ cerrar, children, etiqueta = 'Editar catálogo' }) {
  const panel = useRef(null)
  const cerrarActual = useRef(cerrar)
  useEffect(() => { cerrarActual.current = cerrar }, [cerrar])
  useEffect(() => {
    const anterior = document.activeElement
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const campos = () => [...panel.current.querySelectorAll('button:not(:disabled), input, select, textarea, [tabindex="0"]')]
    campos()[0]?.focus()
    function teclado(e) {
      if (e.key === 'Escape') cerrarActual.current()
      if (e.key !== 'Tab') return
      const lista = campos()
      if (!lista.length) { e.preventDefault(); return }
      const primero = lista[0], ultimo = lista.at(-1)
      if (e.shiftKey && document.activeElement === primero) { e.preventDefault(); ultimo.focus() }
      else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primero.focus() }
    }
    document.addEventListener('keydown', teclado)
    return () => {
      document.body.style.overflow = overflow
      document.removeEventListener('keydown', teclado)
      anterior?.focus()
    }
  }, [])
  return createPortal(<div className="modal-fondo" style={{ position: 'fixed', inset: 0, zIndex: 10000, overflowY: 'auto' }} onClick={() => cerrarActual.current()}>
    <div ref={panel} role="dialog" aria-modal="true" aria-label={etiqueta} style={{ width: 'min(100%, 480px)', maxHeight: 'calc(100dvh - 40px)', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>{children}</div>
  </div>, document.body)
}
