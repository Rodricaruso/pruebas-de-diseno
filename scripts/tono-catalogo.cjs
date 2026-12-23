// Tono común del catálogo: acerca cada foto al color de las fotos sobre madera (Banda, Fragua,
// Corteza), que son la referencia. Lee los originales de imagenes/originales/antes-del-tono/
// y escribe en imagenes/<ruta>, así se puede correr de nuevo sin acumular el efecto.
//   node scripts/tono-catalogo.cjs
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const ORIGEN = 'imagenes/originales/antes-del-tono';
const REFERENCIAS = ['colecciones/banda/ceniza', 'colecciones/fragua/anillo', 'texturas/corteza-horizontal'];

// [ruta, saturación, brillo, giro de tono en grados]
const AJUSTES = [
  ['colecciones/banda/umbral', 0.5, 0.86, -8], // el bambú amarillo baja a madera parda
  ['colecciones/banda/umbral-oro', 0.85, 0.84, 0], // el oro tiene que seguir siendo oro
  ['texturas/golpe', 0.55, 0.92, -4],
];
// Fotos sobre el cuero crema: más oscuras y con los bordes caídos, como las de madera.
for (const f of fs.readdirSync(path.join(ORIGEN, 'piezas'))) {
  for (const g of fs.readdirSync(path.join(ORIGEN, 'piezas', f))) AJUSTES.push([`piezas/${f}/${g.replace('.jpg', '')}`, 0.85, 0.84, 0]);
}

const media = async (archivo) => (await sharp(archivo).stats()).channels.slice(0, 3).map((c) => c.mean);

(async () => {
  const refs = await Promise.all(REFERENCIAS.map((r) => media(`imagenes/${r}.jpg`)));
  const ref = [0, 1, 2].map((c) => refs.reduce((s, m) => s + m[c], 0) / refs.length);
  const proporcion = [ref[0] / ref[1], 1, ref[2] / ref[1]]; // el color de la madera, sin el brillo
  console.log('referencia', ref.map(Math.round).join(' '));

  for (const [ruta, saturacion, brillo, giro] of AJUSTES) {
    const origen = `${ORIGEN}/${ruta}.jpg`;
    const { width: W, height: H } = await sharp(origen).metadata();
    const m = await media(origen);
    // Balance: cada canal se acerca (80 %) a la proporción de la referencia, sin cambiar el brillo.
    const objetivo = proporcion.map((p) => p * m[1]);
    const ganancia = [0, 1, 2].map((c) => 1 + 0.8 * (objetivo[c] / m[c] - 1));
    const vineta = Buffer.from(
      `<svg width="${W}" height="${H}"><defs><radialGradient id="v" cx="50%" cy="46%" r="74%">` +
        `<stop offset="52%" stop-color="#fff"/><stop offset="100%" stop-color="#8f7f72"/></radialGradient></defs>` +
        `<rect width="100%" height="100%" fill="url(#v)"/></svg>`,
    );
    await sharp(origen)
      .linear(ganancia, [0, 0, 0])
      .modulate({ saturation: saturacion, brightness: brillo, hue: giro })
      .linear(1.06, -6)
      .composite([{ input: vineta, blend: 'multiply' }])
      .jpeg({ quality: 88, mozjpeg: true })
      .toFile(`imagenes/${ruta}.jpg`);
    console.log(ruta.padEnd(34), 'ganancia', ganancia.map((g) => g.toFixed(2)).join(' '));
  }
})();
