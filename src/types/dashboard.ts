// Enums del backend (serializados como strings)
export type TipoDisposicion = 'Inhumacion' | 'Cremacion' | 'Donacion';
export type LugarVelacion = 'Capilla' | 'Domicilio';

export interface DisposicionResumenDto {
  tipoDisposicion: string;
  cantidad: number;
  totalIngresos: number;
}

export interface ReporteFinancieroDto {
  totalServicios: number;
  ingresosTotales: number;
  costosTotales: number;
  utilidadNeta: number;
  margenGananciaPorcentaje: string;
  resumenDisposicion: DisposicionResumenDto[];
}

// Alias para compatibilidad con código existente
export type ReporteFinancieroResponse = ReporteFinancieroDto;
export type DesgloseDisposicion = DisposicionResumenDto;

export interface ServicioResumenApi {
  id: number;
  folio: string;
  sucursalNombre: string;
  nombreFinado: string;
  familiarResponsable: string;
  tipoDisposicion: TipoDisposicion;
  lugarVelacion?: LugarVelacion;
  fechaServicio: string;
  totalCobrado: number;
  costoTotal: number;
  utilidad: number;
  pagado: boolean;
}

// Para comparativo de sucursales
export interface SucursalComparativoDto {
  id: number;
  nombre: string;
  totalServicios: number;
  ingresosTotales: number;
  costosTotales: number;
  utilidadNeta: number;
}

// Para top productos
export interface TopProductoDto {
  id: number;
  nombre: string;
  codigo: string;
  tipo: string;
  totalUnidadesVendidas: number;
  totalIngresos: number;
}