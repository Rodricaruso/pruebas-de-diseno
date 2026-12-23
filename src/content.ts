// Todo el texto y los datos del sitio viven acá. Los componentes no llevan textos propios.
// Los valores entre [corchetes] son pendientes de Rodrigo (ver sección 12 del MD).

export type Foto = {
  archivo: string; // ruta dentro de /imagenes, sin extensión. Si no está, se ve un placeholder.
  alt: string;
  etiqueta: string; // qué foto va ahí, se muestra en el placeholder
};

export type TipoMensaje = 'cliente' | 'escaneo' | 'modelado' | 'impresion' | 'marcas' | 'gremio';

export const sitio = {
  nombre: 'Vulcan',
  ciudad: 'Belgrano, CABA',
  // El barrio va al schema: el taller está en Belgrano, lejos de las joyerías del centro.
  barrio: 'Belgrano',
  responsable: 'Rodrigo Caruso', // figura en la política de privacidad
  whatsapp: '5491131002597',
  telefonoVisible: '+54 11 3100-2597',
  instagram: 'https://www.instagram.com/vulcanjoyas/',
  // Ficha de Google (link fijo por su CID). Va al schema como hasMap y sameAs.
  mapa: 'https://maps.google.com/?cid=487930550770398641',
  // Otros perfiles del negocio (Facebook…). Van al schema como sameAs.
  redes: [] as string[],
  formasDePago: 'Efectivo, transferencia',
  // No hay horario de atención: las visitas se coordinan por WhatsApp. Si algún día lo hay,
  // va al schema. Ej.: [{ dias: ['Monday', 'Friday'], abre: '10:00', cierra: '18:00' }]
  horario: [] as { dias: string[]; abre: string; cierra: string }[],
  // ID de medición de Google Analytics 4 ('G-XXXXXXXXXX'). Vacío: no se carga y la
  // política de privacidad no menciona estadísticas.
  googleAnalytics: '',
  // Contenedor de Google Tag Manager ('GTM-XXXXXXX'). Vacío: no se carga.
  googleTagManager: 'GTM-W3QLM4SM',
  // Código de verificación de Google Search Console (solo el content de la meta, no la etiqueta entera).
  // Hace falta solo si se verifica por etiqueta HTML; con el registro TXT en Vercel, queda vacío.
  googleVerificacion: '',
  title: 'Joyas a medida y anillos sello en CABA | Vulcan',
  description:
    'Joyas a medida y anillos sello en CABA, para vos o iguales para una familia o un grupo. Partimos de tu foto, dibujo o idea: la diseñamos y la terminamos a mano, en plata u oro.',
};

export const mensajes: Record<TipoMensaje, string> = {
  cliente: 'Hola, estoy buscando una pieza.',
  escaneo: 'Hola, necesito escanear una pieza en 3D.',
  modelado: 'Hola, necesito modelar una pieza en 3D.',
  impresion: 'Hola, necesito imprimir un modelo en resina.',
  marcas: 'Hola, tengo una marca de joyería y quiero producir con ustedes.',
  gremio: 'Hola, tengo un taller y quiero trabajar con ustedes.',
};

export const acciones = {
  principal: 'Contanos tu idea',
  // En los servicios, el botón dice qué se va a pedir.
  porTipo: {
    escaneo: 'Cotizar un escaneo',
    modelado: 'Cotizar un modelado',
    impresion: 'Cotizar una impresión',
    marcas: 'Producir mi línea',
    gremio: 'Contanos qué necesitás',
  } as Partial<Record<TipoMensaje, string>>,
  secundaria: 'Trabajos que hicimos',
  probar: { texto: 'Probá tu símbolo', href: '#simbolo' },
};

export const menu = [
  { texto: 'Proceso', href: '/#proceso' },
  { texto: 'Catálogo', href: '/catalogo' },
  { texto: 'Laboratorio', href: '/laboratorio' },
  { texto: 'Trabajos', href: '/#trabajos' },
  { texto: 'El taller', href: '/taller' },
];

// ---------------------------------------------------------------- home --
// /laboratorio: primero se cuenta cómo funciona y después cada pieza es una nube de puntos
// hasta que alguien la crea (un toque).
export const paginaLaboratorio = {
  meta: {
    title: 'Laboratorio: piezas que buscan quién las cree | Vulcan Joyas',
    description: 'Anillos que diseñamos e imprimimos en resina y que todavía no pasaron al metal. Miralos en 3D y pedí el primero.',
  },
  titulo: 'Laboratorio',
  palabra: { ancha: ['Laboratorio'], angosta: ['Laboratorio'] }, // cómo la escriben los puntos
  bajada: 'Joyas que diseñamos por nuestra cuenta y que todavía no existen en metal. Buscan a alguien que las quiera.',
  // Cómo funciona: tres momentos. Los acompaña una pieza que pasa de puntos a resina y a metal.
  explicacion: {
    titulo: 'Cómo funciona el laboratorio',
    pasos: [
      { etapa: 'Idea', titulo: 'Primero es una idea', texto: 'Dibujamos la pieza en 3D, punto por punto.' },
      { etapa: 'Resina', titulo: 'Después, resina', texto: 'La imprimimos para probarla en la mano. Las piezas del laboratorio llegaron hasta acá.' },
      { etapa: 'Metal', titulo: 'El metal lo elegís vos', texto: 'Cuando alguien quiere una, la fundimos y la terminamos a mano. La primera es para esa persona.' },
    ],
  },
  // El pulsador, debajo de los nombres.
  crear: 'Tocá para crearla',
  creando: ['Imprimiendo en resina', 'Pasando al metal'],
  desarmar: 'Volver a los puntos',
  todas: 'Ver todas',
  catalogo: {
    titulo: 'Catálogo del laboratorio',
    bajada: 'Todas las piezas que esperan su metal. Si te gusta una, escribinos y la hacemos.',
    ver: 'Ver en 3D',
    estado: 'En resina',
  },
  quiero: 'Quiero la',
  hoy: 'Así es hoy, en resina',
  nota: 'El 3D está recreado a partir de las fotos. La pieza real es la de la foto.',
  indice: 'Piezas del laboratorio',
  cierre: {
    titulo: '¿Imaginás una que no existe?',
    texto: 'Mandanos un dibujo, una foto o dos líneas y te decimos cómo la haríamos.',
  },
};

// Portada: la foto del soplete con el fuego vivo (src/lib/fuego.ts). El título va en dos líneas.
export const portada = {
  titulo: ['Joyas a medida', 'y anillos sello'],
  bajada: 'Diseñamos tu pieza desde una foto, un dibujo o una idea y la terminamos a mano en Belgrano, en plata u oro.',
};

