export interface SucursalCatalogo {
  id: number;
  nombre: string;
}

export const SUCURSALES: readonly SucursalCatalogo[] = [ //lista de sucursales esto se tiene que cambiar en un futuro si es necesario por ahora esta asi para no hacer sobre carga de peticiones a la api y sobre ingreso de datos
  { id: 1, nombre: 'Sucursal Guerrero' },
  { id: 2, nombre: 'Sucursal Cuauhtémoc' },
] as const;

export const obtenerNombreSucursal = (sucursalId: number): string => {
  return SUCURSALES.find((s) => s.id === sucursalId)?.nombre ?? `Sucursal #${sucursalId}`;
};