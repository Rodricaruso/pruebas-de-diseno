import { generarAnillo, type Forma } from './geometria';

self.onmessage = (e: MessageEvent<{ forma: Forma; celda: number }>) => {
  const malla = generarAnillo(e.data.forma, e.data.celda);
  (self as unknown as Worker).postMessage({ forma: e.data.forma, malla }, [malla.posiciones.buffer, malla.normales.buffer, malla.bordes.buffer, malla.indices.buffer]);
};
