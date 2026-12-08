import { useState, useEffect, useCallback } from 'react';
import {
  getExpediente,
  subirDocumentoExpediente,
  eliminarDocumentoExpediente,
  agregarCargoExtra,
  eliminarCargoExtra,
} from '../services/servicioFunerarioService';
import type { ExpedienteDetalle, CrearCargoExtraDto } from '../types/servicios';
import { DocumentoItem } from './DocumentoItem';
import { CargosExtrasSection } from './CargosExtrasSection';

interface ModalProps {
  idOrFolio: string | null;
  onClose: () => void;
  onUpdated?: () => void;
}

export const ExpedienteModal = ({ idOrFolio, onClose, onUpdated }: ModalProps) => {
  const [expediente, setExpediente] = useState<ExpedienteDetalle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Subida de Archivos
  const [archivoSelect, setArchivoSelect] = useState<File | null>(null);
  const [tipoDocSelect, setTipoDocSelect] = useState<number>(0); // 0 = Certificado, 1 = Recibo, 2 = Factura, 3 = Otro
  const [subiendo, setSubiendo] = useState(false);

  const cargarDetalle = useCallback(async (identificador: string, silencioso = false) => {
    try {
      if (!silencioso) {
        setLoading(true);
        setError(null);
      }
      const data = await getExpediente(identificador);
      setExpediente(data);
    } catch {
      if (!silencioso) {
        setError('No se pudo obtener la información del expediente.');
      }
    } finally {
      if (!silencioso) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (idOrFolio) {
      cargarDetalle(idOrFolio);
    }
  }, [idOrFolio, cargarDetalle]);

  if (!idOrFolio) return null;

  const handleAgregarCargoExtra = async (nuevo: CrearCargoExtraDto) => {
    if (!expediente) return;
    await agregarCargoExtra(expediente.id, nuevo);
    await cargarDetalle(String(expediente.id), true);
    onUpdated?.();
  };

  const handleEliminarCargoExtra = async (extraId: number) => {
    if (!expediente) return;
    await eliminarCargoExtra(expediente.id, extraId);
    await cargarDetalle(String(expediente.id), true);
    onUpdated?.();
  };

  const handleSubirArchivo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!archivoSelect || !expediente) return;

    try {
      setSubiendo(true);
      const nuevoDoc = await subirDocumentoExpediente(expediente.id, archivoSelect, tipoDocSelect);
      setExpediente({
        ...expediente,
        documentos: [...expediente.documentos, nuevoDoc],
      });
      setArchivoSelect(null);
    } catch (err: any) {
      alert(err.response?.data?.mensaje || 'Error al subir el documento.');
    } finally {
      setSubiendo(false);
    }
  };

  const cargosExtras = expediente?.cargosExtras ?? [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#1A1816] border border-[#2A2623] text-[#F5EFE6] rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl p-6 sm:p-8 space-y-6">

        {/* Encabezado */}
        <div className="flex justify-between items-center border-b border-[#2A2623] pb-4">
          <div>
            <h2 className="text-xl font-serif font-bold text-[#F5EFE6]">
              Expediente: {expediente?.folio || idOrFolio}
            </h2>
            <p className="text-xs text-[#A89F91]">
              Sucursal: <span className="text-[#D1B47A] font-medium">{expediente?.sucursalNombre || 'General'}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-[#A89F91] hover:text-[#F5EFE6] text-lg font-bold cursor-pointer"
          >
            ✕
          </button>
        </div>

        {loading ? (
          <div className="py-12 text-center text-xs text-[#A89F91]">Cargando expediente...</div>
        ) : error ? (
          <div className="p-4 bg-red-950/40 border border-red-800 text-red-300 text-xs rounded-xl">{error}</div>
        ) : expediente ? (
          <div className="space-y-6 text-xs">

            {/* Información General del Difunto */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-[#121110] border border-[#2A2623]">
              <div>
                <p className="text-[10px] text-[#A89F91] uppercase">Nombre del Finado</p>
                <p className="font-semibold text-sm text-[#F5EFE6]">{expediente.nombreFinado}</p>
              </div>
              <div>
                <p className="text-[10px] text-[#A89F91] uppercase">Familiar Responsable</p>
                <p className="font-semibold text-sm text-[#F5EFE6]">{expediente.familiarResponsable}</p>
              </div>
              <div>
                <p className="text-[10px] text-[#A89F91] uppercase">Total Cobrado</p>
                <p className="font-bold text-sm text-[#D1B47A] tabular-nums">
                  ${expediente.totalCobrado.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-[#A89F91] uppercase">Estatus de Pago</p>
                <span
                  className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                    expediente.pagado
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                      : 'bg-amber-950 text-amber-300 border border-amber-800'
                  }`}
                >
                  {expediente.pagado ? 'Liquidado' : 'Pendiente de Pago'}
                </span>
              </div>
            </div>

            {/* Productos y Servicios Contratados */}
            <div className="space-y-3">
              <h3 className="font-serif font-semibold text-sm text-[#D1B47A]">Productos y Servicios Asignados</h3>
              <div className="divide-y divide-[#2A2623] bg-[#121110] rounded-xl border border-[#2A2623] p-4">
                {expediente.detalles.map((d) => (
                  <div key={d.id} className="py-2 flex justify-between items-center">
                    <div>
                      <p className="font-medium text-[#F5EFE6]">{d.productoNombre}</p>
                      <p className="text-[10px] text-[#A89F91]">
                        Cantidad: {d.cantidad} {d.esRenta ? '• (Modo Renta)' : ''}
                      </p>
                    </div>
                    <span className="font-semibold text-[#F5EFE6] tabular-nums">
                      ${(d.precioCobrado * d.cantidad).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Cargos Adicionales / Extras del Expediente */}
            <CargosExtrasSection
              mode="persisted"
              items={cargosExtras}
              sugerirTraslado={expediente.lugarVelacion === 'Domicilio'}
              onAdd={handleAgregarCargoExtra}
              onRemove={handleEliminarCargoExtra}
            />

            {/* Sección de Documentos Adjuntos */}
            <div className="space-y-4 border-t border-[#2A2623] pt-4">
              <h3 className="font-serif font-semibold text-sm text-[#D1B47A]">
                Documentos del Expediente
              </h3>

              {/* Formulario de Subida */}
              <form
                onSubmit={handleSubirArchivo}
                className="flex flex-col sm:flex-row gap-2 bg-[#121110] p-3 rounded-xl border border-[#2A2623]"
              >
                <select
                  value={tipoDocSelect}
                  onChange={(e) => setTipoDocSelect(Number(e.target.value))}
                  className="px-3 py-1.5 bg-[#1A1816] rounded-lg border border-[#2A2623] text-xs text-[#F5EFE6] outline-none focus:border-[#D1B47A]"
                >
                  <option value={0}>Certificado Defunción</option>
                  <option value={1}>Recibo de Pago</option>
                  <option value={2}>Factura</option>
                  <option value={3}>Otro Documento</option>
                </select>

                <input
                  type="file"
                  required
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => setArchivoSelect(e.target.files?.[0] || null)}
                  className="flex-1 text-xs text-[#A89F91] file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:bg-[#2A2623] file:text-xs file:text-[#F5EFE6] cursor-pointer"
                />

                <button
                  type="submit"
                  disabled={subiendo}
                  className="px-4 py-1.5 rounded-lg bg-[#D1B47A] text-[#121110] font-semibold text-xs hover:bg-[#C2A366] transition disabled:opacity-50 cursor-pointer"
                >
                  {subiendo ? 'Subiendo...' : 'Adjuntar'}
                </button>
              </form>

              {/* Lista de Archivos Subidos */}
              <div className="space-y-2">
                {expediente.documentos && expediente.documentos.length > 0 ? (
                  expediente.documentos.map((doc) => (
                    <DocumentoItem
                      key={doc.id}
                      documento={doc}
                      onDelete={async (id: number) => {
                        await eliminarDocumentoExpediente(id);
                        setExpediente({
                          ...expediente,
                          documentos: expediente.documentos.filter((d) => d.id !== id),
                        });
                      }}
                    />
                  ))
                ) : (
                  <p className="text-[11px] text-[#A89F91] text-center py-4 bg-[#121110]/50 rounded-xl border border-dashed border-[#2A2623]">
                    No se han adjuntado documentos a este expediente.
                  </p>
                )}
              </div>
            </div>

          </div>
        ) : null}

      </div>
    </div>
  );
};