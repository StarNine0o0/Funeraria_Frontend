export interface KpiSummaryDto {
  totalProductos: number;
  valorTotalInventario: number;
  alertasStockBajo: number;
  movimientosMesActual: number;
}

export interface ProductoExistencia {
  id: number;
  codigo: string;
  nombre: string;
  categoria: string; // "Ataúdes", "Urnas", "Insumos", "Equipos en Renta"
  stockGuerrero: number;
  stockCuauhtemoc: number;
  stockTotal: number;
  stockMinimo: number;
  costoCompra: number;
  precioVenta: number;
  activo: boolean;
}

export interface KardexMovimientoDTO {
  id: number;
  fecha: string;
  productoId: number;
  productoNombre: string;
  sucursalNombre: string;
  tipoMovimiento: TipoMovimientoInventario; // Valores del backend
  referencia: string; // Ej: "FOL-2026-001", "COMPRA-402", "AJU-10"
  cantidad: number; // Positivo (+) o Negativo (-)
  stockAnterior: number;
  stockNuevo: number;
  usuario: string;
}

// Valores que usa el backend para TipoMovimientoInventario
export type TipoMovimientoInventario =
  | 'EntradaCompra'
  | 'SalidaVenta'
  | 'AjustePositivo'
  | 'AjusteNegativo'
  | 'TraspasoEntrada'
  | 'TraspasoSalida';

// Para el UI - mapeo a labels amigables
export type TipoMovimientoKardexUI = 'ENTRADA' | 'SALIDA_SERVICIO' | 'AJUSTE_MANUAL' | 'TRASPASO';
export type TipoAjusteUI = 'ENTRADA' | 'SALIDA' | 'AJUSTE_DIRECTO';

export interface RegistrarAjustePayload {
  sucursalId: number;
  productoId: number;
  tipoMovimiento: TipoAjusteUI; // 'ENTRADA' | 'SALIDA' | 'AJUSTE_DIRECTO'
  cantidad: number;
  motivo: string;
}

export interface RegistrarAjustePayload {
  sucursalId: number;
  productoId: number;
  tipoMovimiento: 'EntradaCompra' | 'SalidaVenta' | 'AjustePositivo' | 'AjusteNegativo'; // Valores backend
  cantidad: number;
  motivo: string;
}

export interface TrasladoPayload {
  sucursalOrigenId: number;
  sucursalDestinoId: number;
  productoId: number;
  cantidad: number;
}

// Para el modal de producto (crear/editar)
export interface ProductoFormData {
  codigo: string;
  nombre: string;
  categoria: string;
  costoCompra: number;
  precioVenta: number;
  stockMinimo: number;
  sucursalId?: number; // Para asignar stock inicial
  stockInicial?: number;
}

// Response DTOs del backend
export interface EntradaInventarioResponseDto {
  mensaje: string;
  stockActual: number;
}

export interface AjusteInventarioResponseDto {
  mensaje: string;
  stockActual: number;
}

export interface TrasladoResponseDto {
  mensaje: string;
}

export type CategoriaProducto = 'Ataúdes' | 'Urnas' | 'Insumos' | 'Equipos en Renta';
export type SucursalId = 1 | 2;