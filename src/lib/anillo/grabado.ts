// Convierte un símbolo (letras, un dibujo propio o la imagen que sube la persona) en un mapa de
// alturas de 512×512 para el relieve del sello. Todo pasa en el navegador: la imagen no se sube.
import { simboloPath } from '../simbolo';

export const LADO = 512;

export type Simbolo = { tipo: 'letras'; texto: string } | { tipo: 'dibujo'; id: IdDibujo } | { tipo: 'imagen'; alturas: Uint8Array };

// Dibujos de la casa, en una caja de 100×100.
export const dibujos = {
  vulcan: { nombre: 'Símbolo de Vulcan', path: simboloPath, caja: [31, 17, 307, 265] },
  sol: { nombre: 'Sol', path: 'M50 33a17 17 0 1 1 0 34 17 17 0 0 1 0-34Z' + Array.from({ length: 12 }, (_, i) => {
    const a = (i * Math.PI) / 6;
    const largo = i % 2 ? 40 : 48;
    const p = (r: number, d: number) => `${(50 + Math.sin(a + d) * r).toFixed(2)} ${(50 - Math.cos(a + d) * r).toFixed(2)}`;
    return `M${p(22, -0.17)}L${p(largo, 0)}L${p(22, 0.17)}Z`;
  }).join(''), caja: [0, 0, 100, 100] },
  arbol: { nombre: 'Árbol', path: 'M46 98C47 84 47 76 45 68C36 70 27 66 24 58C13 58 6 49 9 39C3 30 9 18 20 18C24 7 37 1 47 6C57 0 71 5 76 16C88 16 95 28 90 38C95 48 88 58 77 58C73 66 64 70 55 68C53 76 53 84 54 98ZM47 60L47 48L35 39L38 36L47 43L47 27L53 27L53 38L62 31L65 34L53 44L53 60Z', caja: [2, 0, 96, 98] },
  ancla: { nombre: 'Ancla', path: 'M50 2a11 11 0 0 1 4 21.200V32h15v8H54v44c13-2 23-10 26-21l-8 4 10-21 12 20-7-2C83 82 68 96 50 98 32 96 17 82 13 64l-7 2 12-20 10 21-8-4c3 11 13 19 26 21V40H31v-8h15v-8.800A11 11 0 0 1 50 2Zm0 6a5 5 0 1 0 0 10 5 5 0 0 0 0-10Z', caja: [6, 2, 88, 96] },
} as const;
export type IdDibujo = keyof typeof dibujos;

const lienzo = () => {
  const c = document.createElement('canvas');
  c.width = c.height = LADO;
  return c.getContext('2d', { willReadFrequently: true })!;
};

// Tres pasadas de promedio aproximan un desenfoque gaussiano (Safari no tiene ctx.filter).
const suavizar = (datos: Float32Array, radio: number) => {
  let a = datos;
  let b = new Float32Array(datos.length);
  const n = radio * 2 + 1;
  for (let vuelta = 0; vuelta < 3; vuelta++)
    for (const [salto, linea] of [[1, LADO], [LADO, 1]]) {
      for (let f = 0; f < LADO; f++) {
        let suma = 0;
        const o = f * linea;
        for (let i = -radio; i <= radio; i++) suma += a[o + Math.min(LADO - 1, Math.max(0, i)) * salto];
        for (let i = 0; i < LADO; i++) {
          b[o + i * salto] = suma / n;
          suma += a[o + Math.min(LADO - 1, i + radio + 1) * salto] - a[o + Math.max(0, i - radio) * salto];
        }
      }
      [a, b] = [b, a];
    }
  return a;
};

const relieve = (mascara: Float32Array) => {
  // Dos escalas: el borde nítido y una panza leve, como una pieza cincelada.
  const fino = suavizar(mascara.slice(), 2);
  const ancho = suavizar(mascara.slice(), 7);
  const salida = new Uint8Array(LADO * LADO);
  for (let i = 0; i < salida.length; i++) salida[i] = Math.round(255 * Math.min(1, fino[i] * (0.7 + 0.3 * ancho[i])));
  return salida;
};

