// Dibuja las piedras de mármol blanco del pie de página, con fondo transparente:
// bloques partidos al azar (siempre los mismos: la semilla es fija), iluminados desde arriba.
// No usa ninguna foto. Resultado: public/texturas/marmol-pie.webp
//
// Uso: node scripts/hornear-marmol.mjs   (tarda menos de un minuto; no corre en el build)
import sharp from 'sharp';

const DESTINO = 'public/texturas/marmol-pie.webp';
const FINAL = 2400; // ancho de la imagen
const W = 3000, H = 900; // se dibuja más grande y se achica: bordes suaves
const ESCALA = W / 24; // la escena mide 24 unidades de ancho

let semilla = 41;
const azar = () => {
  semilla = (semilla + 0x6d2b79f5) | 0;
  let t = Math.imul(semilla ^ (semilla >>> 15), 1 | semilla);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const entre = (a, b) => a + (b - a) * azar();

// ------------------------------------------------------------------ ruido --
const hash = (x, y, z) => {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1103515245);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const ruido = (x, y, z) => {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z);
  let u = x - i, v = y - j, w = z - k;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
  const m = (a, b, t) => a + (b - a) * t;
  return m(
    m(m(hash(i, j, k), hash(i + 1, j, k), u), m(hash(i, j + 1, k), hash(i + 1, j + 1, k), u), v),
    m(m(hash(i, j, k + 1), hash(i + 1, j, k + 1), u), m(hash(i, j + 1, k + 1), hash(i + 1, j + 1, k + 1), u), v),
    w,
  );
};
const nube = (x, y, z, n = 4) => {
  let s = 0, a = 0.5;
  for (let i = 0; i < n; i++) { s += a * ruido(x, y, z); x = x * 2.03 + 7.1; y = y * 2.03 + 3.7; z = z * 2.03 + 1.3; a *= 0.5; }
  return s;
};

// ---------------------------------------------------------------- piedras --
// Cada una es un elipsoide cortado por planos: caras de fractura.
const piedras = [];
const sumar = (x, y, z, rx, ry, rz) => {
  const giro = entre(-0.35, 0.35), c = Math.cos(giro), s = Math.sin(giro);
  const planos = [];
  for (let i = 0; i < 19; i++) {
    const cz = entre(-1, 1), a = entre(0, Math.PI * 2), r = Math.sqrt(1 - cz * cz);
    let nx = (r * Math.cos(a)) / rx, ny = (r * Math.sin(a)) / ry;
    const nz = cz / rz;
    [nx, ny] = [nx * c - ny * s, nx * s + ny * c];
    const l = Math.hypot(nx, ny, nz);
    planos.push(nx / l, ny / l, nz / l, entre(0.66, 0.92) / l);
  }
  piedras.push({ x, y, z, radio: Math.max(rx, ry, rz) * 1.15, planos, id: piedras.length });
};
// De atrás hacia adelante. La fila del fondo dibuja la silueta, con una cumbre corrida del centro.
const cumbre = (x) => 0.9 + 2.1 * Math.exp(-(((x - 15.2) / 3.6) ** 2)) + 1.1 * Math.exp(-(((x - 4.4) / 3) ** 2));
for (let x = -0.5; x < 25; x += entre(1.3, 1.9)) sumar(x, cumbre(x) + entre(-0.35, 0.35), -3, entre(1.3, 2.1), entre(0.9, 1.5), 1.3);
for (let x = -0.8; x < 25; x += entre(1.4, 2.3)) sumar(x, cumbre(x) * 0.48 + entre(-0.3, 0.3), -1.2, entre(1.2, 2.1), entre(0.8, 1.25), 1.2);
for (let x = -0.8; x < 25; x += 1.5) sumar(x, 0.75, -2, 1.6, 1.1, 1); // relleno: que no queden huecos
for (let x = -0.5; x < 25; x += entre(1, 2)) sumar(x, entre(-0.35, 0.25), 0.7, entre(0.9, 1.7), entre(0.65, 1.05), 1);

// Dónde entra un rayo en una piedra (Infinity si no la toca).
const cruce = (p, ox, oy, oz, dx, dy, dz) => {
  let entra = -1e9, sale = 1e9;
  const q = p.planos;
  for (let i = 0; i < q.length; i += 4) {
    const nd = q[i] * dx + q[i + 1] * dy + q[i + 2] * dz;
    const t = (q[i + 3] - (q[i] * ox + q[i + 1] * oy + q[i + 2] * oz)) / nd;
    if (nd < 0) { if (t > entra) entra = t; } else if (t < sale) sale = t;
    if (entra > sale) return Infinity;
  }
  return entra;
};
const tapado = (x, y, z, dx, dy, dz, lejos) => {
  for (const p of piedras) {
    const ox = x - p.x, oy = y - p.y, oz = z - p.z;
    const b = ox * dx + oy * dy + oz * dz;
    if (b > p.radio || ox * ox + oy * oy + oz * oz - b * b > p.radio * p.radio) continue;
    const t = cruce(p, ox, oy, oz, dx, dy, dz);
    if (t > 0.02 && t < lejos) return true;
  }
  return false;
};

