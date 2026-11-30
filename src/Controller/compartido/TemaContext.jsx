import { createContext, useContext, useEffect, useState } from 'react'
import { CLAVE_TEMA, guardarTema, leerTema } from '@/Model/compartido/utils/tema'

const TemaContext = createContext(null)
export function TemaProvider({ children }) {
  const [tema, setTema] = useState(() => {
    try { return leerTema(window.localStorage) } catch { return 'claro' }
  })
  useEffect(() => {
    document.documentElement.dataset.tema = tema
    document.documentElement.style.colorScheme = tema === 'oscuro' ? 'dark' : 'light'
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', tema === 'oscuro' ? '#080808' : '#922d3b')
    try { guardarTema(window.localStorage, tema) } catch { /* Storage deshabilitado. */ }
  }, [tema])
  useEffect(() => {
    function sincronizar(evento) {
      if (evento.key === CLAVE_TEMA || evento.key === null) {
        try { setTema(leerTema(window.localStorage)) } catch { /* Conserva la selección actual. */ }
      }
    }
    window.addEventListener('storage', sincronizar)
    return () => window.removeEventListener('storage', sincronizar)
  }, [])
  return <TemaContext.Provider value={{ tema, alternarTema: () => setTema(t => t === 'claro' ? 'oscuro' : 'claro') }}>{children}</TemaContext.Provider>
}
export function useTema() { return useContext(TemaContext) }
