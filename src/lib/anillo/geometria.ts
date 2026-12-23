// Geometría de las piezas (anillo sello, medalla y dije), calculada en el navegador (no se descarga ningún modelo).
// La pieza se describe como un campo de distancias (aro + cabeza − dedo − rebaje del frente)
// y se convierte en malla con "surface nets". Las normales salen del campo: quedan exactas.
// Medidas en milímetros. El eje del dedo es Z; el frente del sello mira a +Y.

export type Contorno = 'redondo' | 'ovalado' | 'cuadrado' | 'escudo';
// Medallas y dijes: la cara del sello, con el mismo contorno y el mismo grabado, sin el aro.
export type Colgante = `${'medalla' | 'dije'}-${Contorno}`;
export type Forma = Contorno | Colgante | Banda;
// Piezas del laboratorio: bandas sin sello, recreadas a partir de las fotos de la resina.
export type Banda = 'opus' | 'prisma';

export interface Malla {
  posiciones: Float32Array;
  normales: Float32Array;
  bordes: Float32Array; // distancia al contorno del frente y su dirección (x, z): el rebaje se sombrea con esto
  indices: Uint32Array;
}

export const ALTO_FRENTE = 12.3; // altura del plano del sello
export const RADIO_GRABADO = 7.4; // medio lado del cuadrado donde se proyecta el grabado
const DEDO = 9; // radio interior: talle de 18 mm

const paso = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const minSuave = (a: number, b: number, k: number) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};
const maxSuave = (a: number, b: number, k: number) => -minSuave(-a, -b, k);

// Contorno del frente, visto desde arriba (x: ancho; z: hacia la punta del dedo es negativo).
export const contornos: Record<Contorno | Banda, (x: number, z: number) => number> = {
  redondo: (x, z) => Math.hypot(x, z) - 7.4,
  ovalado: (x, z) => (Math.hypot(x / 6.5, z / 8.2) - 1) * 6.9,
  opus: () => 5,
  prisma: () => 5,
  cuadrado: (x, z) => {
    const dx = Math.abs(x) - 4.2;
    const dz = Math.abs(z) - 4.4;
    return Math.hypot(Math.max(dx, 0), Math.max(dz, 0)) + Math.min(Math.max(dx, dz), 0) - 2.5;
  },
  escudo: (x, z) => maxSuave(-z - 6.9, Math.hypot(Math.abs(x) + 4.5, Math.max(z + 1, 0)) - 11.2, 0.8),
};

// Opus: dos hileras de bloques planos, separados por una canaleta.
const opus = (x: number, y: number, z: number) => {
  const r = Math.hypot(x, y);
  const parte = (Math.PI * 2) / 18;
  let a = Math.atan2(x, y) + parte / 2;
  a -= Math.floor(a / parte) * parte + parte / 2;
  const plano = r * Math.cos(a);
  const costado = r * Math.sin(a);
  const junta = Math.min(Math.abs(z), 10.95 * Math.tan(parte / 2) - Math.abs(costado)) - 0.3;
  let d = maxSuave(plano - 11.1, Math.abs(z) - 3.1, 0.35);
  d = maxSuave(d, -Math.max(junta, 10.2 - r), 0.12);
  return maxSuave(d, DEDO - r, 0.4);
};

// Prisma: ocho rombos alrededor del dedo y, entre ellos, caras inclinadas que se tocan en los vértices.
const prisma = (x: number, y: number, z: number) => {
  const r = Math.hypot(x, y);
  const parte = Math.PI / 4;
  const angulo = Math.atan2(x, y);
  const cerca = (corrido: number) => {
    const t = (angulo - corrido) / parte;
    return r * Math.cos((t - Math.round(t)) * parte);
  };
  const inclina = 0.417;
  const rombo = cerca(0) - 11.2;
  const cara = (cerca(parte / 2) - 12.12) * Math.cos(inclina) + Math.abs(z) * Math.sin(inclina);
  return maxSuave(Math.max(rombo, cara, Math.abs(z) - 3.9), DEDO - r, 0.3);
};

