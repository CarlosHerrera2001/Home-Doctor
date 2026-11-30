
import { useEffect, useState } from "react"

function reintentarReproduccion(contenedor) {
  contenedor?.querySelectorAll('video').forEach((v) => v.play().catch(() => {}))
}

export function useLlamadaPanelController({ localStream }) {
  const [micActivo, setMicActivo] = useState(true)
  const [camActiva, setCamActiva] = useState(true)

  useEffect(() => {
    localStream?.getAudioTracks().forEach((t) => { t.enabled = micActivo })
  }, [micActivo, localStream])

  useEffect(() => {
    localStream?.getVideoTracks().forEach((t) => { t.enabled = camActiva })
  }, [camActiva, localStream])
  return { micActivo, setMicActivo, camActiva, setCamActiva }
}

export { reintentarReproduccion }
