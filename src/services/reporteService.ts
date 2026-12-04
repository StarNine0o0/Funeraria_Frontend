import { api } from './api';
import type {
  ReporteFinancieroFiltros,
  ReporteFinancieroResponseDto,
  DetalleCorteServicioDto,
} from '../types/reportes';

export const getReporteFinanciero = async (
  filtros: ReporteFinancieroFiltros
): Promise<ReporteFinancieroResponseDto> => {
  const params: Record<string, string | number> = {};

  if (filtros.fechaDesde) params.fechaDesde = filtros.fechaDesde;
  if (filtros.fechaHasta) params.fechaHasta = filtros.fechaHasta;
  if (filtros.sucursalId && filtros.sucursalId > 0) {
    params.sucursalId = filtros.sucursalId;
  }

  const response = await api.get<ReporteFinancieroResponseDto>(
    '/reportes/financieros',
    { params }
  );
  return response.data;
};

export const exportarCorteCsv = (
  registros: DetalleCorteServicioDto[],
  nombreArchivo = 'corte-financiero-funeraria.csv'
) => {
  const encabezados = [
    'Folio',
    'Fecha Servicio',
    'Finado',
    'Sucursal',
    'Disposicion',
    'Ingreso Cobrado',
    'Costo Directo',
    'Utilidad Neta',
    'Margen %',
    'Estatus Caja',
  ];

  const filas = registros.map((r) => [
    r.folio,
    new Date(r.fechaServicio).toLocaleDateString('es-MX'),
    `"${r.nombreFinado.replace(/"/g, '""')}"`,
    `"${r.sucursalNombre}"`,
    r.tipoDisposicion === 'Inhumacion' ? 'Inhumación' : 'Cremación',
    r.totalCobrado.toFixed(2),
    r.costoTotal.toFixed(2),
    r.utilidad.toFixed(2),
    `${r.margenPorcentaje.toFixed(1)}%`,
    r.pagado ? 'Liquidado' : 'Pendiente',
  ]);

  // BOM UTF-8 (\uFEFF) para que Excel reconozca acentos y símbolo $
  const contenidoCsv =
    '\uFEFF' +
    [encabezados.join(','), ...filas.map((f) => f.join(','))].join('\n');

  const blob = new Blob([contenidoCsv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', nombreArchivo);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};