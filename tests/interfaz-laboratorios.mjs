import assert from 'node:assert/strict'
import { createServer } from 'vite'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
const server=await createServer({server:{middlewareMode:true},appType:'custom'})
try {
  const {AuthProvider}=await server.ssrLoadModule('/src/Controller/auth/AuthContext.jsx')
  for(const [ruta,esperados] of [
    ['/src/View/laboratorios/paginas/FormularioLaboratorio.jsx',['Registra tu laboratorio','Nombre del laboratorio','Año de fundación','Tipo de análisis','Precio (Bs)','Aumentar redes','Crear cuenta de laboratorio']],
    ['/src/View/laboratorios/paginas/InformeLaboratorioForm.jsx',['Nuevo informe de laboratorio','Datos del paciente','Profesional responsable','Prueba realizada','Unidad de medida','Observaciones generales','Emitir informe']],
    ['/src/View/laboratorios/paginas/ReferenciasLaboratorio.jsx',['Intervalos de referencia','Fuente y versión del intervalo','Guardar intervalo']],
    ['/src/View/laboratorios/paginas/InformesLaboratorio.jsx',['Informes de laboratorio','Crear informe']],
    ['/src/View/auth/paginas/Registro.jsx',['Soy paciente','Soy profesional de la salud','Soy un laboratorio']],
    ['/src/View/laboratorios/paginas/DirectorioLaboratorios.jsx',['laboratorio de confianza','Elegir laboratorio','Elegir análisis','Buscar por distancia','Usar mi ubicación']],
    ['/src/View/admin/paginas/Beneficios.jsx',['Regalar meses gratis','Motivo del reconocimiento','Historial de meses regalados']],
  ]) {
    const {default:Pagina}=await server.ssrLoadModule(ruta)
    const html=renderToStaticMarkup(React.createElement(MemoryRouter,null,React.createElement(AuthProvider,null,React.createElement(Pagina,ruta.includes('FormularioLaboratorio')?{registrar:true}:{}))))
    if(ruta.includes('FormularioLaboratorio')) { assert(html.includes('role="combobox"')); assert(html.includes('357')); assert(html.includes('Si falta un estudio')) }
    for(const texto of esperados)assert(html.includes(texto),`${ruta}: falta ${texto}`)
    console.log(`OK interfaz: ${ruta}`)
  }
} finally { await server.close() }