// "Grabá tu símbolo": el probador de sellos. Lo elegido sale escrito en el mensaje de WhatsApp.
export const simbolo = {
  titulo: 'Grabá tu símbolo',
  bajada: 'Tus iniciales, un dibujo o el logo de tu grupo, en un anillo, una medalla o un dije. Miralo antes de pedirlo.',
  visor: 'Vista de la pieza con tu símbolo. En la compu, con las flechas del teclado la girás.',
  pista: 'Arrastrá la pieza para girarla.',
  sinJs: 'Para ver la pieza hace falta JavaScript. Si no, mandanos tu símbolo por WhatsApp.',
  pieza: 'Pieza',
  // `como` es la forma en que la nombra el mensaje.
  piezas: [
    { id: 'sello', nombre: 'Anillo sello', como: 'un anillo sello' },
    { id: 'medalla', nombre: 'Medalla', como: 'una medalla' },
    { id: 'dije', nombre: 'Dije', como: 'un dije' },
  ],
  // En el celular las opciones van de a una.
  pasos: { cuenta: 'Paso {n} de {total}', anterior: 'Atrás', siguiente: 'Siguiente' },
  letras: 'Tus iniciales',
  ejemplo: 'JM',
  dibujos: 'O un dibujo',
  subir: 'Subir mi logo',
  privado: 'Tu imagen no se sube a ningún lado: queda en tu dispositivo.',
  bien: 'Listo. Es una prueba: el diseño final lo redibujamos con vos.',
  mal: 'Con esa imagen no se distingue el dibujo. Probá con uno oscuro sobre fondo claro, en JPG o PNG, o mandánosla por WhatsApp.',
  forma: 'Forma',
  formas: [
    { id: 'redondo', nombre: 'Redondo' },
    { id: 'ovalado', nombre: 'Ovalado' },
    { id: 'cuadrado', nombre: 'Cuadrado' },
    { id: 'escudo', nombre: 'Escudo' },
  ],
  metal: 'Metal',
  metales: [
    { id: 'plata', nombre: 'Plata 925' },
    { id: 'oro', nombre: 'Oro 18k' },
    { id: 'alpaca', nombre: 'Alpaca' },
    { id: 'bronce', nombre: 'Bronce' },
  ],
  terminacion: 'Terminación',
  terminaciones: ['Pulido', 'Esmerilado'],
  enviar: 'Pedirlo por WhatsApp',
  // Lo que va entre llaves lo completa el probador con lo elegido.
  mensaje: {
    base: 'Hola, quiero {pieza} {forma} en {metal}, {terminacion}',
    letra: ', con la letra {valor}.',
    letras: ', con las letras {valor}.',
    dibujo: ', con este dibujo: {valor}.',
    imagen: ', con mi propia imagen. Te la mando por acá.',
    nada: '.',
  },
  guardar: 'Guardar la imagen',
};

// Hero: el título arriba; abajo, la foto del soplete de fondo y encima un carrusel
// automático de trabajos. Las fotos del carrusel se cambian acá: `r` es la proporción
// (ancho / alto) con la que se recorta cada una; `href` es opcional (la tarjeta lleva al caso).
// Más adelante una tarjeta puede ser un video: { video: 'nombre', alt, r } (public/videos/).

export type Diapositiva = { foto: Foto; r: number; href?: string } | { video: string; alt: string; r: number; href?: string };

export const heroCarrusel = {
  titulo: 'Joyas a medida y anillos sello',
  fondo: { archivo: 'cta-final/soplete', alt: 'Un anillo al rojo vivo bajo la llama del soplete, sostenido con una pinza en el taller', etiqueta: 'Fondo · 3:2' } satisfies Foto,
  // Una serie: mismo recorte (5:4, horizontal), mismo tono. Fotos retocadas juntas con scripts/retocar-carrusel.cjs
  // (si cambia una, se corre de nuevo para las cinco). Pocas y parecidas: el carrusel las repite.
  carrusel: [
    { foto: { archivo: 'hero/carrusel-1', alt: 'Dos anillos sello con el escudo del águila, terminados, sobre una mesa de madera', etiqueta: 'Sello familiar' }, r: 5 / 4, href: '/casos/sello-familiar' },
    { foto: { archivo: 'hero/carrusel-2', alt: 'Medalla de bronce con un escudo coronado y las iniciales J y L, sobre una mesa de madera', etiqueta: 'Medalla' }, r: 5 / 4, href: '/casos/medalla-de-casamiento' },
    { foto: { archivo: 'hero/carrusel-3', alt: 'Dos alianzas con textura de corteza sobre un taco de madera', etiqueta: 'Colección Banda' }, r: 5 / 4, href: '/colecciones/banda' },
    { foto: { archivo: 'hero/carrusel-4', alt: 'Alianza de plata martillada y oxidada sobre madera', etiqueta: 'Fragua' }, r: 5 / 4, href: '/catalogo/fragua' },
    { foto: { archivo: 'hero/carrusel-5', alt: 'Anillo solitario con una piedra cuadrada, apoyado en el taco del banco de joyero', etiqueta: 'Solitario' }, r: 5 / 4 },
  ] satisfies Diapositiva[] as Diapositiva[],
};

// Tres pasos con las fotos del caso del escudo (sello-familiar). Frases cortas: se leen al pasar.
// Cada paso lleva una o dos fotos; la segunda se monta sobre la primera.
export const frases = [
  {
    texto: 'Traé tu imagen de referencia. Con ella iniciamos.',
    fotos: [
      { foto: { archivo: 'hero/1-escudo', alt: 'Escudo heráldico pintado sobre una tela antigua: un águila negra coronada sobre fondo dorado y bandas azules', etiqueta: 'Referencia' }, proporcion: '17 / 18' },
    ],
  },
  {
    texto: 'Lo modelamos en 3D e imprimimos.',
    fotos: [
      { foto: { archivo: 'hero/2-modelo-3d', alt: 'Modelo 3D de dos anillos sello con el escudo del águila', etiqueta: 'Modelo 3D' }, proporcion: '3 / 4' },
      { foto: { archivo: 'hero/3-resina', alt: 'El anillo sello impreso en resina, sostenido entre los dedos', etiqueta: 'Resina' }, proporcion: '1 / 1' },
    ],
  },
  {
    texto: 'Tu molde queda en el taller, por si alguien se suma a los tuyos.',
    fotos: [
      { foto: { archivo: 'casos/sello-fundidos', alt: 'Cuatro anillos sello recién fundidos, todavía en bruto, en la palma de la mano', etiqueta: 'Recién fundidos' }, proporcion: '3 / 4' },
      { foto: { archivo: 'hero/4-metal', alt: 'El anillo sello terminado en metal, sostenido en la mano', etiqueta: 'Metal' }, proporcion: '6 / 5' },
    ],
  },
] satisfies { texto: string; fotos: { foto: Foto; proporcion: string }[] }[];

