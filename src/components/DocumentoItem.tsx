import { useState } from 'react';
import { getStorageUrl } from '../utils/urlHelpers';
import type { DocumentoAdjunto } from '../types/servicios';

interface DocumentoItemProps {
  documento: DocumentoAdjunto;
  onDelete: (id: number) => Promise<void>;
}

export const DocumentoItem = ({ documento, onDelete }: DocumentoItemProps) => {
  const [eliminando, setEliminando] = useState(false);

  const handleConfirmDelete = async () => {
    if (window.confirm(`¿Desea eliminar el documento "${documento.nombreArchivoOriginal}"?`)) {
      try {
        setEliminando(true);
        await onDelete(documento.id);
      } catch (err) {
        setEliminando(false);
      }
    }
  };

  const urlAbsoluta = getStorageUrl(documento.rutaAlmacenamiento);

  return (
    <div className="p-3 rounded-xl bg-[#121110] border border-[#2A2623] flex justify-between items-center transition hover:border-[#D1B47A]/30">
      <div className="flex items-center gap-3 overflow-hidden mr-2">
        <span className="text-lg">📄</span>
        <div className="truncate">
          <p className="font-medium text-[#F5EFE6] text-xs truncate" title={documento.nombreArchivoOriginal}>
            {documento.nombreArchivoOriginal}
          </p>
          <p className="text-[10px] text-[#A89F91]">
            Subido el {new Date(documento.fechaSubida).toLocaleDateString('es-MX')}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {/* Botón Abrir / Ver */}
        <a
          href={urlAbsoluta}
          target="_blank"
          rel="noopener noreferrer"
          className="px-3 py-1.5 rounded-lg border border-[#D1B47A]/40 text-[#D1B47A] text-[11px] hover:bg-[#D1B47A]/10 transition font-medium"
        >
          Ver Documento
        </a>

        {/* Botón Eliminar */}
        <button
          type="button"
          disabled={eliminando}
          onClick={handleConfirmDelete}
          className="p-1.5 rounded-lg border border-red-800/40 text-red-400 hover:bg-red-950/50 hover:text-red-300 transition text-xs disabled:opacity-50"
          title="Eliminar documento"
        >
          {eliminando ? '...' : '🗑️'}
        </button>
      </div>
    </div>
  );
};