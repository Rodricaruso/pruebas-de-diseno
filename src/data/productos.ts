// Catálogo: colecciones, piezas, texturas y laboratorio. Todo lo que se ve en /catalogo,
// /colecciones/<slug>, /catalogo/<id> y la Vitrina de la home sale de acá.
//
// FOTOS: cada foto apunta a un archivo en /imagenes (sin extensión). Para cambiarla, reemplazá
// el archivo con el mismo nombre; no hace falta tocar código. Si el archivo no está, se ve un
// placeholder que dice qué foto va y dónde va. Carpetas:
//   imagenes/colecciones/<slug>/   las piezas de cada colección
//   imagenes/texturas/             una muestra por textura
//   imagenes/laboratorio/          una por pieza del laboratorio, con su número
//
// NOMBRES: el nombre que se lee y el slug de la URL son campos separados. Cambiá `nombre`
// cuando quieras; el `slug` o el `id` quedan, así los links no se rompen.
//
// Lo que dice [COMPLETAR] se ve en la página a propósito: falta el dato real.

import type { Foto } from '../content';
import type { Forma } from '../lib/anillo/geometria';

export type TipoPieza = 'anillo' | 'dije' | 'aros' | 'pulsera';

export const tipos: Record<TipoPieza, { singular: string; plural: string }> = {
  anillo: { singular: 'Anillo', plural: 'Anillos' },
  dije: { singular: 'Dije', plural: 'Dijes' },
  aros: { singular: 'Aros', plural: 'Aros' },
  pulsera: { singular: 'Pulsera', plural: 'Pulseras' },
};

// ------------------------------------------------------------------ colecciones --
// Cada colección es una lámina (LÁM. I, II…) en /catalogo y tiene su página en /colecciones/<slug>.
export type Coleccion = {
  slug: string; // va en la URL: no cambiarlo
  nombre: string; // PROVISORIO: se puede cambiar
  lamina: string; // número romano de la lámina
  descripcion: string;
  titulo?: string; // cómo se nombra entera; si no está, "Colección <nombre>"
  conTexturas?: boolean; // muestra la grilla de texturas en su página
};

export const colecciones: Coleccion[] = [
  { slug: 'banda', nombre: 'Banda', lamina: 'I', descripcion: 'Anillos banda y aros de chapa plegada, lisos o con textura hecha a mano.', conTexturas: true },
  { slug: 'fragua', nombre: 'Fragua', lamina: 'II', descripcion: 'Una pieza, tres usos: anillo, dije con cadena o pulsera con cordón.' },
  // Las piezas que no son de una colección se agrupan acá, con su propia lámina y página.
  { slug: 'piezas-unicas', nombre: 'Piezas únicas', titulo: 'Piezas únicas', lamina: 'III', descripcion: 'Anillos que no forman parte de una colección. Se hacen por encargo, en tu talle.' },
];

export const nombreColeccion = (c: Coleccion) => c.titulo ?? `Colección ${c.nombre}`;

// --------------------------------------------------------------------- texturas --
// Las mismas cuatro para todas las piezas que llevan textura. Golpe es una más, solo de Fragua.
export type TexturaId = 'pulido' | 'martillado' | 'corteza-horizontal' | 'corteza-vertical' | 'golpe';