// Del 3D al metal: una tarjeta por paso. El título va en dos líneas (la segunda, apagada; puede
// faltar). La foto se ve difuminada en bronce al pasar el mouse y grande en el panel al hacer clic.
// FOTOS PROVISORIAS: se cambian acá a medida que haya la de cada etapa.
export const recorrido = {
  titulo: ['Del dibujo', 'al metal'],
  pasos: [
    {
      titulo: ['Diseño'],
      texto: 'Con tu referencia definimos el talle y el metal, y recién ahí dibujamos.',
      foto: { archivo: 'proceso/1-diseno', alt: 'El escudo de una familia, dibujado en tinta en una carta', etiqueta: 'Diseño' },
    },
    {
      titulo: ['Modelado', '3D'],
      texto: 'La pieza se dibuja en la compu, pensando desde el principio en cómo se va a fabricar.',
      foto: { archivo: 'proceso/2-modelado-3d', alt: 'El modelo 3D de dos anillos sello con ese escudo', etiqueta: 'Modelado 3D' },
    },
    {
      titulo: ['Impresión', 'Resina y FDM'],
      texto: 'Te imprimimos un prototipo para que lo pruebes. Con tu visto bueno, imprimimos el modelo definitivo en resina.',
      foto: { archivo: 'proceso/3-impresion-3d', alt: 'El anillo del escudo impreso en resina, sostenido entre los dedos', etiqueta: 'Impresión' },
    },
    {
      titulo: ['Molde'],
      texto: 'Del modelo sale un molde de silicona, y del molde, copias exactas en cera.',
      foto: { archivo: 'proceso/molde-ceras', alt: 'La misma pieza en resina, en cera y en metal, sobre la plancha de corte', etiqueta: 'Molde' },
    },
    {
      titulo: ['Fundición'],
      texto: 'La cera va dentro de un yeso. Al quemarla deja el hueco exacto y ahí se cuela el metal. Es la cera perdida, y la hace un fundidor que trabaja con nosotros.',
      foto: { archivo: 'proceso/4-fundicion', alt: 'El anillo sello recién fundido, todavía en bruto, sostenido entre los dedos', etiqueta: 'Fundición' },
    },
    {
      titulo: ['Terminación', 'a mano'],
      texto: 'Limado, engarce de piedras si lleva, y pulido en el banco.',
      foto: { archivo: 'taller/terminacion-a-mano', alt: 'Manos puliendo un anillo en el banco del taller', etiqueta: 'Terminación a mano' },
    },
  ] satisfies { titulo: [string] | [string, string]; texto: string; foto: Foto }[] as { titulo: string[]; texto: string; foto: Foto }[],
  enlace: { texto: 'Ver el proceso completo', href: '/taller' },
};

export const vitrina = {
  titulo: 'Piezas de la casa',
  bajada: 'Todas se hacen por encargo: elegís talle, metal y textura.',
  enlace: { texto: 'Ver el catálogo completo', href: '/catalogo' },
};

export const obra = {
  titulo: 'Lo que ya hicimos',
  bajada: 'Cinco encargos y cómo los resolvimos.',
  enlace: 'Conocer el caso',
};

// ---------------------------------------------------------------- casos --
// Cada caso es un archivo en src/data/casos/ (ver src/content.config.ts). Acá, los textos de la página.

export const casoPagina = {
  volver: 'Volver a los casos',
  otros: 'Otros casos',
  numero: 'Caso',
  todos: 'Ver todos los casos',
};

export const taller = {
  meta: {
    title: 'El taller: cómo hacemos joyas con impresión 3D | Vulcan',
    description: 'Del modelo 3D al metal: impresión en resina, molde, cera perdida y terminación a mano. También para joyeros y marcas. Y el precio de los metales hoy.',
  },
  titulo: 'Cómo se hace un anillo',
  bajada: 'El detalle técnico de cada etapa y cómo se arma el precio.',
  // Arriba se ve la pieza terminada; donde pasa el mouse (o el dedo) aparece el modelo 3D.
  revelado: {
    arriba: { archivo: 'taller/anillo-plata-nuevo', alt: 'Anillo sello de plata con escudo de sol y laterales calados', etiqueta: 'Anillo terminado · 16:9' },
    abajo: { archivo: 'taller/anillo-3d-bronce', alt: 'El mismo anillo sello como modelo 3D en malla', etiqueta: 'Modelo 3D · 16:9' },
    pista: { mouse: 'Pasá el mouse por el anillo', tactil: 'Deslizá el dedo o tocá el anillo' },
  },
  // El mismo anillo en tres etapas, fotografiado en el taller (sobre la plancha de corte).
  etapas: {
    titulo: 'El mismo anillo, en tres momentos',
    foto: { archivo: 'taller/tres-etapas-real', alt: 'El mismo anillo sello en tres etapas: impreso en resina, inyectado en cera y terminado en plata', etiqueta: 'Tres etapas · 2:1' },
    rotulos: ['Impresión en resina', 'Inyección en cera', 'Plata pulida'],
  },
  // El detalle de cada etapa: los textos y las fotos salen de `proceso`.
  detalle: { titulo: 'De una carta de familia al anillo' },
  // Después de las etapas: lo que pasa en el banco, a mano.
  aMano: {
    titulo: 'Terminado a mano',
    texto: 'Cuando sale de la fundición, el anillo tiene marcas y rebabas. Lo lijamos y lo pulimos a mano en el banco hasta dejarlo listo para usar.',
    foto: { archivo: 'taller/terminacion-a-mano', alt: 'Manos lijando un anillo de plata recién fundido, apoyado en el taco de madera', etiqueta: 'Terminación a mano · 4:5' },
  },
};

