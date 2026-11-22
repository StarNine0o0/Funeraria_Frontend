import { useState, useEffect } from 'react';
import { createProducto, updateProducto } from '../../services/inventarioService';
import type { ProductoExistencia, ProductoFormData, CategoriaProducto } from '../../types/inventario';

interface ProductoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  producto?: ProductoExistencia | null; // null = crear, objeto = editar
}

const CATEGORIAS: CategoriaProducto[] = ['Ataúdes', 'Urnas', 'Insumos', 'Equipos en Renta'];

export const ProductoModal = ({ isOpen, onClose, onSuccess, producto }: ProductoModalProps) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<ProductoFormData>({
    codigo: '',
    nombre: '',
    categoria: 'Ataúdes',
    costoCompra: 0,
    precioVenta: 0,
    stockMinimo: 1,
  });

  // Cargar datos si es edición
  useEffect(() => {
    if (producto) {
      setFormData({
        codigo: producto.codigo,
        nombre: producto.nombre,
        categoria: producto.categoria as CategoriaProducto,
        costoCompra: producto.costoCompra,
        precioVenta: producto.precioVenta,
        stockMinimo: producto.stockMinimo,
      });
    } else {
      setFormData({
        codigo: '',
        nombre: '',
        categoria: 'Ataúdes',
        costoCompra: 0,
        precioVenta: 0,
        stockMinimo: 1,
      });
    }
    setError(null);
  }, [producto, isOpen]);

  const validateForm = (): boolean => {
    if (!formData.codigo.trim()) {
      setError('El código es obligatorio');
      return false;
    }
    if (!formData.nombre.trim()) {
      setError('El nombre es obligatorio');
      return false;
    }
    if (formData.costoCompra < 0) {
      setError('El costo de compra no puede ser negativo');
      return false;
    }
    if (formData.precioVenta < 0) {
      setError('El precio de venta no puede ser negativo');
      return false;
    }
    if (formData.stockMinimo < 0) {
      setError('El stock mínimo no puede ser negativo');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    setError(null);

    try {
      if (producto) {
        await updateProducto(producto.id, formData);
      } else {
        await createProducto(formData);
      }
      onSuccess();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const isEditing = !!producto;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md bg-[#1A1816] border border-[#2A2623] rounded-2xl shadow-2xl overflow-hidden animate-fade-in delay-100">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#2A2623] flex items-center justify-between">
          <h2 className="font-serif text-xl font-semibold text-[#F5EFE6]">
            {isEditing ? 'Editar Producto' : 'Nuevo Producto'}
          </h2>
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

          {/* Código */}
          <div>
            <label className="block text-xs font-medium text-[#A89F91] mb-1">Código *</label>
            <input
              type="text"
              value={formData.codigo}
              onChange={(e) => setFormData({ ...formData, codigo: e.target.value.toUpperCase() })}
              disabled={loading || isEditing} // No permitir editar código en edición
              className="w-full px-3 py-2 bg-[#121110] border border-[#2A2623] rounded-lg text-[#F5EFE6] placeholder-[#A89F91]/60 outline-none focus:border-[#D1B47A] transition disabled:opacity-50 disabled:cursor-not-allowed"
              placeholder="Ej: ATAUD-001"
              required
            />
          </div>

          {/* Nombre */}
          <div>
            <label className="block text-xs font-medium text-[#A89F91] mb-1">Nombre *</label>
            <input
              type="text"
              value={formData.nombre}
              onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
              disabled={loading}
              className="w-full px-3 py-2 bg-[#121110] border border-[#2A2623] rounded-lg text-[#F5EFE6] placeholder-[#A89F91]/60 outline-none focus:border-[#D1B47A] transition disabled:opacity-50"
              placeholder="Ej: Ataúd Premium Roble"
              required
            />
          </div>

          {/* Categoría */}
          <div>
            <label className="block text-xs font-medium text-[#A89F91] mb-1">Categoría *</label>
            <select
              value={formData.categoria}
              onChange={(e) => setFormData({ ...formData, categoria: e.target.value as CategoriaProducto })}
              disabled={loading}
              className="w-full px-3 py-2 bg-[#121110] border border-[#2A2623] rounded-lg text-[#F5EFE6] outline-none focus:border-[#D1B47A] transition disabled:opacity-50"
            >
              {CATEGORIAS.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Grid para Costo y Precio */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#A89F91] mb-1">Costo Compra (MXN) *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.costoCompra}
                onChange={(e) => setFormData({ ...formData, costoCompra: parseFloat(e.target.value) || 0 })}
                disabled={loading}
                className="w-full px-3 py-2 bg-[#121110] border border-[#2A2623] rounded-lg text-[#F5EFE6] placeholder-[#A89F91]/60 outline-none focus:border-[#D1B47A] transition disabled:opacity-50"
                placeholder="0.00"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#A89F91] mb-1">Precio Venta (MXN) *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.precioVenta}
                onChange={(e) => setFormData({ ...formData, precioVenta: parseFloat(e.target.value) || 0 })}
                disabled={loading}
                className="w-full px-3 py-2 bg-[#121110] border border-[#2A2623] rounded-lg text-[#F5EFE6] placeholder-[#A89F91]/60 outline-none focus:border-[#D1B47A] transition disabled:opacity-50"
                placeholder="0.00"
              />
            </div>
          </div>

          {/* Stock Mínimo */}
          <div>
            <label className="block text-xs font-medium text-[#A89F91] mb-1">Stock Mínimo (Alerta) *</label>
            <input
              type="number"
              min="0"
              value={formData.stockMinimo}
              onChange={(e) => setFormData({ ...formData, stockMinimo: parseInt(e.target.value) || 0 })}
              disabled={loading}
              className="w-full px-3 py-2 bg-[#121110] border border-[#2A2623] rounded-lg text-[#F5EFE6] placeholder-[#A89F91]/60 outline-none focus:border-[#D1B47A] transition disabled:opacity-50"
              placeholder="1"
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
                  Guardando...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  {isEditing ? 'Actualizar' : 'Crear'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};