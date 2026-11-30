import { Star } from 'lucide-react'
import { useCalificacionLaboratorio } from '@/Controller/laboratorios/CalificacionLaboratorioController'
import Estrellas from '@/View/compartido/componentes/Estrellas'
export default function CalificacionLaboratorio({laboratorio}){
  const c=useCalificacionLaboratorio(laboratorio.id),total=laboratorio.totalCalificaciones||0
  return <section className="lab-calificacion"><div><h2>Calificación del laboratorio</h2><Estrellas valor={total?(laboratorio.sumaCalificaciones||0)/total:0} total={total}/></div>{c.permitido&&<div><p>{c.nota?'Tu calificación. Puedes actualizarla:':'¿Cómo calificas este laboratorio?'}</p><div className="lab-votar" role="group" aria-label="Califica de 1 a 5 estrellas">{[1,2,3,4,5].map(n=><button type="button" key={n} aria-label={`${n} ${n===1?'estrella':'estrellas'}`} aria-pressed={n===c.nota} disabled={c.guardando} onClick={()=>c.calificar(n)}><Star size={28} fill={n<=c.nota?'currentColor':'none'}/></button>)}</div><small>Solo estrellas, sin comentarios.</small></div>}{c.aviso&&<p role="status">{c.aviso}</p>}</section>
}
