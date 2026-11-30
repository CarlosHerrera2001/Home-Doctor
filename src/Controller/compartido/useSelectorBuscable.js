import { useId, useState } from 'react'
import { coincideTexto } from '@/Model/compartido/utils/texto'

export function useSelectorBuscable({ opciones, onChange, permitirTexto = false }) {
  const id = useId()
  const [abierto, setAbierto] = useState(false)
  const [consulta, setConsulta] = useState('')
  const [indice, setIndice] = useState(0)
  const coincidencias = opciones.filter(o => coincideTexto(o.busqueda ?? o.etiqueta, consulta.trim()))
  function cerrar() { setAbierto(false); setConsulta(''); setIndice(0) }
  function elegir(opcion) { if (opcion) { onChange(opcion.valor); cerrar() } }
  function escribir(texto) { if (permitirTexto) onChange(texto); setConsulta(texto); setIndice(0); setAbierto(true) }
  function teclado(e) {
    if (e.key === 'Escape') { e.preventDefault(); cerrar(); return }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      setAbierto(true)
      const paso = e.key === 'ArrowDown' ? 1 : -1
      setIndice(i => abierto ? Math.max(0, Math.min(coincidencias.length - 1, i + paso)) : 0)
    }
    if (e.key === 'Enter' && abierto) { e.preventDefault(); elegir(coincidencias[indice]) }
  }
  return { id, abierto, setAbierto, consulta, coincidencias, indice, setIndice, escribir, elegir, cerrar, teclado }
}
