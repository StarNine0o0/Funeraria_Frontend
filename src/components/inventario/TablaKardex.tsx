import { useMemo, useState } from 'react';
import { Skeleton } from '../Skeleton';
import type { KardexMovimientoDTO } from '../../types/inventario';
import { formatFechaHora, getTipoMovimientoLabel, getTipoMovimientoColor } from '../../services/inventarioService';

interface TablaKardexProps {
  movimientos: KardexMovimientoDTO[];
  loading: boolean;
}

const SUCURSALES_FILTRO: { value: string; label: string }[] = [
  { value: 'todas', label: 'Todas' },
  { value: 'Sucursal Guerrero', label: 'Sucursal Guerrero' },
  { value: 'Sucursal Cuauhtémoc', label: 'Sucursal Cuauhtémoc' },
];

const TIPOS_MOVIMIENTO_FILTRO: { value: string; label: string }[] = [
  { value: 'todos', label: 'Todos' },
  { value: 'EntradaCompra', label: 'Entrada por Compra' },
  { value: 'SalidaVenta', label: 'Salida por Venta/Servicio' },
  { value: 'AjustePositivo', label: 'Ajuste Positivo' },
  { value: 'AjusteNegativo', label: 'Ajuste Negativo' },
  { value: 'TraspasoEntrada', label: 'Traspaso Entrada' },
  { value: 'TraspasoSalida', label: 'Traspaso Salida' },
];

