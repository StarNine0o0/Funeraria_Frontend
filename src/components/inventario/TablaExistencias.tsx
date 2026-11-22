import { useMemo, useState } from 'react';
import { Skeleton } from '../Skeleton';
import type { ProductoExistencia } from '../../types/inventario';
import { formatMoneda, getCategoriaColor } from '../../services/inventarioService';

interface TablaExistenciasProps {
  productos: ProductoExistencia[];
  loading: boolean;
  onVerKardex: (producto: ProductoExistencia) => void;
  onAjustarStock: (producto: ProductoExistencia) => void;
  onTraspasar: (producto: ProductoExistencia) => void;
}

const CATEGORIAS_FILTRO: { value: string; label: string }[] = [
  { value: 'todas', label: 'Todas' },
  { value: 'Ataúdes', label: 'Ataúdes' },
  { value: 'Urnas', label: 'Urnas' },
  { value: 'Insumos', label: 'Insumos' },
  { value: 'Equipos en Renta', label: 'Equipos en Renta' },
];

const ALERTAS_FILTRO: { value: string; label: string }[] = [
  { value: 'todas', label: 'Todos' },
  { value: 'bajo', label: 'Stock Bajo' },
];

export const TablaExistencias = ({
  productos,
  loading,
  onVerKardex,
  onAjustarStock,
  onTraspasar,
}: TablaExistenciasProps) => {
  const [busqueda, setBusqueda] = useState('');
  const [filtroCategoria, setFiltroCategoria] = useState<string>('todas');
  const [filtroAlerta, setFiltroAlerta] = useState<string>('todas');
  const [paginaActual, setPaginaActual] = useState(1);
  const elementosPorPagina = 8;

  const productosFiltrados = useMemo(() => {
    return productos.filter((item) => {
      const query = busqueda.toLowerCase().trim();
      const coincideBusqueda =
        !query ||
        item.codigo.toLowerCase().includes(query) ||
        item.nombre.toLowerCase().includes(query);

      const coincideCategoria = filtroCategoria === 'todas' || item.categoria === filtroCategoria;

      const esStockBajo = item.stockTotal <= item.stockMinimo && item.stockMinimo > 0;
      const coincideAlerta =
        filtroAlerta === 'todas' || (filtroAlerta === 'bajo' && esStockBajo);

      return coincideBusqueda && coincideCategoria && coincideAlerta;
    });
  }, [productos, busqueda, filtroCategoria, filtroAlerta]);

  const totalPaginas = Math.ceil(productosFiltrados.length / elementosPorPagina) || 1;
  const productosPaginados = useMemo(() => {
    const inicio = (paginaActual - 1) * elementosPorPagina;
    return productosFiltrados.slice(inicio, inicio + elementosPorPagina);
  }, [productosFiltrados, paginaActual]);

  // Reset a página 1 cuando cambian filtros
  const handleBusquedaChange = (value: string) => {
    setBusqueda(value);
    setPaginaActual(1);
  };

  const handleCategoriaChange = (value: string) => {
    setFiltroCategoria(value);
    setPaginaActual(1);
  };

  const handleAlertaChange = (value: string) => {
    setFiltroAlerta(value);
    setPaginaActual(1);
  };

  const getEstadoBadge = (producto: ProductoExistencia) => {
    const esStockBajo = producto.stockTotal <= producto.stockMinimo && producto.stockMinimo > 0;
    if (!producto.activo) {
      return { label: 'Inactivo', className: 'bg-gray-950/60 text-gray-400 border-gray-800/60' };
    }
    if (esStockBajo) {
      return { label: 'Stock Bajo', className: 'bg-red-950/60 text-red-300 border-red-800/60' };
    }
    return { label: 'Normal', className: 'bg-emerald-950/60 text-emerald-300 border-emerald-800/60' };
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
            placeholder="Buscar por nombre o código..."
            value={busqueda}
            onChange={(e) => handleBusquedaChange(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-[#121110] rounded-lg border border-[#2A2623] text-[#F5EFE6] placeholder-[#A89F91]/60 outline-none focus:border-[#D1B47A] transition"
          />
        </div>

        {/* Selectores de Filtro */}
        <div className="flex flex-wrap sm:flex-nowrap w-full lg:w-auto gap-2">
          <select
            value={filtroCategoria}
            onChange={(e) => handleCategoriaChange(e.target.value)}
            className="flex-1 sm:flex-none px-3 py-2 bg-[#121110] rounded-lg border border-[#2A2623] text-[#F5EFE6] outline-none focus:border-[#D1B47A]"
          >
            {CATEGORIAS_FILTRO.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>

          <select
            value={filtroAlerta}
            onChange={(e) => handleAlertaChange(e.target.value)}
            className="flex-1 sm:flex-none px-3 py-2 bg-[#121110] rounded-lg border border-[#2A2623] text-[#F5EFE6] outline-none focus:border-[#D1B47A]"
          >
            {ALERTAS_FILTRO.map((a) => (
              <option key={a.value} value={a.value}>{a.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Tabla */}
      <div className="rounded-xl bg-[#1A1816] border border-[#2A2623] overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#121110] border-b border-[#2A2623] text-[#A89F91] uppercase tracking-wider font-semibold">
                <th className="p-4">Código</th>
                <th className="p-4">Producto & Categoría</th>
                <th className="p-4 text-center">Stock Guerrero</th>
                <th className="p-4 text-center">Stock Cuauhtémoc</th>
                <th className="p-4 text-center">Stock Total</th>
                <th className="p-4 text-right">Costo / Precio</th>
                <th className="p-4 text-center">Estado</th>
                <th className="p-4 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2A2623]">
              {loading ? (
                Array.from({ length: 5 }).map((_, idx) => (
                  <tr key={idx} className="animate-pulse">
                    <td className="p-4"><Skeleton className="h-4 w-20" /></td>
                    <td className="p-4"><Skeleton className="h-4 w-40" /></td>
                    <td className="p-4 text-center"><Skeleton className="h-4 w-16 mx-auto" /></td>
                    <td className="p-4 text-center"><Skeleton className="h-4 w-16 mx-auto" /></td>
                    <td className="p-4 text-center"><Skeleton className="h-4 w-16 mx-auto" /></td>
                    <td className="p-4 text-right"><Skeleton className="h-4 w-24 ml-auto" /></td>
                    <td className="p-4 text-center"><Skeleton className="h-5 w-20 mx-auto rounded-full" /></td>
                    <td className="p-4 text-center"><Skeleton className="h-7 w-28 mx-auto" /></td>
                  </tr>
                ))
              ) : productosPaginados.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-12 text-center text-[#A89F91]">
                    No se encontraron productos que coincidan con los filtros.
                  </td>
                </tr>
              ) : (
                productosPaginados.map((item) => {
                  const estado = getEstadoBadge(item);
                  return (
                    <tr key={item.id} className="hover:bg-[#121110]/60 transition duration-150">
                      {/* Código */}
                      <td className="p-4 font-mono font-bold text-[#D1B47A] text-sm">{item.codigo}</td>

                      {/* Producto & Categoría */}
                      <td className="p-4">
                        <p className="font-semibold text-[#F5EFE6] text-sm">{item.nombre}</p>
                        <span className={`inline-block text-[10px] font-medium mt-0.5 px-2 py-0.5 rounded ${getCategoriaColor(item.categoria)}`}>
                          {item.categoria}
                        </span>
                      </td>

                      {/* Stock Guerrero */}
                      <td className="p-4 text-center font-medium text-[#F5EFE6]">
                        {item.stockGuerrero}
                      </td>

                      {/* Stock Cuauhtémoc */}
                      <td className="p-4 text-center font-medium text-[#F5EFE6]">
                        {item.stockCuauhtemoc}
                      </td>

                      {/* Stock Total */}
                      <td className="p-4 text-center">
                        <span className={`font-bold text-lg ${
                          item.stockTotal <= item.stockMinimo && item.stockMinimo > 0 ? 'text-red-400' : 'text-[#D1B47A]'
                        }`}>
                          {item.stockTotal}
                        </span>
                        <p className="text-[10px] text-[#A89F91] mt-0.5">Mín: {item.stockMinimo}</p>
                      </td>

                      {/* Costo / Precio */}
                      <td className="p-4 text-right text-sm">
                        <p className="text-[#A89F91]">Costo: {formatMoneda(item.costoCompra)}</p>
                        <p className="font-semibold text-[#F5EFE6]">PVP: {formatMoneda(item.precioVenta)}</p>
                      </td>

                      {/* Estado */}
                      <td className="p-4 text-center">
                        <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-semibold tracking-wide border ${estado.className}`}>
                          {estado.label}
                        </span>
                      </td>

                      {/* Acciones */}
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => onVerKardex(item)}
                            className="px-2.5 py-1.5 rounded-lg border border-[#D1B47A]/40 text-[#D1B47A] hover:bg-[#D1B47A]/10 transition font-medium text-[11px] flex items-center gap-1 cursor-pointer"
                            title="Ver Kárdex"
                          >
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                            </svg>
                            Kárdex
                          </button>

                          <button
                            onClick={() => onAjustarStock(item)}
                            className="px-2.5 py-1.5 rounded-lg border border-blue-800/40 text-blue-400 hover:bg-blue-950/30 transition font-medium text-[11px] flex items-center gap-1 cursor-pointer"
                            title="Ajustar Stock"
                          >
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                            </svg>
                            Ajuste
                          </button>

                          <button
                            onClick={() => onTraspasar(item)}
                            className="px-2.5 py-1.5 rounded-lg border border-purple-800/40 text-purple-400 hover:bg-purple-950/30 transition font-medium text-[11px] flex items-center gap-1 cursor-pointer"
                            title="Traspasar"
                          >
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                            </svg>
                            Traspaso
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Paginación */}
        <div className="p-4 bg-[#121110] border-t border-[#2A2623] flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-[#A89F91]">
          <p>
            Mostrando <span className="text-[#F5EFE6] font-semibold">{productosPaginados.length}</span> de{' '}
            <span className="text-[#F5EFE6] font-semibold">{productosFiltrados.length}</span> productos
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