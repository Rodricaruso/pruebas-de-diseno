// Mapa del sitio para buscadores, con la fecha de último cambio y las fotos de casos y piezas.
// Privacidad queda afuera (no aporta a búsquedas), aunque sigue siendo indexable.
import type { APIRoute } from 'astro';
import { execFileSync } from 'node:child_process';
import { paginasServicio } from '../content';
import { getCasos, fotosDe } from '../lib/casos';
import { productos, colecciones, piezasDe, laboratorio } from '../data/productos';
import { imagenAbsoluta } from '../lib/imagenes';

// Fecha del último commit que tocó alguno de los archivos de la página. Sin git, la del build.
const ultimoCambio = (archivos: string[]) => {
  try {
    const fecha = execFileSync('git', ['log', '-1', '--format=%cI', '--', ...archivos], { encoding: 'utf8' }).trim();
    if (fecha) return fecha;
  } catch {}
  return new Date().toISOString();
};

type Entrada = { ruta: string; archivos: string[]; fotos?: string[] };

const entradas: Entrada[] = [
  { ruta: '/', archivos: ['src/pages/index.astro', 'src/components/home', 'src/content.ts'] },
  { ruta: '/catalogo', archivos: ['src/pages/catalogo.astro', 'src/data/productos.ts'] },
  { ruta: '/laboratorio', archivos: ['src/pages/laboratorio.astro', 'src/data/productos.ts'], fotos: laboratorio.filter((p) => p.forma).map((p) => p.foto.archivo) },
  { ruta: '/taller', archivos: ['src/pages/taller.astro', 'src/content.ts'] },
  ...paginasServicio.map((s) => ({
    ruta: `/servicios/${s.slug}`,
    archivos: ['src/pages/servicios/[slug].astro', 'src/content.ts'],
    fotos: [s.foto.archivo],
  })),
  ...(await getCasos()).map((c) => ({
    ruta: `/casos/${c.id}`,
    archivos: ['src/pages/casos/[slug].astro', 'src/components/caso', `src/data/casos/${c.id}.md`],
    fotos: fotosDe(c.data).map((f) => f.archivo),
  })),
  ...colecciones.map((c) => ({
    ruta: `/colecciones/${c.slug}`,
    archivos: ['src/pages/colecciones/[slug].astro', 'src/data/productos.ts'],
    fotos: piezasDe(c.slug).map((p) => p.foto.archivo),
  })),
  ...productos.map((p) => ({
    ruta: `/catalogo/${p.id}`,
    archivos: ['src/pages/catalogo/[id].astro', 'src/data/productos.ts'],
    fotos: [p.foto, ...(p.galeria ?? []), ...(p.usos ?? []).map((u) => u.foto)].map((f) => f.archivo),
  })),
];

export const GET: APIRoute = async ({ site }) => {
  const urls = await Promise.all(
    entradas.map(async ({ ruta, archivos, fotos = [] }) => {
      const imagenes = (await Promise.all(fotos.map((f) => imagenAbsoluta(f, site)))).filter(Boolean);
      return [
        '  <url>',
        `    <loc>${new URL(ruta, site).href}</loc>`,
        `    <lastmod>${ultimoCambio(archivos)}</lastmod>`,
        ...imagenes.map((src) => `    <image:image><image:loc>${src}</image:loc></image:image>`),
        '  </url>',
      ].join('\n');
    }),
  );
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