export const TablaKardex = ({ movimientos, loading }: TablaKardexProps) => {
  const [busqueda, setBusqueda] = useState('');
  const [filtroSucursal, setFiltroSucursal] = useState<string>('todas');
  const [filtroTipo, setFiltroTipo] = useState<string>('todos');
  const [paginaActual, setPaginaActual] = useState(1);
  const elementosPorPagina = 10;

  const movimientosFiltrados = useMemo(() => {
    return movimientos.filter((item) => {
      const query = busqueda.toLowerCase().trim();
      const coincideBusqueda =
        !query ||
        item.productoNombre.toLowerCase().includes(query) ||
        item.referencia.toLowerCase().includes(query);

      const coincideSucursal = filtroSucursal === 'todas' || item.sucursalNombre === filtroSucursal;

      const coincideTipo = filtroTipo === 'todos' || item.tipoMovimiento === filtroTipo;

      return coincideBusqueda && coincideSucursal && coincideTipo;
    });
  }, [movimientos, busqueda, filtroSucursal, filtroTipo]);

  const totalPaginas = Math.ceil(movimientosFiltrados.length / elementosPorPagina) || 1;
  const movimientosPaginados = useMemo(() => {
    const inicio = (paginaActual - 1) * elementosPorPagina;
    return movimientosFiltrados.slice(inicio, inicio + elementosPorPagina);
  }, [movimientosFiltrados, paginaActual]);

  const handleBusquedaChange = (value: string) => {
    setBusqueda(value);
    setPaginaActual(1);
  };

  const handleSucursalChange = (value: string) => {
    setFiltroSucursal(value);
    setPaginaActual(1);
  };

  const handleTipoChange = (value: string) => {
    setFiltroTipo(value);
    setPaginaActual(1);
  };

  const getCantidadDisplay = (movimiento: KardexMovimientoDTO) => {
    const esEntrada = ['EntradaCompra', 'TraspasoEntrada'].includes(movimiento.tipoMovimiento);
    const signo = esEntrada && movimiento.cantidad > 0 ? '+' : '';
    const color = esEntrada && movimiento.cantidad > 0 ? 'text-emerald-400' : 'text-red-400';
    return (
      <span className={`font-mono font-semibold ${color}`}>
        {signo}{movimiento.cantidad}
      </span>
    );
  };

  const getStockTransition = (movimiento: KardexMovimientoDTO) => {
    const cambio = movimiento.stockNuevo - movimiento.stockAnterior;
    const esPositivo = cambio > 0;
    return (
      <div className="flex items-center justify-center gap-1 text-xs">
        <span className="text-[#A89F91] font-mono">{movimiento.stockAnterior}</span>
        <svg className="w-3 h-3 text-[#D1B47A]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
        </svg>
        <span className={`font-mono font-semibold ${esPositivo ? 'text-emerald-400' : 'text-red-400'}`}>
          {movimiento.stockNuevo}
        </span>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Barra de Herramientas */}
      <div className="p-4 rounded-xl bg-[#1A1816] border border-[#2A2623] flex flex-col lg:flex-row gap-3 justify-between items-center text-xs">
        {/* Buscador */}
        <div className="relative w-full lg:w-80">
          <span className="absolute inset-y-0 left-3 flex items-center text-[#A89F91]">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </span>
          <input
            type="text"
            placeholder="Buscar por referencia, folio o producto..."
            value={busqueda}
            onChange={(e) => handleBusquedaChange(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-[#121110] rounded-lg border border-[#2A2623] text-[#F5EFE6] placeholder-[#A89F91]/60 outline-none focus:border-[#D1B47A] transition"
          />
        </div>

        {/* Selectores de Filtro */}
        <div className="flex flex-wrap sm:flex-nowrap w-full lg:w-auto gap-2">
          <select
            value={filtroSucursal}
            onChange={(e) => handleSucursalChange(e.target.value)}
            className="flex-1 sm:flex-none px-3 py-2 bg-[#121110] rounded-lg border border-[#2A2623] text-[#F5EFE6] outline-none focus:border-[#D1B47A]"
          >
            {SUCURSALES_FILTRO.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>

          <select
            value={filtroTipo}
            onChange={(e) => handleTipoChange(e.target.value)}
            className="flex-1 sm:flex-none px-3 py-2 bg-[#121110] rounded-lg border border-[#2A2623] text-[#F5EFE6] outline-none focus:border-[#D1B47A]"
          >
            {TIPOS_MOVIMIENTO_FILTRO.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Tabla de Auditoría */}
      <div className="rounded-xl bg-[#1A1816] border border-[#2A2623] overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#121110] border-b border-[#2A2623] text-[#A89F91] uppercase tracking-wider font-semibold">
                <th className="p-4">Fecha / Hora</th>
                <th className="p-4">Producto</th>
                <th className="p-4">Sucursal</th>
                <th className="p-4">Tipo Movimiento</th>
                <th className="p-4">Referencia / Folio</th>
                <th className="p-4 text-center">Cantidad</th>
                <th className="p-4 text-center">Stock (Ant. → Nue.)</th>
                <th className="p-4">Usuario</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2A2623]">
              {loading ? (
                Array.from({ length: 5 }).map((_, idx) => (
                  <tr key={idx} className="animate-pulse">
                    <td className="p-4"><Skeleton className="h-4 w-28" /></td>
                    <td className="p-4"><Skeleton className="h-4 w-36" /></td>
                    <td className="p-4"><Skeleton className="h-4 w-24" /></td>
                    <td className="p-4"><Skeleton className="h-5 w-24 rounded-full" /></td>
                    <td className="p-4"><Skeleton className="h-4 w-28" /></td>
                    <td className="p-4 text-center"><Skeleton className="h-4 w-16 mx-auto" /></td>
                    <td className="p-4 text-center"><Skeleton className="h-4 w-32 mx-auto" /></td>
                    <td className="p-4"><Skeleton className="h-4 w-20" /></td>
                  </tr>
                ))
              ) : movimientosPaginados.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-12 text-center text-[#A89F91]">
                    No se encontraron movimientos que coincidan con los filtros.
                  </td>
                </tr>
              ) : (
                movimientosPaginados.map((item) => (
                  <tr key={item.id} className="hover:bg-[#121110]/60 transition duration-150">
                    {/* Fecha / Hora */}
                    <td className="p-4 font-mono text-[#A89F91] whitespace-nowrap">
                      {formatFechaHora(item.fecha)}
                    </td>

                    {/* Producto */}
                    <td className="p-4">
                      <p className="font-medium text-[#F5EFE6] text-sm">{item.productoNombre}</p>
                      <p className="text-[10px] text-[#A89F91]">ID: {item.productoId}</p>
                    </td>

                    {/* Sucursal */}
                    <td className="p-4 text-[#F5EFE6]">
                      {item.sucursalNombre}
                    </td>

                    {/* Tipo Movimiento */}
                    <td className="p-4">
                      <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-semibold tracking-wide border ${getTipoMovimientoColor(item.tipoMovimiento)}`}>
                        {getTipoMovimientoLabel(item.tipoMovimiento)}
                      </span>
                    </td>

                    {/* Referencia / Folio */}
                    <td className="p-4 font-mono text-[#D1B47A] text-sm">{item.referencia}</td>

                    {/* Cantidad */}
                    <td className="p-4 text-center">{getCantidadDisplay(item)}</td>

                    {/* Stock Transition */}
                    <td className="p-4 text-center">{getStockTransition(item)}</td>

                    {/* Usuario */}
                    <td className="p-4 text-[#A89F91]">{item.usuario}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Paginación */}
        <div className="p-4 bg-[#121110] border-t border-[#2A2623] flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-[#A89F91]">
          <p>
            Mostrando <span className="text-[#F5EFE6] font-semibold">{movimientosPaginados.length}</span> de{' '}
            <span className="text-[#F5EFE6] font-semibold">{movimientosFiltrados.length}</span> movimientos
          </p>

          <div className="flex items-center gap-2">
            <button
              disabled={paginaActual === 1}
              onClick={() => setPaginaActual((p) => p - 1)}
              className="px-3 py-1.5 rounded-lg bg-[#1A1816] border border-[#2A2623] hover:border-[#D1B47A] text-[#F5EFE6] disabled:opacity-40 disabled:hover:border-[#2A2623] transition cursor-pointer"
            >
              Anterior
            </button>
            <span className="px-2 font-medium text-[#F5EFE6]">
              {paginaActual} / {totalPaginas}
            </span>
            <button
              disabled={paginaActual === totalPaginas || totalPaginas === 0}
              onClick={() => setPaginaActual((p) => p + 1)}
              className="px-3 py-1.5 rounded-lg bg-[#1A1816] border border-[#2A2623] hover:border-[#D1B47A] text-[#F5EFE6] disabled:opacity-40 disabled:hover:border-[#2A2623] transition cursor-pointer"
            >
              Siguiente
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};