// llms.txt (llmstxt.org): resumen del sitio en markdown para ChatGPT, Perplexity, Gemini y Claude.
// Se arma desde content.ts y productos.ts, así se actualiza solo. Lo que tiene [pendientes] no sale.
import type { APIRoute } from 'astro';
import { sitio, proceso, servicios, paginasServicio, preguntas, catalogo, taller, paginaLaboratorio } from '../content';
import { getCasos } from '../lib/casos';
import { colecciones, nombreColeccion, piezasDe, piezasUnicas, texturas, laboratorio, tipos, type Producto } from '../data/productos';

const sinPendientes = (texto: string) => !texto.includes('[');

export const GET: APIRoute = async ({ site }) => {
  const casos = await getCasos();
  const url = (ruta: string) => new URL(ruta, site).href;
  const tipoDe = (p: Producto) => (p.usos ? p.usos.map((u) => u.nombre.toLowerCase()).join(', ') : tipos[p.tipo].singular);
  const linea = (p: Producto) =>
    `- [${p.nombre}](${url(`/catalogo/${p.id}`)}): ${tipoDe(p)}. ${p.descripcion} ${p.metal}.${p.texturas ? ` Texturas: ${p.texturas.map((t) => texturas[t].nombre.toLowerCase()).join(', ')}.` : ''}`;
  const faq = preguntas.items.filter((p) => p.respuesta.every(sinPendientes));

  const texto = [
    `# ${sitio.nombre}`,
    '',
    `> Taller de joyería a medida en Belgrano, Ciudad Autónoma de Buenos Aires, fuera de la zona de joyerías del centro. Hace anillos sello y joyas por encargo, una sola o iguales para una familia o un grupo, con modelado 3D, impresión en resina y fundición a la cera perdida. La fundición la hace un proveedor; el diseño y la terminación a mano, el taller. Los pedidos se hacen por WhatsApp; no es un local a la calle y las visitas se coordinan antes.`,
    '',
    `Contacto: WhatsApp ${sitio.telefonoVisible} (https://wa.me/${sitio.whatsapp}). Instagram: ${sitio.instagram}. Formas de pago: ${sitio.formasDePago.toLowerCase()}.`,
    '',
    `## ${proceso.titulo}`,
    '',
    proceso.bajada,
    '',
    ...proceso.etapas.map((e) => `- ${e.titulo}: ${e.texto.replaceAll('**', '')}`),
    '',
    `## ${servicios.titulo}`,
    '',
    ...servicios.tarjetas.map((t) => `- ${t.titulo}: ${t.texto} ${t.items.filter(sinPendientes).join('. ')}.`),
    '',
    `## ${preguntas.titulo}`,
    '',
    ...faq.map((p) => `- ${p.pregunta} ${p.respuesta.join(' ')}${p.formula ? ` ${p.formula.join('; ')}.` : ''}`),
    '',
    '## Páginas',
    '',
    `- [Inicio](${url('/')}): ${sitio.description}`,
    `- [El taller](${url('/taller')}): ${taller.meta.description}`,
    `- [${catalogo.titulo}](${url('/catalogo')}): ${catalogo.meta.description}`,
    `- [${paginaLaboratorio.titulo}](${url('/laboratorio')}): ${paginaLaboratorio.meta.description}`,
    '',
    '## Servicios para joyeros y marcas',
    '',
    ...paginasServicio.map((s) => `- [${s.titulo}](${url(`/servicios/${s.slug}`)}): ${s.meta.description}`),
    '',
    '## Casos',
    '',
    ...casos.map((c) => `- [${c.data.titulo}](${url(`/casos/${c.id}`)}): ${c.data.meta.description}`),
    '',
    '## Catálogo por colección',
    '',
    ...colecciones.flatMap((c) => [
      `### [${nombreColeccion(c)}](${url(`/colecciones/${c.slug}`)})`,
      '',
      ...(sinPendientes(c.descripcion) ? [c.descripcion, ''] : []),
      ...piezasDe(c.slug).map(linea),
      '',
    ]),
    ...(piezasUnicas().length ? ['## Piezas únicas', '', ...piezasUnicas().map(linea), ''] : []),
    `## ${catalogo.laboratorio.titulo}`,
    '',
    catalogo.laboratorio.bajada,
    '',
    ...laboratorio.map((p) => `- N.º ${p.numero}: ${p.nombre} (${tipos[p.tipo].singular.toLowerCase()}${p.coleccion ? `, colección ${colecciones.find((c) => c.slug === p.coleccion)?.nombre}` : ''}).`),
    '',
    '## Optional',
    '',
    `- [Política de privacidad](${url('/privacidad')})`,
    '',
  ].join('\n');

  return new Response(texto, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
};
