import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/Controller/auth/AuthContext'
import { useInformes } from '@/Controller/informes/useInformes'
import { formatearFecha } from '@/Model/compartido/utils/fechas'
import { filtrarInformes } from '@/Model/informes/utils/informes'
import { descargarInformePdf, descargarInformesPdf } from '@/Model/informes/utils/informesPdf'

export function useInformesController() {
  const { usuario } = useAuth()
  const navigate = useNavigate()
  const { informes, cargando, error } = useInformes(usuario?.uid)

  const [nombre, setNombre] = useState('')
  const [desde, setDesde] = useState('')
  const [hasta, setHasta] = useState('')
  const [descargando, setDescargando] = useState('')
  const [errorPdf, setErrorPdf] = useState('')

  const rangoInvalido = Boolean(desde && hasta && desde > hasta)
  const visibles = useMemo(() => filtrarInformes(informes, { nombre, desde, hasta: rangoInvalido ? '' : hasta }), [informes, nombre, desde, hasta, rangoInvalido])
  const hayFiltros = Boolean(nombre || desde || hasta)

  function limpiar() {
    setNombre('')
    setDesde('')
    setHasta('')
  }

  async function descargarUno(informe) {
    setDescargando(informe.id)
    setErrorPdf('')
    try {
      await descargarInformePdf(informe)
    } catch {
      setErrorPdf('No se pudo generar el PDF. Intenta de nuevo.')
    } finally {
      setDescargando('')
    }
  }

  async function descargarTodos() {
    setDescargando('todos')
    setErrorPdf('')
    try {
      const partes = []
      if (nombre) partes.push(`paciente "${nombre}"`)
      if (desde) partes.push(`desde ${formatearFecha(`${desde}T12:00:00`)}`)
      if (hasta && !rangoInvalido) partes.push(`hasta ${formatearFecha(`${hasta}T12:00:00`)}`)
      await descargarInformesPdf(visibles, { doctorNombre: informes[0]?.doctorNombre, filtros: partes.join(', ') })
    } catch {
      setErrorPdf('No se pudo generar el PDF. Intenta de nuevo.')
    } finally {
      setDescargando('')
    }
  }
  return { usuario, navigate, informes, cargando, error, nombre, setNombre, desde, setDesde, hasta, setHasta, descargando, setDescargando, errorPdf, setErrorPdf, rangoInvalido, visibles, hayFiltros, limpiar, descargarUno, descargarTodos }
}
