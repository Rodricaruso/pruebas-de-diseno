import { mensajes, sitio, type TipoMensaje } from '../content';
import { tipos, coleccionDe, type Producto, type PiezaLaboratorio } from '../data/productos';

// El mensaje queda como lo escribiría la persona. De qué botón vino se mide en Analytics
// con el data-ref del enlace, no dentro del texto.
export const enlaceWhatsApp = (tipo: TipoMensaje = 'cliente') =>
  `https://wa.me/${sitio.whatsapp}?text=${encodeURIComponent(mensajes[tipo])}`;

const conTexto = (mensaje: string) => `https://wa.me/${sitio.whatsapp}?text=${encodeURIComponent(mensaje)}`;

// "los aros Umbral", "el anillo Banda", "Fragua" (si la pieza tiene varios usos, el uso va en los detalles).
export const nombrePieza = (pieza: Producto) => {
  if (pieza.usos) return pieza.nombre;
  const tipo = tipos[pieza.tipo].singular.toLowerCase();
  return `${tipo === 'aros' ? 'los aros' : `el ${tipo}`} ${pieza.nombre}`;
};

export const interes = (pieza: Producto) => `${nombrePieza(pieza).startsWith('los ') ? 'me interesan' : 'me interesa'} ${nombrePieza(pieza)}`;

// Consulta por una pieza puntual: la nombra en el mensaje. Los detalles salen de la orden de trabajo.
export const mensajePieza = (pieza: Producto, detalles: string[] = []) =>
  `Hola, ${interes(pieza)}${detalles.length ? `: ${detalles.join(', ')}` : ''}.`;

export const consultaPieza = (pieza: Producto, detalles: string[] = []) => conTexto(mensajePieza(pieza, detalles));

export const enlaceConMensaje = conTexto;

// Laboratorio: "Hola, quiero la 002 del laboratorio (anillo Opus)."
export const pedidoLaboratorio = (pieza: PiezaLaboratorio) => {
  const coleccion = coleccionDe(pieza.coleccion);
  const datos = [`${tipos[pieza.tipo].singular.toLowerCase()} ${pieza.nombre}`, coleccion && `colección ${coleccion.nombre}`].filter(Boolean).join(', ');
  return conTexto(`Hola, quiero la ${pieza.numero} del laboratorio (${datos}).`);
};
