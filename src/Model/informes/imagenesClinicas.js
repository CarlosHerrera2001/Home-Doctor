import { subirArchivo, validarArchivo, LIMITE_FOTO_MB } from '@/Model/servicios/archivos'
import { cifrarImagen, descifrarImagen } from './utils/cifradoImagen'
import { empaquetarPixeles, desempaquetarPixeles } from './utils/contenedorImagen'
export async function subirImagenClinica(archivo, ruta) {
  const problema=validarArchivo(archivo,{solo:'imagen',maxMB:LIMITE_FOTO_MB})
  if (problema) throw new Error(problema)
  return subirArchivoClinicoCifrado(archivo,ruta)
}
// PDF e imágenes comparten el contenedor cifrado; nunca se sube el original público.
export async function subirArchivoClinicoCifrado(archivo, ruta) {
  const cifrada=await cifrarImagen(await archivo.arrayBuffer()),paquete=empaquetarPixeles(cifrada.cifrado)
  const canvas=document.createElement('canvas');canvas.width=paquete.ancho;canvas.height=paquete.alto
  const ctx=canvas.getContext('2d'),imagen=ctx.createImageData(paquete.ancho,paquete.alto);imagen.data.set(paquete.pixeles);ctx.putImageData(imagen,0,0)
  const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('No se pudo preparar la imagen cifrada.')),'image/png'))
  const fichero=new File([blob],`${crypto.randomUUID()}.png`,{type:'image/png'})
  const {url}=await subirArchivo(ruta,fichero)
  return {url,clave:cifrada.clave,iv:cifrada.iv,tipo:archivo.type || 'application/octet-stream',cifrada:true,formatoCifrado:'png-rgb-v1',longitud:paquete.longitud}
}
async function bytesDelContenedor(blob,foto) {
  const url=URL.createObjectURL(blob)
  try {
    const img=await new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(new Error('La imagen cifrada no se pudo leer.'));i.src=url})
    const canvas=document.createElement('canvas');canvas.width=img.naturalWidth;canvas.height=img.naturalHeight
    const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0)
    return desempaquetarPixeles(ctx.getImageData(0,0,canvas.width,canvas.height).data,foto.longitud)
  } finally { URL.revokeObjectURL(url) }
}
export async function urlImagenClinica(foto) {
  if (!foto.cifrada) return {url:foto.url,revocar:()=>{}}
  const respuesta=await fetch(foto.url)
  if (!respuesta.ok) throw new Error('No se pudo descargar la imagen clínica.')
  const contenido=await respuesta.blob()
  const cifrado=foto.formatoCifrado==='png-rgb-v1'?await bytesDelContenedor(contenido,foto):await contenido.arrayBuffer()
  const datos=await descifrarImagen(cifrado,foto)
  const url=URL.createObjectURL(new Blob([datos],{type:foto.tipo}))
  return {url,revocar:()=>URL.revokeObjectURL(url)}
}
