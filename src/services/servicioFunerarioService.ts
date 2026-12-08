import { api } from './api';
import type {
  Producto,
  CrearServicioPayload,
  ExpedienteDetalle,
  DocumentoAdjunto,
  ServicioFunerarioListDto,
  CrearServicioResponseDto,
  CargoExtra,
  CrearCargoExtraDto,
} from '../types/servicios';

// Obtener catálogo de productos activos
export const getProductos = async (): Promise<Producto[]> => {
  const response = await api.get<Producto[]>('/productos');
  return response.data;
};

// Aperturar un nuevo servicio funerario
export const crearServicioFunerario = async (payload: CrearServicioPayload): Promise<CrearServicioResponseDto> => {
  const response = await api.post<CrearServicioResponseDto>('/servicios', payload);
  return response.data;
};

// Listar servicios (con búsqueda opcional)
export const listarServicios = async (buscar?: string): Promise<ServicioFunerarioListDto[]> => {
  const response = await api.get<ServicioFunerarioListDto[]>('/servicios', { params: { buscar } });
  return response.data;
};

// Consultar expediente por ID o Folio
export const getExpediente = async (idOrFolio: string): Promise<ExpedienteDetalle> => {
  const response = await api.get<ExpedienteDetalle>(`/servicios/${idOrFolio}`);
  return response.data;
};

// Marcar expediente como liquidado / pagado
export const marcarServicioPagado = async (servicioId: number): Promise<void> => {
  await api.patch(`/servicios/${servicioId}/pagar`);
};

// Listar cargos extra de un expediente
export const getCargosExtras = async (servicioId: number): Promise<CargoExtra[]> => {
  const response = await api.get<CargoExtra[]>(`/servicios/${servicioId}/extras`);
  return response.data;
};

// Agregar cargo extra a un expediente existente
export const agregarCargoExtra = async (
  servicioId: number,
  payload: CrearCargoExtraDto
): Promise<CargoExtra> => {
  const response = await api.post<CargoExtra>(`/servicios/${servicioId}/extras`, payload);
  return response.data;
};

// Eliminar cargo extra de un expediente
export const eliminarCargoExtra = async (servicioId: number, extraId: number): Promise<void> => {
  await api.delete(`/servicios/${servicioId}/extras/${extraId}`);
};

// Subir un documento (Certificado, Recibo, Factura, etc.)
export const subirDocumentoExpediente = async (
  servicioId: number,
  file: File,
  tipoDoc: number
): Promise<DocumentoAdjunto> => {
  const formData = new FormData();
  formData.append('archivo', file);
  formData.append('tipoDoc', String(tipoDoc));

  const response = await api.post<DocumentoAdjunto>(`/servicios/${servicioId}/documentos`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

// Listar documentos de un expediente
export const getDocumentosExpediente = async (servicioId: number): Promise<DocumentoAdjunto[]> => {
  const response = await api.get<DocumentoAdjunto[]>(`/servicios/${servicioId}/documentos`);
  return response.data;
};

// Eliminar documento de un expediente por su ID
export const eliminarDocumentoExpediente = async (documentoId: number): Promise<void> => {
  await api.delete(`/servicios/documentos/${documentoId}`);
};