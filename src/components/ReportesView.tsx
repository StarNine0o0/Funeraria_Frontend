import { useState, useEffect, useMemo, useCallback } from 'react';
import { CardSkeleton, TableSkeleton } from './Skeletons';
import { useAnimatedNumber } from '../hooks/useAnimatedNumber';  
import {
  getReporteFinanciero,
  exportarCorteCsv,
} from '../services/reporteService';
import type {
  PeriodoPreset,
  ReporteFinancieroResponseDto,
} from '../types/reportes';

/**
 * Hook para interpolar cifras monetarias o porcentuales con desaceleración suave
 */


const calcularRangoFechas = (preset: PeriodoPreset) => {
  const hoy = new Date();
  const hasta = hoy.toISOString().split('T')[0];

  if (preset === 'mes') {
    const inicioMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
    return { desde: inicioMes.toISOString().split('T')[0], hasta };
  }

  if (preset === 'trimestre') {
    const inicioTrimestre = new Date(hoy.getFullYear(), hoy.getMonth() - 2, 1);
    return { desde: inicioTrimestre.toISOString().split('T')[0], hasta };
  }

  if (preset === 'anio') {
    const inicioAnio = new Date(hoy.getFullYear(), 0, 1);
    return { desde: inicioAnio.toISOString().split('T')[0], hasta };
  }

  return { desde: '', hasta: '' };
};