export const catalogo = {
  meta: {
    title: 'Catálogo de joyas a medida: colecciones Banda y Fragua | Vulcan',
    description: 'Anillos, dijes, aros y pulseras de Vulcan, por colección. Cada pieza se hace por encargo en plata, alpaca o bronce, con tu talle y la textura que elijas. Guía de talles incluida.',
  },
  titulo: 'Catálogo',
  // Cada colección se presenta como una lámina.
  coleccion: {
    rotulo: 'Colección',
    ver: 'Ver la colección',
    pieza: 'pieza',
    piezas: 'piezas',
    titulo: 'Colecciones',
    otras: 'Otras colecciones',
    verPieza: 'Ver',
    consultar: 'Consultar por WhatsApp',
    datos: { tipo: 'Tipo', metal: 'Metal', textura: 'Textura', piedra: 'Piedra', precio: 'Precio' },
    usos: 'Una pieza, tres usos',
  },
  todas: 'Todas las piezas',
  texturas: {
    titulo: 'Texturas',
    soloFragua: 'Solo Fragua',
  },
  laboratorio: {
    titulo: 'Laboratorio',
    bajada: 'Piezas que ya existen en resina y buscan quién las lleve al metal.',
    quiero: 'Quiero la',
    entrar: 'Entrar al laboratorio',
  },
  // La orden de trabajo de cada pieza (la de la home es para lo a medida y no cambia).
  ordenPieza: {
    ficha: 'Orden de trabajo',
    uso: 'Uso',
    textura: 'Textura',
    metal: 'Metal',
    fotoEn: 'Las fotos son de la pieza en {metal}.',
    talle: 'Talle (diámetro interior)',
    cadena: 'Largo de cadena',
    noSe: 'No sé',
    ayuda: 'Elegí lo que ya sepas. El mensaje sale escrito por WhatsApp.',
    consultar: 'Consultanos',
    peso: 'Peso aprox.',
    guiaTalles: 'Guía de talles',
    cuidado: 'Material y cuidado',
    envios: 'Envíos y tiempos',
    enviosTexto: 'La hacemos en 2 a 3 semanas desde que confirmás el pedido. La enviamos por mensajería privada en moto.',
  },
  // Página de cada pieza (/catalogo/<id>).
  pieza: {
    volver: 'Volver al catálogo',
    encargo: 'Se hace por encargo. La terminamos a mano en nuestro taller de Belgrano, CABA.',
    similares: 'Otras piezas',
    verTodas: 'Ver el catálogo completo',
  },
  bajada: 'Todas se hacen por encargo, con tu talle y el metal que elijas. Si querés cambiarle algo, se cambia.',
  talles: {
    titulo: 'Guía de talles',
    bajada: 'Para anillos, lo que importa es el diámetro interior. Medilo de una de estas dos formas:',
    metodos: [
      { titulo: 'Con un anillo que te quede bien', texto: 'Apoyalo sobre una regla y medí el diámetro interior, de borde a borde por dentro, en milímetros.' },
      { titulo: 'Con una tira de papel', texto: 'Rodeá la base del dedo con una tira finita, marcá donde se cruza y medí el largo: es la circunferencia.' },
    ],
    columnas: { diametro: 'Diámetro interior', circunferencia: 'Circunferencia' },
    medidor: {
      titulo: 'Medilo en la pantalla',
      paso1: 'Apoyá una tarjeta (la SUBE o la del banco) contra la pantalla, acostada, y mové el control hasta que las dos líneas coincidan con su alto.',
      control1: 'Ajustar a la tarjeta',
      paso2: 'Ahora apoyá un anillo que te quede bien y ajustá el círculo hasta que llene justo el hueco.',
      control2: 'Diámetro del círculo',
      seguir: 'Ya coincide',
      volver: 'Ajustar la tarjeta de nuevo',
      resultado: 'Diámetro interior',
      aviso: 'Es orientativo. Antes de fundir, confirmamos el talle con vos.',
    },
    nota: 'Medí a última hora del día, con el dedo templado: es cuando está más grande. Si estás entre dos medidas, elegí la más grande. Ante la duda, consultanos.',
    cadenasTitulo: 'Largo de cadena para dijes',
    aros: 'Para aros, las medidas de cada modelo están en su ficha.',
  },
};

// La orden de trabajo del cierre: el visitante elige y el mensaje sale escrito.
export const orden = {
  titulo: 'Ahora, tu pieza',
  bajada: 'Elegí lo que ya sepas. Lo que no, lo definimos juntos.',
  ficha: 'Orden de trabajo',
  campos: [
    // pregunta: lo que se lee en celular, donde la orden se completa de a un paso.
    { id: 'pieza', etiqueta: 'Pieza', pregunta: '¿Qué pieza querés?', opciones: ['Anillo', 'Dije', 'Aros', 'Otra'] },
    { id: 'metal', etiqueta: 'Metal', pregunta: '¿En qué metal?', opciones: ['Plata 925', 'Oro 18k', 'Alpaca', 'Bronce', 'No sé'] },
    { id: 'terminacion', etiqueta: 'Terminación', pregunta: '¿Qué terminación?', opciones: ['Pulido', 'Esmerilado', 'No sé'] },
    { id: 'piedra', etiqueta: 'Piedra', pregunta: '¿Lleva piedra?', opciones: ['Sí', 'No', 'No sé'] },
  ],
  idea: { etiqueta: 'Tu idea', pregunta: 'Último paso: tu idea', ayuda: 'Una frase alcanza. Las fotos o el boceto los mandás por WhatsApp.' },
  // El mensaje de WhatsApp se arma como frase: "Hola, quiero hacer un anillo en plata 925, ...".
  // Cada opción dice cómo se lee en la frase; "No sé" va al final como lo que falta definir.
  mensaje: {
    vacio: 'Hola, estoy buscando una pieza.',
    inicio: 'Hola, quiero hacer',
    frases: {
      pieza: { Anillo: 'un anillo', Dije: 'un dije', Aros: 'unos aros', Otra: 'una pieza' },
      metal: { 'Plata 925': 'en plata 925', 'Oro 18k': 'en oro 18k', Alpaca: 'en alpaca', Bronce: 'en bronce' },
      terminacion: { Pulido: 'con terminación pulida', Esmerilado: 'con terminación esmerilada' },
      piedra: { Sí: 'con piedra', No: 'sin piedra' },
    } as Record<string, Record<string, string>>,
    pendientes: { metal: 'el metal', terminacion: 'la terminación', piedra: 'si lleva piedra' } as Record<string, string>,
    pendientesInicio: 'Todavía no sé',
    idea: 'Mi idea:',
  },
  sellado: 'Sellada',
  enviar: 'Mandar la orden por WhatsApp',
  pie: 'Se abre WhatsApp con tu orden escrita. No se envía nada hasta que la mandes vos.',
};

export const hero = {
  titulo: 'Hacemos lo que imaginaste: joyas a medida con impresión 3D',
  bajada:
    'Traenos un boceto o una idea. Lo diseñamos en 3D, imprimimos el modelo, lo pasamos a metal y lo terminamos a mano.',
  etapasTitulo: 'Una misma pieza, de la idea al metal',
  etapas: [
    { nombre: 'Boceto', foto: { archivo: 'hero/1-boceto', alt: 'Boceto a mano del escudo para un anillo sello', etiqueta: 'Boceto · 3:4' } },
    { nombre: 'Modelo 3D', foto: { archivo: 'hero/2-modelo-3d', alt: 'Modelo 3D de dos anillos sello con escudo en el programa de diseño', etiqueta: 'Render CAD · 3:4' } },
    { nombre: 'Resina', foto: { archivo: 'hero/3-resina', alt: 'Anillo sello impreso en resina de alto detalle, sostenido en la mano', etiqueta: 'Resina impresa · 3:4' } },
    { nombre: 'Metal', foto: { archivo: 'hero/4-metal', alt: 'Anillo sello con escudo terminado en metal, sostenido en la mano', etiqueta: 'Pieza terminada · 3:4' } },
  ] satisfies { nombre: string; foto: Foto }[],
};