export const alturasDe = (simbolo: Simbolo, angosto = false): Uint8Array => {
  if (simbolo.tipo === 'imagen') return simbolo.alturas;
  const ctx = lienzo();
  ctx.fillStyle = '#fff';
  if (simbolo.tipo === 'dibujo') {
    const { path, caja } = dibujos[simbolo.id];
    const [x, y, w, h] = caja;
    const k = (LADO * 0.64) / Math.max(w, h);
    ctx.translate(LADO / 2, LADO / 2);
    ctx.scale(k, k);
    ctx.translate(-x - w / 2, -y - h / 2);
    ctx.fill(new Path2D(path), 'evenodd');
  } else {
    const texto = simbolo.texto.trim() || ' ';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.font = '300px Marcellus, serif';
    const m = ctx.measureText(texto);
    const ancho = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
    const alto = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
    // Por la diagonal: las letras anchas aprovechan el sello sin tocar el borde (el redondo da un poco más de lugar).
    const k = Math.min((LADO * (angosto ? 0.58 : 0.67)) / Math.hypot(ancho, alto), (LADO * 0.5) / alto);
    ctx.translate(LADO / 2, LADO / 2);
    ctx.scale(k, k);
    ctx.lineWidth = 9 / k; // un poco más gruesa: así se puede fundir
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#fff';
    const dx = (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2;
    const dy = (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
    ctx.fillText(texto, dx, dy);
    ctx.strokeText(texto, dx, dy);
  }
  const { data } = ctx.getImageData(0, 0, LADO, LADO);
  const mascara = new Float32Array(LADO * LADO);
  for (let i = 0; i < mascara.length; i++) mascara[i] = data[i * 4 + 3] / 255;
  return relieve(mascara);
};

// Imagen de la persona: se separa el dibujo del fondo (por transparencia o por contraste con
// las esquinas, con el umbral de Otsu) y se centra.
export const desdeImagen = async (archivo: Blob): Promise<Simbolo> => {
  const url = URL.createObjectURL(archivo);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const w = img.naturalWidth || LADO;
    const h = img.naturalHeight || LADO;
    const ctx = lienzo();
    const k = LADO / Math.max(w, h);
    ctx.drawImage(img, (LADO - w * k) / 2, (LADO - h * k) / 2, w * k, h * k);
    const { data } = ctx.getImageData(0, 0, LADO, LADO);
    const x0 = Math.ceil((LADO - w * k) / 2) + 2, y0 = Math.ceil((LADO - h * k) / 2) + 2;
    const x1 = LADO - 1 - x0, y1 = LADO - 1 - y0;
    const en = (x: number, y: number) => (y * LADO + x) * 4;
    const esquinas = [en(x0, y0), en(x1, y0), en(x0, y1), en(x1, y1)];
    const transparente = esquinas.filter((p) => data[p + 3] < 40).length >= 2;
    const fondo = [0, 1, 2].map((c) => esquinas.reduce((s, p) => s + data[p + c], 0) / 4);

    const valor = new Float32Array(LADO * LADO);
    const histo = new Uint32Array(256);
    let total = 0;
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const p = en(x, y);
        const v = transparente ? data[p + 3] : Math.min(255, Math.hypot(data[p] - fondo[0], data[p + 1] - fondo[1], data[p + 2] - fondo[2]) * 0.6);
        valor[p / 4] = v;
        histo[v | 0]++;
        total++;
      }
    let suma = 0, sumaB = 0, pesoB = 0, mejor = 0, umbral = 60;
    for (let i = 0; i < 256; i++) suma += i * histo[i];
    for (let i = 0; i < 256; i++) {
      pesoB += histo[i];
      if (!pesoB || pesoB === total) continue;
      sumaB += i * histo[i];
      const dif = sumaB / pesoB - (suma - sumaB) / (total - pesoB);
      const entre = pesoB * (total - pesoB) * dif * dif;
      if (entre > mejor) { mejor = entre; umbral = i; }
    }

    // Recorta a lo dibujado y lo lleva a la zona útil del sello.
    let ax = LADO, ay = LADO, bx = 0, by = 0;
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++)
        if (valor[y * LADO + x] > umbral) { ax = Math.min(ax, x); bx = Math.max(bx, x); ay = Math.min(ay, y); by = Math.max(by, y); }
    if (bx <= ax || by <= ay) throw new Error('sin dibujo');
    // Una foto borrosa o un fondo lleno darían un bloque sin dibujo: mejor avisar que grabarlo.
    let llenos = 0, dudosos = 0;
    for (let y = ay; y <= by; y++)
      for (let x = ax; x <= bx; x++) {
        const v = valor[y * LADO + x];
        if (v > umbral) llenos++;
        if (Math.abs(v - umbral) < 14) dudosos++;
      }
    if (llenos / ((bx - ax + 1) * (by - ay + 1)) > 0.92 || dudosos / llenos > 0.3) throw new Error('sin contraste');
    const recorte = lienzo();
    const mapa = recorte.createImageData(LADO, LADO);
    for (let i = 0; i < valor.length; i++) {
      mapa.data[i * 4] = mapa.data[i * 4 + 1] = mapa.data[i * 4 + 2] = 255;
      mapa.data[i * 4 + 3] = Math.max(0, Math.min(255, 128 + (valor[i] - umbral) * 5));
    }
    recorte.putImageData(mapa, 0, 0);
    const final = lienzo();
    const escala = Math.min((LADO * 0.6) / Math.max(bx - ax, by - ay), (LADO * 0.74) / Math.hypot(bx - ax, by - ay));
    const fw = (bx - ax) * escala, fh = (by - ay) * escala;
    final.imageSmoothingQuality = 'high';
    final.drawImage(recorte.canvas, ax, ay, bx - ax, by - ay, (LADO - fw) / 2, (LADO - fh) / 2, fw, fh);
    const px = final.getImageData(0, 0, LADO, LADO).data;
    const mascara = new Float32Array(LADO * LADO);
    for (let i = 0; i < mascara.length; i++) mascara[i] = px[i * 4 + 3] / 255;
    return { tipo: 'imagen', alturas: relieve(mascara) };
  } finally {
    URL.revokeObjectURL(url);
  }
};
