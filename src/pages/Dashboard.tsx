import { useState, useEffect } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { CardSkeleton, TableSkeleton } from '../components/Skeletons';
import { NuevoServicioModal } from '../components/NuevoServicioModal';
import { ExpedienteModal } from '../components/ExpedienteModal';
import { getDashboardData, type DashboardDTO } from '../services/dashboardService';
import { ServiciosView } from '../components/ServiciosView';
import { InventarioView } from '../components/inventario/InventarioView';
import type { ServicioResumenApi } from '../types/dashboard';

export const Dashboard = () => {
  // Estado para la Pestaña Activa ('resumen' | 'servicios' | 'inventario')
  const [activeTab, setActiveTab] = useState<'resumen' | 'servicios' | 'inventario'>('resumen');

  const [data, setData] = useState<DashboardDTO | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Estados de Modales
  const [isNuevoModalOpen, setIsNuevoModalOpen] = useState(false);
  const [selectedExpedienteId, setSelectedExpedienteId] = useState<string | null>(null);

  const fetchResumen = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await getDashboardData();
      setData(result);
    } catch {
      setError('No se pudieron cargar los datos del servidor.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResumen();
  }, []);

  const formatMoneda = (cantidad: any) => {
    const num = Number(cantidad);
    if (isNaN(num) || cantidad === null || cantidad === undefined) return '$0.00';
    return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(num);
  };

  const formatFecha = (fechaRaw: string) => {
    if (!fechaRaw) return '';
    const date = new Date(fechaRaw);
    if (isNaN(date.getTime())) return fechaRaw;
    return date.toLocaleDateString('es-MX', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  const resolverTipoDisposicion = (tipo: string) => {
    if (tipo === 'Inhumacion') return 'Inhumación';
    if (tipo === 'Cremacion') return 'Cremación';
    if (tipo === 'Donacion') return 'Donación';
    return tipo;
  };

  return (
    <DashboardLayout activeTab={activeTab} setActiveTab={setActiveTab}>
      {/* VISTA DE INVENTARIO & KÁRDEX */}
      {activeTab === 'inventario' ? (
        <InventarioView />
      ) : activeTab === 'servicios' ? (
        <ServiciosView />
      ) : (
        /* VISTA DE RESUMEN OPERATIVO (GENERAL) */
        <div className="max-w-7xl mx-auto space-y-8">
          
          {/* Encabezado */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#F5EFE6]">
                Resumen Operativo
              </h1>
              <p className="text-xs sm:text-sm text-[#A89F91]">
                Monitoreo financiero y estado de servicios en tiempo real.
              </p>
            </div>
            <button
              onClick={() => setIsNuevoModalOpen(true)}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#D1B47A] hover:bg-[#C2A366] text-[#121110] font-semibold text-sm transition shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Nuevo Servicio
            </button>
          </div>

          {error && (
            <div className="p-4 rounded-xl bg-red-950/40 border border-red-800/50 text-red-300 text-sm flex items-center justify-between">
              <span>{error}</span>
              <button onClick={fetchResumen} className="underline text-xs font-semibold">Reintentar</button>
            </div>
          )}

          {/* MÉTRICAS FINANCIERAS */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <CardSkeleton /><CardSkeleton /><CardSkeleton />
            </div>
          ) : data && data.financiero ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              <div className="p-6 rounded-2xl bg-gradient-to-br from-[#1F1C19] to-[#161412] border border-[#D1B47A]/30 shadow-lg relative overflow-hidden">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-xs font-medium uppercase tracking-wider text-[#D1B47A]">Ingresos Totales</span>
                  <span className="px-2.5 py-1 rounded-full bg-[#2D4F3C] text-emerald-300 text-[11px] font-semibold">
                    {data.financiero.totalServicios ?? 0} Servicios
                  </span>
                </div>
                <p className="text-3xl font-serif font-bold text-[#F5EFE6]">{formatMoneda(data.financiero.ingresosTotales)}</p>
              </div>

              <div className="p-6 rounded-2xl bg-[#1A1816] border border-[#2A2623] shadow-sm">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-xs font-medium uppercase tracking-wider text-[#A89F91]">Costos Operativos</span>
                </div>
                <p className="text-3xl font-serif font-bold text-[#F5EFE6]">{formatMoneda(data.financiero.costosTotales)}</p>
              </div>

              <div className="p-6 rounded-2xl bg-[#1A1816] border border-[#2A2623] shadow-sm sm:col-span-2 lg:col-span-1">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-xs font-medium uppercase tracking-wider text-[#A89F91]">Utilidad Neta</span>
                  <span className="px-2.5 py-1 rounded-full bg-[#D1B47A]/10 text-[#D1B47A] text-[11px] font-semibold">
                    Margen {data.financiero.margenGananciaPorcentaje || '0%'}
                  </span>
                </div>
                <p className="text-3xl font-serif font-bold text-[#D1B47A]">{formatMoneda(data.financiero.utilidadNeta)}</p>
              </div>
            </div>
          ) : null}

          {/* TABLA DE SERVICIOS & DISTRIBUCIÓN */}
          {loading ? (
            <TableSkeleton rows={5} />
          ) : data ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 p-6 rounded-2xl bg-[#1A1816] border border-[#2A2623] space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="font-serif font-semibold text-lg text-[#F5EFE6]">Servicios Recientes</h3>
                  <span className="text-xs text-[#A89F91]">Haga clic en una fila para ver expediente</span>
                </div>

                {/* Tabla Escritorio */}
                <div className="hidden sm:block overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#2A2623] text-[#A89F91] uppercase tracking-wider">
                        <th className="pb-3">Folio</th>
                        <th className="pb-3">Finado</th>
                        <th className="pb-3">Tipo</th>
                        <th className="pb-3">Fecha</th>
                        <th className="pb-3 text-right">Importe</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#2A2623]">
                      {data.serviciosRecientes && data.serviciosRecientes.length > 0 ? (
                        data.serviciosRecientes.map((servicio: ServicioResumenApi) => (
                          <tr
                            key={servicio.id}
                            onClick={() => setSelectedExpedienteId(servicio.id.toString())}
                            className="hover:bg-[#221F1C] cursor-pointer transition"
                          >
                            <td className="py-3.5 font-medium text-[#D1B47A]">{servicio.folio}</td>
                            <td className="py-3.5 text-[#F5EFE6]">
                              <p className="font-medium">{servicio.nombreFinado}</p>
                              <p className="text-[10px] text-[#A89F91]">Resp: {servicio.familiarResponsable}</p>
                            </td>
                            <td className="py-3.5">
                              <span className="px-2 py-1 rounded-md bg-amber-950/40 text-amber-300 border border-amber-800/40">
                                {resolverTipoDisposicion(servicio.tipoDisposicion)}
                              </span>
                            </td>
                            <td className="py-3.5 text-[#A89F91]">{formatFecha(servicio.fechaServicio)}</td>
                            <td className="py-3.5 text-right font-semibold text-[#F5EFE6]">{formatMoneda(servicio.totalCobrado)}</td>
                          </tr>
                        ))
                      ) : (
                        <tr><td colSpan={5} className="py-6 text-center text-[#A89F91]">Sin servicios.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Tarjetas Móvil */}
                <div className="sm:hidden space-y-3">
                  {data.serviciosRecientes && data.serviciosRecientes.map((servicio: ServicioResumenApi) => (
                    <div
                      key={servicio.id}
                      onClick={() => setSelectedExpedienteId(servicio.id.toString())}
                      className="p-4 rounded-xl bg-[#121110] border border-[#2A2623] flex justify-between items-center cursor-pointer active:scale-[0.99] transition"
                    >
                      <div>
                        <p className="font-semibold text-xs text-[#D1B47A]">{servicio.folio}</p>
                        <p className="text-[11px] text-[#F5EFE6] font-medium">{servicio.nombreFinado}</p>
                        <p className="text-[10px] text-[#A89F91]">
                          {resolverTipoDisposicion(servicio.tipoDisposicion)} • {formatFecha(servicio.fechaServicio)}
                        </p>
                      </div>
                      <span className="font-bold text-xs text-[#D1B47A]">{formatMoneda(servicio.totalCobrado)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Distribución por Tipo */}
              <div className="p-6 rounded-2xl bg-[#1A1816] border border-[#2A2623] flex flex-col justify-start space-y-6 shadow-sm">
                <div className="flex items-center justify-between border-b border-[#2A2623] pb-4">
                  <h3 className="font-serif font-semibold text-lg text-[#F5EFE6]">Distribución por Tipo</h3>
                  <span className="text-[10px] text-[#A89F91] uppercase tracking-wider bg-[#221F1C] px-2.5 py-1 rounded-md border border-[#2A2623]">General</span>
                </div>
                <div className="space-y-5 pt-1">
                  {data.financiero && data.financiero.resumenDisposicion && data.financiero.resumenDisposicion.map((item: { tipoDisposicion: string; cantidad: number }) => {
                    const cantidad = item.cantidad || 0;
                    const porcentaje = data.financiero.totalServicios > 0 ? Math.round((cantidad / data.financiero.totalServicios) * 100) : 0;
                    return (
                      <div key={item.tipoDisposicion} className="space-y-2">
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-[#F5EFE6] font-medium tracking-wide flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-[#D1B47A]"></span>
                            {resolverTipoDisposicion(item.tipoDisposicion)}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <span className="text-[#D1B47A] font-bold text-sm">{porcentaje}%</span>
                            <span className="text-[#A89F91] text-[11px]">({cantidad})</span>
                          </div>
                        </div>
                        <div className="w-full h-3 rounded-lg bg-[#121110] border border-[#2A2623] p-0.5 overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-[#B89B62] to-[#D1B47A] rounded-md transition-all duration-700 ease-out shadow-inner" style={{ width: `${porcentaje}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="pt-4 border-t border-[#2A2623]/60 flex items-center justify-between text-[11px] text-[#A89F91]">
                  <span>Total registros:</span>
                  <span className="font-semibold text-[#F5EFE6]">{data.financiero?.totalServicios ?? 0} expedientes</span>
                </div>
              </div>
            </div>
          ) : null}
          </div>
        )}

      {/* MODALES INTEGRADOS */}
      <NuevoServicioModal
        isOpen={isNuevoModalOpen}
        onClose={() => setIsNuevoModalOpen(false)}
        onSuccess={fetchResumen}
      />

      <ExpedienteModal
        idOrFolio={selectedExpedienteId}
        onClose={() => setSelectedExpedienteId(null)}
      />
    </DashboardLayout>
  );
};