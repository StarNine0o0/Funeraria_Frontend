import type { KpiSummaryDto } from '../../types/inventario';
import { formatMoneda } from '../../services/inventarioService';
import { CardSkeleton } from '../Skeletons';
import { useAnimatedNumber } from '../../hooks/useAnimatedNumber';

interface InventarioKpisProps {
  data: KpiSummaryDto | null;
  loading: boolean;
}

export const InventarioKpis = ({ data, loading }: InventarioKpisProps) => {
  const totalProductosAnim = useAnimatedNumber(data?.totalProductos ?? 0);
  const valorInventarioAnim = useAnimatedNumber(data?.valorTotalInventario ?? 0);
  const alertasStockAnim = useAnimatedNumber(data?.alertasStockBajo ?? 0);
  const movimientosMesAnim = useAnimatedNumber(data?.movimientosMesActual ?? 0);

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* KPI 1: Total Catálogo */}
      <div
        style={{ animationDelay: '60ms' }}
        className="animate-enter p-4 rounded-xl bg-[#1A1816] border border-[#2A2623] hover:border-[#3D3732] transition-all duration-300 hover:-translate-y-0.5 flex items-center justify-between"
      >
        <div>
          <p className="text-[10px] text-[#A89F91] uppercase tracking-wider font-semibold">
            Total Catálogo
          </p>
          <p className="text-2xl font-bold text-[#F5EFE6] mt-1 tabular-nums">
            {Math.round(totalProductosAnim)}
          </p>
        </div>
        <div className="p-3 rounded-xl bg-[#2A2623]/50 text-[#D1B47A]">
          <svg className="w-6 h-6 stroke-[#D1B47A]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
        </div>
      </div>

      {/* KPI 2: Valor Total Almacén */}
      <div
        style={{ animationDelay: '120ms' }}
        className="animate-enter p-4 rounded-xl bg-[#1A1816] border border-[#2A2623] hover:border-[#D1B47A]/40 transition-all duration-300 hover:-translate-y-0.5 flex items-center justify-between"
      >
        <div>
          <p className="text-[10px] text-[#A89F91] uppercase tracking-wider font-semibold">
            Valor Total Almacén
          </p>
          <p className="text-2xl font-bold text-[#D1B47A] mt-1 tabular-nums">
            {formatMoneda(valorInventarioAnim)}
          </p>
        </div>
        <div className="p-3 rounded-xl bg-[#2A2623]/50 border border-[#D1B47A]/20 text-[#D1B47A]">
          <svg className="w-6 h-6 stroke-[#D1B47A]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V6m0 12v-2m0 0c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
      </div>

      {/* KPI 3: Stock Crítico / Bajo */}
      <div
        style={{ animationDelay: '180ms' }}
        className="animate-enter p-4 rounded-xl bg-[#1A1816] border border-[#2A2623] hover:border-red-800/50 transition-all duration-300 hover:-translate-y-0.5 flex items-center justify-between"
      >
        <div>
          <p className="text-[10px] text-[#A89F91] uppercase tracking-wider font-semibold">
            Stock Crítico / Bajo
          </p>
          <p className="text-2xl font-bold text-red-400 mt-1 tabular-nums">
            {Math.round(alertasStockAnim)}
          </p>
        </div>
        <div className="p-3 rounded-xl bg-red-950/40 border border-red-800/40 text-red-400">
          <svg className="w-6 h-6 stroke-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
      </div>

      {/* KPI 4: Movimientos del Mes */}
      <div
        style={{ animationDelay: '240ms' }}
        className="animate-enter p-4 rounded-xl bg-[#1A1816] border border-[#2A2623] hover:border-[#3D3732] transition-all duration-300 hover:-translate-y-0.5 flex items-center justify-between"
      >
        <div>
          <p className="text-[10px] text-[#A89F91] uppercase tracking-wider font-semibold">
            Movimientos del Mes
          </p>
          <p className="text-2xl font-bold text-[#F5EFE6] mt-1 tabular-nums">
            {Math.round(movimientosMesAnim)}
          </p>
        </div>
        <div className="p-3 rounded-xl bg-[#2A2623]/50 text-[#D1B47A]">
          <svg className="w-6 h-6 stroke-[#D1B47A]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
        </div>
      </div>
    </div>
  );
};