import logoMapache from '@/View/css/imagenes/marca/logo-home-doctor.png'

export default function Logo({ size = 42 }) {
  return (
    <img src={logoMapache} alt="" aria-hidden="true" width={size} height={size}
      style={{ display: 'block', flexShrink: 0, objectFit: 'contain' }} />
  )
}
