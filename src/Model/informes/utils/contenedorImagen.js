// El contenedor es un PNG de ruido: cada canal RGB conserva un byte cifrado.
export function empaquetarPixeles(buffer) {
  const datos=new Uint8Array(buffer), ancho=Math.min(1024,Math.ceil(Math.sqrt(datos.length/3))), alto=Math.ceil(datos.length/(ancho*3))
  const pixeles=new Uint8ClampedArray(ancho*alto*4)
  for(let i=0,j=0;i<pixeles.length;i+=4,j+=3) { pixeles[i]=datos[j]||0;pixeles[i+1]=datos[j+1]||0;pixeles[i+2]=datos[j+2]||0;pixeles[i+3]=255 }
  return {ancho,alto,pixeles,longitud:datos.length}
}
export function desempaquetarPixeles(pixeles,longitud) {
  const datos=new Uint8Array(longitud)
  for(let i=0,j=0;j<longitud;i+=4,j+=3) {datos[j]=pixeles[i];if(j+1<longitud)datos[j+1]=pixeles[i+1];if(j+2<longitud)datos[j+2]=pixeles[i+2]}
  return datos
}
