# Imágenes de Vulcan

Soltá cada foto en su carpeta con **el nombre exacto** de esta lista. La extensión puede ser `.jpg`, `.png`, `.webp` o `.avif`.
Al compilar (`npm run build`) el sitio la encuentra sola, la recorta a la proporción y la convierte a WebP en varios tamaños.
Mientras falte una foto, en su lugar se ve un placeholder que indica qué archivo va ahí.

Subí las fotos en buena calidad (lado largo de 1500 px o más). No hace falta achicarlas.

## hero/ — la misma pieza en 4 etapas (3:4, vertical)

| Archivo | Qué va |
|---|---|
| `1-boceto` | Boceto a mano |
| `2-modelo-3d` | Render o captura del CAD |
| `3-resina` | La pieza impresa en resina |
| `4-metal` | La pieza terminada en metal |

Mismo encuadre y mismo fondo en las cuatro, así se lee como una transformación.

## proceso/ — la misma pieza en 5 etapas (4:5, vertical)

Se funden una con otra al scrollear: **mismo encuadre y fondo** es lo más importante.

| Archivo | Qué va |
|---|---|
| `1-diseno` | Boceto |
| `2-modelado-3d` | Render CAD |
| `3-impresion-3d` | Pieza impresa en resina |
| `4-fundicion` | Pieza recién fundida, en bruto |
| `5-terminacion` | Pieza terminada y pulida |

## pasos/ — una foto por paso (5:6, vertical)

| Archivo | Qué va |
|---|---|
| `1-idea` | Boceto o diseño en pantalla |
| `2-fabricacion` | Prototipo o pieza en resina |
| `3-entrega` | Pieza en mano o en su packaging |

## trabajos/ — 4 piezas terminadas (3:4, vertical)

`trabajo-1` (anillo sello), `aros-plata`, `aros-dorados`, `solitario`.
Los nombres, el texto y qué archivo usa cada uno se cambian en `src/content.ts`.

## cta-final/ — fondo del cierre (3:2, horizontal)

`soplete`: el anillo al rojo vivo, de fondo de toda la tarjeta. El anillo tiene que quedar a la derecha (a la izquierda va el texto). Las otras fotos de la carpeta quedan de archivo.

## Fotos crudas

Las fotos originales bajadas de Drive están en `fotos-drive/` (fuera de esta carpeta y fuera de git).
Las elegidas se copian acá enderezadas y con el lado largo a 2000 px.

## Catálogo — colecciones, texturas y laboratorio (4:5 vertical; texturas 1:1)

Los nombres de archivo salen de `src/data/productos.ts`. Para cambiar una foto, reemplazá el archivo con el mismo nombre. Mientras falte, el sitio muestra un placeholder con el nombre del archivo que va.

| Carpeta | Archivo | Qué va |
|---|---|---|
| `colecciones/banda/` | `ceniza`, `martillado` | Anillo banda, 4 × 1 mm (la primera es la principal) |
| | `umbral` | Aros Umbral en plata |
| | `umbral-oro` | Aros Umbral enchapados en oro |
| `colecciones/fragua/` | `anillo` | Fragua como anillo (es también la foto principal) |
| | `dije` | Fragua como dije, con cadena |
| | `pulsera` | Fragua como pulsera, con cordón |
| `texturas/` | `pulido`, `martillado`, `corteza-horizontal`, `corteza-vertical`, `golpe` | Una muestra por textura (golpe es solo de Fragua) |
| `piezas/<id>/` | una foto por toma | Piezas únicas (sin colección): `denario`, `torques`, `arista`. La principal y la galería se eligen en `productos.ts`. Las `madera-*` de Denario salen de `Photos-1-001/denario (1, 2, 3 y 5).HEIC` y las de Torques, de `IMG_2308`, `IMG_2309` e `IMG_2313`, ya recortadas y con el tono del catálogo |
| `laboratorio/` | `001`, `002`… | Render o foto en resina, con el número de la pieza |

Una colección nueva lleva su carpeta `colecciones/<slug>/`.

## archivo/

Fotos de piezas dadas de baja (`faro`, `ceniza`). No se publican; `faro` la usa `scripts/retocar-carrusel.cjs` para el carrusel del hero.

## textura/

`marmol.avif`: la textura de fondo. Si la cambiás, corré `npm run textura` (o `npm run build`) para volver a generarla mezclada con el color de fondo.

## casos/ — una carpeta para las tres páginas de casos

Cada caso tiene una portada y una foto por paso de la historia (`src/content.ts`, `casos`). Las portadas son 4:5; las de los pasos pueden tener otra proporción (se indica en `content.ts`).

| Archivo | Qué va |
|---|---|
| `arqueria-portada` | El anillo terminado, sobre la mesa de madera (foto real retocada). El render anterior está en `originales/casos/arqueria-portada-render.png` |
| `arqueria-antes`, `arqueria-ahora` | La comparación (1:1): el anillo que la escuela ya tenía, con grabado fino, y el nuevo |
| `arqueria-1-logo` … `arqueria-4-impresion` | Logo (simplificado y original), propuesta con IA, modelo 3D, impresión en resina |
| `arqueria-5-fundido` … `arqueria-7-lijado` | Recién fundido, piedra triturada (reconstituido) y lijado (1:1). El pulido es un video: `public/videos/arqueria-terminado` |
| `motocross-portada` | El dije terminado, sobre madera (16:9, foto real retocada) |
| `motocross-1-referencia` … `motocross-6-tres` | Placas del piloto, resina, cera, recién fundido y las tres versiones juntas. El modelo 3D y el dije terminado son videos: `public/videos/motocross-modelo` y `motocross-terminado` |
| `medalla-portada` | La medalla del casamiento, sobre la mesa de madera (foto real retocada) |
| `medalla-1-referencia` … `medalla-3-prueba`, `medalla-terminada` | Imagen del cliente, modelo 3D, prueba impresa, medalla en la mano |
| `medalla-mano` | Otra toma en la mano (carrusel del hero) |
| `medalla-recorte` | La medalla recortada en círculo, con fondo transparente (de reserva, no se usa) |
| `alianzas-portada` | Las alianzas del mapamundi en el estuche, sobre la mesa oscura |
| `alianzas-1-mapa`, `alianzas-2-frases` | Las alianzas de frente (el mapa) y el detalle de la frase grabada por dentro (4:3, recortado de la portada) |
| `sello-fundidos`, `sello-terminados` | Sello familiar: los cuatro recién fundidos en la mano y tres terminados sobre la mesa |

El sello familiar usa además las fotos de `hero/` y `trabajos/trabajo-1`.

## originales/

Las fotos tal como llegaron, antes de renombrarlas o recortarlas. La web no las usa; quedan de archivo. Las de los casos están en `originales/casos/`. En `originales/otros-trabajos/` hay piezas sin usar todavía (anillos hexagonales, alianza martillada, dije de hockey), con su descripción.
