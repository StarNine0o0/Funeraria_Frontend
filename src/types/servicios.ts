export interface Producto {
  id: number;
  codigo: string;
  nombre: string;
  medidas?: string;
  tipo: number | string; // Enum TipoProducto
  costoCompra: number;
  precioVenta: number;
  activo: boolean;
}

export interface ItemServicioSeleccionado {
  productoId: number;
  nombre: string;
  cantidad: number;
  precioCobradoOverride?: number;
  costoUnitario: number;
  precioVentaOriginal: number;
}

export interface CargoExtra {
  id: number;
  servicioFunerarioId: number;
  concepto: string;
  monto: number;
  fechaRegistro: string;
}

export interface CrearCargoExtraDto {
  concepto: string;
  monto: number;
}

// Payload para crear servicio (frontend) - se transforma al command del backend
export interface CrearServicioPayload {
  folio: string;
  sucursalId: number;
  nombreFinado: string;
  familiarResponsable: string;
  tipoDisposicion: number; // 0 = Inhumacion, 1 = Cremacion, 2 = Donacion
  lugarVelacion: number; // 0 = Capilla, 1 = Domicilio
  pagado: boolean;
  productos: {
    productoId: number;
    cantidad: number;
    precioCobradoOverride?: number;
  }[];
  cargosExtras?: CrearCargoExtraDto[];
  fechaServicio?: string; // ISO string
}

// Enums del backend (ahora serializados como strings con JsonStringEnumConverter)
export type TipoDisposicion = 'Inhumacion' | 'Cremacion';
export type LugarVelacion = 'CapillaFuneraria' | 'Domicilio';
export type TipoDocumentoServicio = 'CertificadoDefuncion' | 'ReciboPago' | 'Factura' | 'Otro';

export interface DocumentoAdjunto {
  id: number;
  tipoDoc: TipoDocumentoServicio;
  nombreArchivoOriginal: string;
  rutaAlmacenamiento: string;
  fechaSubida: string;
}

export interface Sucursal {
  id: number;
  nombre: string;
}

export interface DetalleServicioResponseDto {
  id: number;
  productoId: number;
  productoNombre: string;
  cantidad: number;
  esRenta: boolean;
  costoUnitario: number;
  precioCobrado: number;
}

export interface ExpedienteDetalle {
  id: number;
  folio: string;
  sucursalId: number;
  sucursalNombre?: string;
  nombreFinado: string;
  familiarResponsable: string;
  tipoDisposicion: TipoDisposicion;
  lugarVelacion: LugarVelacion;
  fechaServicio: string;
  totalCobrado: number;
  costoTotal: number;
  utilidad: number;
  pagado: boolean;
  detalles: DetalleServicioResponseDto[];
  documentos: DocumentoAdjunto[];
  cargosExtras: CargoExtra[];
}

// Para listado de servicios
export interface ServicioFunerarioListDto {
  id: number;
  folio: string;
  sucursalId: number;
  sucursalNombre: string;
  nombreFinado: string;
  familiarResponsable: string;
  tipoDisposicion: TipoDisposicion;
  lugarVelacion: LugarVelacion;
  fechaServicio: string;
  totalCobrado: number;
  costoTotal: number;
  utilidad: number;
  pagado: boolean;
}

// Response al crear servicio
export interface CrearServicioResponseDto {
  id: number;
  folio: string;
  nombreFinado: string;
  totalCobrado: number;
  costoTotal: number;
  utilidad: number;
  mensaje: string;
}