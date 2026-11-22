import { api } from './api';
import type {
  Producto,
  CrearServicioPayload,
  ExpedienteDetalle,
  DocumentoAdjunto,
  ServicioFunerarioListDto,
  CrearServicioResponseDto,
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

// Subir un documento (Certificado, Recibo, Factura, etc.)
// tipoDoc: 0=CertificadoDefuncion, 1=ReciboPago, 2=Factura, 3=Otro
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