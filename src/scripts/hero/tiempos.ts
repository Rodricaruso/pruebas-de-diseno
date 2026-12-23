// Tiempos y curvas del hero, todo junto para ajustarlo a mano.
// Las curvas van como cubic-bezier (x1, y1, x2, y2); CustomEase las convierte para GSAP.

export const CURVAS = {
  flip: [0.771, 0.029, 0.189, 1.007], // encuadre de la foto y entrada del carrusel
  cortina: [0.33, 0, 0, 1], // la sección se revela de abajo hacia arriba
  zoom: [0.33, 0, 0.06, 1], // la foto de fondo se aleja
  palabras: [0.33, 0, 0.017, 1], // el título sube palabra por palabra
} as const;

// Intro (segundos desde que la foto de fondo está cargada).
export const INTRO = {
  esperaMaxima: 2, // si la foto tarda más, arranca igual
  cortina: { inicio: 0, duracion: 1.2 },
  zoom: { inicio: 0, duracion: 1.6, desde: 1.8 },
  encuadre: { inicio: 1.6, duracion: 1 },
  carrusel: { inicio: 1.6, duracion: 1 },
  titulo: { inicio: 1.85, duracion: 0.9, escalonado: 0.1 },
  flecha: { inicio: 2.1, duracion: 0.45 },
  reducido: 0.6, // con movimiento reducido: solo un fundido
};

// Carrusel.
export const CARRUSEL = {
  velocidad: 55, // px/s hacia la izquierda, en escritorio
  velocidadCelular: 32, // en pantallas de menos de 768 px: con tarjetas chicas, 55 se siente apurado
  suavizado: 0.12, // s: cuánto tarda la tira en alcanzar su destino
  arranque: 0.35, // s: cuánto tarda el pase automático en tomar velocidad
  esperaTrasTocar: 0.3, // s: vuelve a moverse solo después de la última interacción
  umbralMouse: 5, // px antes de considerar que es arrastre y no clic
  umbralTactil: 16,
  inercia: 180, // ms: cuánto sigue de largo al soltar, según la velocidad
  resistencia: 0.35, // en los bordes, si no hay loop
  ruedaPaso: 30, // px de deltaX para pasar una tarjeta con el trackpad
  ruedaReposo: 120, // ms de calma entre gestos
};
