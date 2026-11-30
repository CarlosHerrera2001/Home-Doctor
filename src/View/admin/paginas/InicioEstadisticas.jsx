import ResumenMembresias from '@/View/admin/componentes/ResumenMembresias.jsx'
import { useInicioEstadisticasController, agruparPorEspecialidad } from "@/Controller/admin/InicioEstadisticasController.js"
import ValorAnimado from '@/View/compartido/componentes/ValorAnimado.jsx'
import '@/View/css/globales/estadisticas.css'
import Icono from '@/View/compartido/componentes/Icono.jsx'
import { useMemo } from "react"

import {
  Stethoscope, Users, ClipboardList, ShieldAlert, Ban, CreditCard, Hourglass,
  BarChart3, TrendingUp, Monitor, Star, Tags, Wallet,
} from '@/View/compartido/componentes/Icons.jsx'

import ListaBloqueos from '@/View/bloqueos/componentes/ListaBloqueos.jsx'
import GraficaBarras from '@/View/compartido/componentes/GraficaBarras.jsx'

// Trae toda la colección de una vez (son pocas filas para una app de curso) y la agrupa en el
// navegador — más simple que mantener contadores aparte en Firestore.

// Cuántas consultas tiene cada doctor, qué modalidad se usa más, qué especialidades se piden más y
// cuánto se ha ingresado por cada una (lo que pide HU-36: "especialidades más solicitadas" e
// "ingresos registrados"). Son pocas filas para una app de curso, se agrupa todo en el navegador.

// Cuántas calificaciones de cada cantidad de estrellas (1 a 5) se dieron en total, y de qué
// doctor es cada una (para no dejar el gráfico sin saber a quién corresponde).

// Cuántos doctores se muestran por especialidad en el ranking.

// Doctores activos con su perfil profesional (especialidad y calificación promedio).

// Ranking = calificación promedio que los pacientes le dan al doctor. Los que aún no tienen
// calificaciones (promedio 0) no entran al ranking: no hay con qué compararlos.

