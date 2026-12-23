// Colecciones de contenido. Por ahora, los casos: un archivo por encargo en src/data/casos/.
// Las fotos van por nombre (dentro de /imagenes, sin extensión), como en el resto del sitio:
// si todavía no está, la página muestra un placeholder con el nombre del archivo, no rompe.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const foto = z.object({
  archivo: z.string().min(1),
  alt: z.string().min(1),
  etiqueta: z.string().default(''),
  foco: z.string().optional(), // qué parte de la foto se ve cuando se recorta (object-position)
});

const casos = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/data/casos' }),
  schema: z.object({
    titulo: z.string(),
    resumen: z.string(), // la tarjeta de la home y de "Otros casos"
    estado: z.string(), // "Entregado", "En producción"…: el rótulo se arma con el orden
    orden: z.number().int().positive(),
    bajada: z.string(),
    ficha: z.array(z.object({ etiqueta: z.string(), valor: z.string() })).max(3),
    portada: foto,
    portadaFondo: z.boolean().default(false), // render con fondo transparente: va entero sobre un degradé
    portadaEntera: z.boolean().default(false), // portada apaisada (16:9): en computadora ocupa justo una pantalla
    portadaNota: z.string().optional(), // aclaración, si la portada no es una foto de la pieza terminada
    foco: z.string().optional(), // object-position de la portada
    // La pieza que el cliente ya tenía, al lado de la nueva.
    comparacion: z.object({ antes: z.object({ foto, texto: z.string() }), ahora: z.object({ foto, texto: z.string() }) }).optional(),
    etapas: z
      .array(
        z
          .object({
            texto: z.string(),
            foto: foto.optional(),
            // Video corto en loop: public/videos/<archivo>.mp4, con su cuadro <archivo>.jpg.
            video: z.object({ archivo: z.string(), alt: z.string() }).optional(),
            recorte: z.enum(['alta', 'cuadrada', 'vertical', 'angosta', 'horizontal', 'ancha']).optional(),
            foco: z.string().optional(),
            entero: z.boolean().default(false), // sin parallax ni zoom: se ve el cuadro completo
          })
          .refine((e) => !!e.foto !== !!e.video, 'Cada etapa lleva una foto o un video'),
      )
      .min(1),
    cierre: z.string(),
    hoverFoto: foto.optional(), // segunda foto de la tarjeta; si falta, la primera etapa con foto
    meta: z.object({ title: z.string(), description: z.string() }),
    fecha: z.string().optional(), // YYYY-MM-DD, datePublished del schema
  }),
});

export const collections = { casos };
