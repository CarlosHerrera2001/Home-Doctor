const base64 = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes)))
const bytes = valor => Uint8Array.from(atob(valor), c => c.charCodeAt(0))
export async function cifrarImagen(buffer) {
  const clave = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt','decrypt'])
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const cifrado = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, clave, buffer)
  return { cifrado, clave: base64(await crypto.subtle.exportKey('raw', clave)), iv: base64(iv) }
}
export async function descifrarImagen(buffer, foto) {
  const clave = await crypto.subtle.importKey('raw', bytes(foto.clave), 'AES-GCM', false, ['decrypt'])
  return crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(foto.iv) }, clave, buffer)
}
