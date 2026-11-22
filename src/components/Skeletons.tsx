import { Skeleton } from './Skeleton';

// Skeleton para Tarjetas del Dashboard / Resumen Financiero
export const CardSkeleton = () => {
  return (
    <div className="p-6 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] shadow-sm space-y-3">
      <div className="flex justify-between items-center">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-8 w-8 rounded-full" />
      </div>
      <Skeleton className="h-8 w-36" />
      <Skeleton className="h-3 w-20" />
    </div>
  );
};

// Skeleton para Tablas de Inventario y Servicios
export const TableSkeleton = ({ rows = 5 }: { rows?: number }) => {
  return (
    <div className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] overflow-hidden shadow-sm">
      {/* Encabezado */}
      <div className="p-4 border-b border-[var(--border-color)] flex gap-4 bg-[var(--bg-card)]">
        <Skeleton className="h-4 w-1/4" />
        <Skeleton className="h-4 w-1/4" />
        <Skeleton className="h-4 w-1/4" />
        <Skeleton className="h-4 w-1/4" />
      </div>
      {/* Filas */}
      <div className="divide-y divide-[var(--border-color)]">
        {Array.from({ length: rows }).map((_, index) => (
          <div key={index} className="p-4 flex gap-4 items-center">
            <Skeleton className="h-5 w-1/4" />
            <Skeleton className="h-5 w-1/4" />
            <Skeleton className="h-5 w-1/4" />
            <Skeleton className="h-5 w-1/6" />
          </div>
        ))}
      </div>
    </div>
  );
};