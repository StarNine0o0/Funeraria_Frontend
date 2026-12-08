import { useState, useEffect, useRef } from 'react';
import { getProductos, crearServicioFunerario } from '../services/servicioFunerarioService';
import { SUCURSALES } from '../constants/sucursales';
import { mapearErrorApiLegible } from '../utils/apiErrorMapper';
import type {
  Producto,
  ItemServicioSeleccionado,
  CrearServicioPayload,
  CrearCargoExtraDto,
} from '../types/servicios';

interface NuevoServicioModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const NuevoServicioModal = ({ isOpen, onClose, onSuccess }: NuevoServicioModalProps) => {
  const [productosCat, setProductosCat] = useState<Producto[]>([]);
  const [loadingProds, setLoadingProds] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const errorBannerRef = useRef<HTMLDivElement | null>(null);

  // Formulario
  const [folio, setFolio] = useState('');
  const [sucursalId, setSucursalId] = useState<number>(1);
  const [nombreFinado, setNombreFinado] = useState('');
  const [familiarResponsable, setFamiliarResponsable] = useState('');
  const [tipoDisposicion, setTipoDisposicion] = useState<number>(0);
  const [lugarVelacion, setLugarVelacion] = useState<number>(0);
  const [pagado, setPagado] = useState(false);

  // Carrito de Productos y Cargos Extras
  const [itemsSeleccionados, setItemsSeleccionados] = useState<ItemServicioSeleccionado[]>([]);
  const [cargosExtras, setCargosExtras] = useState<CrearCargoExtraDto[]>([]);
  const [conceptoCargoExtra, setConceptoCargoExtra] = useState('');
  const [montoCargoExtra, setMontoCargoExtra] = useState('');
  const [prodSelectId, setProdSelectId] = useState<string>('');
  const [cantidadInput, setCantidadInput] = useState<number>(1);

  useEffect(() => {
    if (isOpen) {
      setFolio(`FOL-2026-${Math.floor(1000 + Math.random() * 9000)}`);
      setNombreFinado('');
      setFamiliarResponsable('');
      setItemsSeleccionados([]);
      setCargosExtras([]);
      setConceptoCargoExtra('');
      setMontoCargoExtra('');
      setPagado(false);
      setError(null);

      const cargarCatalogo = async () => {
        try {
          setLoadingProds(true);
          const prods = await getProductos();
          setProductosCat(prods);
        } catch {
          setError('No se pudo cargar el catálogo de productos.');
        } finally {
          setLoadingProds(false);
        }
      };
      cargarCatalogo();
    }
  }, [isOpen]);

