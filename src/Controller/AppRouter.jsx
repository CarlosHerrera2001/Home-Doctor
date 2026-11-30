import InformesLaboratorio from '@/View/laboratorios/paginas/InformesLaboratorio'
import InformeLaboratorioForm from '@/View/laboratorios/paginas/InformeLaboratorioForm'
import ReferenciasLaboratorio from '@/View/laboratorios/paginas/ReferenciasLaboratorio'
import DirectorioLaboratorios from '@/View/laboratorios/paginas/DirectorioLaboratorios'
import PerfilLaboratorio from '@/View/laboratorios/paginas/PerfilLaboratorio'
import FormularioLaboratorio, { EditarLaboratorio } from '@/View/laboratorios/paginas/FormularioLaboratorio'
import LaboratorioLayout from '@/View/layouts/LaboratorioLayout'
import SuscripcionLaboratorio from '@/View/laboratorios/paginas/SuscripcionLaboratorio'
import PagosLaboratorios from '@/View/laboratorios/paginas/PagosLaboratorios'
import Beneficios from '@/View/admin/paginas/Beneficios'
import PaginaMensajes from '@/View/chat/componentes/PaginaMensajes'
import ContactoLaboratorio from '@/View/laboratorios/paginas/ContactoLaboratorio'
import Comunicados from '@/View/admin/paginas/Comunicados.jsx'
import RecetaForm from '@/View/informes/paginas/RecetaForm.jsx'
import DocumentosPaciente from '@/View/informes/paginas/DocumentosPaciente.jsx'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from '@/Controller/auth/AuthContext'
import InicioPublico from '@/View/landing/paginas/InicioPublico.jsx'
import Acceso from '@/View/auth/paginas/Acceso.jsx'
import Registro from '@/View/auth/paginas/Registro.jsx'
import RegistroPaciente from '@/View/auth/paginas/RegistroPaciente.jsx'
import RegistroProfesional from '@/View/auth/paginas/RegistroProfesional.jsx'

import PacienteLayout from '@/View/layouts/PacienteLayout.jsx'
import Inicio from '@/View/profesionales/paginas/Inicio.jsx'
import Buscar from '@/View/profesionales/paginas/Buscar.jsx'
import PerfilDoctor from '@/View/profesionales/paginas/PerfilDoctor.jsx'
import Favoritos from '@/View/profesionales/paginas/Favoritos.jsx'
import MensajesPaciente from '@/View/chat/paginas/paciente/Mensajes.jsx'
import MiPerfil from '@/View/perfil/paginas/paciente/MiPerfil.jsx'
import ConfiguracionPaciente from '@/View/perfil/paginas/paciente/Configuracion.jsx'
import DenunciaPaciente from '@/View/denuncias/paginas/paciente/Denuncia.jsx'
import SolicitarConsulta from '@/View/consultas/paginas/paciente/SolicitarConsulta.jsx'
import Consulta from '@/View/consultas/paginas/paciente/Consulta.jsx'
import MisConsultasPaciente from '@/View/consultas/paginas/paciente/MisConsultas.jsx'

import DoctorLayout from '@/View/layouts/DoctorLayout.jsx'
import Panel from '@/View/profesionales/paginas/Panel.jsx'
import MensajesDoctor from '@/View/chat/paginas/doctor/Mensajes.jsx'
import PerfilPaciente from '@/View/pacientes/paginas/PerfilPaciente.jsx'
import Informes from '@/View/informes/paginas/Informes.jsx'
import InformeForm from '@/View/informes/paginas/InformeForm.jsx'
import InformeDetalle from '@/View/informes/paginas/InformeDetalle.jsx'
import ConfiguracionDoctor from '@/View/perfil/paginas/doctor/Configuracion.jsx'
import DenunciaDoctor from '@/View/denuncias/paginas/doctor/Denuncia.jsx'
import MisConsultasDoctor from '@/View/consultas/paginas/doctor/MisConsultas.jsx'
import ConsultaDetalleDoctor from '@/View/consultas/paginas/doctor/ConsultaDetalle.jsx'
import AgendaDoctor from '@/View/consultas/paginas/doctor/Agenda.jsx'
import SuscripcionDoctor from '@/View/consultas/paginas/doctor/Suscripcion.jsx'
import ValidacionPagosDoctor from '@/View/consultas/paginas/doctor/ValidacionPagos.jsx'

