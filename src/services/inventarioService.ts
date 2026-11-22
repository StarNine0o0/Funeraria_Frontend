import { api } from './api';
import type {
  KpiSummaryDto,
  ProductoExistencia,
  KardexMovimientoDTO,
  RegistrarAjustePayload,
  TrasladoPayload,
  RegistrarEntradaPayload,
  ProductoFormData,
  EntradaInventarioResponseDto,
  AjusteInventarioResponseDto,
  TrasladoResponseDto,
} from '../types/inventario';

// ============================================
// KPIs
// ============================================
export const getKpis = async (): Promise<KpiSummaryDto> => {
  const response = await api.get<KpiSummaryDto>('/inventario/kpis');
  return response.data;
};

// ============================================
// Productos / Existencias
// ============================================
// Nota: /productos/existencias sigue funcionando como alias
export const getProductos = async (): Promise<ProductoExistencia[]> => {
  const response = await api.get<ProductoExistencia[]>('/productos/existencias');
  return response.data;
};

export const createProducto = async (data: ProductoFormData): Promise<ProductoExistencia> => {
  const response = await api.post<ProductoExistencia>('/productos', data);
  return response.data;
};

export const updateProducto = async (id: number, data: Partial<ProductoFormData>): Promise<ProductoExistencia> => {
  const response = await api.put<ProductoExistencia>(`/productos/${id}`, data);
  return response.data;
};

export const deleteProducto = async (id: number): Promise<void> => {
  await api.delete(`/productos/${id}`);
};

// ============================================
// Kárdex
// ============================================
export const getKardex = async (params?: {
  productoId?: number;
  sucursalId?: number;
  tipoMovimiento?: string;
  fechaDesde?: string;
  fechaHasta?: string;
}): Promise<KardexMovimientoDTO[]> => {
  const response = await api.get<KardexMovimientoDTO[]>('/inventario/kardex', { params });
  return response.data;
};

// ============================================
// Operaciones de Stock
// ============================================
export const registrarEntrada = async (payload: RegistrarEntradaPayload): Promise<EntradaInventarioResponseDto> => {
  const response = await api.post<EntradaInventarioResponseDto>('/inventario/entrada', payload);
  return response.data;
};

export const registrarAjuste = async (payload: RegistrarAjustePayload): Promise<AjusteInventarioResponseDto> => {
  const response = await api.post<AjusteInventarioResponseDto>('/inventario/ajuste', payload);
  return response.data;
};

export const registrarTraspaso = async (payload: TrasladoPayload): Promise<TrasladoResponseDto> => {
  const response = await api.post<TrasladoResponseDto>('/inventario/traslado', payload);
  return response.data;
};

// ============================================
// Utilidades de Formateo
// ============================================
export const formatMoneda = (cantidad: number): string => {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 2,
  }).format(cantidad);
};

export const formatFechaHora = (fechaISO: string): string => {
  const date = new Date(fechaISO);
  if (isNaN(date.getTime())) return fechaISO;
  return date.toLocaleString('es-MX', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

// Mapeo de valores backend a labels UI
export const getTipoMovimientoLabel = (tipo: string): string => {
  const labels: Record<string, string> = {
    EntradaCompra: 'Entrada por Compra',
    SalidaVenta: 'Salida por Venta/Servicio',
    AjustePositivo: 'Ajuste Positivo',
    AjusteNegativo: 'Ajuste Negativo',
    TraspasoEntrada: 'Traspaso Entrada',
    TraspasoSalida: 'Traspaso Salida',
  };
  return labels[tipo] || tipo;
};

export const getTipoMovimientoColor = (tipo: string): string => {
  const colors: Record<string, string> = {
    EntradaCompra: 'bg-emerald-950/60 text-emerald-300 border-emerald-800/60',
    SalidaVenta: 'bg-amber-950/60 text-amber-300 border-amber-800/60',
    AjustePositivo: 'bg-blue-950/60 text-blue-300 border-blue-800/60',
    AjusteNegativo: 'bg-red-950/60 text-red-300 border-red-800/60',
    TraspasoEntrada: 'bg-purple-950/60 text-purple-300 border-purple-800/60',
    TraspasoSalida: 'bg-indigo-950/60 text-indigo-300 border-indigo-800/60',
  };
  return colors[tipo] || 'bg-[#2A2623] text-[#A89F91] border-[#2A2623]';
};

// Para compatibilidad con UI legacy (tipos agrupados)
export const getTipoMovimientoLegacyLabel = (tipo: string): string => {
  const labels: Record<string, string> = {
    ENTRADA: 'Entrada',
    SALIDA_SERVICIO: 'Salida por Servicio',
    AJUSTE_MANUAL: 'Ajuste Manual',
    TRASPASO: 'Traspaso',
    SALIDA: 'Salida',
    AJUSTE_DIRECTO: 'Ajuste Directo',
  };
  return labels[tipo] || tipo;
};

export const getTipoMovimientoLegacyColor = (tipo: string): string => {
  const colors: Record<string, string> = {
    ENTRADA: 'bg-emerald-950/60 text-emerald-300 border-emerald-800/60',
    SALIDA_SERVICIO: 'bg-amber-950/60 text-amber-300 border-amber-800/60',
    AJUSTE_MANUAL: 'bg-blue-950/60 text-blue-300 border-blue-800/60',
    TRASPASO: 'bg-purple-950/60 text-purple-300 border-purple-800/60',
    SALIDA: 'bg-red-950/60 text-red-300 border-red-800/60',
    AJUSTE_DIRECTO: 'bg-indigo-950/60 text-indigo-300 border-indigo-800/60',
  };
  return colors[tipo] || 'bg-[#2A2623] text-[#A89F91] border-[#2A2623]';
};

export const getCategoriaColor = (categoria: string): string => {
  const colors: Record<string, string> = {
    'Ataúdes': 'bg-amber-950/50 text-amber-300 border-amber-800/40',
    'Urnas': 'bg-purple-950/50 text-purple-300 border-purple-800/40',
    'Insumos': 'bg-blue-950/50 text-blue-300 border-blue-800/40',
    'Equipos en Renta': 'bg-emerald-950/50 text-emerald-300 border-emerald-800/40',
  };
  return colors[categoria] || 'bg-[#2A2623] text-[#A89F91] border-[#2A2623]';
};