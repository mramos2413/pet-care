export const claveFecha = (fecha: string | Date): string => {
  const fechaStr = typeof fecha === 'string' 
    ? fecha 
    : fecha.toISOString().split('T')[0];
  return fechaStr.replace(/-/g, '');
};