export const texturas: Record<TexturaId, { nombre: string; descripcion: string; foto: Foto }> = {
  pulido: {
    nombre: 'Pulido',
    descripcion: 'Liso y brillante.',
    foto: { archivo: 'texturas/pulido', alt: 'Muestra de la textura pulida', etiqueta: '[COMPLETAR] Muestra pulido' },
  },
  martillado: {
    nombre: 'Martillado',
    descripcion: 'Golpes chicos de martillo que brillan de a puntos.',
    foto: { archivo: 'texturas/martillado', alt: 'Par de alianzas finas martilladas, sobre el borde de un taco de madera', etiqueta: 'Muestra martillado' },
  },
  'corteza-horizontal': {
    nombre: 'Corteza horizontal',
    descripcion: 'Rayada a mano a lo largo de la banda.',
    foto: { archivo: 'texturas/corteza-horizontal', alt: 'Par de alianzas con textura de corteza horizontal, apoyadas en el borde de un taco de madera', etiqueta: 'Muestra corteza horizontal' },
  },
  'corteza-vertical': {
    nombre: 'Corteza vertical',
    descripcion: 'Rayada a mano de canto a canto.',
    foto: { archivo: 'texturas/corteza-vertical', alt: 'Muestra de la textura corteza vertical', etiqueta: '[COMPLETAR] Muestra corteza vertical' },
  },
  golpe: {
    nombre: 'Golpe',
    descripcion: 'Martillado ancho: cada golpe queda como una faceta que agarra la luz.',
    foto: { archivo: 'texturas/golpe', alt: 'Anillo con textura golpe, martillado ancho y pulido, sostenido entre los dedos', etiqueta: 'Muestra golpe' },
  },
};

const texturasBase: TexturaId[] = ['pulido', 'martillado', 'corteza-horizontal', 'corteza-vertical'];

// ----------------------------------------------------------------------- piezas --
// Una pieza puede ser de una colección (`coleccion` = su slug) o única (sin `coleccion`).
// Cada pieza tiene su página en /catalogo/<id>.
export type Uso = {
  id: 'anillo' | 'dije' | 'pulsera';
  nombre: string;
  medida: 'talle' | 'cadena' | null; // qué se pregunta en la orden según el uso
  foto: Foto;
};

export type Producto = {
  id: string; // va en la URL y en el mensaje: no cambiarlo
  nombre: string;
  tipo: TipoPieza;
  coleccion?: string;
  descripcion: string;
  metal: string; // cómo se lee en la ficha
  metales: string[]; // las opciones de la orden de trabajo
  texturas?: TexturaId[];
  usos?: Uso[]; // si la misma pieza se usa de varias formas
  piedra: string;
  medidas: string;
  foto: FotoPieza;
  galeria?: FotoPieza[]; // fotos extra en la página de la pieza
  // Por metal, con el mismo nombre que en `metales`. El metal que no está se consulta.
  precios?: Record<string, number>; // en pesos
  pesos?: Record<string, number>; // en gramos, aprox.
};

// Una foto de pieza puede decir en qué metal está: al elegir ese metal, la galería va a esa foto.
export type FotoPieza = Foto & { metal?: string };

const aConfirmar = 'A confirmar';
const metalesUnicas = ['Alpaca', 'Bronce', 'Plata 925', 'Plata con baño de oro'];