export const esColgante = (forma: string): forma is Colgante => /^(medalla|dije)-/.test(forma);
export const contornoDe = (forma: Forma) => contornos[(esColgante(forma) ? forma.split('-')[1] : forma) as Contorno | Banda];

// El centro de la pieza: alrededor de este punto gira.
export const MEDIO_COLGANTE = ALTO_FRENTE - 1.1;
const TOPE: Record<Contorno, number> = { redondo: -7.4, ovalado: -8.2, cuadrado: -6.9, escudo: -6.9 };

const colgante = (forma: Colgante) => {
  const contorno = contornoDe(forma);
  const conArgolla = forma.startsWith('dije');
  const za = TOPE[forma.split('-')[1] as Contorno] - 1.2; // centro de la argolla
  return (x: number, y: number, z: number) => {
    const h = y - MEDIO_COLGANTE;
    let d = maxSuave(contorno(x, z), Math.abs(h) - 1.1, 0.8);
    if (!conArgolla) return d;
    // La argolla fija, soldada al borde, y el pasador por donde va la cadena.
    d = minSuave(d, Math.hypot(Math.hypot(x, z - za) - 1.7, h) - 0.5, 0.5);
    const pasador = maxSuave(Math.abs(Math.hypot(h, z - za + 2.7) - 1.9) - 0.36, Math.abs(x) - 1, 0.3);
    return Math.min(d, pasador);
  };
};

const campo = (forma: Forma) => {
  if (esColgante(forma)) return colgante(forma);
  if (forma === 'opus') return opus;
  if (forma === 'prisma') return prisma;
  const contorno = contornos[forma];
  return (x: number, y: number, z: number) => {
    const r = Math.hypot(x, y);
    const angulo = Math.abs(Math.atan2(x, y));

    // Aro: más ancho y grueso cerca de la cabeza.
    const hombro = 1 - paso(0.45, 2.3, angulo);
    const ancho = 2.1 + 3.5 * hombro;
    const grueso = 1.7 + 1.6 * hombro;
    const dr = Math.abs(r - (DEDO + grueso / 2)) - grueso / 2 + 0.8;
    const dz = Math.abs(z) - ancho + 0.8;
    let d = Math.hypot(Math.max(dr, 0), Math.max(dz, 0)) + Math.min(Math.max(dr, dz), 0) - 0.8;

    // Cabeza: el contorno del sello, que se afina hacia el dedo.
    const s = 0.7 + 0.3 * paso(4, ALTO_FRENTE - 0.9, y);
    const cabeza = maxSuave(contorno(x / s, z / s) * s, Math.abs(y - (ALTO_FRENTE + 4) / 2) - (ALTO_FRENTE - 4) / 2, 0.5);
    d = minSuave(d, cabeza, 2.4);
    d = maxSuave(d, y - ALTO_FRENTE, 0.4);

    // El hueco del dedo. (El rebaje del frente lo dibuja el sombreado, ver motor.ts.)
    return maxSuave(d, DEDO - r, 0.6);
  };
};

