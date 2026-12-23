// Los casos, ordenados. Lo usan la página de cada caso, la home, el sitemap y llms.txt.
import { getCollection, type CollectionEntry } from 'astro:content';

export type CasoEntrada = CollectionEntry<'casos'>;
export type DatosCaso = CasoEntrada['data'];

export const getCasos = async () => (await getCollection('casos')).sort((a, b) => a.data.orden - b.data.orden);

const romanos: [number, string][] = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
export const numeral = (n: number) => {
  let resto = n;
  let salida = '';
  for (const [valor, letra] of romanos) {
    while (resto >= valor) {
      salida += letra;
      resto -= valor;
    }
  }
  return salida;
};

// Las fotos de nuestro trabajo, portada primero (schema y sitemap). El "antes" de la comparación
// es de otro taller y no se lista.
export const fotosDe = (caso: DatosCaso) => [caso.portada, ...(caso.comparacion ? [caso.comparacion.ahora.foto] : []), ...caso.etapas.flatMap((e) => (e.foto ? [e.foto] : []))];

// Segunda foto de la tarjeta: la elegida, o la primera etapa con foto.
export const segundaFoto = (caso: DatosCaso) => caso.hoverFoto ?? caso.etapas.find((e) => e.foto)?.foto;