export const productos: Producto[] = [
  {
    id: 'banda',
    nombre: 'Banda',
    tipo: 'anillo',
    coleccion: 'banda',
    descripcion: 'Anillo banda de 4 mm de ancho y 1 mm de espesor.',
    metal: 'Plata 925',
    metales: ['Plata 925'],
    texturas: texturasBase,
    piedra: 'Sin piedra',
    medidas: '4 mm × 1 mm',
    foto: { archivo: 'colecciones/banda/ceniza', alt: 'Dos anillos banda apoyados en un taco de madera, uno con textura de corteza oxidada y otro pulido', etiqueta: 'Anillo banda' },
    galeria: [
      { archivo: 'colecciones/banda/martillado', alt: 'Dos anillos banda martillados, sobre el borde de un taco de madera', etiqueta: 'Anillo banda martillado' },
    ],
  },
  {
    id: 'umbral',
    nombre: 'Umbral',
    tipo: 'aros',
    coleccion: 'banda',
    descripcion: 'Aros rectangulares de chapa plegada y soldada a mano, con los cantos vivos.',
    metal: 'Plata 925 o enchapados en oro',
    metales: ['Plata 925', 'Enchapados en oro'],
    texturas: texturasBase,
    piedra: 'Sin piedra',
    medidas: aConfirmar,
    foto: { archivo: 'colecciones/banda/umbral', alt: 'Par de aros rectangulares de plata pulida, parados sobre una base de madera', etiqueta: 'Umbral en plata', metal: 'Plata 925' },
    galeria: [{ archivo: 'colecciones/banda/umbral-oro', alt: 'Par de aros rectangulares enchapados en oro, sobre papel de seda', etiqueta: 'Umbral enchapado en oro', metal: 'Enchapados en oro' }],
  },
  {
    id: 'fragua',
    nombre: 'Fragua',
    tipo: 'anillo',
    coleccion: 'fragua',
    descripcion: 'Media caña. La misma pieza se usa como anillo, como dije con cadena o como pulsera con cordón.',
    metal: 'Alpaca, bronce o plata 925',
    metales: ['Alpaca', 'Bronce', 'Plata 925'],
    texturas: [...texturasBase, 'golpe'],
    usos: [
      { id: 'anillo', nombre: 'Anillo', medida: 'talle', foto: { archivo: 'colecciones/fragua/anillo', alt: 'Fragua usada como anillo, sobre madera', etiqueta: 'Fragua como anillo' } },
      { id: 'dije', nombre: 'Dije con cadena', medida: 'cadena', foto: { archivo: 'colecciones/fragua/dije', alt: 'Fragua usada como dije, colgada de una cadena', etiqueta: '[COMPLETAR] Fragua como dije' } },
      { id: 'pulsera', nombre: 'Pulsera con cordón', medida: null, foto: { archivo: 'colecciones/fragua/pulsera', alt: 'Fragua usada como pulsera, con un cordón', etiqueta: '[COMPLETAR] Fragua como pulsera' } },
    ],
    piedra: 'Sin piedra',
    medidas: aConfirmar,
    foto: { archivo: 'colecciones/fragua/anillo', alt: 'Fragua usada como anillo, sobre madera', etiqueta: 'Fragua' },
  },

  // Piezas únicas. Fotos en imagenes/piezas/<id>/.
  // En las fotos, lo plateado es alpaca y lo dorado, bronce.
  {
    // El denario era la moneda de plata de Roma: el sol del frente se lee como la cara de una moneda.
    id: 'denario',
    nombre: 'Denario',
    tipo: 'anillo',
    coleccion: 'piezas-unicas',
    descripcion: 'Anillo sello con un sol en el frente y flores en relieve a los costados, con el fondo oscurecido.',
    metal: 'Alpaca, bronce, plata 925 o plata con baño de oro',
    metales: metalesUnicas,
    piedra: 'Sin piedra',
    medidas: aConfirmar,
    precios: { Bronce: 95000, Alpaca: 95000, 'Plata 925': 195000 },
    pesos: { Bronce: 7.3, Alpaca: 6.9, 'Plata 925': 8.4 },
    foto: { archivo: 'piezas/denario/alpaca', alt: 'Anillo sello Denario en alpaca, con un sol en el frente y flores a los costados, en un exhibidor', etiqueta: 'Denario en alpaca', metal: 'Alpaca' },
    galeria: [
      { archivo: 'piezas/denario/bronce', alt: 'Anillo sello Denario en bronce, de costado, en un exhibidor', etiqueta: 'Denario en bronce', metal: 'Bronce' },
      { archivo: 'piezas/denario/madera-frente', alt: 'Anillo sello Denario en alpaca sobre madera, con el sol del frente y las flores del costado', etiqueta: 'Denario en alpaca, de frente', metal: 'Alpaca' },
      { archivo: 'piezas/denario/madera-costado', alt: 'Costado del anillo Denario en alpaca: flores en relieve sobre fondo oscuro', etiqueta: 'Denario en alpaca, de costado', metal: 'Alpaca' },
      { archivo: 'piezas/denario/madera-arriba', alt: 'Anillo Denario en alpaca visto desde arriba en diagonal, sobre madera', etiqueta: 'Denario en alpaca, en diagonal', metal: 'Alpaca' },
      { archivo: 'piezas/denario/madera-canto', alt: 'Anillo Denario en alpaca visto desde arriba, donde se ve el frente plano del sello', etiqueta: 'Denario en alpaca, desde arriba', metal: 'Alpaca' },
      { archivo: 'piezas/denario/mano-alpaca', alt: 'Anillo sello Denario en alpaca, puesto en la mano', etiqueta: 'Denario en alpaca, en la mano', metal: 'Alpaca' },
      { archivo: 'piezas/denario/mano-bronce', alt: 'Anillo sello Denario en bronce, puesto en la mano', etiqueta: 'Denario en bronce, en la mano', metal: 'Bronce' },
    ],
  },
  {
    // El torques era el aro torcido que Roma daba como condecoración.
    id: 'torques',
    nombre: 'Torques',
    tipo: 'anillo',
    coleccion: 'piezas-unicas',
    descripcion: 'Banda que da media vuelta sobre sí misma.',
    metal: 'Alpaca, bronce, plata 925 o plata con baño de oro',
    metales: metalesUnicas,
    piedra: 'Sin piedra',
    medidas: aConfirmar,
    precios: { Bronce: 48000, Alpaca: 48000, 'Plata 925': 95000 },
    pesos: { Bronce: 2.3, Alpaca: 2.2, 'Plata 925': 2.7 },
    foto: { archivo: 'piezas/torques/exhibidor', alt: 'Anillo Torques en alpaca, una banda torcida, en un exhibidor', etiqueta: 'Torques en alpaca', metal: 'Alpaca' },
    galeria: [
      { archivo: 'piezas/torques/frente', alt: 'Anillo Torques de frente, donde se ve la media vuelta de la banda', etiqueta: 'Torques de frente', metal: 'Alpaca' },
      { archivo: 'piezas/torques/madera-diagonal', alt: 'Anillo Torques en alpaca sobre madera, con la media vuelta de la banda adelante', etiqueta: 'Torques sobre madera', metal: 'Alpaca' },
      { archivo: 'piezas/torques/madera-ras', alt: 'Anillo Torques en alpaca a la altura de la mesa, donde la banda se cruza sobre sí misma', etiqueta: 'Torques, la vuelta de cerca', metal: 'Alpaca' },
      { archivo: 'piezas/torques/madera-canto', alt: 'Anillo Torques en alpaca visto desde arriba, sobre madera', etiqueta: 'Torques desde arriba', metal: 'Alpaca' },
      { archivo: 'piezas/torques/mano', alt: 'Anillo Torques en alpaca, puesto en la mano', etiqueta: 'Torques en la mano', metal: 'Alpaca' },
    ],
  },
  {
    // Arista: el filo donde se juntan dos caras.
    id: 'arista',
    nombre: 'Arista',
    tipo: 'anillo',
    coleccion: 'piezas-unicas',
    descripcion: 'Anillo de seis caras pulidas, con las aristas marcadas.',
    metal: 'Alpaca, bronce, plata 925 o plata con baño de oro',
    metales: metalesUnicas,
    piedra: 'Sin piedra',
    medidas: aConfirmar,
    precios: { Bronce: 75000, Alpaca: 75000, 'Plata 925': 160000 },
    pesos: { Bronce: 4.9, Alpaca: 5.1, 'Plata 925': 5.9 },
    foto: { archivo: 'piezas/arista/par', alt: 'Dos anillos Arista, uno en bronce y otro en alpaca, apoyados en una repisa', etiqueta: 'Arista en bronce y alpaca' },
    galeria: [
      { archivo: 'piezas/arista/alpaca', alt: 'Anillo Arista en alpaca, parado de frente, donde se ven las seis caras', etiqueta: 'Arista en alpaca', metal: 'Alpaca' },
      { archivo: 'piezas/arista/apilados', alt: 'Dos anillos Arista apilados, en bronce y en alpaca', etiqueta: 'Arista apilados' },
      { archivo: 'piezas/arista/mano-bronce', alt: 'Anillo Arista en bronce, puesto en la mano', etiqueta: 'Arista en bronce, en la mano', metal: 'Bronce' },
    ],
  },
];