function MejoresPorEspecialidad({ doctores, cargando }) {
  const grupos = useMemo(() => agruparPorEspecialidad(doctores), [doctores])

  return (
    <>
      <h2 className="section-title">Mejores doctores por especialidad</h2>
      <p className="web-sub" style={{ marginTop: -6 }}>Ranking según las calificaciones que los pacientes dan a cada doctor.</p>

      {cargando && <p className="web-sub">Cargando…</p>}
      {!cargando && grupos.length === 0 && <p className="web-sub">Aún no hay doctores activos.</p>}

      <div className="rank-grid">
        {grupos.map(({ especialidad, top }) => (
          <div className="rank-card" key={especialidad}>
            <div className="rank-spec">{especialidad}</div>
            {top.length === 0 && <div className="rank-meta" style={{ padding: '10px 0 0' }}>Aún sin calificaciones de pacientes.</div>}
            {top.map((d, i) => (
              <div className="rank-row" key={d.id}>
                <div className={`rank-pos${i === 0 ? ' top' : ''}`}>{i + 1}</div>
                <div className="rank-info">
                  <div className="rank-nombre">{d.nombre}</div>
                  {d.experiencia && <div className="rank-meta">{d.experiencia}</div>}
                </div>
                <div className="rank-nota">{d.nota.toFixed(1)} <small>/ 5</small></div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </>
  )
}

// Doctores con bloqueo temporal o permanente: son los mismos datos que se ven en Denuncias y en Doctores.
function DoctoresBloqueados({ temporal, bloqueados, cargando }) {
  return (
    <>
      <h2 className="section-title">{temporal ? 'Doctores bloqueados temporalmente' : 'Doctores bloqueados permanentemente'}</h2>
      <ListaBloqueos bloqueados={bloqueados} cargando={cargando} temporal={temporal} soloDoctores />
    </>
  )
}

export default function InicioEstadisticas() {
  let { pestana, setPestana, doctoresActivos, pacientes, solicitudesPendientes, denunciasPendientes, doctores, cargando, temporales, permanentes, porDoctor, porModalidad, porEspecialidad, ingresoTotal, ingresosPorEspecialidad, pagosPendientes, porDoctorCalificacion, cargandoConsultas, porEstrellas, cargandoCalificaciones, exportarReporte } = useInicioEstadisticasController()

  return (
    <div className="admin-dashboard-motion">
      <div className="admin-eyebrow">
        PLATAFORMA Home Doctor
        <span className="vivo"><span className="punto" /> Sincronización en vivo</span>
      </div>
      <h1 className="web-h1" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span>Inicio y estadísticas</span>
        <button type="button" className="btn btn-outline btn-auto" onClick={exportarReporte}><Icono nombre="document" size={19} /> Descargar reporte PDF</button>
      </h1>
      <p className="web-sub">Vista general de la actividad de Home Doctor.</p>

      <div className="admin-subtabs" role="tablist">
        <button type="button" role="tab" aria-selected={pestana === 'resumen'} className={`admin-subtab${pestana === 'resumen' ? ' on' : ''}`} onClick={() => setPestana('resumen')}>
          <Icono nombre="home" size={19} /> Resumen general
        </button>
        <button type="button" role="tab" aria-selected={pestana === 'graficas'} className={`admin-subtab${pestana === 'graficas' ? ' on' : ''}`} onClick={() => setPestana('graficas')}>
          <Icono nombre="chart" size={19} /> Gráficas y métricas
        </button>
        <button type="button" role="tab" aria-selected={pestana === 'bloqueados'} className={`admin-subtab${pestana === 'bloqueados' ? ' on' : ''}`} onClick={() => setPestana('bloqueados')}>
          <Icono nombre="clock" size={19} /> Doctores bloqueados temporalmente <span className="admin-subtab-count">{temporales.bloqueados.length}</span>
        </button>
        <button type="button" role="tab" aria-selected={pestana === 'permanentes'} className={`admin-subtab${pestana === 'permanentes' ? ' on' : ''}`} onClick={() => setPestana('permanentes')}>
          <Icono nombre="shield" size={19} /> Doctores bloqueados permanentemente <span className="admin-subtab-count">{permanentes.bloqueados.length}</span>
        </button>
      </div>

      {pestana === 'resumen' && (
        <>
          <div className="admin-metric-grid" style={{ gridTemplateColumns: 'repeat(5, 1fr)', marginBottom: 16 }}>
            <div className="admin-metric-card">
              <div className="icono"><Stethoscope size={16} strokeWidth={2} /></div>
              <div className="overline">Doctores activos</div>
              <div className="numero"><ValorAnimado valor={doctoresActivos} /></div>
              <div className="caption">Disponibles para teleconsulta</div>
            </div>
            <div className="admin-metric-card c-azul">
              <div className="icono"><Users size={16} strokeWidth={2} /></div>
              <div className="overline">Pacientes registrados</div>
              <div className="numero"><ValorAnimado valor={pacientes} /></div>
              <div className="caption">Cuentas activas</div>
            </div>
            <div className="admin-metric-card c-rojo">
              <div className="icono"><ClipboardList size={16} strokeWidth={2} /></div>
              <div className="overline">Solicitudes pendientes</div>
              <div className="numero"><ValorAnimado valor={solicitudesPendientes} /></div>
              <div className="caption">Validación de título y matrícula</div>
            </div>
            <div className="admin-metric-card c-ambar">
              <div className="icono"><ShieldAlert size={16} strokeWidth={2} /></div>
              <div className="overline">Denuncias pendientes</div>
              <div className="numero"><ValorAnimado valor={denunciasPendientes} /></div>
              <div className="caption">Por revisar</div>
            </div>
            <div className="admin-metric-card c-onyx">
              <div className="icono"><Ban size={16} strokeWidth={2} /></div>
              <div className="overline">Doctores bloqueados</div>
              <div className="numero"><ValorAnimado valor={temporales.bloqueados.length + permanentes.bloqueados.length} /></div>
              <div className="caption">Temporal + permanente</div>
            </div>
          </div>
          <ResumenMembresias />
          <div className="admin-metric-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)', marginBottom: 16 }}>
            <div className="admin-feature-card">
              <div className="icono"><CreditCard size={18} strokeWidth={2} /></div>
              <div className="overline">Pagos de consultas</div>
              <div className="titulo">Pagos entre pacientes y doctores</div>
              <div className="sub">Consultas completadas y liquidadas entre doctor y paciente.</div>
              <div className="numero"><ValorAnimado valor={ingresoTotal} prefijo="Bs " decimales={2} /></div>
            </div>
            <div className="admin-feature-card c-ambar">
              <div className="icono"><Hourglass size={18} strokeWidth={2} /></div>
              <div className="overline">Validación de pagos</div>
              <div className="titulo">Pagos pendientes de validar</div>
              <div className="sub">Comprobantes subidos por pacientes, a la espera del doctor.</div>
              <div className="numero"><ValorAnimado valor={pagosPendientes} /></div>
            </div>
          </div>
          <GraficaBarras
            titulo="Resumen en gráfica"
            Icono={BarChart3}
            datos={[
              { etiqueta: 'Doctores activos', valor: doctoresActivos },
              { etiqueta: 'Pacientes registrados', valor: pacientes },
              { etiqueta: 'Solicitudes pendientes', valor: solicitudesPendientes },
              { etiqueta: 'Denuncias pendientes', valor: denunciasPendientes },
              { etiqueta: 'Doctores bloqueados', valor: temporales.bloqueados.length + permanentes.bloqueados.length },
            ]}
          />
          <MejoresPorEspecialidad doctores={doctores} cargando={cargando} />
        </>
      )}

      {pestana === 'graficas' && (
        <div className="web-2col">
          <GraficaBarras
            titulo="Doctores con más consultas"
            subtitulo="Cantidad total de consultas solicitadas, por doctor."
            Icono={TrendingUp}
            datos={porDoctor}
            cargando={cargandoConsultas}
          />
          <GraficaBarras
            titulo="Modalidad más usada"
            subtitulo="Cómo prefieren atenderse los pacientes."
            Icono={Monitor}
            datos={porModalidad}
            cargando={cargandoConsultas}
          />
          <GraficaBarras
            titulo="Calificaciones de los pacientes"
            subtitulo={
              porDoctorCalificacion.length > 0
                ? `Mejor calificado: ${porDoctorCalificacion[0].etiqueta} (${porDoctorCalificacion[0].valor} ★). Cuántas veces se dio cada cantidad de estrellas.`
                : 'Cuántas veces se dio cada cantidad de estrellas.'
            }
            Icono={Star}
            datos={porEstrellas}
            cargando={cargandoCalificaciones}
          />
          <GraficaBarras
            titulo="Calificación promedio por doctor"
            subtitulo="A quién corresponde cada nota — promedio de estrellas, por doctor."
            Icono={Star}
            datos={porDoctorCalificacion}
            sufijo=" ★"
            cargando={cargandoConsultas}
          />
          <GraficaBarras
            titulo="Especialidades más solicitadas"
            subtitulo="Consultas pedidas, agrupadas por especialidad del doctor."
            Icono={Tags}
            datos={porEspecialidad}
            cargando={cargandoConsultas}
          />
          <GraficaBarras
            titulo="Ingresos por especialidad"
            subtitulo="Solo consultas ya pagadas y aprobadas (habilitadas o finalizadas)."
            Icono={Wallet}
            datos={ingresosPorEspecialidad}
            sufijo=" Bs"
            cargando={cargandoConsultas}
          />
        </div>
      )}

      {pestana === 'bloqueados' && <DoctoresBloqueados temporal {...temporales} />}
      {pestana === 'permanentes' && <DoctoresBloqueados temporal={false} {...permanentes} />}
    </div>
  )
}