export const ReportesView = () => {
  const rangoInicial = useMemo(() => calcularRangoFechas('mes'), []);

  // Filtros
  const [preset, setPreset] = useState<PeriodoPreset>('mes');
  const [fechaDesde, setFechaDesde] = useState<string>(rangoInicial.desde);
  const [fechaHasta, setFechaHasta] = useState<string>(rangoInicial.hasta);
  const [sucursalId, setSucursalId] = useState<number>(0);

  // Estado de datos
  const [reporte, setReporte] = useState<ReporteFinancieroResponseDto | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Estados de animación e interacción visual
  const [animarGraficas, setAnimarGraficas] = useState<boolean>(false);
  const [barraActivaIdx, setBarraActivaIdx] = useState<number | null>(null);
  const [segmentoDonaActivo, setSegmentoDonaActivo] = useState<
    'Inhumacion' | 'Cremacion' | null
  >(null);
  const [soloPendientesTabla, setSoloPendientesTabla] = useState<boolean>(false);

  const cargarReporte = useCallback(async () => {
    try {
      setLoading(true);
      setAnimarGraficas(false);
      setError(null);

      const data = await getReporteFinanciero({
        fechaDesde: fechaDesde || undefined,
        fechaHasta: fechaHasta || undefined,
        sucursalId: sucursalId || undefined,
      });

      setReporte(data);
      if (data.evolucionTemporal.length > 0) {
        setBarraActivaIdx(data.evolucionTemporal.length - 1);
      }
    } catch (err: any) {
      const msg =
        err?.response?.data?.mensaje ||
        'No se pudieron cargar las métricas financieras del periodo.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [fechaDesde, fechaHasta, sucursalId]);

  useEffect(() => {
    cargarReporte();
  }, [cargarReporte]);

  // Disparar transición SVG/CSS en el siguiente frame tras pintar los datos
  useEffect(() => {
    if (!loading && reporte) {
      const timer = requestAnimationFrame(() => {
        setAnimarGraficas(true);
      });
      return () => cancelAnimationFrame(timer);
    }
  }, [loading, reporte]);

  const handleSeleccionarPreset = (nuevoPreset: PeriodoPreset) => {
    setPreset(nuevoPreset);
    if (nuevoPreset !== 'personalizado') {
      const { desde, hasta } = calcularRangoFechas(nuevoPreset);
      setFechaDesde(desde);
      setFechaHasta(hasta);
    }
  };

  const formatMoneda = (valor: number, decimales = 2) =>
    new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
      minimumFractionDigits: decimales,
      maximumFractionDigits: decimales,
    }).format(valor || 0);

  // Cifras animadas para KPIs
  const ingresosAnimados = useAnimatedNumber(reporte?.resumen.ingresosTotales ?? 0);
  const costosAnimados = useAnimatedNumber(reporte?.resumen.costosTotales ?? 0);
  const utilidadAnimada = useAnimatedNumber(reporte?.resumen.utilidadNeta ?? 0);
  const pendienteAnimado = useAnimatedNumber(reporte?.resumen.saldoPendiente ?? 0);

  // Cálculos para Gráfica de Dona (Inhumación vs Cremación)
  const datosDona = useMemo(() => {
    const lista = reporte?.porDisposicion ?? [];
    const inhumacion = lista.find((d) => d.tipoDisposicion === 'Inhumacion');
    const cremacion = lista.find((d) => d.tipoDisposicion === 'Cremacion');

    const totalIngresos =
      (inhumacion?.ingresos ?? 0) + (cremacion?.ingresos ?? 0);
    const pctInhumacion =
      totalIngresos > 0
        ? Math.round(((inhumacion?.ingresos ?? 0) / totalIngresos) * 100)
        : 0;
    const pctCremacion =
      totalIngresos > 0 ? Math.max(0, 100 - pctInhumacion) : 0;

    const radio = 50;
    const circunferencia = 2 * Math.PI * radio;
    const dashInhumacion = animarGraficas
      ? (pctInhumacion / 100) * circunferencia
      : 0;
    const dashCremacion = animarGraficas
      ? (pctCremacion / 100) * circunferencia
      : 0;

    return {
      totalIngresos,
      inhumacion,
      cremacion,
      pctInhumacion,
      pctCremacion,
      radio,
      circunferencia,
      dashInhumacion,
      dashCremacion,
    };
  }, [reporte, animarGraficas]);

  const totalDonaAnimado = useAnimatedNumber(datosDona.totalIngresos);

  // Cálculos para Segmento de Cobranza
  const datosCobranza = useMemo(() => {
    const cobrado = reporte?.resumen.montoCobrado ?? 0;
    const pendiente = reporte?.resumen.saldoPendiente ?? 0;
    const total = cobrado + pendiente;
    const pctCobrado = total > 0 ? Math.round((cobrado / total) * 100) : 0;
    const pctPendiente = total > 0 ? 100 - pctCobrado : 0;
    return { cobrado, pendiente, total, pctCobrado, pctPendiente };
  }, [reporte]);

  // Registros filtrados para la tabla inferior
  const filasCorte = useMemo(() => {
    const base = reporte?.corteServicios ?? [];
    if (!soloPendientesTabla) return base;
    return base.filter((s) => !s.pagado);
  }, [reporte, soloPendientesTabla]);

  const maxIngresoBarra = useMemo(() => {
    const serie = reporte?.evolucionTemporal ?? [];
    const max = Math.max(...serie.map((s) => s.ingresos), 0);
    return max > 0 ? max : 1;
  }, [reporte]);

  return (
    <div className="max-w-7xl mx-auto space-y-6 text-[#F5EFE6]">
      {/* 1. ENCABEZADO Y CONTROLES SUPERIORES */}
      <div className="animate-enter flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 border-b border-[#2A2623] pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold tracking-tight text-[#F5EFE6]">
            Reportes Financieros
          </h1>
          <p className="text-xs sm:text-sm text-[#A89F91] mt-1">
            Análisis ejecutivo de ingresos, márgenes operativos, rendimiento por sucursal y flujo de caja.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full xl:w-auto">
          <select
            aria-label="Filtrar reporte por sucursal"
            value={sucursalId}
            onChange={(e) => setSucursalId(Number(e.target.value))}
            className="px-3.5 py-2 bg-[#1A1816] rounded-xl border border-[#2A2623] text-xs text-[#F5EFE6] outline-none focus:border-[#D1B47A] transition"
          >
            <option value={0}>Todas las Sucursales</option>
            <option value={1}>Sucursal Guerrero</option>
            <option value={2}>Sucursal Cuauhtémoc</option>
          </select>

          <button
            type="button"
            disabled={!reporte || reporte.corteServicios.length === 0}
            onClick={() =>
              reporte &&
              exportarCorteCsv(
                filasCorte,
                `reporte-financiero-${fechaDesde || 'historico'}.csv`
              )
            }
            className="px-4 py-2 rounded-xl bg-[#D1B47A] hover:bg-[#C2A366] active:scale-[0.98] disabled:opacity-40 text-[#121110] font-semibold text-xs transition-all duration-200 shadow-md shadow-[#D1B47A]/10 flex items-center gap-2 cursor-pointer"
          >
            <svg
              className="w-4 h-4 stroke-[#121110]"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
              />
            </svg>
            Exportar Corte
          </button>
        </div>
      </div>

      {/* BARRA DE PERIODO SEGMENTADO */}
      <div
        style={{ animationDelay: '60ms' }}
        className="animate-enter flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-[#1A1816] p-3 rounded-2xl border border-[#2A2623]"
      >
        <div
          role="tablist"
          aria-label="Seleccionar periodo del reporte"
          className="inline-flex p-1 rounded-xl bg-[#121110] border border-[#2A2623] w-full sm:w-auto overflow-x-auto"
        >
          {(
            [
              { id: 'mes', label: 'Este Mes' },
              { id: 'trimestre', label: 'Trimestre' },
              { id: 'anio', label: 'Este Año' },
              { id: 'personalizado', label: 'Rango' },
            ] as { id: PeriodoPreset; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={preset === tab.id}
              onClick={() => handleSeleccionarPreset(tab.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 cursor-pointer whitespace-nowrap ${
                preset === tab.id
                  ? 'bg-[#D1B47A] text-[#121110] font-semibold shadow-sm'
                  : 'text-[#A89F91] hover:text-[#F5EFE6]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto text-xs">
          <input
            type="date"
            aria-label="Fecha desde"
            value={fechaDesde}
            onChange={(e) => {
              setPreset('personalizado');
              setFechaDesde(e.target.value);
            }}
            className="flex-1 sm:flex-none px-3 py-1.5 bg-[#121110] rounded-lg border border-[#2A2623] text-[#F5EFE6] outline-none focus:border-[#D1B47A] transition"
          />
          <span className="text-[#A89F91]">a</span>
          <input
            type="date"
            aria-label="Fecha hasta"
            value={fechaHasta}
            onChange={(e) => {
              setPreset('personalizado');
              setFechaHasta(e.target.value);
            }}
            className="flex-1 sm:flex-none px-3 py-1.5 bg-[#121110] rounded-lg border border-[#2A2623] text-[#F5EFE6] outline-none focus:border-[#D1B47A] transition"
          />
        </div>
      </div>

      {/* ALERTA DE ERROR */}
      {error && (
        <div className="animate-enter p-4 rounded-xl bg-red-950/40 border border-red-800/50 text-red-300 text-xs flex items-center justify-between">
          <span>{error}</span>
          <button
            type="button"
            onClick={cargarReporte}
            className="underline font-semibold cursor-pointer"
          >
            Reintentar
          </button>
        </div>
      )}

      {/* 2. FILA DE 4 KPIS EJECUTIVOS CON CASCADA */}
      {loading ? (
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : reporte ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* KPI 1: Ingresos Brutos */}
          <div
            style={{ animationDelay: '100ms' }}
            className="animate-enter group p-5 rounded-2xl bg-gradient-to-br from-[#1F1C19] to-[#161412] border border-[#D1B47A]/35 hover:border-[#D1B47A]/70 transition-all duration-300 shadow-lg hover:-translate-y-0.5"
          >
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#D1B47A]">
              Ingresos Facturados
            </p>
            <p className="text-2xl sm:text-3xl font-serif font-bold text-[#F5EFE6] mt-2 tabular-nums">
              {formatMoneda(ingresosAnimados)}
            </p>
            <p className="text-[11px] text-emerald-400 mt-2 font-medium">
              {reporte.resumen.totalExpedientes} expedientes en el periodo
            </p>
          </div>

          {/* KPI 2: Costos Operativos */}
          <div
            style={{ animationDelay: '160ms' }}
            className="animate-enter p-5 rounded-2xl bg-[#1A1816] border border-[#2A2623] hover:border-[#3D3732] transition-all duration-300 hover:-translate-y-0.5"
          >
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#A89F91]">
              Costos Directos
            </p>
            <p className="text-2xl sm:text-3xl font-serif font-bold text-[#F5EFE6] mt-2 tabular-nums">
              {formatMoneda(costosAnimados)}
            </p>
            <p className="text-[11px] text-[#A89F91] mt-2">
              {reporte.resumen.ingresosTotales > 0
                ? `${Math.round(
                    (reporte.resumen.costosTotales /
                      reporte.resumen.ingresosTotales) *
                      100
                  )}% sobre ingresos`
                : 'Sin costos registrados'}
            </p>
          </div>

          {/* KPI 3: Utilidad Neta */}
          <div
            style={{ animationDelay: '220ms' }}
            className="animate-enter p-5 rounded-2xl bg-[#1A1816] border border-[#2A2623] hover:border-[#D1B47A]/40 transition-all duration-300 hover:-translate-y-0.5"
          >
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#A89F91]">
                Utilidad Neta
              </p>
              <span className="px-2 py-0.5 rounded-full bg-[#D1B47A]/15 text-[#D1B47A] text-[10px] font-bold tabular-nums">
                {reporte.resumen.margenPorcentaje.toFixed(1)}% Margen
              </span>
            </div>
            <p className="text-2xl sm:text-3xl font-serif font-bold text-[#D1B47A] mt-2 tabular-nums">
              {formatMoneda(utilidadAnimada)}
            </p>
            <p className="text-[11px] text-[#A89F91] mt-2">
              Ganancia operativa real
            </p>
          </div>

          {/* KPI 4: Saldo por Cobrar */}
          <div
            style={{ animationDelay: '280ms' }}
            className="animate-enter p-5 rounded-2xl bg-[#1A1816] border border-[#2A2623] hover:border-amber-700/40 transition-all duration-300 hover:-translate-y-0.5"
          >
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#A89F91]">
              Cuentas por Cobrar
            </p>
            <p className="text-2xl sm:text-3xl font-serif font-bold text-amber-400 mt-2 tabular-nums">
              {formatMoneda(pendienteAnimado)}
            </p>
            <p className="text-[11px] text-[#A89F91] mt-2">
              {reporte.resumen.expedientesPendientes} expedientes por liquidar
            </p>
          </div>
        </div>
      ) : null}

      {/* 3. BENTO ANALÍTICO: EVOLUCIÓN DE INGRESOS + DONA INTERACTIVA */}
      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Skeleton Gráfica de Barras */}
          <div className="lg:col-span-2 p-6 rounded-2xl bg-[#1A1816] border border-[#2A2623] space-y-6 animate-pulse">
            <div className="space-y-2">
              <div className="h-5 w-48 bg-[#2A2623] rounded" />
              <div className="h-3 w-72 bg-[#2A2623]/60 rounded" />
            </div>
            <div className="h-56 flex items-end gap-4 pt-8 border-b border-[#2A2623]">
              <div className="flex-1 h-24 bg-[#2A2623] rounded-t-xl" />
              <div className="flex-1 h-36 bg-[#2A2623] rounded-t-xl" />
              <div className="flex-1 h-28 bg-[#2A2623] rounded-t-xl" />
              <div className="flex-1 h-44 bg-[#2A2623] rounded-t-xl" />
              <div className="flex-1 h-32 bg-[#2A2623] rounded-t-xl" />
              <div className="flex-1 h-40 bg-[#2A2623] rounded-t-xl" />
            </div>
          </div>

          {/* Skeleton Gráfica de Dona */}
          <div className="p-6 rounded-2xl bg-[#1A1816] border border-[#2A2623] flex flex-col justify-between space-y-6 animate-pulse">
            <div className="space-y-2">
              <div className="h-5 w-40 bg-[#2A2623] rounded" />
              <div className="h-3 w-52 bg-[#2A2623]/60 rounded" />
            </div>
            <div className="w-40 h-40 rounded-full border-[12px] border-[#2A2623] mx-auto" />
            <div className="space-y-2 pt-2 border-t border-[#2A2623]">
              <div className="h-4 w-full bg-[#2A2623] rounded" />
              <div className="h-4 w-full bg-[#2A2623] rounded" />
            </div>
          </div>
        </div>
      ) : reporte ? (
        <div
          style={{ animationDelay: '340ms' }}
          className="animate-enter grid grid-cols-1 lg:grid-cols-3 gap-6"
        >
          {/* Gráfica de Barras con Ola Escalonada */}
          <div className="lg:col-span-2 p-6 rounded-2xl bg-[#1A1816] border border-[#2A2623] flex flex-col justify-between space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="font-serif font-semibold text-lg text-[#F5EFE6]">
                  Evolución de Ingresos y Utilidad
                </h2>
                <p className="text-xs text-[#A89F91]">
                  Pasa el cursor sobre cada barra para inspeccionar el desglose del periodo
                </p>
              </div>
              {barraActivaIdx !== null &&
                reporte.evolucionTemporal[barraActivaIdx] && (
                  <div className="px-3 py-1.5 rounded-xl bg-[#121110] border border-[#D1B47A]/30 text-xs flex items-center gap-3 tabular-nums transition-all duration-200">
                    <span className="text-[#A89F91]">
                      {reporte.evolucionTemporal[barraActivaIdx].etiqueta}:
                    </span>
                    <span className="font-bold text-[#D1B47A]">
                      {formatMoneda(
                        reporte.evolucionTemporal[barraActivaIdx].ingresos
                      )}
                    </span>
                    <span className="text-emerald-400 text-[11px]">
                      (Utilidad:{' '}
                      {formatMoneda(
                        reporte.evolucionTemporal[barraActivaIdx].utilidad
                      )}
                      )
                    </span>
                  </div>
                )}
            </div>

            {reporte.evolucionTemporal.length === 0 ? (
              <div className="h-52 flex items-center justify-center text-xs text-[#A89F91] border border-dashed border-[#2A2623] rounded-xl">
                No hay datos suficientes para graficar en este rango de fechas.
              </div>
            ) : (
              <div className="h-56 pt-8 pb-2 px-2 flex items-end gap-3 sm:gap-5 border-b border-[#2A2623] relative">
                {reporte.evolucionTemporal.map((punto, idx) => {
                  const alturaObjetivo = Math.max(
                    8,
                    Math.round((punto.ingresos / maxIngresoBarra) * 100)
                  );
                  const esActiva = barraActivaIdx === idx;

                  return (
                    <div
                      key={punto.etiqueta}
                      onMouseEnter={() => setBarraActivaIdx(idx)}
                      onClick={() => setBarraActivaIdx(idx)}
                      className="flex-1 h-full flex flex-col justify-end items-center gap-2 group cursor-pointer"
                    >
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold tabular-nums transition-all duration-200 ${
                          esActiva
                            ? 'opacity-100 -translate-y-0.5 bg-[#D1B47A] text-[#121110] shadow-sm'
                            : 'opacity-0 group-hover:opacity-100 bg-[#2A2623] text-[#F5EFE6]'
                        }`}
                      >
                        ${Math.round(punto.ingresos / 1000)}k
                      </span>

                      <div
                        style={{
                          height: animarGraficas ? `${alturaObjetivo}%` : '4%',
                          transitionDelay: `${idx * 45}ms`,
                        }}
                        className={`w-full max-w-[44px] rounded-t-xl transition-all duration-700 ease-out border-t ${
                          esActiva
                            ? 'bg-gradient-to-t from-[#9E824B] via-[#C4A668] to-[#E2C78E] border-[#FFF5DC]/60 shadow-lg shadow-[#D1B47A]/25'
                            : 'bg-[#262320] border-[#38332E] group-hover:bg-[#38332E]'
                        }`}
                      />

                      <span
                        className={`text-[10px] uppercase tracking-wider truncate max-w-full transition-colors ${
                          esActiva
                            ? 'text-[#D1B47A] font-semibold'
                            : 'text-[#A89F91]'
                        }`}
                      >
                        {punto.etiqueta}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Gráfica de Dona Premium con Barrido SVG y Hover Sincronizado */}
          <div className="p-6 rounded-2xl bg-[#1A1816] border border-[#2A2623] flex flex-col justify-between space-y-5">
            <div>
              <h2 className="font-serif font-semibold text-lg text-[#F5EFE6]">
                Mezcla de Servicios
              </h2>
              <p className="text-xs text-[#A89F91]">
                Pasa el cursor sobre un segmento para ver detalle
              </p>
            </div>

            {/* SVG Donut Chart */}
            <div className="relative w-44 h-44 mx-auto flex items-center justify-center">
              {/* Resplandor ambiental dorado sutil detrás de la dona */}
              <div
                className={`absolute inset-4 rounded-full bg-[#D1B47A]/5 blur-xl transition-opacity duration-500 ${
                  segmentoDonaActivo ? 'opacity-100' : 'opacity-40'
                }`}
              />

              <svg
                className="w-full h-full -rotate-90 overflow-visible"
                viewBox="0 0 120 120"
                aria-label="Distribución de ingresos entre Inhumación y Cremación"
              >
                {/* Pista base */}
                <circle
                  cx="60"
                  cy="60"
                  r={datosDona.radio}
                  fill="transparent"
                  stroke="#24201D"
                  strokeWidth="12"
                />

                {/* Segmento Inhumación (Dorado) */}
                {datosDona.pctInhumacion > 0 && (
                  <circle
                    cx="60"
                    cy="60"
                    r={datosDona.radio}
                    fill="transparent"
                    stroke="#D1B47A"
                    strokeWidth={segmentoDonaActivo === 'Inhumacion' ? 15 : 12}
                    strokeDasharray={`${datosDona.dashInhumacion} ${datosDona.circunferencia}`}
                    strokeDashoffset={0}
                    strokeLinecap="round"
                    onMouseEnter={() => setSegmentoDonaActivo('Inhumacion')}
                    onMouseLeave={() => setSegmentoDonaActivo(null)}
                    style={{
                      transition:
                        'stroke-dasharray 0.95s cubic-bezier(0.22, 1, 0.36, 1), stroke-width 0.25s ease, opacity 0.25s ease, filter 0.25s ease',
                      opacity:
                        segmentoDonaActivo && segmentoDonaActivo !== 'Inhumacion'
                          ? 0.4
                          : 1,
                      filter:
                        segmentoDonaActivo === 'Inhumacion'
                          ? 'drop-shadow(0 0 8px rgba(209, 180, 122, 0.5))'
                          : 'none',
                    }}
                    className="cursor-pointer"
                  />
                )}

                {/* Segmento Cremación (Bronce) */}
                {datosDona.pctCremacion > 0 && (
                  <circle
                    cx="60"
                    cy="60"
                    r={datosDona.radio}
                    fill="transparent"
                    stroke="#7C6A52"
                    strokeWidth={segmentoDonaActivo === 'Cremacion' ? 15 : 12}
                    strokeDasharray={`${datosDona.dashCremacion} ${datosDona.circunferencia}`}
                    strokeDashoffset={-datosDona.dashInhumacion}
                    strokeLinecap="round"
                    onMouseEnter={() => setSegmentoDonaActivo('Cremacion')}
                    onMouseLeave={() => setSegmentoDonaActivo(null)}
                    style={{
                      transition:
                        'stroke-dasharray 0.95s cubic-bezier(0.22, 1, 0.36, 1) 120ms, stroke-dashoffset 0.95s cubic-bezier(0.22, 1, 0.36, 1), stroke-width 0.25s ease, opacity 0.25s ease',
                      opacity:
                        segmentoDonaActivo && segmentoDonaActivo !== 'Cremacion'
                          ? 0.4
                          : 1,
                    }}
                    className="cursor-pointer"
                  />
                )}
              </svg>

              {/* Lectura central reactiva al hover */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-4">
                {segmentoDonaActivo === 'Inhumacion' ? (
                  <>
                    <span className="text-[9px] uppercase tracking-widest text-[#D1B47A] font-semibold">
                      Inhumación · {datosDona.pctInhumacion}%
                    </span>
                    <span className="text-base font-serif font-bold text-[#F5EFE6] tabular-nums mt-0.5">
                      {formatMoneda(datosDona.inhumacion?.ingresos ?? 0, 0)}
                    </span>
                  </>
                ) : segmentoDonaActivo === 'Cremacion' ? (
                  <>
                    <span className="text-[9px] uppercase tracking-widest text-[#C4B094] font-semibold">
                      Cremación · {datosDona.pctCremacion}%
                    </span>
                    <span className="text-base font-serif font-bold text-[#F5EFE6] tabular-nums mt-0.5">
                      {formatMoneda(datosDona.cremacion?.ingresos ?? 0, 0)}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-[10px] uppercase tracking-widest text-[#A89F91]">
                      Total
                    </span>
                    <span className="text-base font-serif font-bold text-[#F5EFE6] tabular-nums mt-0.5">
                      {formatMoneda(totalDonaAnimado, 0)}
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Leyenda interactiva */}
            <div className="space-y-1.5 pt-2 border-t border-[#2A2623] text-xs">
              <div
                onMouseEnter={() => setSegmentoDonaActivo('Inhumacion')}
                onMouseLeave={() => setSegmentoDonaActivo(null)}
                className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  segmentoDonaActivo === 'Inhumacion'
                    ? 'bg-[#D1B47A]/10'
                    : 'hover:bg-[#121110]/60'
                }`}
              >
                <span className="flex items-center gap-2 text-[#F5EFE6]">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#D1B47A]" />
                  Inhumación ({datosDona.inhumacion?.cantidadServicios ?? 0})
                </span>
                <span className="font-semibold text-[#D1B47A] tabular-nums">
                  {datosDona.pctInhumacion}% ·{' '}
                  {formatMoneda(datosDona.inhumacion?.ingresos ?? 0)}
                </span>
              </div>

              <div
                onMouseEnter={() => setSegmentoDonaActivo('Cremacion')}
                onMouseLeave={() => setSegmentoDonaActivo(null)}
                className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  segmentoDonaActivo === 'Cremacion'
                    ? 'bg-[#7C6A52]/20'
                    : 'hover:bg-[#121110]/60'
                }`}
              >
                <span className="flex items-center gap-2 text-[#F5EFE6]">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#7C6A52]" />
                  Cremación ({datosDona.cremacion?.cantidadServicios ?? 0})
                </span>
                <span className="font-semibold text-[#A89F91] tabular-nums">
                  {datosDona.pctCremacion}% ·{' '}
                  {formatMoneda(datosDona.cremacion?.ingresos ?? 0)}
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* 4. FILA SECUNDARIA: RENDIMIENTO POR SUCURSAL + SALUD DE COBRANZA */}
      {!loading && reporte && (
        <div
          style={{ animationDelay: '400ms' }}
          className="animate-enter grid grid-cols-1 lg:grid-cols-2 gap-6"
        >
          {/* Comparativa por Sucursal */}
          <div className="p-6 rounded-2xl bg-[#1A1816] border border-[#2A2623] space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-serif font-semibold text-lg text-[#F5EFE6]">
                Rendimiento por Sucursal
              </h2>
              <span className="text-[11px] text-[#A89F91]">
                Ingresos y utilidad neta
              </span>
            </div>

            <div className="space-y-4">
              {reporte.porSucursal.length === 0 ? (
                <p className="text-xs text-[#A89F91]">
                  Sin movimientos por sucursal en el periodo.
                </p>
              ) : (
                reporte.porSucursal.map((suc) => {
                  const pct =
                    reporte.resumen.ingresosTotales > 0
                      ? Math.round(
                          (suc.ingresos / reporte.resumen.ingresosTotales) * 100
                        )
                      : 0;
                  return (
                    <div key={suc.sucursalId} className="space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <div>
                          <span className="font-semibold text-[#F5EFE6]">
                            Sucursal {suc.sucursalNombre}
                          </span>
                          <span className="text-[#A89F91] ml-2">
                            ({suc.cantidadServicios} servicios)
                          </span>
                        </div>
                        <div className="text-right tabular-nums">
                          <span className="font-bold text-[#D1B47A]">
                            {formatMoneda(suc.ingresos)}
                          </span>
                          <span className="text-[11px] text-emerald-400 ml-2">
                            +{formatMoneda(suc.utilidad)} util.
                          </span>
                        </div>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-[#121110] border border-[#2A2623] overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#9E824B] to-[#D1B47A] rounded-full transition-all duration-700 ease-out"
                          style={{ width: animarGraficas ? `${pct}%` : '0%' }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Barra Segmentada de Flujo de Caja */}
          <div className="p-6 rounded-2xl bg-[#1A1816] border border-[#2A2623] flex flex-col justify-between space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-serif font-semibold text-lg text-[#F5EFE6]">
                  Estado de Cobranza
                </h2>
                <p className="text-xs text-[#A89F91]">
                  Proporción de ingresos liquidados vs. saldo pendiente
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-emerald-950/50 border border-emerald-800/40 text-emerald-300 text-xs font-semibold tabular-nums">
                {datosCobranza.pctCobrado}% Recaudado
              </span>
            </div>

            <div className="space-y-3">
              <div className="w-full h-4 rounded-xl bg-[#121110] border border-[#2A2623] p-0.5 flex gap-1 overflow-hidden">
                {datosCobranza.pctCobrado > 0 && (
                  <div
                    style={{
                      width: animarGraficas
                        ? `${datosCobranza.pctCobrado}%`
                        : '0%',
                    }}
                    className="h-full bg-emerald-500/80 rounded-lg transition-all duration-700 ease-out"
                    title={`Liquidado: ${formatMoneda(datosCobranza.cobrado)}`}
                  />
                )}
                {datosCobranza.pctPendiente > 0 && (
                  <div
                    style={{
                      width: animarGraficas
                        ? `${datosCobranza.pctPendiente}%`
                        : '0%',
                    }}
                    className="h-full bg-amber-500/80 rounded-lg transition-all duration-700 ease-out delay-100"
                    title={`Pendiente: ${formatMoneda(datosCobranza.pendiente)}`}
                  />
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="p-3 rounded-xl bg-[#121110] border border-[#2A2623]">
                  <span className="text-[10px] uppercase tracking-wider text-emerald-400 font-semibold flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    Liquidado en Caja
                  </span>
                  <p className="text-base font-bold text-[#F5EFE6] mt-1 tabular-nums">
                    {formatMoneda(datosCobranza.cobrado)}
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-[#121110] border border-[#2A2623]">
                  <span className="text-[10px] uppercase tracking-wider text-amber-400 font-semibold flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-amber-400" />
                    Pendiente por Cobrar
                  </span>
                  <p className="text-base font-bold text-amber-400 mt-1 tabular-nums">
                    {formatMoneda(datosCobranza.pendiente)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. TABLA DE CORTE CONTABLE POR EXPEDIENTE */}
      {loading ? (
        <TableSkeleton rows={6} />
      ) : reporte ? (
        <div
          style={{ animationDelay: '460ms' }}
          className="animate-enter rounded-2xl bg-[#1A1816] border border-[#2A2623] overflow-hidden shadow-xl"
        >
          <div className="p-5 border-b border-[#2A2623] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-serif font-semibold text-lg text-[#F5EFE6]">
                Corte Detallado por Expediente
              </h2>
              <p className="text-xs text-[#A89F91]">
                Desglose unitario de ingresos, costos directos y utilidad por servicio
              </p>
            </div>

            <label className="inline-flex items-center gap-2 text-xs text-[#A89F91] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={soloPendientesTabla}
                onChange={(e) => setSoloPendientesTabla(e.target.checked)}
                className="rounded border-[#2A2623] bg-[#121110] text-[#D1B47A] focus:ring-0"
              />
              Mostrar solo cuentas por cobrar
            </label>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#121110] border-b border-[#2A2623] text-[#A89F91] uppercase tracking-wider font-semibold">
                  <th className="p-4">Folio / Fecha</th>
                  <th className="p-4">Finado</th>
                  <th className="p-4">Sucursal</th>
                  <th className="p-4 text-right">Cobrado</th>
                  <th className="p-4 text-right">Costo</th>
                  <th className="p-4 text-right">Utilidad</th>
                  <th className="p-4 text-right">Margen</th>
                  <th className="p-4 text-center">Caja</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2A2623]">
                {filasCorte.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-10 text-center text-[#A89F91]">
                      No hay expedientes registrados para los filtros seleccionados.
                    </td>
                  </tr>
                ) : (
                  filasCorte.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-[#121110]/60 transition-colors duration-150"
                    >
                      <td className="p-4">
                        <p className="font-mono font-bold text-[#D1B47A]">
                          {item.folio}
                        </p>
                        <p className="text-[10px] text-[#A89F91]">
                          {new Date(item.fechaServicio).toLocaleDateString(
                            'es-MX',
                            {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            }
                          )}
                        </p>
                      </td>
                      <td className="p-4 font-medium text-[#F5EFE6]">
                        {item.nombreFinado}
                      </td>
                      <td className="p-4 text-[#A89F91]">
                        {item.sucursalNombre}
                      </td>
                      <td className="p-4 text-right font-semibold text-[#F5EFE6] tabular-nums">
                        {formatMoneda(item.totalCobrado)}
                      </td>
                      <td className="p-4 text-right text-[#A89F91] tabular-nums">
                        {formatMoneda(item.costoTotal)}
                      </td>
                      <td className="p-4 text-right font-bold text-[#D1B47A] tabular-nums">
                        {formatMoneda(item.utilidad)}
                      </td>
                      <td className="p-4 text-right text-[#A89F91] tabular-nums">
                        {item.margenPorcentaje.toFixed(1)}%
                      </td>
                      <td className="p-4 text-center">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium">
                          <span
                            className={`w-2 h-2 rounded-full ${
                              item.pagado ? 'bg-emerald-400' : 'bg-amber-400'
                            }`}
                          />
                          <span
                            className={
                              item.pagado
                                ? 'text-emerald-300'
                                : 'text-amber-300'
                            }
                          >
                            {item.pagado ? 'Liquidado' : 'Pendiente'}
                          </span>
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>

              {filasCorte.length > 0 && (
                <tfoot>
                  <tr className="bg-[#121110] border-t-2 border-[#2A2623] font-bold text-xs tabular-nums">
                    <td colSpan={3} className="p-4 text-[#A89F91] uppercase">
                      Totales del Corte ({filasCorte.length} registros)
                    </td>
                    <td className="p-4 text-right text-[#F5EFE6]">
                      {formatMoneda(
                        filasCorte.reduce((acc, s) => acc + s.totalCobrado, 0)
                      )}
                    </td>
                    <td className="p-4 text-right text-[#A89F91]">
                      {formatMoneda(
                        filasCorte.reduce((acc, s) => acc + s.costoTotal, 0)
                      )}
                    </td>
                    <td className="p-4 text-right text-[#D1B47A]">
                      {formatMoneda(
                        filasCorte.reduce((acc, s) => acc + s.utilidad, 0)
                      )}
                    </td>
                    <td colSpan={2} />
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </div>
      ) : null}
    </div>
  );
};