// ------------------------------------------------------------------ laboratorio --
// Conceptos impresos en resina que todavía no pasaron al metal. Para sumar uno: su foto en
// imagenes/laboratorio/ y una entrada acá; aparece solo en el catálogo de /laboratorio. Sin foto
// no se publica. Con `forma` entra también al recorrido en 3D. Viven en /laboratorio, y se
// asoman en /catalogo y en la página de su colección.
export type PiezaLaboratorio = {
  numero: string; // va en el botón: "Quiero la 001"
  nombre: string;
  tipo: TipoPieza;
  coleccion?: string;
  foto: Foto;
  fotoMano?: Foto; // aparece al pasar el mouse
  texto?: string; // en /laboratorio
  forma?: Forma; // su versión 3D (src/lib/anillo/geometria.ts); sin forma va solo al catálogo de /laboratorio
  estado?: string; // en qué anda, para el catálogo del laboratorio; si falta, "En resina"
};

export const laboratorio: PiezaLaboratorio[] = [
  {
    numero: '001',
    nombre: 'Dije plano',
    tipo: 'dije',
    coleccion: 'banda',
    foto: { archivo: 'laboratorio/001', alt: 'Dije plano de la colección Banda, impreso en resina', etiqueta: '[COMPLETAR] Render o foto en resina · 001' },
  },
  {
    // Opus quadratum: el muro romano de piedras escuadradas. La banda está hecha de bloques.
    numero: '002',
    nombre: 'Opus',
    tipo: 'anillo',
    forma: 'opus',
    texto: 'Una banda hecha de bloques, como los muros romanos de piedra escuadrada.',
    foto: { archivo: 'laboratorio/002', alt: 'Anillo Opus impreso en resina negra: una banda hecha de bloques rectangulares, sostenida entre los dedos', etiqueta: 'Opus en resina' },
    fotoMano: { archivo: 'laboratorio/002-mano', alt: 'Anillo Opus en resina, puesto en la mano', etiqueta: 'Opus en la mano' },
  },
  {
    // El león de Nemea, el primero de los trabajos de Hércules.
    numero: '003',
    nombre: 'Nemea',
    tipo: 'anillo',
    forma: 'escudo',
    texto: 'Un sello con el león de Nemea adentro de un escudo. Fue el primero de los trabajos de Hércules.',
    foto: { archivo: 'laboratorio/003', alt: 'Anillo sello Nemea impreso en resina negra, con una cabeza de león en relieve dentro de un escudo', etiqueta: 'Nemea en resina' },
  },
  {
    // Prisma: la banda tallada en caras, como una piedra.
    numero: '004',
    nombre: 'Prisma',
    tipo: 'anillo',
    forma: 'prisma',
    texto: 'Una banda tallada en caras, como una piedra.',
    foto: { archivo: 'laboratorio/004', alt: 'Anillo Prisma impreso en resina negra, tallado en caras como una piedra, sostenido entre los dedos', etiqueta: 'Prisma en resina' },
    fotoMano: { archivo: 'laboratorio/004-mano', alt: 'Anillo Prisma en resina, puesto en la mano', etiqueta: 'Prisma en la mano' },
  },
];

