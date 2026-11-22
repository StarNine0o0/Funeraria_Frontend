import { api } from './api';
import type { ReporteFinancieroDto, ServicioResumenApi } from '../types/dashboard';

export interface DashboardDTO {
  financiero: ReporteFinancieroDto;
  serviciosRecientes: ServicioResumenApi[];
}

export const getDashboardData = async (): Promise<DashboardDTO> => {
  // Hacemos ambas peticiones reales a tu API en .NET en paralelo
  const [resFinanciero, resServicios] = await Promise.all([
    api.get<ReporteFinancieroDto>('/reportes/financiero'),
    api.get<ServicioResumenApi[]>('/servicios'),
  ]);

  return {
    financiero: resFinanciero.data,
    // Tomamos los 5 más recientes devueltos por la API
    serviciosRecientes: resServicios.data.slice(0, 5),
  };
};

// Reportes adicionales
export const getComparativoSucursales = async () => {
  const response = await api.get('/reportes/sucursales-comparativo');
  return response.data;
};

export const getTopProductos = async (limit: number = 10) => {
  const response = await api.get(`/reportes/top-productos?limit=${limit}`);
  return response.data;
};

export const getReporteKardex = async (sucursalId?: number, productoId?: number) => {
  const params = new URLSearchParams();
  if (sucursalId) params.append('sucursalId', String(sucursalId));
  if (productoId) params.append('productoId', String(productoId));
  const response = await api.get(`/reportes/kardex?${params.toString()}`);
  return response.data;
};