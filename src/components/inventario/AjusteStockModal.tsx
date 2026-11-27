import { useState, useEffect } from 'react';
import { api } from '../../services/api';

import type { ProductoExistencia, RegistrarAjustePayload, TipoAjusteUI, TipoMovimientoInventario, SucursalId } from '../../types/inventario';

interface AjusteStockModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  producto?: ProductoExistencia | null;
}

// Mapeo de UI amigable a valores del backend
const TIPOS_AJUSTE: { value: TipoMovimientoInventario; label: string; color: string; descripcion: string }[] = [
  { value: 'EntradaCompra', label: 'Entrada / Recepción', color: 'text-emerald-400', descripcion: 'Incrementa el stock (compras, devoluciones)' },
  { value: 'SalidaVenta', label: 'Salida / Merma', color: 'text-red-400', descripcion: 'Decrementa el stock (mermas, roturas, uso interno)' },
  { value: 'AjustePositivo', label: 'Ajuste Positivo (Inventario Físico)', color: 'text-blue-400', descripcion: 'Ajuste al alza por inventario cíclico' },
  { value: 'AjusteNegativo', label: 'Ajuste Negativo (Inventario Físico)', color: 'text-amber-400', descripcion: 'Ajuste a la baja por inventario cíclico' },
];

const SUCURSALES: { value: SucursalId; label: string }[] = [
  { value: 1, label: 'Sucursal Guerrero' },
  { value: 2, label: 'Sucursal Cuauhtémoc' },
];

export const AjusteStockModal = ({ isOpen, onClose, onSuccess, producto }: AjusteStockModalProps) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tipoAjuste, setTipoAjuste] = useState<TipoMovimientoInventario>('EntradaCompra');
  const [sucursalId, setSucursalId] = useState<SucursalId>(1);
  const [cantidad, setCantidad] = useState<number>(1);
  const [motivo, setMotivo] = useState<string>('');
  const [stockDisponible, setStockDisponible] = useState<number>(0);

  // Calcular stock disponible según sucursal y tipo de ajuste
  useEffect(() => {
    if (producto) {
      const stock = sucursalId === 1 ? producto.stockGuerrero : producto.stockCuauhtemoc;
      setStockDisponible(stock);
    }
  }, [producto, sucursalId]);

  // Reset form when opening
  useEffect(() => {
    if (isOpen) {
      setError(null);
      setCantidad(1);
      setMotivo('');
      setTipoAjuste('EntradaCompra');
      setSucursalId(1);
    }
  }, [isOpen]);

  const validateForm = (): boolean => {
    if (cantidad <= 0) {
      setError('La cantidad debe ser mayor a 0');
      return false;
    }
    if (!motivo.trim()) {
      setError('El motivo es obligatorio');
      return false;
    }
    // Validar stock disponible para salidas y ajustes negativos
    const esSalida = ['SalidaVenta', 'AjusteNegativo'].includes(tipoAjuste);
    if (esSalida && cantidad > stockDisponible) {
      setError(`Stock insuficiente. Disponible en esta sucursal: ${stockDisponible}`);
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
      const tipoMovimientoBackend: TipoAjusteUI =
        tipoAjuste === 'EntradaCompra' || tipoAjuste === 'AjustePositivo'
          ? 'ENTRADA'
          : 'SALIDA';

      const payload: RegistrarAjustePayload = {
        sucursalId,
        productoId: producto.id,
        tipoMovimiento: tipoMovimientoBackend,
        cantidad,
        motivo: motivo.trim(),
      };

      await api.post('/inventario/ajuste', payload);
      onSuccess();
      onClose();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al registrar el ajuste';
      // Extraer mensaje del response si existe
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

  if (!isOpen) return null;

  const stockActual = producto ? (sucursalId === 1 ? producto.stockGuerrero : producto.stockCuauhtemoc) : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md bg-[#1A1816] border border-[#2A2623] rounded-2xl shadow-2xl overflow-hidden animate-fade-in delay-100">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#2A2623] flex items-center justify-between">
          <h2 className="font-serif text-xl font-semibold text-[#F5EFE6]">Ajustar Stock</h2>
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
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#A89F91]">Stock actual en {sucursalId === 1 ? 'Guerrero' : 'Cuauhtémoc'}:</span>
                <span className="font-bold text-[#F5EFE6]">{stockActual} unidades</span>
              </div>
            </div>
          )}

          {/* Tipo de Ajuste */}
          <div>
            <label className="block text-xs font-medium text-[#A89F91] mb-2">Tipo de Ajuste *</label>
            <div className="space-y-2">
              {TIPOS_AJUSTE.map((tipo) => (
                <label
                  key={tipo.value}
                  className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition ${
                    tipoAjuste === tipo.value
                      ? 'border-[#D1B47A] bg-[#D1B47A]/10'
                      : 'border-[#2A2623] hover:border-[#D1B47A]/50'
                  }`}
                >
                  <input
                    type="radio"
                    name="tipoAjuste"
                    value={tipo.value}
                    checked={tipoAjuste === tipo.value}
                    onChange={() => setTipoAjuste(tipo.value)}
                    disabled={loading}
                    className="w-4 h-4 accent-[#D1B47A] text-[#D1B47A] border-[#2A2623] focus:ring-[#D1B47A]"
                  />
                  <div className="flex-1 text-left">
                    <p className={`font-medium text-sm ${tipo.color}`}>{tipo.label}</p>
                    <p className="text-[11px] text-[#A89F91]">{tipo.descripcion}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Sucursal */}
          <div>
            <label className="block text-xs font-medium text-[#A89F91] mb-1">Sucursal *</label>
            <select
              value={sucursalId}
              onChange={(e) => setSucursalId(Number(e.target.value) as SucursalId)}
              disabled={loading}
              className="w-full px-3 py-2 bg-[#121110] border border-[#2A2623] rounded-lg text-[#F5EFE6] outline-none focus:border-[#D1B47A] transition disabled:opacity-50"
            >
              {SUCURSALES.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>

          {/* Cantidad */}
          <div>
            <label className="block text-xs font-medium text-[#A89F91] mb-1">Cantidad *</label>
            <input
              type="number"
              min="1"
              max={['SalidaVenta', 'AjusteNegativo'].includes(tipoAjuste) ? stockDisponible : 9999}
              value={cantidad}
              onChange={(e) => setCantidad(Math.max(1, parseInt(e.target.value) || 1))}
              disabled={loading}
              className="w-full px-3 py-2 bg-[#121110] border border-[#2A2623] rounded-lg text-[#F5EFE6] placeholder-[#A89F91]/60 outline-none focus:border-[#D1B47A] transition disabled:opacity-50"
              placeholder="1"
            />
            {['SalidaVenta', 'AjusteNegativo'].includes(tipoAjuste) && (
              <p className="text-[11px] text-[#A89F91] mt-1">
                Máximo disponible: <span className="text-[#F5EFE6] font-medium">{stockDisponible}</span>
              </p>
            )}
          </div>

          {/* Motivo */}
          <div>
            <label className="block text-xs font-medium text-[#A89F91] mb-1">Motivo / Observaciones *</label>
            <textarea
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              disabled={loading}
              rows={3}
              className="w-full px-3 py-2 bg-[#121110] border border-[#2A2623] rounded-lg text-[#F5EFE6] placeholder-[#A89F91]/60 outline-none focus:border-[#D1B47A] transition disabled:opacity-50 resize-none"
              placeholder="Ej: Recepción compra COMPRA-402 / Merma por rotura / Ajuste inventario físico"
              required
            />
          </div>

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
                  Registrando...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  Aplicar Ajuste
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};