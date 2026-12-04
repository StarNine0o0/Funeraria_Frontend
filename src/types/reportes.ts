export type PeriodoPreset = 'mes' | 'trimestre' | 'anio' | 'personalizado';

export interface ReporteFinancieroFiltros {
  fechaDesde?: string;
  fechaHasta?: string;
  sucursalId?: number;
}

export interface ResumenFinancieroDto {
  ingresosTotales: number;
  costosTotales: number;
  utilidadNeta: number;
  margenPorcentaje: number;
  montoCobrado: number;
  saldoPendiente: number;
  totalExpedientes: number;
  expedientesPendientes: number;
}

export interface SerieTemporalFinancieraDto {
  etiqueta: string;
  ingresos: number;
  costos: number;
  utilidad: number;
  cantidadServicios: number;
}

export interface DesgloseSucursalFinancieroDto {
  sucursalId: number;
  sucursalNombre: string;
  ingresos: number;
  utilidad: number;
  cantidadServicios: number;
}

export interface DesgloseDisposicionFinancieroDto {
  tipoDisposicion: 'Inhumacion' | 'Cremacion' | string;
  ingresos: number;
  utilidad: number;
  cantidadServicios: number;
}

export interface DetalleCorteServicioDto {
  id: number;
  folio: string;
  fechaServicio: string;
  nombreFinado: string;
  sucursalNombre: string;
  tipoDisposicion: string;
  totalCobrado: number;
  costoTotal: number;
  utilidad: number;
  margenPorcentaje: number;
  pagado: boolean;
}

export interface ReporteFinancieroResponseDto {
  resumen: ResumenFinancieroDto;
  evolucionTemporal: SerieTemporalFinancieraDto[];
  porSucursal: DesgloseSucursalFinancieroDto[];
  porDisposicion: DesgloseDisposicionFinancieroDto[];
  corteServicios: DetalleCorteServicioDto[];
}