export const pasos = [
  {
    titulo: 'Todo empieza con tu idea',
    texto:
      'Traenos un boceto, una foto de referencia o una frase. Lo bajamos a un modelo 3D que se pueda fabricar de verdad y lo ajustamos con vos hasta que sea lo que tenías en la cabeza.',
    items: [
      'Alcanza con un dibujo o una idea',
      'Formas que la joyería tradicional no puede hacer',
      'Ajustamos el diseño con vos hasta que te convenza',
    ],
    foto: { archivo: 'pasos/1-idea', alt: 'Boceto a mano del escudo para un anillo sello', etiqueta: 'Boceto o CAD en pantalla · vertical' },
  },
  {
    titulo: 'Después, la fabricación',
    texto:
      'Primero imprimimos un prototipo para que veas la forma y el tamaño reales. Con tu OK, imprimimos el modelo final en resina de alto detalle, hacemos el molde y lo pasamos a metal.',
    items: [
      'Prototipo en ABS para probar forma y tamaño',
      'Modelo maestro en resina de alto detalle',
      'Molde, cera y fundición a la cera perdida',
      'Engarce de piedras, si lleva, y terminación a mano',
    ],
    foto: { archivo: 'pasos/2-fabricacion', alt: 'Anillo sello impreso en resina de alto detalle', etiqueta: 'Prototipo ABS o resina · vertical' },
  },
  {
    titulo: 'Y te la entregamos',
    texto: 'Tu pieza llega lista para usar o para regalar, con packaging si lo necesitás.',
    items: [
      'Packaging [confirmar si es personalizado]',
      'Pieza única: se hace una sola, la tuya',
      'Envío por mensajería en moto o retiro coordinado en Belgrano',
    ],
    foto: { archivo: 'pasos/3-entrega', alt: 'Anillo sello con escudo terminado, puesto en la mano', etiqueta: 'Pieza en mano o packaging · vertical' },
    cta: true,
  },
] satisfies { titulo: string; texto: string; items: string[]; foto: Foto; cta?: boolean }[];

export const cinta = {
  frases: ['Diseño a medida', 'Del boceto al metal'],
  pausar: 'Pausar la cinta',
  reanudar: 'Reanudar la cinta',
};

export const trabajos = {
  titulo: 'Lo que ya hicimos',
  // TODO: reemplazar por los 4 casos reales. No inventar clientes ni frases.
  casos: [
    { nombre: 'Anillo sello con escudo', contexto: 'Plata 925, con el escudo en relieve.', foto: { archivo: 'trabajos/trabajo-1', alt: 'Dos anillos sello con escudo terminados, sobre una mesa de madera', etiqueta: 'Trabajo 1 · 3:4' } },
    { nombre: 'Aros rectangulares de plata', contexto: 'Plata 925. Hechos a mano en el banco: chapa cortada, plegada y soldada.', foto: { archivo: 'trabajos/aros-plata', alt: 'Par de aros rectangulares de plata pulida, parados sobre una base de madera', etiqueta: 'Trabajo 2 · 3:4' } },
    { nombre: 'Aros rectangulares dorados', contexto: 'El mismo diseño, en plata 925 enchapada en oro.', foto: { archivo: 'trabajos/aros-dorados', alt: 'Par de aros rectangulares enchapados en oro, sobre papel de seda', etiqueta: 'Trabajo 3 · 3:4' } },
    { nombre: 'Solitario', contexto: 'Plata 925 con una circonia cúbica cuadrada, engarzada a garras en el banco.', foto: { archivo: 'trabajos/solitario', alt: 'Anillo solitario de plata con una circonia cuadrada engarzada, sostenido en la mano sobre el banco de joyero', etiqueta: 'Trabajo 4 · 3:4' } },
  ] satisfies { nombre: string; contexto: string; foto: Foto }[],
};

// Los **dobles asteriscos** marcan lo que va en negrita.
// Cada etapa tiene su foto: idealmente la misma pieza en los 5 momentos.
export const proceso = {
  titulo: 'Nuestros servicios',
  bajada: 'Podés encargarnos la pieza entera o solo la etapa que te falta.',
  etapas: [
    {
      titulo: 'Diseño',
      icono: 'pen-nib-light',
      texto: 'Con tu referencia armamos el diseño y lo ajustamos hasta que lo **apruebes**.',
      foto: { archivo: 'proceso/1-diseno', alt: 'Boceto a mano del escudo para un anillo sello', etiqueta: 'Boceto · 4:5' },
    },
    {
      titulo: 'Modelado 3D',
      icono: 'cube-transparent-light',
      texto: 'Archivo en **CAD** con los espesores mínimos, el lugar de cada piedra y lo que se achica el metal al enfriarse.',
      foto: { archivo: 'proceso/2-modelado-3d', alt: 'Modelo 3D de dos anillos sello con escudo', etiqueta: 'Render CAD · 4:5' },
    },
    {
      titulo: 'Impresión 3D',
      icono: 'stack-light',
      texto: 'Un **prototipo en ABS** para probar el tamaño en la mano. Después, el modelo maestro en resina, que es el que va al molde.',
      foto: { archivo: 'proceso/3-impresion-3d', alt: 'Anillo sello impreso en resina de alto detalle', etiqueta: 'Pieza impresa en resina · 4:5' },
    },
    {
      titulo: 'Fundición',
      icono: 'fire-light',
      texto: 'Del modelo sale un **molde de silicona**, y del molde, una copia en cera. La cera va dentro de un yeso: al quemarla deja el hueco, y ahí se cuela la plata, el oro, la alpaca o el bronce. Esa parte la hace un fundidor que trabaja con nosotros. El molde se guarda, por si después querés otro igual.',
      foto: { archivo: 'proceso/4-fundicion', alt: 'Anillo sello en metal claro después de la fundición', etiqueta: 'Pieza fundida en bruto · 4:5' },
    },
    {
      titulo: 'Terminación',
      icono: 'diamond-light',
      texto: 'Cuando sale de la fundición, el anillo tiene marcas y rebabas. Lo lijamos y lo **pulimos a mano** en el banco hasta dejarlo listo para usar. Si lleva piedras, coordinamos el engarce.',
      foto: { archivo: 'proceso/5-terminacion', alt: 'Dos anillos sello con escudo terminados y pulidos', etiqueta: 'Pieza terminada · 4:5' },
    },
  ] satisfies { titulo: string; icono: string; texto: string; foto: Foto }[],
};

