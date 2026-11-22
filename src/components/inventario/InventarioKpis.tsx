import { Skeleton } from '../Skeleton';
import type { KpiSummaryDto } from '../../types/inventario';

interface InventarioKpisProps {
  data: KpiSummaryDto | null;
  loading: boolean;
}

export const InventarioKpis = ({ data, loading }: InventarioKpisProps) => {
  const formatMoneda = (cantidad: number): string => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
      minimumFractionDigits: 2,
    }).format(cantidad);
  };

  const kpis = [
    {
      label: 'Total Catálogo',
      value: data?.totalProductos ?? 0,
      icon: (
        <svg className="w-6 h-6 stroke-[#D1B47A]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
      ),
      iconBg: 'bg-[#2A2623]/50',
      valueColor: 'text-[#F5EFE6]',
    },
    {
      label: 'Valor Total Almacén',
      value: formatMoneda(data?.valorTotalInventario ?? 0),
      icon: (
        <svg className="w-6 h-6 stroke-[#D1B47A]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V6m0 12v-2m0 0c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      iconBg: 'bg-amber-950/40 border border-amber-800/40',
      valueColor: 'text-[#D1B47A]',
    },
    {
      label: 'Stock Crítico / Bajo',
      value: data?.alertasStockBajo ?? 0,
      icon: (
        <svg className="w-6 h-6 stroke-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      ),
      iconBg: (data?.alertasStockBajo ?? 0) > 0 ? 'bg-red-950/40 border border-red-800/40' : 'bg-emerald-950/40 border border-emerald-800/40',
      valueColor: (data?.alertasStockBajo ?? 0) > 0 ? 'text-red-400' : 'text-emerald-400',
    },
    {
      label: 'Movimientos del Mes',
      value: data?.movimientosMesActual ?? 0,
      icon: (
        <svg className="w-6 h-6 stroke-[#D1B47A]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
      ),
      iconBg: 'bg-[#2A2623]/50',
      valueColor: 'text-[#F5EFE6]',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" role="region" aria-label="Indicadores clave de inventario">
      {kpis.map((kpi, index) => (
        <div
          key={kpi.label}
          className={`p-4 rounded-xl bg-[#1A1816] border border-[#2A2623] flex items-center justify-between animate-fade-in ${loading ? 'opacity-70' : ''}`}
          style={{ animationDelay: `${index * 100}ms` }}
        >
          <div>
            <p className="text-[10px] text-[#A89F91] uppercase tracking-wider font-semibold">{kpi.label}</p>
            <div className={`text-2xl font-bold mt-1 ${kpi.valueColor}`}>
              {loading ? (
                <Skeleton className="h-8 w-24 inline-block" />
              ) : (
                kpi.value
              )}
            </div>
          </div>
          <div className={`p-3 rounded-xl ${kpi.iconBg} ${loading ? 'opacity-50' : ''}`}>
            {kpi.icon}
          </div>
        </div>
      ))}
    </div>
  );
};