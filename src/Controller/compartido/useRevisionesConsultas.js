import { useEffect } from 'react'
import { revisarFinalizacionAutomatica, revisarRecordatorioConsulta, revisarVencimientoPago } from '@/Model/consultas/consultas'
export function useRevisionesConsultas(usuario, estado) {
  useEffect(() => {
    if (!usuario || estado !== 'activo') return
    for (const revisar of [revisarRecordatorioConsulta, revisarVencimientoPago, revisarFinalizacionAutomatica]) revisar(usuario.uid).catch(() => {})
  }, [usuario, estado])
}
