import { useLaboratorio } from './useLaboratorios'
import { laboratorioVigente } from '@/Model/laboratorios/validacion'
export function useAccesoLaboratorio(id){
  const {laboratorio,cargando}=useLaboratorio(id)
  const disponible=laboratorioVigente(laboratorio)
  return {consulta:null,cargando:!!id&&cargando,puedeMensaje:disponible,puedeLlamar:disponible,restantes:null,aviso:disponible?'Consulta informativa con el laboratorio. Los mensajes y llamadas no requieren pago de consulta.':'El laboratorio no está habilitado para recibir mensajes y llamadas en este momento.'}
}
