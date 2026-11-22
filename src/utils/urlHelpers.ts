// Convierte una ruta relativa de la API (/uploads/...) a una URL absoluta segura
export const getStorageUrl = (rutaRelativa: string): string => {
  if (!rutaRelativa) return '#';
  if (rutaRelativa.startsWith('http://') || rutaRelativa.startsWith('https://')) {
    return rutaRelativa;
  }
  
  // Obtiene la URL base definida en Axios / Vite (.env)
  const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5090';
  const cleanPath = rutaRelativa.startsWith('/') ? rutaRelativa : `/${rutaRelativa}`;
  
  return `${baseUrl}${cleanPath}`;
};