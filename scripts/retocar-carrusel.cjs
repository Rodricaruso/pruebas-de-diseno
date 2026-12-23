// Uso: node scripts/retocar-carrusel.cjs <carpeta de salida>  (después copiar a imagenes/hero/)
// Serie del carrusel del hero: mismo recorte (5:4, horizontal), mismo balance de color y misma "luz".
// 1) Recorte 5:4 con foco en la pieza. 2) Cada foto se acerca (no del todo) al color medio
// de la serie, empujado a cálido. 3) Curva común: contraste, saturación contenida, viñeta.
const sharp = require(process.cwd() + '/node_modules/sharp');
const out = process.argv[2];
const W = 1350;
const H = 1080;

// [archivo, foco x, foco y] (0..1: dónde queda el centro del recorte)
const fotos = [
  ['trabajos/trabajo-1.jpg', 0.5, 0.56],
  ['casos/medalla-portada.jpg', 0.42, 0.46],
  ['texturas/corteza-horizontal.jpg', 0.5, 0.5],
  ['colecciones/fragua/anillo.jpg', 0.5, 0.5],
  ['archivo/faro.jpg', 0.55, 0.58, 1.6],
];

const recortar = async (archivo, fx, fy, zoom = 1) => {
  const img = sharp('imagenes/' + archivo).rotate();
  const m = await img.metadata();
  const escala = Math.max(W / m.width, H / m.height) * zoom;
  const w = Math.round(m.width * escala);
  const h = Math.round(m.height * escala);
  const left = Math.min(Math.max(0, Math.round(w * fx - W / 2)), w - W);
  const top = Math.min(Math.max(0, Math.round(h * fy - H / 2)), h - H);
  return sharp('imagenes/' + archivo).rotate().resize(w, h).extract({ left, top, width: W, height: H }).toBuffer();
};

const media = async (buf) => (await sharp(buf).stats()).channels.slice(0, 3).map((c) => c.mean);

// Viñeta suave: oscurece los bordes un poco, todas igual.
const vineta = Buffer.from(
  `<svg width="${W}" height="${H}"><defs><radialGradient id="v" cx="50%" cy="48%" r="75%">` +
    `<stop offset="55%" stop-color="#fff"/><stop offset="100%" stop-color="#b9a596"/></radialGradient></defs>` +
    `<rect width="100%" height="100%" fill="url(#v)"/></svg>`,
);

(async () => {
  const bases = [];
  for (const [f, fx, fy, z] of fotos) bases.push(await recortar(f, fx, fy, z));
  const medias = await Promise.all(bases.map(media));
  // Color medio de la serie, un poco más cálido.
  const prom = [0, 1, 2].map((c) => medias.reduce((s, m) => s + m[c], 0) / medias.length);
  const lum = (m) => 0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2];
  const objetivo = [prom[0] * 1.06, prom[1] * 1.0, prom[2] * 0.9];
  const k = lum(prom) / lum(objetivo);
  for (let c = 0; c < 3; c++) objetivo[c] *= k;
  console.log('medio de la serie', prom.map(Math.round), 'objetivo', objetivo.map(Math.round));

  const FUERZA = 0.8; // cuánto se acerca cada foto al color de la serie
  for (let i = 0; i < bases.length; i++) {
    const m = medias[i];
    const ganancia = [0, 1, 2].map((c) => 1 + FUERZA * (objetivo[c] / m[c] - 1));
    await sharp(bases[i])
      .linear(ganancia, [0, 0, 0])
      .linear(1.07, -9) // contraste común
      .modulate({ saturation: 0.9 })
      .composite([
        { input: vineta, blend: 'multiply' },
        // Tono bronce común, suave: une la serie.
        { input: { create: { width: W, height: H, channels: 4, background: { r: 191, g: 150, b: 105, alpha: 0.22 } } }, blend: 'soft-light' },
      ])
      .sharpen({ sigma: 0.6 })
      .jpeg({ quality: 88, mozjpeg: true })
      .toFile(`${out}/carrusel-${i + 1}.jpg`);
    console.log('carrusel-' + (i + 1), fotos[i][0], 'ganancia', ganancia.map((g) => g.toFixed(2)).join(' '));
  }
})();
