
import { useEffect, useState } from 'react'
import { collection, doc, onSnapshot, query, serverTimestamp, setDoc, updateDoc, where } from 'firebase/firestore'
import { db, auth } from '@/Model/servicios/firebase/config'
import { crearUsuarioAuxiliar } from '@/Model/servicios/firebase/crearUsuarioSecundario'
import { mensajeErrorBloqueo } from '@/Model/bloqueos/bloqueos'
import { useAuth } from '@/Controller/auth/AuthContext'
import { validarContrasena } from "@/Model/compartido/utils/validacion"

const NUEVO_INICIAL = { nombre: '', email: '', telefono: '', contrasena: '' }

function mensajeCrear(err) {
  if (err?.code === 'auth/email-already-in-use') return 'Ya existe una cuenta con ese correo.'
  if (err?.code === 'auth/invalid-email') return 'El correo no es válido.'
  if (err?.code === 'auth/weak-password') return 'La contraseña es demasiado débil.'
  if (err?.code === 'permission-denied') return mensajeErrorBloqueo(err)
  return 'No se pudo crear la cuenta de administrador. Intenta de nuevo.'
}

export function useRolesController() {
  const { usuario, esSuperAdmin } = useAuth()
  const [admins, setAdmins] = useState([])
  const [cargando, setCargando] = useState(true)
  const [retirando, setRetirando] = useState(false)
  const [nuevo, setNuevo] = useState(NUEVO_INICIAL)
  const [creando, setCreando] = useState(false)
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')
  const [confirmando, setConfirmando] = useState(null)

  useEffect(() => {
    const q = query(collection(db, 'usuarios'), where('rol', '==', 'administrador'))
    return onSnapshot(q, snap => { setAdmins(snap.docs.map(d => ({ id: d.id, ...d.data() }))); setCargando(false) }, () => { setError('No se pudo cargar el equipo administrador. Revisa tu conexión y permisos.'); setCargando(false) })
  }, [])

  const haySuperAdmin = admins.some((a) => a.superadmin === true)

  async function crearAdministrador(e) {
    e.preventDefault()
    if (!esSuperAdmin || creando) return
    if (!nuevo.nombre.trim()) { setError('Escribe el nombre completo.'); return }
    setError('')
    setAviso('')
    const errorContrasena = validarContrasena(nuevo.contrasena)
    if (errorContrasena) {
      setError(errorContrasena)
      return
    }
    setCreando(true)
    try {
      // El perfil se guarda mientras la sesión auxiliar está abierta; si falla, la cuenta de acceso se anula.
      await crearUsuarioAuxiliar(nuevo.email.trim(), nuevo.contrasena, (uid) =>
        setDoc(doc(db, 'usuarios', uid), {
          email: nuevo.email.trim(),
          nombre: nuevo.nombre.trim(),
          telefono: nuevo.telefono.trim(),
          rol: 'administrador',
          estado: 'activo',
          fotoUrl: '',
          creadoPor: usuario.uid,
          fechaRegistro: serverTimestamp(),
        })
      )
      setAviso(`Se creó la cuenta de administrador de ${nuevo.nombre.trim()}. Compártele su correo y la contraseña inicial.`)
      setNuevo(NUEVO_INICIAL)
    } catch (err) {
      setError(mensajeCrear(err))
    } finally {
      setCreando(false)
    }
  }

  // Las cuentas nunca se borran de la base de datos: se congelan (se conserva su historial). No
  // se usa congelarUsuario() del servicio de bloqueos porque esa función, a propósito, rechaza
  // congelar cuentas de administrador — aquí sí hace falta, es justo lo que hace esta pantalla.
  async function quitarAdministrador(a) {
    if (!esSuperAdmin || a.superadmin === true || a.id === usuario?.uid || retirando) return
    setRetirando(true)
    setError('')
    setAviso('')
    try {
      await updateDoc(doc(db, 'usuarios', a.id), {
        estado: 'congelada',
        motivoBloqueo: 'Acceso de administrador retirado por el super admin.',
        bloqueadoEn: serverTimestamp(),
        bloqueadoPor: auth.currentUser?.uid ?? null,
        estadoPrevio: a.estado || 'activo',
      })
      setAviso(`Se quitó el acceso de administrador a ${a.nombre || a.email}.`)
    } catch (err) {
      setError(mensajeErrorBloqueo(err))
    }
    setConfirmando(null)
    setRetirando(false)
  }
  return { cargando, retirando, usuario, esSuperAdmin, admins, setAdmins, nuevo, setNuevo, creando, setCreando, error, setError, aviso, setAviso, confirmando, setConfirmando, haySuperAdmin, crearAdministrador, quitarAdministrador }
}

export { NUEVO_INICIAL, mensajeCrear }