export const generarAnillo = (forma: Forma, detalle = 0.24): Malla => {
  const f = campo(forma);
  const chata = esColgante(forma);
  const celda = chata ? detalle * 0.7 : detalle; // la argolla es fina
  const min = chata ? [-9.4, 8.2, -15.6] : [-14, -11.8, -9.4];
  const max = chata ? [9.4, 14.4, 10.2] : [14, 13.2, 9.4];
  const n = min.map((m, i) => Math.ceil((max[i] - m) / celda) + 1);
  const [nx, ny, nz] = n;
  const valores = new Float32Array(nx * ny * nz).fill(1);
  const id = (i: number, j: number, k: number) => i + nx * (j + ny * k);

  // Primero una pasada gruesa: solo se evalúa fino donde puede haber superficie.
  const B = 6;
  for (let k = 0; k < nz; k += B)
    for (let j = 0; j < ny; j += B)
      for (let i = 0; i < nx; i += B) {
        const c = (B * celda) / 2;
        const centro = f(min[0] + i * celda + c, min[1] + j * celda + c, min[2] + k * celda + c);
        const cerca = Math.abs(centro) < B * celda * 1.6;
        for (let kk = k; kk < Math.min(k + B, nz); kk++)
          for (let jj = j; jj < Math.min(j + B, ny); jj++)
            for (let ii = i; ii < Math.min(i + B, nx); ii++)
              valores[id(ii, jj, kk)] = cerca ? f(min[0] + ii * celda, min[1] + jj * celda, min[2] + kk * celda) : centro;
      }

  const vertice = new Int32Array(nx * ny * nz).fill(-1);
  const pos: number[] = [];
  const nor: number[] = [];
  const bor: number[] = [];
  const contorno = contornoDe(forma);
  const ind: number[] = [];
  const h = 0.02;
  const esquinas = [0, 1, nx, nx + 1, nx * ny, nx * ny + 1, nx * ny + nx, nx * ny + nx + 1];
  const aristas = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];

  for (let k = 0; k < nz - 1; k++)
    for (let j = 0; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        const base = id(i, j, k);
        let dentro = 0;
        for (let e = 0; e < 8; e++) if (valores[base + esquinas[e]] < 0) dentro++;
        if (!dentro || dentro === 8) continue;
        let x = 0, y = 0, z = 0, cruces = 0;
        for (const [a, b] of aristas) {
          const va = valores[base + esquinas[a]];
          const vb = valores[base + esquinas[b]];
          if (va < 0 === vb < 0) continue;
          const t = va / (va - vb);
          x += (a & 1) + t * ((b & 1) - (a & 1));
          y += ((a >> 1) & 1) + t * (((b >> 1) & 1) - ((a >> 1) & 1));
          z += (a >> 2) + t * ((b >> 2) - (a >> 2));
          cruces++;
        }
        x = min[0] + (i + x / cruces) * celda;
        y = min[1] + (j + y / cruces) * celda;
        z = min[2] + (k + z / cruces) * celda;
        // El vértice se apoya sobre la superficie real siguiendo el gradiente.
        let gx = 0, gy = 0, gz = 0;
        for (let vuelta = 0; vuelta < 2; vuelta++) {
          const v = f(x, y, z);
          gx = f(x + h, y, z) - f(x - h, y, z);
          gy = f(x, y + h, z) - f(x, y - h, z);
          gz = f(x, y, z + h) - f(x, y, z - h);
          const largo = Math.hypot(gx, gy, gz) || 1;
          gx /= largo; gy /= largo; gz /= largo;
          const corr = Math.max(-celda, Math.min(celda, v)) * 0.8;
          x -= gx * corr; y -= gy * corr; z -= gz * corr;
        }
        vertice[base] = pos.length / 3;
        pos.push(x, y, z);
        nor.push(gx, gy, gz);
        const bx = contorno(x + h, z) - contorno(x - h, z);
        const bz = contorno(x, z + h) - contorno(x, z - h);
        const lb = Math.hypot(bx, bz) || 1;
        bor.push(contorno(x, z), bx / lb, bz / lb);
      }

  // Una cara por cada arista de la grilla que cruza la superficie.
  const pasos = [1, nx, nx * ny];
  for (let k = 1; k < nz - 1; k++)
    for (let j = 1; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++) {
        const base = id(i, j, k);
        const v0 = valores[base] < 0;
        for (let eje = 0; eje < 3; eje++) {
          if (v0 === valores[base + pasos[eje]] < 0) continue;
          const u = pasos[(eje + 1) % 3];
          const w = pasos[(eje + 2) % 3];
          const a = vertice[base - u - w], b = vertice[base - w], c = vertice[base], d = vertice[base - u];
          if (a < 0 || b < 0 || c < 0 || d < 0) continue;
          if (v0) ind.push(a, b, c, a, c, d);
          else ind.push(a, c, b, a, d, c);
        }
      }

  return { posiciones: new Float32Array(pos), normales: new Float32Array(nor), bordes: new Float32Array(bor), indices: new Uint32Array(ind) };
};
