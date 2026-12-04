import { useState, useEffect, useCallback } from 'react';
import { InventarioKpis } from './InventarioKpis';
import { TablaExistencias } from './TablaExistencias';
import { TablaKardex } from './TablaKardex';
import { ProductoModal } from './ProductoModal';
import { AjusteStockModal } from './AjusteStockModal';
import { TraspasoModal } from './TraspasoModal';
import type { KpiSummaryDto, ProductoExistencia, KardexMovimientoDTO } from '../../types/inventario';
import { getKpis, getProductos, getKardex } from '../../services/inventarioService';

export const InventarioView = () => {
  // Estado de pestañas
  const [activeTab, setActiveTab] = useState<'existencias' | 'kardex'>('existencias');

  // Datos
  const [kpis, setKpis] = useState<KpiSummaryDto | null>(null);
  const [productos, setProductos] = useState<ProductoExistencia[]>([]);
  const [movimientos, setMovimientos] = useState<KardexMovimientoDTO[]>([]);

  // Loading states (controlan los Skeletons de KPIs y Tablas)
  const [loadingKpis, setLoadingKpis] = useState(true);
  const [loadingProductos, setLoadingProductos] = useState(true);
  const [loadingMovimientos, setLoadingMovimientos] = useState(true);

  // Errores
  const [error, setError] = useState<string | null>(null);

  // Modales
  const [productoModalOpen, setProductoModalOpen] = useState(false);
  const [productoEditar, setProductoEditar] = useState<ProductoExistencia | null>(null);
  const [ajusteModalOpen, setAjusteModalOpen] = useState(false);
  const [productoAjuste, setProductoAjuste] = useState<ProductoExistencia | null>(null);
  const [traspasoModalOpen, setTraspasoModalOpen] = useState(false);
  const [productoTraspaso, setProductoTraspaso] = useState<ProductoExistencia | null>(null);

  // Cargar KPIs
  const cargarKpis = useCallback(async () => {
    try {
      setLoadingKpis(true);
      const data = await getKpis();
      setKpis(data);
    } catch {
      setError('No se pudieron cargar los KPIs de inventario');
    } finally {
      setLoadingKpis(false);
    }
  }, []);

  // Cargar Productos
  const cargarProductos = useCallback(async () => {
    try {
      setLoadingProductos(true);
      const data = await getProductos();
      setProductos(data);
    } catch {
      setError('No se pudo cargar el catálogo de productos');
    } finally {
      setLoadingProductos(false);
    }
  }, []);

  // Cargar Kárdex
  const cargarKardex = useCallback(async () => {
    try {
      setLoadingMovimientos(true);
      const data = await getKardex();
      setMovimientos(data);
    } catch {
      setError('No se pudo cargar el kárdex de movimientos');
    } finally {
      setLoadingMovimientos(false);
    }
  }, []);

  // Carga inicial
  useEffect(() => {
    cargarKpis();
    cargarProductos();
  }, [cargarKpis, cargarProductos]);

  // Cargar kárdex cuando se cambia a esa pestaña
  useEffect(() => {
    if (activeTab === 'kardex') {
      cargarKardex();
    }
  }, [activeTab, cargarKardex]);

  // Handlers para modales
  const handleNuevoProducto = () => {
    setProductoEditar(null);
    setProductoModalOpen(true);
  };

  const handleVerKardex = (_producto: ProductoExistencia) => {
    setProductoAjuste(null);
    setProductoTraspaso(null);
    setActiveTab('kardex');
  };

  const handleAjustarStock = (producto: ProductoExistencia) => {
    setProductoAjuste(producto);
    setAjusteModalOpen(true);
  };

  const handleTraspasar = (producto: ProductoExistencia) => {
    setProductoTraspaso(producto);
    setTraspasoModalOpen(true);
  };

  const handleOperacionExitosa = () => {
    cargarKpis();
    cargarProductos();
    if (activeTab === 'kardex') {
      cargarKardex();
    }
  };

  return (
    <div className="p-6 sm:p-8 space-y-6 text-[#F5EFE6]">
      {/* ENCABEZADO */}
      <div className="animate-enter flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-[#2A2623] pb-6">
        <div>
          <h1 className="text-2xl font-serif font-bold tracking-tight text-[#F5EFE6]">
            Inventario & Kárdex Almacén
          </h1>
          <p className="text-xs text-[#A89F91] mt-1">
            Control de existencias, ajustes de stock, traspasos y auditoría completa de movimientos.
          </p>
        </div>

        <button
          onClick={handleNuevoProducto}
          className="px-5 py-2.5 rounded-xl bg-[#D1B47A] text-[#121110] font-semibold text-xs hover:bg-[#C2A366] active:scale-[0.98] transition-all duration-200 shadow-lg shadow-[#D1B47A]/10 flex items-center gap-2 cursor-pointer"
        >
          <span className="text-sm font-bold">+</span>
          Nuevo Producto
        </button>
      </div>

      {/* KPIs (Muestra CardSkeleton mientras loadingKpis === true) */}
      <InventarioKpis data={kpis} loading={loadingKpis} />

      {/* TABS Y TABLAS (TablaExistencias y TablaKardex manejan sus propios Skeletons con loading) */}
      <div
        style={{ animationDelay: '280ms' }}
        className="animate-enter rounded-xl bg-[#1A1816] border border-[#2A2623] overflow-hidden"
      >
        {/* Tab Headers */}
        <div className="flex border-b border-[#2A2623] bg-[#121110] overflow-x-auto">
          <button
            onClick={() => setActiveTab('existencias')}
            className={`flex-shrink-0 px-6 py-4 text-sm font-semibold uppercase tracking-wider border-b-2 transition cursor-pointer ${
              activeTab === 'existencias'
                ? 'border-[#D1B47A] text-[#D1B47A]'
                : 'border-transparent text-[#A89F91] hover:text-[#F5EFE6]'
            }`}
          >
            <span className="flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
              Existencias & Stock
            </span>
          </button>

          <button
            onClick={() => setActiveTab('kardex')}
            className={`flex-shrink-0 px-6 py-4 text-sm font-semibold uppercase tracking-wider border-b-2 transition cursor-pointer ${
              activeTab === 'kardex'
                ? 'border-[#D1B47A] text-[#D1B47A]'
                : 'border-transparent text-[#A89F91] hover:text-[#F5EFE6]'
            }`}
          >
            <span className="flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              Kárdex & Auditoría
            </span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-4 sm:p-6">
          {activeTab === 'existencias' ? (
            <TablaExistencias
              productos={productos}
              loading={loadingProductos}
              onVerKardex={handleVerKardex}
              onAjustarStock={handleAjustarStock}
              onTraspasar={handleTraspasar}
            />
          ) : (
            <TablaKardex
              movimientos={movimientos}
              loading={loadingMovimientos}
            />
          )}
        </div>
      </div>

      {/* ERROR GLOBAL */}
      {error && (
        <div className="animate-enter p-4 rounded-xl bg-red-950/40 border border-red-800/50 text-red-300 text-sm flex items-center justify-between">
          <span>{error}</span>
          <button
            onClick={() => {
              setError(null);
              cargarKpis();
              cargarProductos();
              if (activeTab === 'kardex') cargarKardex();
            }}
            className="underline text-xs font-semibold text-red-200 hover:text-red-100 cursor-pointer"
          >
            Reintentar
          </button>
        </div>
      )}

      {/* MODALES */}
      <ProductoModal
        isOpen={productoModalOpen}
        onClose={() => {
          setProductoModalOpen(false);
          setProductoEditar(null);
        }}
        onSuccess={handleOperacionExitosa}
        producto={productoEditar}
      />

      <AjusteStockModal
        isOpen={ajusteModalOpen}
        onClose={() => {
          setAjusteModalOpen(false);
          setProductoAjuste(null);
        }}
        onSuccess={handleOperacionExitosa}
        producto={productoAjuste}
      />

      <TraspasoModal
        isOpen={traspasoModalOpen}
        onClose={() => {
          setTraspasoModalOpen(false);
          setProductoTraspaso(null);
        }}
        onSuccess={handleOperacionExitosa}
        producto={productoTraspaso}
      />
    </div>
  );
};