import { useState, useEffect } from 'react';
import { getProductos, crearServicioFunerario } from '../services/servicioFunerarioService';
import type { Producto, ItemServicioSeleccionado, CrearServicioPayload } from '../types/servicios';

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

  // Formulario
  const [folio, setFolio] = useState('');
  const [sucursalId, setSucursalId] = useState<number>(1);
  const [nombreFinado, setNombreFinado] = useState('');
  const [familiarResponsable, setFamiliarResponsable] = useState('');
  const [tipoDisposicion, setTipoDisposicion] = useState<number>(0);
  const [lugarVelacion, setLugarVelacion] = useState<number>(0);
  const [pagado, setPagado] = useState(false);

  // Carrito de Productos
  const [itemsSeleccionados, setItemsSeleccionados] = useState<ItemServicioSeleccionado[]>([]);
  const [prodSelectId, setProdSelectId] = useState<string>('');
  const [cantidadInput, setCantidadInput] = useState<number>(1);

  useEffect(() => {
    if (isOpen) {
      // Regenerar Folio único y resetear estados al abrir el modal
      setFolio(`FOL-2026-${Math.floor(1000 + Math.random() * 9000)}`);
      setNombreFinado('');
      setFamiliarResponsable('');
      setItemsSeleccionados([]);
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

  if (!isOpen) return null;

  const handleAgregarProducto = () => {
    if (!prodSelectId) return;
    const prod = productosCat.find((p) => p.id === Number(prodSelectId));
    if (!prod) return;

    const existeIndex = itemsSeleccionados.findIndex((i) => i.productoId === prod.id);
    if (existeIndex >= 0) {
      const copi = [...itemsSeleccionados];
      copi[existeIndex].cantidad += cantidadInput;
      setItemsSeleccionados(copi);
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

  const totalCobrado = itemsSeleccionados.reduce(
    (acc, item) => acc + (item.precioCobradoOverride ?? item.precioVentaOriginal) * item.cantidad,
    0
  );

  // 1. Al cambiar Lugar de Velación, conservamos siempre una sucursal válida (por defecto 1: Guerrero)
const handleLugarVelacionChange = (nuevoLugar: number) => {
  setLugarVelacion(nuevoLugar);
  if (sucursalId === 0) {
    setSucursalId(1); // Nos aseguramos de que nunca viaje un ID 0
  }
};

// 2. En el handleSubmit mandamos la sucursal seleccionada para que de ahí se reste el inventario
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
    };

    await crearServicioFunerario(payload);
    onSuccess();
    onClose();
  } catch (err: any) {
    setError(err.response?.data?.mensaje || 'Ocurrió un error al registrar el servicio.');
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
            <h2 className="text-xl font-serif font-bold text-[#F5EFE6]">Aperturar Servicio Funerario</h2>
            <p className="text-xs text-[#A89F91]">Folio asignado: <span className="text-[#D1B47A] font-semibold">{folio}</span></p>
          </div>
          <button onClick={onClose} className="p-2 text-[#A89F91] hover:text-[#F5EFE6] text-lg font-bold">✕</button>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-red-950/40 border border-red-800/50 text-red-300 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Fila 1: Datos Principales */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1.5">
              <label className="text-[#A89F91] uppercase tracking-wider font-medium">Nombre del Finado (Difunto)</label>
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
              <label className="text-[#A89F91] uppercase tracking-wider font-medium">Familiar Responsable</label>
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
  {/* Selector 1: Lugar de Velación */}
  <div className="space-y-1.5">
    <label className="text-[#A89F91] uppercase tracking-wider font-medium">Lugar Velación</label>
    <select
      value={lugarVelacion}
      onChange={(e) => handleLugarVelacionChange(Number(e.target.value))}
      className="w-full px-3.5 py-2.5 rounded-lg bg-[#121110] border border-[#2A2623] text-[#F5EFE6] focus:border-[#D1B47A] outline-none"
    >
      <option value={0}>En Capilla</option>
      <option value={1}>En Domicilio</option>
    </select>
  </div>

  {/* Selector 2: Sucursal (Cambia dinámicamente de etiqueta según la velación) */}
  <div className="space-y-1.5">
    <label className="text-[#A89F91] uppercase tracking-wider font-medium flex justify-between items-center">
      <span>{lugarVelacion === 1 ? 'Sucursal (Almacén)' : 'Sucursal Capilla'}</span>
      {lugarVelacion === 1 && (
        <span className="text-[10px] text-[#D1B47A] lowercase font-normal">(salida de stock)</span>
      )}
    </label>
    <select
      value={sucursalId}
      onChange={(e) => setSucursalId(Number(e.target.value))}
      className="w-full px-3.5 py-2.5 rounded-lg bg-[#121110] border border-[#2A2623] text-[#F5EFE6] focus:border-[#D1B47A] outline-none"
    >
      <option value={1}>Sucursal Guerrero</option>
      <option value={2}>Sucursal Cuauhtémoc</option>
    </select>
  </div>

  {/* Selector 3: Tipo Disposición */}
  <div className="space-y-1.5">
    <label className="text-[#A89F91] uppercase tracking-wider font-medium">Tipo Disposición</label>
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
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#D1B47A]">Asignar Productos / Servicios</h3>
            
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
                className="px-4 py-2 rounded-lg bg-[#D1B47A] text-[#121110] font-semibold text-xs hover:bg-[#C2A366] transition"
              >
                Agregar
              </button>
            </div>

            {/* Lista de Productos Asignados */}
            {itemsSeleccionados.length > 0 && (
              <div className="divide-y divide-[#2A2623] pt-2">
                {itemsSeleccionados.map((item) => (
                  <div key={item.productoId} className="py-2.5 flex items-center justify-between text-xs gap-3">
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
                        className="w-24 px-2 py-1 rounded bg-[#1A1816] border border-[#2A2623] text-right font-semibold text-[#D1B47A]"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoverItem(item.productoId)}
                        className="text-red-400 hover:text-red-300 font-bold px-1"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Fila 4: Total y Estatus de Pago */}
          <div className="flex justify-between items-center p-4 rounded-xl bg-[#221F1C] border border-[#2A2623]">
            <label className="flex items-center gap-2 text-xs text-[#F5EFE6] cursor-pointer">
              <input
                type="checkbox"
                checked={pagado}
                onChange={(e) => setPagado(e.target.checked)}
                className="w-4 h-4 accent-[#D1B47A] rounded"
              />
              <span>Marcar como Liquidado / Pagado</span>
            </label>

            <div className="text-right">
              <span className="text-[10px] uppercase text-[#A89F91] tracking-wider block">Total a Cobrar</span>
              <span className="text-xl font-serif font-bold text-[#D1B47A]">
                ${totalCobrado.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>

          {/* Botones de Acción */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-[#2A2623] text-xs text-[#A89F91] hover:bg-[#221F1C] transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={guardando}
              className="px-6 py-2.5 rounded-xl bg-[#D1B47A] hover:bg-[#C2A366] text-[#121110] font-semibold text-xs transition shadow-md disabled:opacity-50"
            >
              {guardando ? 'Guardando Expediente...' : 'Confirmar y Guardar'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};