// ---------------------------------------------------------------------- ayudas --
export const coleccionDe = (slug?: string) => colecciones.find((c) => c.slug === slug);
export const piezasDe = (slug: string) => productos.filter((p) => p.coleccion === slug);
export const piezasUnicas = () => productos.filter((p) => !p.coleccion);
// ----------------------------------------------------------------- por metal --
// "$95.000" y "7,3 g".
export const enPesos = (n: number) => `$${n.toLocaleString('es-AR')}`;
export const enGramos = (n: number) => `${n.toLocaleString('es-AR')} g`;
export const precioDesde = (p: Producto) => (p.precios ? Math.min(...Object.values(p.precios)) : undefined);

const metalesEnFotos = (p: Producto) => [p.foto, ...(p.galeria ?? [])].map((f) => f.metal).filter((m): m is string => Boolean(m));

// La página abre con bronce elegido (el precio más bajo), salvo que las fotos sean de otro metal:
// lo elegido y lo que se ve tienen que coincidir. Si no se hace en bronce, con el primero.
export const metalPorDefecto = (p: Producto) => {
  const fotos = metalesEnFotos(p);
  if (p.metales.includes('Bronce') && (!fotos.length || fotos.includes('Bronce'))) return 'Bronce';
  return p.metales.find((m) => fotos.includes(m)) ?? p.metales[0];
};