  // Asegurar que el usuario siempre vea el banner de error si hizo scroll hacia abajo
  useEffect(() => {
    if (error && errorBannerRef.current) {
      errorBannerRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [error]);

  if (!isOpen) return null;

  const handleAgregarProducto = () => {
    if (!prodSelectId) return;
    const prod = productosCat.find((p) => p.id === Number(prodSelectId));
    if (!prod) return;

    setError(null);

    const existeIndex = itemsSeleccionados.findIndex((i) => i.productoId === prod.id);
    if (existeIndex >= 0) {
      const copia = [...itemsSeleccionados];
      copia[existeIndex] = {
        ...copia[existeIndex],
        cantidad: copia[existeIndex].cantidad + cantidadInput,
      };
      setItemsSeleccionados(copia);
    } else {
      setItemsSeleccionados([
        ...itemsSeleccionados,
        {
          productoId: prod.id,
          nombre: prod.nombre,
          cantidad: cantidadInput,
          costoUnitario: prod.costoCompra,
          precioVentaOriginal: prod.precioVenta,
          precioCobradoOverride: prod.precioVenta,
        },
      ]);
    }

    setProdSelectId('');
    setCantidadInput(1);
  };

  const handleRemoverItem = (id: number) => {
    setError(null);
    setItemsSeleccionados(itemsSeleccionados.filter((i) => i.productoId !== id));
  };

  const handlePrecioChange = (id: number, nuevoPrecio: number) => {
    const precioValido = isNaN(nuevoPrecio) || nuevoPrecio < 0 ? 0 : nuevoPrecio;
    setItemsSeleccionados(
      itemsSeleccionados.map((i) =>
        i.productoId === id ? { ...i, precioCobradoOverride: precioValido } : i
      )
    );
  };

  const subtotalProductos = itemsSeleccionados.reduce(
    (acc, item) => acc + (item.precioCobradoOverride ?? item.precioVentaOriginal) * item.cantidad,
    0
  );

  const subtotalExtras = cargosExtras.reduce((acc, extra) => acc + extra.monto, 0);
  const totalCobrado = subtotalProductos + subtotalExtras;

  const handleLugarVelacionChange = (nuevoLugar: number) => {
    setLugarVelacion(nuevoLugar);
    if (sucursalId === 0) {
      setSucursalId(1);
    }
  };

  const handleSucursalChange = (nuevaSucursalId: number) => {
    setSucursalId(nuevaSucursalId);
    setError(null);
  };

  const handleAgregarCargoExtra = () => {
    const conceptoLimpio = conceptoCargoExtra.trim();
    const montoNumerico = Number(montoCargoExtra);
    if (!conceptoLimpio || isNaN(montoNumerico) || montoNumerico <= 0) return;

    setCargosExtras((prev) => [...prev, { concepto: conceptoLimpio, monto: montoNumerico }]);
    setConceptoCargoExtra('');
    setMontoCargoExtra('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (itemsSeleccionados.length === 0) {
      setError('Debe asignar al menos un producto o paquete al servicio.');
      return;
    }

    try {
      setGuardando(true);
      const payload: CrearServicioPayload = {
        folio,
        sucursalId,
        nombreFinado,
        familiarResponsable,
        tipoDisposicion,
        lugarVelacion,
        pagado,
        productos: itemsSeleccionados.map((i) => ({
          productoId: i.productoId,
          cantidad: i.cantidad,
          precioCobradoOverride: i.precioCobradoOverride,
        })),
        cargosExtras: cargosExtras.length > 0 ? cargosExtras : undefined,
      };

      await crearServicioFunerario(payload);
      onSuccess();
      onClose();
    } catch (err: unknown) {
      const mensajeLegible = mapearErrorApiLegible(
        err,
        { productos: productosCat, sucursales: SUCURSALES },
        'Ocurrió un error al registrar el servicio.'
      );
      setError(mensajeLegible);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#1A1816] border border-[#2A2623] text-[#F5EFE6] rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl p-6 sm:p-8 space-y-6">
        {/* Encabezado */}
        <div className="flex justify-between items-center border-b border-[#2A2623] pb-4">
          <div>
            <h2 className="text-xl font-serif font-bold text-[#F5EFE6]">
              Aperturar Servicio Funerario
            </h2>
            <p className="text-xs text-[#A89F91]">
              Folio asignado: <span className="text-[#D1B47A] font-semibold">{folio}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Cerrar modal"
            className="p-2 text-[#A89F91] hover:text-[#F5EFE6] text-lg font-bold cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Banner de Error Humanizado */}
        {error && (
          <div
            ref={errorBannerRef}
            role="alert"
            className="p-4 rounded-xl bg-red-950/50 border border-red-800/60 text-red-200 text-xs flex items-start gap-3 animate-fade-in"
          >
            <svg
              className="w-5 h-5 text-red-400 shrink-0 mt-0.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
              />
            </svg>
            <div className="space-y-1">
              <p className="font-semibold text-red-300">No se pudo completar el registro</p>
              <p className="leading-relaxed">{error}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Fila 1: Datos Principales */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1.5">
              <label className="text-[#A89F91] uppercase tracking-wider font-medium">
                Nombre del Finado (Difunto)
              </label>
              <input
                type="text"
                required
                value={nombreFinado}
                onChange={(e) => setNombreFinado(e.target.value)}
                placeholder="Ej. Juan Pérez Gómez"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#121110] border border-[#2A2623] text-[#F5EFE6] focus:border-[#D1B47A] outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[#A89F91] uppercase tracking-wider font-medium">
                Familiar Responsable
              </label>
              <input
                type="text"
                required
                value={familiarResponsable}
                onChange={(e) => setFamiliarResponsable(e.target.value)}
                placeholder="Ej. María Gómez (Esposa)"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#121110] border border-[#2A2623] text-[#F5EFE6] focus:border-[#D1B47A] outline-none"
              />
            </div>
          </div>

          {/* Fila 2: Lugar Velación, Sucursal Despacho y Disposición */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="space-y-1.5">
              <label className="text-[#A89F91] uppercase tracking-wider font-medium">
                Lugar Velación
              </label>
              <select
                value={lugarVelacion}
                onChange={(e) => handleLugarVelacionChange(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#121110] border border-[#2A2623] text-[#F5EFE6] focus:border-[#D1B47A] outline-none"
              >
                <option value={0}>En Capilla</option>
                <option value={1}>En Domicilio</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[#A89F91] uppercase tracking-wider font-medium flex justify-between items-center">
                <span>{lugarVelacion === 1 ? 'Sucursal (Almacén)' : 'Sucursal Capilla'}</span>
                {lugarVelacion === 1 && (
                  <span className="text-[10px] text-[#D1B47A] lowercase font-normal">
                    (salida de stock)
                  </span>
                )}
              </label>
              <select
                value={sucursalId}
                onChange={(e) => handleSucursalChange(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#121110] border border-[#2A2623] text-[#F5EFE6] focus:border-[#D1B47A] outline-none"
              >
                {SUCURSALES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[#A89F91] uppercase tracking-wider font-medium">
                Tipo Disposición
              </label>
              <select
                value={tipoDisposicion}
                onChange={(e) => setTipoDisposicion(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#121110] border border-[#2A2623] text-[#F5EFE6] focus:border-[#D1B47A] outline-none"
              >
                <option value={0}>Inhumación (Entierro)</option>
                <option value={1}>Cremación</option>
              </select>
            </div>
          </div>

          {/* Fila 3: Selección de Productos */}
          <div className="p-4 rounded-xl bg-[#121110] border border-[#2A2623] space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#D1B47A]">
              Asignar Productos / Servicios
            </h3>

            <div className="flex flex-col sm:flex-row gap-2">
              <select
                value={prodSelectId}
                onChange={(e) => setProdSelectId(e.target.value)}
                disabled={loadingProds}
                className="flex-1 px-3 py-2 rounded-lg bg-[#1A1816] border border-[#2A2623] text-xs text-[#F5EFE6] outline-none"
              >
                <option value="">-- Seleccionar Producto del Catálogo --</option>
                {productosCat.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nombre} ({p.codigo}) - ${p.precioVenta}
                  </option>
                ))}
              </select>

              <input
                type="number"
                min="1"
                value={cantidadInput}
                onChange={(e) => setCantidadInput(Number(e.target.value))}
                className="w-20 px-3 py-2 rounded-lg bg-[#1A1816] border border-[#2A2623] text-xs text-[#F5EFE6] text-center"
              />

              <button
                type="button"
                onClick={handleAgregarProducto}
                className="px-4 py-2 rounded-lg bg-[#D1B47A] text-[#121110] font-semibold text-xs hover:bg-[#C2A366] transition cursor-pointer"
              >
                Agregar
              </button>
            </div>

            {itemsSeleccionados.length > 0 && (
              <div className="divide-y divide-[#2A2623] pt-2">
                {itemsSeleccionados.map((item) => (
                  <div
                    key={item.productoId}
                    className="py-2.5 flex items-center justify-between text-xs gap-3"
                  >
                    <div className="flex-1">
                      <p className="font-medium text-[#F5EFE6]">{item.nombre}</p>
                      <p className="text-[10px] text-[#A89F91]">Cant: {item.cantidad}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-[#A89F91]">Precio: $</span>
                      <input
                        type="number"
                        min="0"
                        value={item.precioCobradoOverride}
                        onChange={(e) => handlePrecioChange(item.productoId, Number(e.target.value))}
                        className="w-24 px-2 py-1 rounded bg-[#1A1816] border border-[#2A2623] text-right font-semibold text-[#D1B47A] tabular-nums"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoverItem(item.productoId)}
                        className="text-red-400 hover:text-red-300 font-bold px-1 cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Fila 4: Cargos Adicionales / Extras */}
          <div className="p-4 rounded-xl bg-[#121110] border border-[#2A2623] space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#D1B47A]">
              Cargos Adicionales / Extras
            </h3>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={conceptoCargoExtra}
                onChange={(e) => setConceptoCargoExtra(e.target.value)}
                placeholder={
                  lugarVelacion === 1 ? 'Ej. Traslado lejano' : 'Descripción del cargo'
                }
                disabled={guardando}
                className="flex-1 px-3 py-2 rounded-lg bg-[#1A1816] border border-[#2A2623] text-xs text-[#F5EFE6] outline-none"
              />
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={montoCargoExtra}
                onChange={(e) => setMontoCargoExtra(e.target.value)}
                placeholder="Monto"
                disabled={guardando}
                className="w-28 px-3 py-2 rounded-lg bg-[#1A1816] border border-[#2A2623] text-xs text-[#F5EFE6] outline-none"
              />
              <button
                type="button"
                disabled={guardando || !conceptoCargoExtra.trim() || Number(montoCargoExtra) <= 0}
                onClick={handleAgregarCargoExtra}
                className="px-4 py-2 rounded-lg bg-[#D1B47A] text-[#121110] font-semibold text-xs hover:bg-[#C2A366] transition disabled:opacity-50 cursor-pointer"
              >
                Agregar
              </button>
            </div>
            {cargosExtras.length > 0 && (
              <ul className="divide-y divide-[#2A2623] text-xs">
                {cargosExtras.map((extra, idx) => (
                  <li key={idx} className="py-2 flex items-center justify-between gap-3">
                    <span className="text-[#F5EFE6]">{extra.concepto}</span>
                    <span className="flex items-center gap-3 text-[#D1B47A] tabular-nums">
                      ${extra.monto.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                      <button
                        type="button"
                        onClick={() => setCargosExtras((prev) => prev.filter((_, i) => i !== idx))}
                        aria-label="Eliminar cargo extra"
                        className="text-red-400 hover:text-red-300 font-bold cursor-pointer"
                      >
                        ✕
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Fila 5: Total y Estatus de Pago */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 p-4 rounded-xl bg-[#221F1C] border border-[#2A2623]">
            <label className="flex items-center gap-2 text-xs text-[#F5EFE6] cursor-pointer">
              <input
                type="checkbox"
                checked={pagado}
                onChange={(e) => setPagado(e.target.checked)}
                className="w-4 h-4 accent-[#D1B47A] rounded"
              />
              <span>Marcar como Liquidado / Pagado</span>
            </label>

            <div className="text-left sm:text-right w-full sm:w-auto">
              {subtotalExtras > 0 && (
                <span className="text-[11px] text-[#A89F91] block tabular-nums">
                  Productos: $
                  {subtotalProductos.toLocaleString('es-MX', { minimumFractionDigits: 2 })} +
                  Extras: ${subtotalExtras.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                </span>
              )}
              <span className="text-[10px] uppercase text-[#A89F91] tracking-wider block">
                Total a Cobrar
              </span>
              <span className="text-xl font-serif font-bold text-[#D1B47A] tabular-nums">
                ${totalCobrado.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>

          {/* Botones de Acción */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-[#2A2623] text-xs text-[#A89F91] hover:bg-[#221F1C] transition cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={guardando}
              className="px-6 py-2.5 rounded-xl bg-[#D1B47A] hover:bg-[#C2A366] text-[#121110] font-semibold text-xs transition shadow-md disabled:opacity-50 cursor-pointer"
            >
              {guardando ? 'Guardando Expediente...' : 'Confirmar y Guardar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};