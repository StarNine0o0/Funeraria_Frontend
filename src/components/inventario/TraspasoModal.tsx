import { useState, useEffect } from 'react';
import { api } from '../../services/api';
import type { ProductoExistencia, TrasladoPayload, SucursalId } from '../../types/inventario';

interface TraspasoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  producto?: ProductoExistencia | null;
}

const SUCURSALES: { value: SucursalId; label: string }[] = [
  { value: 1, label: 'Sucursal Guerrero' },
  { value: 2, label: 'Sucursal Cuauhtémoc' },
];

export const TraspasoModal = ({ isOpen, onClose, onSuccess, producto }: TraspasoModalProps) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sucursalOrigenId, setSucursalOrigenId] = useState<SucursalId>(1);
  const [sucursalDestinoId, setSucursalDestinoId] = useState<SucursalId>(2);
  const [cantidad, setCantidad] = useState<number>(1);
    const [stockOrigen, setStockOrigen] = useState<number>(0);

  // Calcular stock disponible en origen
  useEffect(() => {
    if (producto) {
      const stock = sucursalOrigenId === 1 ? producto.stockGuerrero : producto.stockCuauhtemoc;
      setStockOrigen(stock);
    }
  }, [producto, sucursalOrigenId]);

  // Reset form when opening
  useEffect(() => {
    if (isOpen) {
      setError(null);
      setCantidad(1);
      setSucursalOrigenId(1);
      setSucursalDestinoId(2);
    }
  }, [isOpen]);

  const validateForm = (): boolean => {
    if (sucursalOrigenId === sucursalDestinoId) {
      setError('La sucursal de origen y destino deben ser diferentes');
      return false;
    }
    if (cantidad <= 0) {
      setError('La cantidad debe ser mayor a 0');
      return false;
    }
    if (cantidad > stockOrigen) {
      setError(`Stock insuficiente en origen. Disponible: ${stockOrigen}`);
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm() || !producto) return;

    setLoading(true);
    setError(null);

    try {
      const payload: TrasladoPayload = {
        sucursalOrigenId,
        sucursalDestinoId,
        productoId: producto.id,
        cantidad,
      };

      await api.post('/inventario/traslado', payload);//qyuite el /api
      onSuccess();
      onClose();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al registrar el traspaso';
      if (err && typeof err === 'object' && 'response' in err) {
        const axiosError = err as { response?: { data?: { mensaje?: string } } };
        setError(axiosError.response?.data?.mensaje || errorMessage);
      } else {
        setError(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSwap = () => {
    const temp = sucursalOrigenId;
    setSucursalOrigenId(sucursalDestinoId);
    setSucursalDestinoId(temp);
  };

  if (!isOpen) return null;

  const origenLabel = SUCURSALES.find((s) => s.value === sucursalOrigenId)?.label || '';
  const destinoLabel = SUCURSALES.find((s) => s.value === sucursalDestinoId)?.label || '';
  const stockDestino = producto ? (sucursalDestinoId === 1 ? producto.stockGuerrero : producto.stockCuauhtemoc) : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md bg-[#1A1816] border border-[#2A2623] rounded-2xl shadow-2xl overflow-hidden animate-fade-in delay-100">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#2A2623] flex items-center justify-between">
          <h2 className="font-serif text-xl font-semibold text-[#F5EFE6]">Traspaso entre Sucursales</h2>
          <button
            onClick={onClose}
            disabled={loading}
            className="p-1 rounded-lg text-[#A89F91] hover:text-[#F5EFE6] hover:bg-[#2A2623] transition disabled:opacity-50"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-red-950/40 border border-red-800/50 text-red-300 text-sm flex items-center gap-2">
              <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              {error}
            </div>
          )}

          {/* Info del producto */}
          {producto && (
            <div className="p-4 rounded-lg bg-[#121110] border border-[#2A2623] space-y-2">
              <p className="font-medium text-[#F5EFE6] text-sm">{producto.nombre}</p>
              <p className="text-xs text-[#A89F91]">Código: <span className="text-[#F5EFE6] font-mono">{producto.codigo}</span></p>
            </div>
          )}

          {/* Selector de Sucursales con Swap */}
          <div>
            <label className="block text-xs font-medium text-[#A89F91] mb-3">Sucursales *</label>
            <div className="flex items-center gap-4">
              {/* Origen */}
              <div className="flex-1">
                <label className="block text-[11px] text-[#A89F91] mb-1 uppercase tracking-wider">Origen</label>
                <div className="relative">
                  <select
                    value={sucursalOrigenId}
                    onChange={(e) => setSucursalOrigenId(Number(e.target.value) as SucursalId)}
                    disabled={loading}
                    className="w-full px-3 py-2 bg-[#121110] border border-[#2A2623] rounded-lg text-[#F5EFE6] outline-none focus:border-[#D1B47A] transition disabled:opacity-50 appearance-none pr-8"
                  >
                    {SUCURSALES.map((s) => (
                      <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                    <svg className="w-4 h-4 text-[#A89F91]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
                <p className="text-[11px] text-[#A89F91] mt-1">Stock: <span className="text-[#F5EFE6] font-medium">{stockOrigen}</span></p>
              </div>

              {/* Swap Button */}
              <button
                type="button"
                onClick={handleSwap}
                disabled={loading}
                className="p-2 rounded-lg bg-[#2A2623] hover:bg-[#D1B47A]/20 text-[#D1B47A] border border-[#2A2623] hover:border-[#D1B47A] transition disabled:opacity-50 flex-shrink-0"
                title="Invertir origen y destino"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                </svg>
              </button>

              {/* Destino */}
              <div className="flex-1">
                <label className="block text-[11px] text-[#A89F91] mb-1 uppercase tracking-wider">Destino</label>
                <div className="relative">
                  <select
                    value={sucursalDestinoId}
                    onChange={(e) => setSucursalDestinoId(Number(e.target.value) as SucursalId)}
                    disabled={loading}
                    className="w-full px-3 py-2 bg-[#121110] border border-[#2A2623] rounded-lg text-[#F5EFE6] outline-none focus:border-[#D1B47A] transition disabled:opacity-50 appearance-none pr-8"
                  >
                    {SUCURSALES.map((s) => (
                      <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                    <svg className="w-4 h-4 text-[#A89F91]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
                <p className="text-[11px] text-[#A89F91] mt-1">Stock: <span className="text-[#F5EFE6] font-medium">{stockDestino}</span></p>
              </div>
            </div>
          </div>

          {/* Cantidad */}
          <div>
            <label className="block text-xs font-medium text-[#A89F91] mb-1">Cantidad a Traspasar *</label>
            <input
              type="number"
              min="1"
              max={stockOrigen}
              value={cantidad}
              onChange={(e) => setCantidad(Math.max(1, Math.min(stockOrigen, parseInt(e.target.value) || 1)))}
              disabled={loading}
              className="w-full px-3 py-2 bg-[#121110] border border-[#2A2623] rounded-lg text-[#F5EFE6] placeholder-[#A89F91]/60 outline-none focus:border-[#D1B47A] transition disabled:opacity-50"
              placeholder="1"
            />
            <p className="text-[11px] text-[#A89F91] mt-1">
              Máximo disponible en origen: <span className="text-[#F5EFE6] font-medium">{stockOrigen}</span>
            </p>
          </div>

          {/* Resumen del traspaso */}
          {producto && (
            <div className="p-3 rounded-lg bg-[#D1B47A]/10 border border-[#D1B47A]/30">
              <p className="text-[11px] text-[#A89F91] mb-1">Resumen del movimiento:</p>
              <p className="text-sm font-medium text-[#F5EFE6] flex items-center gap-2">
                <span className="text-[#D1B47A] font-mono">{cantidad}</span>
                <svg className="w-4 h-4 text-[#D1B47A]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
                <span>{origenLabel} → {destinoLabel}</span>
              </p>
            </div>
          )}

          {/* Botones */}
          <div className="flex justify-end gap-3 pt-4 border-t border-[#2A2623]">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 rounded-lg border border-[#2A2623] text-[#A89F91] hover:bg-[#2A2623] hover:text-[#F5EFE6] transition disabled:opacity-50 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 rounded-xl bg-[#D1B47A] hover:bg-[#C2A366] text-[#121110] font-semibold text-sm transition shadow-lg shadow-[#D1B47A]/10 flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <>
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Procesando...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                  </svg>
                  Ejecutar Traspaso
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};