export const servicios = {
  titulo: 'También trabajamos para joyeros y marcas',
  bajada: 'Si ya tenés taller o una marca, podés sumar solo la parte que te falta.',
  tarjetas: [
    {
      titulo: 'Escaneo 3D',
      texto: 'Escaneamos tu pieza y te devolvemos el modelo 3D.',
      items: [
        'Para copiarla, cambiarle la escala o modificarla',
        'Unimos las pasadas del escáner y cerramos los huecos que no llegó a ver',
        'Archivo en STL, OBJ o el formato que necesites',
      ],
      tipo: 'escaneo',
      ref: 'web-escaneo',
      pagina: '/servicios/escaneo-3d',
    },
    {
      titulo: 'Modelado 3D',
      texto: 'Pasamos tu diseño a un archivo listo para imprimir y fundir.',
      items: [
        'Desde boceto o referencia',
        'Espesores y engarces pensados para fundición',
        'Archivo en STL, OBJ, 3DM o STEP, para tu impresora o la nuestra',
      ],
      tipo: 'modelado',
      ref: 'web-modelado',
      pagina: '/servicios/modelado-3d-joyeria',
    },
    {
      titulo: 'Impresión 3D',
      texto: 'Imprimimos tus modelos para el taller.',
      items: [
        'Resina de alto detalle, resistente, se puede lijar: ideal para modelos maestros y moldes',
        'ABS para prototipos',
        'PLA para fundir directo (PLA perdido)',
      ],
      tipo: 'impresion',
      ref: 'web-impresion',
      pagina: '/servicios/impresion-3d-resina-joyeria',
    },
    {
      titulo: 'Producción para marcas',
      texto: 'Producimos la línea de joyería de tu marca.',
      items: [
        'Diseño, modelado y molde propio',
        'Fundición en plata, oro, alpaca o bronce',
        'Sin mínimo de unidades, con descuento por cantidad',
      ],
      tipo: 'marcas',
      ref: 'web-marcas',
      pagina: '/servicios/fundicion-para-joyeros',
    },
  ] satisfies { titulo: string; texto: string; items: string[]; tipo: TipoMensaje; ref: string; pagina?: string; foto?: Foto }[],
  pie: 'Coordinamos la fundición y el engarce con nuestros proveedores, así no tenés que buscar a nadie más.',
};

// Una página por servicio para joyeros y marcas (/servicios/<slug>). Las viñetas son las de
// la tarjeta de `servicios` que comparte el tipo; las preguntas van como subtítulos y al schema.
export type PaginaServicio = {
  slug: string;
  nombre: string; // migas y enlaces entre servicios
  tarjeta: TipoMensaje; // la tarjeta de servicios.tarjetas de la que salen las viñetas
  tipo: TipoMensaje; // mensaje de WhatsApp
  meta: { title: string; description: string };
  titulo: string;
  bajada: string;
  foto: Foto;
  proporcion: string;
  preguntas: { pregunta: string; respuesta: string[]; link?: { texto: string; href: string } }[];
};

export const paginasServicio: PaginaServicio[] = [
  {
    slug: 'escaneo-3d',
    nombre: 'Escaneo 3D',
    tarjeta: 'escaneo',
    tipo: 'escaneo',
    meta: {
      title: 'Escaneo 3D de piezas y joyas en CABA | Vulcan',
      description: 'Escaneamos tu pieza en el taller de Belgrano y te entregamos el modelo 3D en STL, OBJ o el formato que necesites, para copiarla, escalarla, modificarla, imprimirla o fundirla.',
    },
    titulo: 'Escaneo 3D de piezas y joyas',
    bajada: 'Traés la pieza al taller de Belgrano, la escaneamos y te entregamos el modelo 3D.',
    foto: { archivo: 'taller/escaneo-3d-nube', alt: 'Nube de puntos de una pieza calada en la pantalla, recién escaneada en 3D', etiqueta: 'Nube de puntos' },
    proporcion: '4 / 3',
    preguntas: [
      {
        pregunta: '¿Qué piezas se pueden escanear?',
        respuesta: ['Piezas de cualquier tamaño. Cuanto más grande es la pieza, mejor sale el escaneo. Mandanos fotos por WhatsApp y vemos tu caso.'],
      },
      {
        pregunta: '¿Tengo que llevar la pieza?',
        respuesta: [
          'Sí. El escáner está en el taller de Belgrano y la visita se coordina antes por WhatsApp.',
          'Si la pieza no se puede mover, escribinos: el traslado del escáner se coordina aparte y se cobra aparte.',
        ],
      },
      {
        pregunta: '¿En qué formato me entregan el archivo?',
        respuesta: ['En STL, OBJ o el formato que necesite tu programa o tu impresora.'],
      },
      {
        pregunta: '¿Se puede cambiar el tamaño de la pieza?',
        respuesta: ['Sí, es parte del trabajo. Escalamos el modelo, lo ajustamos en 3D sobre la medida nueva y, si querés, lo imprimimos y coordinamos la fundición.'],
        link: { texto: 'Modelado 3D de joyería', href: '/servicios/modelado-3d-joyeria' },
      },
      {
        pregunta: '¿Cómo se cotiza el escaneo?',
        respuesta: ['Por pieza, según la complejidad. Mandanos fotos de la pieza por WhatsApp y te pasamos el presupuesto.'],
      },
    ],
  },
  {
    slug: 'modelado-3d-joyeria',
    nombre: 'Modelado 3D',
    tarjeta: 'modelado',
    tipo: 'modelado',
    meta: {
      title: 'Modelado 3D de joyería para joyeros y marcas | Vulcan',
      description: 'Pasamos tu boceto, foto o pieza a un modelo 3D listo para imprimir y fundir, con espesores y engarces pensados para fundición. En STL, OBJ, 3DM o STEP.',
    },
    titulo: 'Modelado 3D de joyas, listo para fundir',
    bajada: 'Pasamos tu diseño a un archivo CAD con los espesores mínimos, el lugar de cada piedra y lo que se achica el metal al enfriarse.',
    foto: { archivo: 'casos/arqueria-3-modelo', alt: 'Modelo 3D de un anillo sello con el logo de un arquero, en el programa de diseño', etiqueta: 'Modelo 3D' },
    proporcion: '7 / 5',
    preguntas: [
      {
        pregunta: '¿Qué tengo que mandar para modelar una pieza?',
        respuesta: ['Un boceto, una foto de referencia o un modelo que ya tengas. Si es un anillo, sumá el talle. Si lleva piedras, pasanos sus medidas.'],
      },
      {
        pregunta: '¿En qué formato me entregan el archivo?',
        respuesta: ['En STL, OBJ, 3DM o STEP, el que lea tu impresora o tu programa.'],
      },
      {
        pregunta: '¿También lo imprimen y lo funden?',
        respuesta: ['Si querés, sí: lo imprimimos en resina y coordinamos la fundición. Si tenés taller, te llevás el archivo y seguís vos.'],
        link: { texto: 'Impresión 3D para joyería', href: '/servicios/impresion-3d-resina-joyeria' },
      },
      {
        pregunta: '¿Cómo se cotiza el modelado?',
        respuesta: ['Según lo compleja que sea la pieza. Mandanos la referencia por WhatsApp y te pasamos el presupuesto.'],
      },
    ],
  },
  {
    slug: 'impresion-3d-resina-joyeria',
    nombre: 'Impresión 3D',
    tarjeta: 'impresion',
    tipo: 'impresion',
    meta: {
      title: 'Impresión 3D en resina para joyería en CABA | Vulcan',
      description: 'Imprimimos tus modelos de joyería en resina de alto detalle para modelos maestros y moldes, en ABS para prototipos y en PLA para fundir directo. Belgrano, CABA.',
    },
    titulo: 'Impresión 3D de modelos para joyería',
    bajada: 'Mandanos el archivo y lo imprimimos en el material que necesita tu taller.',
    foto: { archivo: 'casos/arqueria-4-impresion', alt: 'Un anillo impreso en resina transparente, sostenido entre los dedos, con un calibre atrás', etiqueta: 'Impresión en resina' },
    proporcion: '3 / 4',
    preguntas: [
      {
        pregunta: '¿Qué archivo necesito para imprimir?',
        respuesta: ['Un STL, OBJ, 3DM o STEP. Si todavía no tenés el modelo, lo hacemos nosotros.'],
        link: { texto: 'Modelado 3D de joyería', href: '/servicios/modelado-3d-joyeria' },
      },
      {
        pregunta: '¿Resina, ABS o PLA?',
        respuesta: [
          'Resina de alto detalle para el modelo maestro y el molde. Es resistente y se puede lijar.',
          'ABS para un prototipo, cuando querés probar la forma y el tamaño en la mano.',
          'PLA para fundir directo, sin molde: es el PLA perdido.',
        ],
      },
      {
        pregunta: '¿Se puede fundir directo?',
        respuesta: ['Sí, con el modelo en PLA, que se quema dentro del yeso igual que la cera. Si vas a hacer varias piezas iguales, te conviene el modelo en resina y un molde de silicona.'],
      },
    ],
  },
  {
    slug: 'fundicion-para-joyeros',
    nombre: 'Fundición y producción',
    tarjeta: 'marcas',
    tipo: 'gremio',
    meta: {
      title: 'Fundición a la cera perdida para joyeros y marcas | Vulcan',
      description: 'Molde de silicona, cera inyectada y fundición a la cera perdida en plata 925, oro 18k, alpaca o bronce. Sin mínimo de unidades, con descuento por cantidad.',
    },
    titulo: 'Fundición y producción para tu taller o tu marca',
    bajada: 'Del modelo en resina sacamos el molde, y del molde, las ceras que van a fundición, en el metal que elijas.',
    foto: { archivo: 'proceso/4-fundicion', alt: 'Un anillo sello recién fundido en metal claro, sostenido en la mano', etiqueta: 'Pieza fundida' },
    proporcion: '3 / 4',
    preguntas: [
      {
        pregunta: '¿Qué metales funden?',
        respuesta: ['Plata 925, oro 18k, alpaca y bronce. El metal se cobra con la cotización del día.'],
        link: { texto: 'Mirá el precio de los metales hoy', href: '/taller#metales' },
      },
      {
        pregunta: '¿Hacen el molde de silicona?',
        respuesta: ['Sí. Lo sacamos del modelo maestro en resina, y con el molde inyectamos las ceras.'],
      },
      {
        pregunta: '¿Se guarda el molde?',
        respuesta: ['Sí, queda en el taller. Si después necesitás más piezas, salen del mismo molde.'],
      },
      {
        pregunta: '¿Cuál es el mínimo de piezas?',
        respuesta: ['No hay mínimo. Con cantidad hay descuento: consultanos, depende de la pieza.'],
      },
      {
        pregunta: '¿Cuánto tarda la fundición?',
        respuesta: ['Depende de la pieza y de los tiempos del fundidor. Si estás apurado, hay fundición exprés: en dos semanas está fundida.'],
      },
    ],
  },
];

