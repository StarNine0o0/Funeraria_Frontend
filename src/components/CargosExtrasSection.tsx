import { useState, useRef } from 'react';
import type { CrearCargoExtraDto } from '../types/servicios';

export interface CargoExtraItemView {
  id?: number;
  concepto: string;
  monto: number;
  fechaRegistro?: string;
}

interface CargosExtrasSectionProps {
  items: CargoExtraItemView[];
  onAdd: (nuevo: CrearCargoExtraDto) => Promise<void> | void;
  onRemove: (indexOrId: number) => Promise<void> | void;
  mode: 'draft' | 'persisted';
  sugerirTraslado?: boolean;
  disabled?: boolean;
}

const CONCEPTOS_RAPIDOS = [
  'Servicio de cafetería',
  'Traslado lejano / distancia',
  'Día extra de velación',
  'Otro concepto',
];

export const CargosExtrasSection = ({
  items,
  onAdd,
  onRemove,
  mode,
  sugerirTraslado = false,
  disabled = false,
}: CargosExtrasSectionProps) => {
  const [abierto, setAbierto] = useState<boolean>(mode === 'persisted' || items.length > 0);
  const [concepto, setConcepto] = useState<string>('');
  const [montoInput, setMontoInput] = useState<string>('');
  const [errorLocal, setErrorLocal] = useState<string | null>(null);
  const [procesando, setProcesando] = useState<boolean>(false);

  const conceptoInputRef = useRef<HTMLInputElement>(null);
  const montoInputRef = useRef<HTMLInputElement>(null);

  const subtotalExtras = items.reduce((acc, item) => acc + item.monto, 0);

  const handleSeleccionRapida = (preset: string) => {
    setErrorLocal(null);
    if (preset === 'Otro concepto') {
      setConcepto('');
      requestAnimationFrame(() => conceptoInputRef.current?.focus());
    } else {
      setConcepto(preset);
      requestAnimationFrame(() => montoInputRef.current?.focus());
    }
  };

  const handleAgregar = async () => {
    setErrorLocal(null);
    const conceptoLimpio = concepto.trim();
    const montoNumerico = Number(montoInput);

    if (!conceptoLimpio) {
      setErrorLocal('Escribe o selecciona un concepto para el cargo adicional.');
      conceptoInputRef.current?.focus();
      return;
    }

    if (isNaN(montoNumerico) || montoNumerico <= 0) {
      setErrorLocal('Ingresa un monto válido mayor a $0.00.');
      montoInputRef.current?.focus();
      return;
    }

    try {
      setProcesando(true);
      await onAdd({ concepto: conceptoLimpio, monto: montoNumerico });
      setConcepto('');
      setMontoInput('');
    } catch (err: any) {
      setErrorLocal(err?.response?.data?.message || err?.response?.data?.mensaje || 'No se pudo agregar el cargo extra.');
    } finally {
      setProcesando(false);
    }
  };

  // Divulgación progresiva en modo creación cuando aún no se abre ni hay extras
  if (mode === 'draft' && !abierto && items.length === 0) {
    return (
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3 rounded-xl bg-[#121110]/70 border border-dashed border-[#2A2623] hover:border-[#D1B47A]/50 transition">
        <div className="text-xs">
          <span className="text-[#F5EFE6] font-medium">¿Requiere cargos adicionales?</span>
          <span className="text-[#A89F91] block sm:inline sm:ml-1.5">
            {sugerirTraslado
              ? 'Velación en domicilio: puedes añadir traslado por distancia, cafetería o días extra.'
              : 'Cafetería, traslado lejano o días extra de velación.'}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setAbierto(true)}
          disabled={disabled}
          className="px-3.5 py-1.5 rounded-lg border border-[#D1B47A]/40 text-[#D1B47A] hover:bg-[#D1B47A]/10 text-xs font-semibold transition shrink-0 cursor-pointer"
        >
          + Agregar cargo extra
        </button>
      </div>
    );
  }

  return (
    <div className="p-4 rounded-xl bg-[#121110] border border-[#2A2623] space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#D1B47A]">
            Cargos Adicionales / Extras
          </h3>
          <p className="text-[11px] text-[#A89F91]">
            Conceptos operativos variables (no descuentan stock de almacén).
          </p>
        </div>

        {subtotalExtras > 0 && (
          <span className="text-xs font-semibold text-[#D1B47A] tabular-nums">
            Subtotal: ${subtotalExtras.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
          </span>
        )}
      </div>

      {/* Píldoras de selección rápida */}
      <div className="flex flex-wrap gap-1.5">
        {CONCEPTOS_RAPIDOS.map((preset) => {
          const activo = concepto === preset;
          const destacarTraslado = sugerirTraslado && preset.startsWith('Traslado') && !concepto;
          return (
            <button
              key={preset}
              type="button"
              disabled={disabled || procesando}
              onClick={() => handleSeleccionRapida(preset)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition cursor-pointer ${
                activo
                  ? 'bg-[#D1B47A] text-[#121110] border-[#D1B47A]'
                  : destacarTraslado
                  ? 'bg-amber-950/30 text-[#D1B47A] border-[#D1B47A]/50 hover:bg-[#D1B47A]/15'
                  : 'bg-[#1A1816] text-[#A89F91] border-[#2A2623] hover:border-[#D1B47A]/40 hover:text-[#F5EFE6]'
              }`}
            >
              + {preset}
            </button>
          );
        })}
      </div>

      {/* Formulario de captura */}
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          ref={conceptoInputRef}
          type="text"
          maxLength={150}
          value={concepto}
          disabled={disabled || procesando}
          onChange={(e) => setConcepto(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleAgregar();
            }
          }}
          placeholder="Concepto (ej. Traslado a comunidad, 1 día extra de velación...)"
          className="flex-1 px-3 py-2 rounded-lg bg-[#1A1816] border border-[#2A2623] text-xs text-[#F5EFE6] placeholder-[#A89F91]/60 focus:border-[#D1B47A] outline-none"
        />

        <div className="relative sm:w-32">
          <span className="absolute inset-y-0 left-3 flex items-center text-xs text-[#A89F91]">$</span>
          <input
            ref={montoInputRef}
            type="number"
            min="0.01"
            step="0.01"
            value={montoInput}
            disabled={disabled || procesando}
            onChange={(e) => setMontoInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAgregar();
              }
            }}
            placeholder="0.00"
            className="w-full pl-7 pr-3 py-2 rounded-lg bg-[#1A1816] border border-[#2A2623] text-xs text-right font-semibold text-[#D1B47A] focus:border-[#D1B47A] outline-none tabular-nums"
          />
        </div>

        <button
          type="button"
          onClick={handleAgregar}
          disabled={disabled || procesando}
          className="px-4 py-2 rounded-lg bg-[#221F1C] border border-[#D1B47A]/50 text-[#D1B47A] hover:bg-[#D1B47A] hover:text-[#121110] font-semibold text-xs transition disabled:opacity-50 cursor-pointer"
        >
          {procesando ? 'Guardando...' : 'Añadir Extra'}
        </button>
      </div>

      {errorLocal && (
        <p className="text-[11px] text-red-400">{errorLocal}</p>
      )}

      {/* Listado de cargos extra agregados */}
      {items.length > 0 && (
        <div className="divide-y divide-[#2A2623] pt-1">
          {items.map((item, idx) => {
            const key = item.id ?? `${item.concepto}-${idx}`;
            const removeIdentifier = mode === 'persisted' && item.id !== undefined ? item.id : idx;

            return (
              <div key={key} className="py-2 flex items-center justify-between text-xs gap-3">
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-[#F5EFE6] truncate">{item.concepto}</p>
                  {item.fechaRegistro && (
                    <p className="text-[10px] text-[#A89F91]">
                      Registrado:{' '}
                      {new Date(item.fechaRegistro).toLocaleDateString('es-MX', {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-semibold text-[#D1B47A] tabular-nums">
                    +${item.monto.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                  </span>
                  <button
                    type="button"
                    disabled={disabled || procesando}
                    onClick={() => onRemove(removeIdentifier)}
                    title="Eliminar cargo adicional"
                    className="text-red-400 hover:text-red-300 font-bold px-1 cursor-pointer disabled:opacity-40"
                  >
                    ✕
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};