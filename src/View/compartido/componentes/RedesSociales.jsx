export default function RedesSociales({valor=[],onChange,deshabilitado=false}) {
  return <fieldset disabled={deshabilitado} className="redes-editor"><legend>Redes sociales (opcional)</legend>{valor.map((red,i)=><div key={i} className="redes-fila"><label>Enlace {i+1}<input type="url" value={red} placeholder="https://instagram.com/tu_perfil" onChange={e=>onChange(valor.map((v,j)=>j===i?e.target.value:v))}/></label><button type="button" className="mini-btn" aria-label={`Quitar red social ${i+1}`} onClick={()=>onChange(valor.filter((_,j)=>j!==i))}>Quitar</button></div>)}<button type="button" className="mini-btn" disabled={valor.length>=10} onClick={()=>onChange([...valor,''])}>+ Aumentar redes</button></fieldset>
}
export function EnlacesRedes({redes=[]}) {
  return <div className="lab-redes">{redes.map((red,i)=>{try{const url=new URL(red);return ['https:','http:'].includes(url.protocol)?<a key={red+i} href={url.href} target="_blank" rel="noopener noreferrer">{url.hostname.replace(/^www\./,'')}</a>:null}catch{return null}})}</div>
}