export const servicioPagina = {
  otros: 'Otros servicios',
  proceso: { texto: 'Ver el proceso completo', href: '/taller' },
};

export const metales = {
  titulo: 'Precio de los metales hoy',
  rotulo: 'Metales hoy',
  rotuloViejo: 'Última cotización', // si el dato tiene más de cuatro días
  pausar: 'Pausar las cotizaciones',
  reanudar: 'Reanudar las cotizaciones',
  bajada:
    'En los trabajos a medida, el metal se cobra con la cotización del día. Así está hoy.',
  columnas: { metal: 'Metal', valor: 'Precio en pesos', variacion: 'Frente a ayer' },
  aclaracion:
    'Referencia del metal según la cotización internacional, ajustada a la ley (925 y 18k). No es el precio de una pieza.',
  otros: 'Alpaca y bronce: consultanos.',
  sinDatos: 'La cotización de hoy no está disponible. Consultanos el precio del día por WhatsApp.',
  sube: 'Sube',
  baja: 'Baja',
  igual: 'Sin cambios',
  sinComparacion: 'Sin dato previo',
};

export type Pregunta = {
  pregunta: string;
  respuesta: string[];
  formula?: string[];
  link?: { texto: string; href: string };
};

export const preguntas: { titulo: string; otra: { texto: string; enlace: string }; items: Pregunta[] } = {
  titulo: 'Preguntas frecuentes',
  otra: { texto: '¿No está tu pregunta?', enlace: 'Escribinos por WhatsApp' },
  items: [
    {
      pregunta: '¿Tengo que tener el modelo 3D?',
      respuesta: ['No. Lo hacemos nosotros a partir de tu idea. Si ya tenés uno, lo revisamos y lo adaptamos para fundir.'],
    },
    {
      pregunta: '¿Cómo se cotiza una pieza?',
      respuesta: [
        'Mandanos tu idea y te pasamos el presupuesto. Se arma así:',
      ],
      formula: [
        'Diseño y modelado, según la complejidad',
        'Metal: gramos × precio del día',
        'Fundición y terminación',
        'Piedras y engarce, si lleva',
      ],
      link: { texto: 'Mirá el precio de los metales hoy', href: '#metales' },
    },
    {
      pregunta: '¿En qué metales trabajan?',
      respuesta: ['Plata 925, oro 18k, alpaca y bronce. Si buscás otro metal, consultanos.'],
    },
    {
      pregunta: '¿Trabajan con piedras?',
      respuesta: ['Sí. Diseñamos el engarce desde el modelo 3D y la piedra se elige con vos.'],
    },
    {
      pregunta: '¿Cuánto tarda una pieza?',
      respuesta: [
        'Las piezas del catálogo, de 2 a 3 semanas desde que confirmás el pedido.',
        'Una pieza a medida, en general, unos dos meses desde el primer mensaje hasta la pieza terminada. Depende de lo compleja que sea la pieza, en diseño y en modelado, y de los tiempos del fundidor.',
        'Si la necesitás antes, hay fundición exprés: en dos semanas está fundida. Te confirmamos el plazo junto con el presupuesto.',
      ],
    },
    {
      pregunta: '¿Se puede hacer una sola unidad?',
      respuesta: [
        'Sí. Y si después querés más iguales, el molde ya está hecho.',
        'Si tenés una marca, no hay mínimo de producción. Con cantidad hay descuento: consultanos, depende de la pieza.',
      ],
    },
    {
      pregunta: '¿Se nota que es impresa en 3D?',
      respuesta: [
        'No. La impresión 3D se usa para el modelo; la joya final es metal fundido y pulido a mano. Lo que cambia es el diseño: formas y texturas que a mano casi no se pueden lograr.',
      ],
    },
    {
      pregunta: '¿Hacen envíos?',
      respuesta: ['Sí, con mensajería privada en moto. Si preferís retirarla, lo coordinamos por WhatsApp.'],
    },
    {
      pregunta: '¿Dónde están? ¿Puedo ir al taller?',
      respuesta: [
        'Estamos en Belgrano, CABA, lejos de la zona de joyerías de la calle Libertad: no hace falta ir al centro.',
        'No es un local a la calle. Si querés venir, escribinos por WhatsApp y coordinamos la visita.',
      ],
    },
    {
      pregunta: 'Soy joyero, ¿me imprimen un modelo que ya tengo?',
      respuesta: [
        'Sí. Mandanos el archivo en STL, OBJ, 3DM o STEP y te decimos qué material conviene: resina para el modelo maestro o PLA para fundir directo.',
      ],
    },
    {
      pregunta: '¿Para quién es?',
      respuesta: [
        'Para quien quiere una joya propia o un sello para su familia o su grupo. También trabajamos para joyeros que necesitan modelado o impresión, y para marcas que quieren producir su línea.',
      ],
    },
  ],
};