// Va en la URL: ?metal=plata-925
export const slugMetal = (m: string) =>
  m.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const esDorado = (m: string) => /bronce|oro/i.test(m);
export const tonoMetal = (m: string): 'dorado' | 'plateado' => (esDorado(m) ? 'dorado' : 'plateado');

// Qué fotos muestra cada metal: las suyas; si no hay, la plata se ve como la alpaca y lo bañado en
// oro, como el bronce. Cuando la foto es de otro metal, la orden lo aclara.
export const metalDeFoto = (p: Producto, m: string): string | undefined => {
  const fotos = metalesEnFotos(p);
  const parecido = m === 'Plata 925' ? 'Alpaca' : /baño|enchapad/i.test(m) ? 'Bronce' : m;
  return [m, parecido, fotos[0]].find((x) => fotos.includes(x));
};

// Material y cuidado, por metal.
export const cuidados: Record<string, string> = {
  Bronce: 'Con el uso toma un tono más profundo. En algunas pieles deja una marca verde, que sale con agua y jabón. Se limpia con un paño de pulir.',
  Alpaca: 'La alpaca no es plata: es una aleación de cobre, níquel y zinc, sin baño. Se oscurece menos que la plata y se limpia con un paño seco.',
  'Plata 925': 'Con el tiempo se oscurece, y es normal. Vuelve a brillar con un paño de pulir plata. Guardala sola, lejos de la humedad, y sacátela para bañarte o ir a la pileta.',
  'Plata con baño de oro': 'Es plata 925 con un baño de oro, que se gasta con el roce. Evitá perfumes, cremas y el agua de pileta, y limpiala solo con un paño suave.',
  'Enchapados en oro': 'El enchapado se gasta con el roce. Evitá perfumes, cremas y el agua de pileta, y limpialos solo con un paño suave.',
};
export const laboratorioDe = (slug: string) => laboratorio.filter((p) => p.coleccion === slug);

// Guía de talles. Las medidas en milímetros son exactas (circunferencia = π × diámetro).
// TODO: sumar la columna con la numeración que usa el taller, si es distinta a la de diámetro.
export const talles = Array.from({ length: 13 }, (_, i) => {
  const diametro = 15 + i * 0.5;
  return {
    diametro: diametro.toFixed(1).replace('.', ','),
    circunferencia: (Math.PI * diametro).toFixed(1).replace('.', ','),
  };
});

export const cadenas = [
  { largo: '40 cm', donde: 'Al ras del cuello, tipo gargantilla' },
  { largo: '45 cm', donde: 'Sobre la clavícula. El más elegido para dijes' },
  { largo: '50 cm', donde: 'Debajo de la clavícula' },
  { largo: '60 cm', donde: 'A la altura del pecho, para usar sobre ropa' },
];
