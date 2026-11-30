import { useSelectorBuscable } from '@/Controller/compartido/useSelectorBuscable.js'
import { useRef } from 'react'
import '@/View/css/compartido/componentes/SelectorBuscable.css'

export default function SelectorBuscable({ opciones, valor, onChange, etiqueta = 'Especialidad', deshabilitado = false, permitirTexto = false, requerido = false, placeholder = 'Escribe para buscar…' }) {
  const c = useSelectorBuscable({ opciones, onChange, permitirTexto })
  const inputRef = useRef(null)
  const seleccion = opciones.find(o => o.valor === valor)
  return (
    <div className="selector-buscable" onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) c.cerrar() }}>
      <label htmlFor={c.id}>{etiqueta}</label>
      <div className="selector-buscable-campo">
        <input ref={inputRef} id={c.id} type="text" required={requerido} maxLength={permitirTexto ? 120 : undefined} role="combobox" autoComplete="off" disabled={deshabilitado}
          aria-autocomplete="list" aria-expanded={c.abierto} aria-controls={`${c.id}-lista`}
          aria-activedescendant={c.abierto && c.coincidencias[c.indice] ? `${c.id}-opcion-${c.indice}` : undefined}
          placeholder={placeholder}
          value={c.abierto ? c.consulta : seleccion?.etiqueta ?? (permitirTexto ? valor : '')}
          onFocus={() => c.setAbierto(true)} onChange={e => c.escribir(e.target.value)} onKeyDown={c.teclado} />
        {valor && <button type="button" className="selector-buscable-borrar" aria-label={`Limpiar ${etiqueta.toLowerCase()}`} disabled={deshabilitado}
          onClick={() => { onChange(''); c.cerrar() }}>×</button>}
        <button type="button" className="selector-buscable-abrir" aria-label={`Desplegar ${etiqueta.toLowerCase()}`} aria-expanded={c.abierto} disabled={deshabilitado}
          onMouseDown={e => e.preventDefault()} onClick={() => { if (c.abierto) c.cerrar(); else { inputRef.current?.focus(); c.setAbierto(true) } }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m5 9 7 7 7-7" /></svg>
        </button>
      </div>
      {c.abierto && !deshabilitado && <div className="selector-buscable-desplegable">
        <ul id={`${c.id}-lista`} role="listbox" aria-label={etiqueta}>
          {c.coincidencias.map((o, i) => <li key={o.valor} id={`${c.id}-opcion-${i}`} role="option"
            aria-selected={o.valor === valor} className={i === c.indice ? 'enfocado' : ''}
            ref={element => { if (i === c.indice && element) element.scrollIntoView({ block: 'nearest' }) }}
            onMouseDown={e => e.preventDefault()} onClick={() => c.elegir(o)} onMouseEnter={() => c.setIndice(i)}>
            <span>{o.etiqueta}</span>{o.total != null && <span className="selector-buscable-total">{o.total}</span>}
          </li>)}
        </ul>
        {c.coincidencias.length === 0 && <p role="status">{permitirTexto ? 'Puedes conservar el nombre escrito como un análisis propio.' : 'No hay coincidencias. Prueba con otro nombre.'}</p>}
      </div>}
    </div>
  )
}
