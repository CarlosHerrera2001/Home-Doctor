import { useMemo, useState } from 'react'

import { obtenerDocumentosEtiquetados } from '@/Model/profesionales/utils/documentosDoctor'
import { descargarCurriculumDoctor } from '@/Model/profesionales/utils/curriculumDoctorPdf'

export function useFotosDoctorAdminController({ doctor }) {
  const [visor, setVisor] = useState(null)
  const [generando, setGenerando] = useState(false)
  const [aviso, setAviso] = useState('')

  const fotos = useMemo(() => {
    const lista = []
    if (doctor?.fotoUrl) lista.push({ url: doctor.fotoUrl, etiqueta: 'Foto de perfil' })
    return [...lista, ...obtenerDocumentosEtiquetados(doctor?.profesional)]
  }, [doctor])

  async function descargarPdf() {
    setAviso('')
    setGenerando(true)
    try {
      const { omitidas } = await descargarCurriculumDoctor(doctor)
      if (omitidas.length > 0) {
        setAviso(
          `El PDF se descargó, pero estas fotos no se pudieron incrustar: ${omitidas.join(', ')}. ` +
          'En el PDF quedaron como enlaces. Para incrustarlas hay que configurar CORS en Firebase Storage (ver README).'
        )
      }
    } catch {
      setAviso('No se pudo generar el PDF. Intenta de nuevo.')
    } finally {
      setGenerando(false)
    }
  }
  return { visor, setVisor, generando, setGenerando, aviso, setAviso, fotos, descargarPdf }
}