const unir = (v) => { const l = Math.hypot(...v); return v.map((c) => c / l); };
const LUZ = unir([-0.55, 0.78, 0.5]);
const DIR = unir([0, -0.2, -1]); // la cámara mira apenas desde arriba
const CAE = DIR[1] / DIR[2]; // cuánto sube el rayo por cada unidad hacia la cámara
const px = Buffer.alloc(W * H * 4);

for (let j = 0; j < H; j++)
  for (let i = 0; i < W; i++) {
    const X = i / ESCALA, Y = (H - j) / ESCALA - 0.4;
    let mejor = Infinity, cual;
    for (const p of piedras) {
      // El borde de cada piedra se quiebra un poco: no es una recta perfecta.
      const ox0 = X - p.x, oz0 = 10 - p.z;
      const cy = Y - p.y + CAE * p.z;
      if (ox0 * ox0 + cy * cy > (p.radio + 0.3) ** 2) continue;
      const mx = (nube(X * 1.6, Y * 1.6, p.id * 9.1, 4) - 0.47) * 0.32, my = (nube(X * 1.6, Y * 1.6, p.id * 9.1 + 40, 4) - 0.47) * 0.32;
      const oy0 = Y - p.y + CAE * 10; // el rayo arranca en z = 10
      const t = cruce(p, ox0 + mx, oy0 + my, oz0, DIR[0], DIR[1], DIR[2]);
      if (t < mejor) { mejor = t; cual = [p, ox0 + mx, oy0 + my, oz0]; }
    }
    if (!cual) continue;
    const [p, ox, oy, oz] = cual;
    const x = ox + DIR[0] * mejor, y = oy + DIR[1] * mejor, z = oz + DIR[2] * mejor;
    // Normal: la de la cara, redondeada contra las vecinas, más la rugosidad de la fractura.
    let nx = 0, ny = 0, nz = 0;
    for (let k = 0; k < p.planos.length; k += 4) {
      const d = p.planos[k] * x + p.planos[k + 1] * y + p.planos[k + 2] * z - p.planos[k + 3];
      const peso = Math.exp(d * 38);
      nx += p.planos[k] * peso; ny += p.planos[k + 1] * peso; nz += p.planos[k + 2] * peso;
    }
    const gx = x + p.id * 13.7, gy = y + p.id * 5.3, gz = z;
    const e = 0.02;
    const rugoso = (a, b, c) => nube(a * 1.7, b * 2.3, c * 1.7, 5) * 0.55 + nube(a * 7, b * 7, c * 7, 3) * 0.07;
    const r0 = rugoso(gx, gy, gz);
    nx -= ((rugoso(gx + e, gy, gz) - r0) / e) * 0.5;
    ny -= ((rugoso(gx, gy + e, gz) - r0) / e) * 0.5;
    nz -= ((rugoso(gx, gy, gz + e) - r0) / e) * 0.5;
    const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;

    const wx = x + p.x + nx * 0.03, wy = y + p.y + ny * 0.03, wz = z + p.z + nz * 0.03;
    let sol = 0, cielo = 0;
    for (let k = 0; k < 4; k++) {
      const a = hash(i, j, k), b = hash(i, j, k + 50), c = hash(i, j, k + 90);
      const s = unir([LUZ[0] + (a - 0.5) * 0.5, LUZ[1] + (b - 0.5) * 0.4, LUZ[2] + (c - 0.5) * 0.5]);
      if (!tapado(wx, wy, wz, s[0], s[1], s[2], 9)) sol += 0.25;
      const h = unir([nx + (b - 0.5) * 1.9, ny + (c - 0.5) * 1.9 + 0.25, nz + (a - 0.5) * 1.9]);
      if (!tapado(wx, wy, wz, h[0], h[1], h[2], 1.8)) cielo += 0.25;
    }
    const dif = Math.max(0, nx * LUZ[0] + ny * LUZ[1] + nz * LUZ[2]);
    // Vetas grises: donde el ruido cruza su valor medio.
    const v = Math.abs(nube(gx * 0.55 + r0 * 1.2, gy * 0.9, gz * 0.55, 5) - 0.48);
    const veta = Math.exp(-v * 60) * 0.3 + Math.exp(-v * 12) * 0.08;
    const luz = 0.12 + 0.4 * cielo * (0.7 + 0.3 * ny) + 0.5 * dif * sol;
    const tono = Math.min(1, luz * (0.97 - veta)) ;
    const o = (j * W + i) * 4;
    // Las sombras toman un poco del marrón del fondo; las luces quedan blancas.
    px[o] = 255 * Math.min(1, tono * 0.96 + 0.035);
    px[o + 1] = 255 * Math.min(1, tono * 0.945 + 0.012);
    px[o + 2] = 255 * Math.min(1, tono * 0.92 + 0.01);
    px[o + 3] = 255;
  }

const info = await sharp(px, { raw: { width: W, height: H, channels: 4 } }).resize(FINAL).trim({ threshold: 1 }).webp({ quality: 78, alphaQuality: 90 }).toFile(DESTINO);
console.log(`[mármol] ${DESTINO} (${info.width}×${info.height}, ${Math.round(info.size / 1024)} KB)`);
