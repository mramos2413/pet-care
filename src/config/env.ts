export const env = {
  API_URL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  locale: 'es-CO',
  version: '1.0.0',
  recordatorioMin: 30,
  vistaPorDefecto: 'lista',
};
export const claveStorage = (seccion: string) => `pet-care-${seccion}`;

export const usarMocks = true;