import AdminLayout from '@/View/layouts/AdminLayout.jsx'
import InicioEstadisticas from '@/View/admin/paginas/InicioEstadisticas.jsx'
import Solicitudes from '@/View/admin/paginas/Solicitudes.jsx'
import Categorias from '@/View/admin/paginas/Categorias.jsx'
import NuevaCategoria from '@/View/admin/paginas/NuevaCategoria.jsx'
import Doctores from '@/View/admin/paginas/Doctores.jsx'
import Usuarios from '@/View/admin/paginas/Usuarios.jsx'
import Denuncias from '@/View/denuncias/paginas/admin/Denuncias.jsx'
import ComentariosDenunciados from '@/View/denuncias/paginas/admin/ComentariosDenunciados.jsx'
import Roles from '@/View/admin/paginas/Roles.jsx'
import ConfiguracionAdmin from '@/View/perfil/paginas/admin/Configuracion.jsx'
import ValidacionPagos from '@/View/consultas/paginas/admin/ValidacionPagos.jsx'
import ValidacionSuscripciones from '@/View/consultas/paginas/admin/ValidacionSuscripciones.jsx'

function RutaProtegida({ rolPermitido, children }) {
  const { usuario, rol, cargando } = useAuth()

  if (cargando) return null
  if (!usuario) return <Navigate to="/acceso" replace />
  if (rol !== rolPermitido) return <Navigate to="/acceso" replace />

  return children
}

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<InicioPublico />} />
        <Route path="/acceso" element={<Acceso />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/registro/paciente" element={<RegistroPaciente />} />
        <Route path="/registro/profesional" element={<RegistroProfesional />} />
        <Route path="/registro/laboratorio" element={<FormularioLaboratorio registrar />} />

        <Route
          path="/paciente"
          element={
            <RutaProtegida rolPermitido="paciente">
              <PacienteLayout />
            </RutaProtegida>
          }
        >
          <Route index element={<Navigate to="inicio" replace />} />
          <Route path="inicio" element={<Inicio />} />
          <Route path="buscar" element={<Buscar />} />
          <Route path="laboratorios" element={<DirectorioLaboratorios />} />
          <Route path="laboratorios/:id" element={<PerfilLaboratorio />} />
          <Route path="doctor/:id" element={<PerfilDoctor />} />
          <Route path="favoritos" element={<Favoritos />} />
          <Route path="mensajes" element={<MensajesPaciente />} />
          <Route path="mensajes/:id" element={<MensajesPaciente />} />
          <Route path="perfil" element={<MiPerfil />} />
          <Route path="informes" element={<DocumentosPaciente />} />
          <Route path="laboratorio-informes" element={<InformesLaboratorio paciente />} />
          <Route path="informes/:id" element={<InformeDetalle />} />
          <Route path="recetas" element={<DocumentosPaciente recetas />} />
          <Route path="configuracion" element={<ConfiguracionPaciente />} />
          <Route path="denuncia/:id" element={<DenunciaPaciente />} />
          <Route path="solicitar/:id" element={<SolicitarConsulta />} />
          <Route path="consultas" element={<MisConsultasPaciente />} />
          <Route path="consultas/:id" element={<Consulta />} />
        </Route>

        <Route
          path="/doctor"
          element={
            <RutaProtegida rolPermitido="profesional">
              <DoctorLayout />
            </RutaProtegida>
          }
        >
          <Route index element={<Navigate to="panel" replace />} />
          <Route path="panel" element={<Panel />} />
          <Route path="inicio" element={<Inicio />} />
          <Route path="buscar" element={<Buscar />} />
          <Route path="laboratorios" element={<DirectorioLaboratorios />} />
          <Route path="laboratorios/:id" element={<PerfilLaboratorio />} />
          <Route path="favoritos" element={<Favoritos />} />
          <Route path="especialista/:id" element={<PerfilDoctor />} />
          <Route path="mensajes" element={<MensajesDoctor />} />
          <Route path="mensajes/:id" element={<MensajesDoctor />} />
          <Route path="paciente/:id" element={<PerfilPaciente />} />
          <Route path="informes" element={<Informes />} />
          <Route path="recetas" element={<DocumentosPaciente recetas comoAutor />} />
          <Route path="recetas/nueva" element={<RecetaForm />} />
          <Route path="recetas/:id/editar" element={<RecetaForm />} />
          <Route path="informes/nuevo" element={<InformeForm />} />
          <Route path="informes/:id" element={<InformeDetalle />} />
          <Route path="informes/:id/editar" element={<InformeForm />} />
          <Route path="configuracion" element={<ConfiguracionDoctor />} />
          <Route path="denuncia/:id" element={<DenunciaDoctor />} />
          <Route path="agenda" element={<AgendaDoctor />} />
          <Route path="consultas" element={<MisConsultasDoctor />} />
          <Route path="consultas/:id" element={<ConsultaDetalleDoctor />} />
          <Route path="suscripcion" element={<SuscripcionDoctor />} />
          <Route path="validacion-pagos" element={<ValidacionPagosDoctor />} />
          {/* El doctor también puede ser paciente de otro doctor (ver useRutas.js): mismas
              pantallas que usa el paciente, en una ruta aparte de su propia "Mis consultas". */}
          <Route path="solicitar/:id" element={<SolicitarConsulta />} />
          <Route path="mis-citas" element={<MisConsultasPaciente />} />
          <Route path="mis-citas/:id" element={<Consulta />} />
        </Route>

        <Route
          path="/admin"
          element={
            <RutaProtegida rolPermitido="administrador">
              <AdminLayout />
            </RutaProtegida>
          }
        >
          <Route index element={<Navigate to="inicio" replace />} />
          <Route path="inicio" element={<InicioEstadisticas />} />
          <Route path="dashboard" element={<Navigate to="/admin/inicio" replace />} />
          <Route path="solicitudes" element={<Solicitudes />} />
          <Route path="categorias" element={<Categorias />} />
          <Route path="categorias/nueva" element={<NuevaCategoria />} />
          <Route path="doctores" element={<Doctores />} />
          <Route path="usuarios" element={<Usuarios />} />
          <Route path="denuncias" element={<Denuncias />} />
          <Route path="comentarios-denunciados" element={<ComentariosDenunciados />} />
          <Route path="roles" element={<Roles />} />
          <Route path="comunicados" element={<Comunicados />} />
          <Route path="laboratorios" element={<DirectorioLaboratorios admin />} />
          <Route path="laboratorios/pagos" element={<PagosLaboratorios />} />
          <Route path="laboratorios/:id" element={<PerfilLaboratorio />} />
          <Route path="beneficios" element={<Beneficios />} />
          <Route path="pagos" element={<ValidacionPagos />} />
          <Route path="suscripciones" element={<ValidacionSuscripciones />} />
          <Route path="configuracion" element={<ConfiguracionAdmin />} />
        </Route>

        <Route path="/laboratorio" element={<RutaProtegida rolPermitido="laboratorio"><LaboratorioLayout /></RutaProtegida>}>
          <Route index element={<Navigate to="perfil" replace />} />
          <Route path="perfil" element={<PerfilLaboratorio propio />} />
          <Route path="editar" element={<EditarLaboratorio />} />
          <Route path="informes" element={<InformesLaboratorio />} />
          <Route path="informes/nuevo" element={<InformeLaboratorioForm />} />
          <Route path="informes/:id/editar" element={<InformeLaboratorioForm />} />
          <Route path="referencias" element={<ReferenciasLaboratorio />} />
          <Route path="suscripcion" element={<SuscripcionLaboratorio />} />
          <Route path="mensajes" element={<PaginaMensajes rol="laboratorio" />} />
          <Route path="mensajes/:id" element={<PaginaMensajes rol="laboratorio" />} />
          <Route path="contacto/:id" element={<ContactoLaboratorio />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
