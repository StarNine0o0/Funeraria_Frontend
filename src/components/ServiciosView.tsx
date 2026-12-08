import { useState, useEffect, useMemo } from 'react';
import { listarServicios, marcarServicioPagado } from '../services/servicioFunerarioService';
import type { ServicioFunerarioListDto } from '../types/servicios';
import { NuevoServicioModal } from './NuevoServicioModal';
import { ExpedienteModal } from './ExpedienteModal';
import { useAnimatedNumber } from '../hooks/useAnimatedNumber';
import { CardSkeleton } from './Skeletons';

export const ServiciosView = () => {
  const [servicios, setServicios] = useState<ServicioFunerarioListDto[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [pagandoId, setPagandoId] = useState<number | null>(null);

  // Estados para Filtros y Búsqueda
  const [busqueda, setBusqueda] = useState<string>('');
  const [filtroSucursal, setFiltroSucursal] = useState<number>(0); // 0 = Todas, 1 = Guerrero, 2 = Cuauhtémoc
  const [filtroPago, setFiltroPago] = useState<string>('todos'); // 'todos', 'pagados', 'pendientes'
  const [filtroVelacion, setFiltroVelacion] = useState<string>('todos'); // 'todos', 'capilla', 'domicilio'

  // Modales
  const [modalNuevoOpen, setModalNuevoOpen] = useState<boolean>(false);
  const [expedienteIdSeleccionado, setExpedienteIdSeleccionado] = useState<string | null>(null);

  // Paginación
  const [paginaActual, setPaginaActual] = useState<number>(1);
  const elementosPorPagina = 8;

  // Helpers de presentación (Única fuente de verdad para velación)
  const esVelacionCapilla = (lugar: string | number) =>
    lugar === 'CapillaFuneraria' || lugar === 'Capilla' || lugar === 0;

  const esVelacionDomicilio = (lugar: string | number) =>
    lugar === 'Domicilio' || lugar === 1;

  // Cargar lista de servicios desde la API
  const cargarServicios = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await listarServicios();
      setServicios(data);
    } catch {
      setError('No se pudieron obtener los servicios funerarios registrados.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarServicios();
  }, []);

  // Marcar rápido como liquidado en caja
  const handleMarcarPagado = async (servicioId: number) => {
    if (pagandoId !== null) return;
    if (!window.confirm('¿Desea marcar este expediente como Liquidado / Pagado?')) return;

    try {
      setPagandoId(servicioId);
      await marcarServicioPagado(servicioId);
      setServicios((prev) =>
        prev.map((s) => (s.id === servicioId ? { ...s, pagado: true } : s))
      );
    } catch {
      alert('Ocurrió un error al actualizar el estatus de pago.');
    } finally {
      setPagandoId(null);
    }
  };

  // Cálculo de KPIs acumulados
  const kpis = useMemo(() => {
    const totalServicios = servicios.length;
    const activosCapilla = servicios.filter((s) => esVelacionCapilla(s.lugarVelacion)).length;
    const activosDomicilio = servicios.filter((s) => esVelacionDomicilio(s.lugarVelacion)).length;
    const pendientes = servicios.filter((s) => !s.pagado);
    const montoPendiente = pendientes.reduce((acc, s) => acc + s.totalCobrado, 0);

    return {
      totalServicios,
      activosCapilla,
      activosDomicilio,
      conteoPendientes: pendientes.length,
      montoPendiente,
    };
  }, [servicios]);

  const totalServiciosAnim = useAnimatedNumber(kpis.totalServicios);
  const capillaAnim = useAnimatedNumber(kpis.activosCapilla);
  const domicilioAnim = useAnimatedNumber(kpis.activosDomicilio);
  const montoPendienteAnim = useAnimatedNumber(kpis.montoPendiente);
  const conteoPendientesAnim = useAnimatedNumber(kpis.conteoPendientes);

  // Filtrado dinámico en memoria
  const serviciosFiltrados = useMemo(() => {
    return servicios.filter((item) => {
      const query = busqueda.toLowerCase().trim();
      const coincideBusqueda =
        !query ||
        item.folio.toLowerCase().includes(query) ||
        item.nombreFinado.toLowerCase().includes(query) ||
        item.familiarResponsable.toLowerCase().includes(query);

      const coincideSucursal = filtroSucursal === 0 || item.sucursalId === filtroSucursal;

      const coincidePago =
        filtroPago === 'todos' ||
        (filtroPago === 'pagados' && item.pagado) ||
        (filtroPago === 'pendientes' && !item.pagado);

      const coincideVelacion =
        filtroVelacion === 'todos' ||
        (filtroVelacion === 'capilla' && esVelacionCapilla(item.lugarVelacion)) ||
        (filtroVelacion === 'domicilio' && esVelacionDomicilio(item.lugarVelacion));

      return coincideBusqueda && coincideSucursal && coincidePago && coincideVelacion;
    });
  }, [servicios, busqueda, filtroSucursal, filtroPago, filtroVelacion]);

  // Paginación de la tabla
  const totalPaginas = Math.ceil(serviciosFiltrados.length / elementosPorPagina) || 1;
  const serviciosPaginados = useMemo(() => {
    const inicio = (paginaActual - 1) * elementosPorPagina;
    return serviciosFiltrados.slice(inicio, inicio + elementosPorPagina);
  }, [serviciosFiltrados, paginaActual]);

  return (
    <div className="space-[#121110] p-6 sm:p-8 space-y-6 text-[#F5EFE6]">
      {/* ENCABEZADO Y KPIS METRICOS */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-[#2A2623] pb-6">
        <div>
          <h1 className="text-2xl font-serif font-bold tracking-tight text-[#F5EFE6]">
            Servicios Funerarios
          </h1>
          <p className="text-xs text-[#A89F91] mt-1">
            Gestión operativa de expedientes, asignación de capillas y control de cobros.
          </p>
        </div>

        <button
          onClick={() => setModalNuevoOpen(true)}
          className="px-5 py-2.5 rounded-xl bg-[#D1B47A] text-[#121110] font-semibold text-xs hover:bg-[#C2A366] transition shadow-lg shadow-[#D1B47A]/10 flex items-center gap-2 cursor-pointer"
        >
          <span className="text-sm font-bold">+</span>
          Aperturar Nuevo Servicio
        </button>
      </div>

      {/* TARJETAS DE KPIS CON SKELETON + CONTEO ANIMADO */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* KPI 1: Total Expedientes */}
          <div
            style={{ animationDelay: '60ms' }}
            className="animate-enter p-4 rounded-xl bg-[#1A1816] border border-[#2A2623] hover:border-[#3D3732] transition-all duration-300 hover:-translate-y-0.5 flex items-center justify-between"
          >
            <div>
              <p className="text-[10px] text-[#A89F91] uppercase tracking-wider font-semibold">
                Total Expedientes
              </p>
              <p className="text-2xl font-bold text-[#F5EFE6] mt-1 tabular-nums">
                {Math.round(totalServiciosAnim)}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-[#2A2623]/50 text-[#D1B47A]">
              <svg className="w-6 h-6 stroke-[#D1B47A]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
              </svg>
            </div>
          </div>

          {/* KPI 2: Velación en Capilla */}
          <div
            style={{ animationDelay: '120ms' }}
            className="animate-enter p-4 rounded-xl bg-[#1A1816] border border-[#2A2623] hover:border-[#D1B47A]/40 transition-all duration-300 hover:-translate-y-0.5 flex items-center justify-between"
          >
            <div>
              <p className="text-[10px] text-[#A89F91] uppercase tracking-wider font-semibold">
                Velación en Capilla
              </p>
              <p className="text-2xl font-bold text-[#D1B47A] mt-1 tabular-nums">
                {Math.round(capillaAnim)}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-[#2A2623]/50 text-[#D1B47A]">
              <svg className="w-6 h-6 stroke-[#D1B47A]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V10l-7-5-7 5v11m14 0H5m14 0h2M5 21H3m6-10h6m-6 4h6m-4 6v-4h2v4" />
              </svg>
            </div>
          </div>

          {/* KPI 3: Velación en Domicilio */}
          <div
            style={{ animationDelay: '180ms' }}
            className="animate-enter p-4 rounded-xl bg-[#1A1816] border border-[#2A2623] hover:border-[#3D3732] transition-all duration-300 hover:-translate-y-0.5 flex items-center justify-between"
          >
            <div>
              <p className="text-[10px] text-[#A89F91] uppercase tracking-wider font-semibold">
                Velación en Domicilio
              </p>
              <p className="text-2xl font-bold text-[#F5EFE6] mt-1 tabular-nums">
                {Math.round(domicilioAnim)}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-[#2A2623]/50 text-[#A89F91]">
              <svg className="w-6 h-6 stroke-[#F5EFE6]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
            </div>
          </div>

          {/* KPI 4: Saldo por Cobrar */}
          <div
            style={{ animationDelay: '240ms' }}
            className="animate-enter p-4 rounded-xl bg-[#1A1816] border border-[#2A2623] hover:border-amber-700/40 transition-all duration-300 hover:-translate-y-0.5 flex items-center justify-between"
          >
            <div>
              <p className="text-[10px] text-[#A89F91] uppercase tracking-wider font-semibold">
                Saldo por Cobrar
              </p>
              <p className="text-2xl font-bold text-amber-400 mt-1 tabular-nums">
                ${montoPendienteAnim.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
              <p className="text-[10px] text-[#A89F91] tabular-nums">
                {Math.round(conteoPendientesAnim)} expedientes pendientes
              </p>
            </div>
            <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-800/40 text-amber-400">
              <svg className="w-6 h-6 stroke-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V6m0 12v-2m0 0c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>
      )}

      {/* BARRA DE HERRAMIENTAS Y FILTROS */}
      <div className="p-4 rounded-xl bg-[#1A1816] border border-[#2A2623] flex flex-col lg:flex-row gap-3 justify-between items-center text-xs">
        <div className="relative w-full lg:w-80">
          <span className="absolute inset-y-0 left-3 flex items-center text-[#A89F91]">🔍</span>
          <input
            type="text"
            placeholder="Buscar por folio, finado o familiar..."
            value={busqueda}
            onChange={(e) => {
              setBusqueda(e.target.value);
              setPaginaActual(1);
            }}
            className="w-full pl-9 pr-3 py-2 bg-[#121110] rounded-lg border border-[#2A2623] text-[#F5EFE6] placeholder-[#A89F91]/60 outline-none focus:border-[#D1B47A] transition"
          />
        </div>

        <div className="flex flex-wrap sm:flex-nowrap w-full lg:w-auto gap-2">
          <select
            value={filtroSucursal}
            onChange={(e) => {
              setFiltroSucursal(Number(e.target.value));
              setPaginaActual(1);
            }}
            className="flex-1 sm:flex-none px-3 py-2 bg-[#121110] rounded-lg border border-[#2A2623] text-[#F5EFE6] outline-none focus:border-[#D1B47A]"
          >
            <option value={0}>Todas las Sucursales</option>
            <option value={1}>Sucursal Guerrero</option>
            <option value={2}>Sucursal Cuauhtémoc</option>
          </select>

          <select
            value={filtroPago}
            onChange={(e) => {
              setFiltroPago(e.target.value);
              setPaginaActual(1);
            }}
            className="flex-1 sm:flex-none px-3 py-2 bg-[#121110] rounded-lg border border-[#2A2623] text-[#F5EFE6] outline-none focus:border-[#D1B47A]"
          >
            <option value="todos">Todos los Pagos</option>
            <option value="pagados">Liquidados</option>
            <option value="pendientes">Pendientes</option>
          </select>

          <select
            value={filtroVelacion}
            onChange={(e) => {
              setFiltroVelacion(e.target.value);
              setPaginaActual(1);
            }}
            className="flex-1 sm:flex-none px-3 py-2 bg-[#121110] rounded-lg border border-[#2A2623] text-[#F5EFE6] outline-none focus:border-[#D1B47A]"
          >
            <option value="todos">Toda Velación</option>
            <option value="capilla">En Capilla</option>
            <option value="domicilio">En Domicilio</option>
          </select>
        </div>
      </div>

      {/* 3. TABLA PRINCIPAL DE EXPEDIENTES */}
      <div className="rounded-xl bg-[#1A1816] border border-[#2A2623] overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#121110] border-b border-[#2A2623] text-[#A89F91] uppercase tracking-wider font-semibold">
                <th className="p-4">Folio / Fecha</th>
                <th className="p-4">Finado (Difunto) & Responsable</th>
                <th className="p-4">Disposición & Velación</th>
                <th className="p-4">Sucursal / Almacén</th>
                <th className="p-4 text-right">Total Cobrado</th>
                <th className="p-4 text-center">Estatus Pago</th>
                <th className="p-4 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2A2623]">
              {loading ? (
                Array.from({ length: 5 }).map((_, idx) => (
                  <tr key={idx} className="animate-pulse">
                    <td className="p-4"><div className="h-4 bg-[#2A2623] rounded w-24"></div></td>
                    <td className="p-4"><div className="h-4 bg-[#2A2623] rounded w-36 mb-1"></div><div className="h-3 bg-[#2A2623]/60 rounded w-24"></div></td>
                    <td className="p-4"><div className="h-4 bg-[#2A2623] rounded w-28"></div></td>
                    <td className="p-4"><div className="h-4 bg-[#2A2623] rounded w-28"></div></td>
                    <td className="p-4 text-right"><div className="h-4 bg-[#2A2623] rounded w-20 ml-auto"></div></td>
                    <td className="p-4 text-center"><div className="h-5 bg-[#2A2623] rounded-full w-20 mx-auto"></div></td>
                    <td className="p-4 text-center"><div className="h-7 bg-[#2A2623] rounded w-20 mx-auto"></div></td>
                  </tr>
                ))
              ) : error ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-red-400 bg-red-950/20">
                    {error}
                  </td>
                </tr>
              ) : serviciosPaginados.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-12 text-center text-[#A89F91]">
                    No se encontraron expedientes que coincidan con los filtros seleccionados.
                  </td>
                </tr>
              ) : (
                serviciosPaginados.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-[#121110]/60 transition duration-150"
                  >
                    {/* Folio y Fecha */}
                    <td className="p-4">
                      <p className="font-mono font-bold text-[#D1B47A]">{item.folio}</p>
                      <p className="text-[10px] text-[#A89F91] mt-0.5">
                        {new Date(item.fechaServicio).toLocaleDateString('es-MX', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </p>
                    </td>

                    {/* Finado y Familiar */}
                    <td className="p-4">
                      <p className="font-semibold text-[#F5EFE6] text-sm">{item.nombreFinado}</p>
                      <p className="text-[11px] text-[#A89F91]">
                        Resp: <span className="text-[#F5EFE6]/80">{item.familiarResponsable}</span>
                      </p>
                    </td>

                    {/* Disposición y Velación */}
                    <td className="p-4">
                      <p className="font-medium text-[#F5EFE6]">
                        {item.tipoDisposicion === 'Inhumacion' ? 'Inhumación' : item.tipoDisposicion === 'Cremacion' ? 'Cremación' : item.tipoDisposicion}
                      </p>
                      <span className="inline-block text-[10px] text-[#D1B47A] font-medium mt-0.5">
                        {esVelacionCapilla(item.lugarVelacion) ? '🏛️ En Capilla' : esVelacionDomicilio(item.lugarVelacion) ? '🏡 En Domicilio' : item.lugarVelacion}
                      </span>
                    </td>

                    {/* Sucursal */}
                    <td className="p-4 text-[#A89F91]">
                      {item.sucursalNombre || (item.sucursalId === 1 ? 'Sucursal Guerrero' : 'Sucursal Cuauhtémoc')}
                    </td>

                    {/* Total Cobrado */}
                    <td className="p-4 text-right font-bold text-[#F5EFE6] text-sm tabular-nums">
                      ${item.totalCobrado.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                    </td>

                    {/* Estatus de Pago */}
                    <td className="p-4 text-center">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-semibold tracking-wide border ${
                          item.pagado
                            ? 'bg-emerald-950/60 text-emerald-300 border-emerald-800/60'
                            : 'bg-amber-950/60 text-amber-300 border-amber-800/60'
                        }`}
                      >
                        {item.pagado ? 'Liquidado' : 'Pendiente'}
                      </span>
                    </td>

                    {/* Acciones */}
                    <td className="p-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => setExpedienteIdSeleccionado(String(item.id))}
                          className="px-3 py-1.5 rounded-lg border border-[#D1B47A]/40 text-[#D1B47A] hover:bg-[#D1B47A]/10 transition font-medium text-[11px] flex items-center gap-1 cursor-pointer"
                          title="Abrir Expediente"
                        >
                          👁️ Expediente
                        </button>

                        {!item.pagado && (
                          <button
                            onClick={() => handleMarcarPagado(item.id)}
                            disabled={pagandoId === item.id}
                            className="p-1.5 rounded-lg border border-emerald-800/40 text-emerald-400 hover:bg-emerald-950/50 transition text-xs cursor-pointer disabled:opacity-40"
                            title="Marcar como Liquidado en Caja"
                          >
                            {pagandoId === item.id ? '⏳' : '💵'}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* 4. PAGINACION Y PIE DE TABLA */}
        <div className="p-4 bg-[#121110] border-t border-[#2A2623] flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-[#A89F91]">
          <p>
            Mostrando <span className="text-[#F5EFE6] font-semibold">{serviciosPaginados.length}</span> de{' '}
            <span className="text-[#F5EFE6] font-semibold">{serviciosFiltrados.length}</span> expedientes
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

      {/* MODALES CONECTADOS */}
      {modalNuevoOpen && (
        <NuevoServicioModal
          isOpen={modalNuevoOpen}
          onClose={() => setModalNuevoOpen(false)}
          onSuccess={() => {
            setModalNuevoOpen(false);
            cargarServicios();
          }}
        />
      )}

      {expedienteIdSeleccionado && (
        <ExpedienteModal
          idOrFolio={expedienteIdSeleccionado}
          onClose={() => setExpedienteIdSeleccionado(null)}
          onUpdated={cargarServicios}
        />
      )}
    </div>
  );
};