export const ctaFinal = {
  titulo: 'Mandanos lo que tengas',
  texto: 'Alcanza con un garabato o una foto. Te respondemos cómo la haríamos, en qué metal y cuánto costaría.',
  // De fondo de toda la tarjeta (horizontal 3:2). El anillo tiene que quedar a la derecha.
  foto: { archivo: 'cta-final/soplete', alt: 'Un anillo al rojo vivo bajo la llama del soplete, sostenido con una pinza en el taller', etiqueta: 'Fondo · 3:2' } satisfies Foto,
  // En la home el soplete ya abre la página: el cierre va con otra foto.
  fotoHome: { archivo: 'hero/carrusel-3', alt: 'Dos anillos banda Ceniza, uno apoyado sobre el otro, sobre una madera quemada', etiqueta: 'Fondo · cierre de la home' } satisfies Foto,
};

export const pie = {
  menuExtra: { texto: 'Metales hoy', href: '/taller#metales' },
  privacidad: { texto: 'Política de privacidad', href: '/privacidad' },
};

export const textosUI = {
  saltar: 'Saltar al contenido',
  abrirMenu: 'Abrir menú',
  cerrarMenu: 'Cerrar menú',
  paso: 'Paso',
};

// Página de error: 404 en números romanos, como los estados de la moneda.
export const error404 = {
  title: 'Página no encontrada | Vulcan',
  description: 'Esta dirección no existe en el sitio de Vulcan.',
  numeral: 'CDIV',
  titulo: '¡Upss! Error 404',
  bajada: 'La dirección que abriste no existe.',
  accion: 'Volver al inicio',
  inscripcion: 'NIHIL · HIC · EST · NIHIL · HIC · EST · NIHIL · HIC · EST ·',
};

// Política de privacidad (Ley 25.326). Cada bloque es un título y sus párrafos.
export const privacidad = {
  title: 'Política de privacidad | Vulcan',
  description: 'Qué datos recibe Vulcan, para qué los usa, cuánto tiempo los guarda y cómo pedir que se borren.',
  titulo: 'Política de privacidad',
  actualizada: 'Actualizada el 29 de octubre de 2026.',
  bloques: [
    {
      titulo: 'Quién es el responsable',
      parrafos: [
        'Este sitio es de Vulcan, el taller de joyería de {responsable} en la Ciudad Autónoma de Buenos Aires. Para cualquier consulta sobre tus datos, escribinos por WhatsApp al {telefono}.',
      ],
    },
    {
      titulo: 'Qué datos recibimos',
      parrafos: [
        'El sitio no tiene formularios que guarden datos. Cuando armás tu sello o tu orden, o tocás un botón de contacto, se abre WhatsApp con un mensaje ya escrito, y no se envía nada hasta que lo mandás vos.',
        'Por WhatsApp nos llegan tu nombre, tu número y lo que quieras contarnos de la pieza: fotos, bocetos, talles, iniciales o escudos.',
      ],
    },
    {
      titulo: 'Para qué los usamos',
      parrafos: ['Para presupuestar y hacer tu pieza, y para hablar con vos sobre el encargo. No los vendemos ni los compartimos con nadie.'],
    },
    {
      titulo: 'Cuánto tiempo los guardamos',
      parrafos: ['Las fotos y los bocetos que nos mandás quedan en una carpeta con tu nombre mientras dura el trabajo. Cuando lo terminamos, los borramos.'],
    },
    {
      titulo: 'Fotos de tu pieza',
      parrafos: ['Si queremos mostrar tu pieza en este sitio o en Instagram, te lo preguntamos antes. Si no querés, no se publica.'],
    },
    {
      titulo: 'Estadísticas de visitas',
      soloConAnalytics: true,
      parrafos: [
        'Usamos Google Analytics para saber cuántas personas entran al sitio y qué páginas miran. Google guarda cookies en tu navegador y recibe datos como el tipo de dispositivo, la ciudad aproximada y las páginas que visitaste, sin tu nombre ni tu número.',
        'Podés borrar o bloquear esas cookies desde tu navegador, o instalar el complemento de Google para desactivar Analytics.',
      ],
      enlace: { texto: 'Complemento para desactivar Google Analytics', href: 'https://tools.google.com/dlpage/gaoptout' },
    },
    {
      titulo: 'Tus derechos',
      parrafos: [
        'Podés pedirnos ver, corregir o borrar tus datos cuando quieras, escribiéndonos por WhatsApp.',
        'El titular de los datos personales tiene la facultad de ejercer el derecho de acceso a los mismos en forma gratuita a intervalos no inferiores a seis meses, salvo que se acredite un interés legítimo al efecto conforme lo establecido en el artículo 14, inciso 3 de la Ley N° 25.326. La Agencia de Acceso a la Información Pública, en su carácter de Órgano de Control de la Ley N° 25.326, tiene la atribución de atender las denuncias y reclamos que interpongan quienes resulten afectados en sus derechos por incumplimiento de las normas vigentes en materia de protección de datos personales.',
      ],
    },
  ] as { titulo: string; parrafos: string[]; soloConAnalytics?: boolean; enlace?: { texto: string; href: string } }[],
};
