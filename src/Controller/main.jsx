import { TemaProvider } from '@/Controller/compartido/TemaContext.jsx'
import SelectorTema from '@/View/compartido/componentes/SelectorTema.jsx'
import AvisoServicio from '@/View/compartido/componentes/AvisoServicio.jsx'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@/View/css/globales/tokens.css'
import '@/View/css/globales/components.css'
import '@/View/css/globales/refinements.css'
import '@/View/css/globales/design.css'
import { AuthProvider } from '@/Controller/auth/AuthContext.jsx'
import { FavoritosProvider } from '@/Controller/profesionales/FavoritosContext.jsx'
import AppRouter from '@/Controller/AppRouter.jsx'
import '@/View/css/globales/paleta.css'
import '@/View/css/globales/tema.css'
import '@/View/css/globales/oscuro.css'
import '@/View/css/globales/tarjetas.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <TemaProvider>
      <AuthProvider>
        <FavoritosProvider>
          <AppRouter />
        </FavoritosProvider>
      </AuthProvider>
      <SelectorTema flotante />
      <AvisoServicio />
    </TemaProvider>
  </StrictMode>,
)
