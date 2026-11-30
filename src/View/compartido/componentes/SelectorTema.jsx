import { useTema } from '@/Controller/compartido/TemaContext.jsx'

export default function SelectorTema({ flotante = false }) {
  const { tema, alternarTema } = useTema()
  const oscuro = tema === 'oscuro'
  return (
    <button type="button" className={`selector-tema${flotante ? ' selector-tema-flotante' : ''}`}
      onClick={alternarTema} aria-label={oscuro ? 'Activar modo claro' : 'Activar modo oscuro'}
      aria-pressed={oscuro} title={oscuro ? 'Activar modo claro' : 'Activar modo oscuro'}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
        {oscuro ? <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" /></> : <path d="M20.5 14A8.5 8.5 0 0 1 10 3.5 8.5 8.5 0 1 0 20.5 14Z" />}
      </svg>
      <span>{oscuro ? 'Modo claro' : 'Modo oscuro'}</span>
    </button>
  )
}
