import type { Producto } from '../types/servicios';
import type { SucursalCatalogo } from '../constants/sucursales';

interface ErrorContextoCatalogo {
  productos?: Producto[];
  sucursales?: readonly SucursalCatalogo[];
}

interface HttpErrorShape {
  message?: string;
  response?: {
    data?:
      | string
      | {
          mensaje?: string;
          message?: string;
          detail?: string;
          title?: string;
        };
  };
}

/**
 * Extrae el mensaje de error de la API y reemplaza identificadores técnicos
 * (ej. "producto ID 1", "sucursal 2") por sus nombres legibles en el catálogo.
 */
export const mapearErrorApiLegible = (
  err: unknown,
  contexto: ErrorContextoCatalogo = {},
  fallback = 'Ocurrió un error al procesar la solicitud.'
): string => {
  const errorObj = err as HttpErrorShape;
  const data = errorObj?.response?.data;

  let mensajeCrudo = fallback;

  if (typeof data === 'string' && data.trim()) {
    mensajeCrudo = data.trim();
  } else if (data && typeof data === 'object') {
    mensajeCrudo =
      data.mensaje || data.message || data.detail || data.title || errorObj.message || fallback;
  } else if (errorObj?.message) {
    mensajeCrudo = errorObj.message;
  }

  let mensajeLegible = mensajeCrudo;

  // Traducir "producto ID X" -> "'Nombre del Producto'"
  if (contexto.productos?.length) {
    mensajeLegible = mensajeLegible.replace(
      /producto\s+(?:ID\s*)?#?(\d+)/gi,
      (match, idStr: string) => {
        const producto = contexto.productos?.find((p) => p.id === Number(idStr));
        return producto ? `el producto "${producto.nombre}"` : match;
      }
    );
    // Limpiar posible duplicación "el el producto"
    mensajeLegible = mensajeLegible.replace(/\bel\s+el\s+producto\b/gi, 'el producto');
  }

  // Traducir "sucursal ID Y" o "sucursal Y" -> "Sucursal Cuauhtémoc"
  if (contexto.sucursales?.length) {
    mensajeLegible = mensajeLegible.replace(
      /sucursal\s+(?:ID\s*)?#?(\d+)/gi,
      (match, idStr: string) => {
        const sucursal = contexto.sucursales?.find((s) => s.id === Number(idStr));
        return sucursal ? sucursal.nombre : match;
      }
    );
  }

  return mensajeLegible;
};