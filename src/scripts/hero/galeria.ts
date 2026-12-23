// Carrusel infinito sin clones: cada tarjeta se acomoda sola con un módulo centrado, así la
// tira da la vuelta sin duplicar fotos. Un solo requestAnimationFrame mueve todo.
// Estado: x (lo que se ve), destino (a dónde va) y deriva (velocidad del pase automático).
import { CARRUSEL as C } from './tiempos';

export interface Galeria {
  arrancar: () => void; // empieza el pase automático (lo llama la intro al terminar)
}

export function crearGaleria(gal: HTMLElement): Galeria {
  const diapos = Array.from(gal.querySelectorAll<HTMLElement>('[data-gal-diapo]'));
  const pista = gal.querySelector<HTMLElement>('[data-gal-pista]')!;
  const reducido = matchMedia('(prefers-reduced-motion: reduce)');
  const n = diapos.length;

  let centros: number[] = [];
  let ciclo = 1; // largo de una vuelta completa
  let loop = true;
  let medio = 0; // centro de la galería
  let x = 0;
  let destino = 0;
  let deriva = 0;
  let automatico = false;
  let ultimaInteraccion = -Infinity;
  let enPantalla = true;
  let raf = 0;
  let antes = 0;

  const envolver = (v: number) => v - ciclo * Math.round(v / ciclo);
  // Distancia del centro de la tarjeta i al centro de la galería, con la tira en X.
  const distancia = (i: number, X: number) => (loop ? envolver(centros[i] + X - medio) : centros[i] + X - medio);
  const limites = () => [medio - centros[n - 1], medio - centros[0]] as const;

  const masCercana = (X: number) => {
    let mejor = 0;
    for (let i = 1; i < n; i++) if (Math.abs(distancia(i, X)) < Math.abs(distancia(mejor, X))) mejor = i;
    return mejor;
  };

  const centrar = (i: number, X = destino) => {
    destino = X - distancia(i, X);
    if (!loop) destino = Math.min(limites()[1], Math.max(limites()[0], destino));
  };

  const mover = (paso: number) => {
    const i = masCercana(destino);
    centrar(loop ? (i + paso + n) % n : Math.min(n - 1, Math.max(0, i + paso)));
    tocar();
  };

  const tocar = () => {
    ultimaInteraccion = performance.now();
    deriva = 0;
    despertar();
  };

  const medir = () => {
    const actual = centros.length ? masCercana(destino) : 0;
    const espacio = parseFloat(getComputedStyle(pista).columnGap) || 0;
    const anchos = diapos.map((d) => d.offsetWidth);
    centros = diapos.map((d) => d.offsetLeft + d.offsetWidth / 2);
    ciclo = centros[n - 1] - centros[0] + (anchos[n - 1] + anchos[0]) / 2 + espacio;
    medio = gal.clientWidth / 2;
    loop = ciclo >= gal.clientWidth + Math.max(...anchos);
    centrar(actual, 0);
    x = destino;
    pintar();
  };

  const pintar = () => {
    for (let i = 0; i < n; i++) {
      const lugar = medio + distancia(i, x);
      diapos[i].style.transform = `translate3d(${(lugar - centros[i]).toFixed(2)}px, 0, 0)`;
    }
  };

  // ------------------------------------------------------------------ motor --
  const cuadro = (t: number) => {
    raf = 0;
    const dt = Math.min(0.1, (t - antes) / 1000 || 0);
    antes = t;
    const quieto = (t - ultimaInteraccion) / 1000 < C.esperaTrasTocar;

    if (automatico && loop && !reducido.matches && !arrastre.activo && !quieto) {
      const velocidad = gal.clientWidth < 768 ? C.velocidadCelular : C.velocidad;
      deriva += (velocidad - deriva) * (1 - Math.exp(-dt / C.arranque));
      destino -= deriva * dt;
    } else {
      deriva = 0;
    }

    if (arrastre.activo) x = destino;
    else x += (destino - x) * (1 - Math.exp(-dt / C.suavizado));
    pintar();

    // Se duerme cuando no hay nada que mover.
    const anda = automatico && loop && !reducido.matches;
    if (enPantalla && !document.hidden && (anda || arrastre.activo || Math.abs(destino - x) > 0.1)) pedir();
  };

  const pedir = () => {
    if (!raf) raf = requestAnimationFrame(cuadro);
  };

  const despertar = () => {
    if (!raf) {
      antes = performance.now();
      pedir();
    }
  };

  // --------------------------------------------------------------- arrastre --
  const arrastre = { activo: false, posible: false, id: -1, inicioX: 0, inicioDestino: 0, umbral: C.umbralMouse, muestras: [] as [number, number][], huboArrastre: false };

  gal.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    arrastre.posible = true;
    arrastre.huboArrastre = false;
    arrastre.id = e.pointerId;
    arrastre.inicioX = e.clientX;
    destino = x; // agarra la tira donde está
    arrastre.inicioDestino = destino;
    arrastre.umbral = e.pointerType === 'mouse' ? C.umbralMouse : C.umbralTactil;
    arrastre.muestras = [[e.timeStamp, destino]];
    gal.classList.add('is-grabbing');
    tocar();
  });

  gal.addEventListener('pointermove', (e) => {
    if (!arrastre.posible || e.pointerId !== arrastre.id) return;
    const dx = e.clientX - arrastre.inicioX;
    if (!arrastre.activo) {
      if (Math.abs(dx) < arrastre.umbral) return;
      arrastre.activo = true;
      gal.setPointerCapture(e.pointerId);
      gal.classList.add('is-dragging');
    }
    let nuevo = arrastre.inicioDestino + dx;
    if (!loop) {
      const [min, max] = limites();
      if (nuevo > max) nuevo = max + (nuevo - max) * C.resistencia;
      if (nuevo < min) nuevo = min + (nuevo - min) * C.resistencia;
    }
    destino = nuevo;
    arrastre.muestras.push([e.timeStamp, nuevo]);
    while (arrastre.muestras.length > 2 && e.timeStamp - arrastre.muestras[0][0] > 100) arrastre.muestras.shift();
    tocar();
  });

  const soltar = (e: PointerEvent) => {
    if (e.pointerId !== arrastre.id) return;
    gal.classList.remove('is-grabbing', 'is-dragging');
    arrastre.posible = false;
    if (!arrastre.activo) return;
    arrastre.activo = false;
    arrastre.huboArrastre = true;
    const [t0, p0] = arrastre.muestras[0];
    const [t1, p1] = arrastre.muestras[arrastre.muestras.length - 1];
    const velocidad = t1 > t0 ? (p1 - p0) / (t1 - t0) : 0; // px/ms
    const lanzado = destino + velocidad * C.inercia;
    centrar(masCercana(lanzado), lanzado);
    tocar();
  };
  gal.addEventListener('pointerup', soltar);
  gal.addEventListener('pointercancel', soltar);

  // Si hubo arrastre, el clic que viene después no abre el enlace.
  gal.addEventListener(
    'click',
    (e) => {
      if (!arrastre.huboArrastre) return;
      e.preventDefault();
      e.stopPropagation();
      arrastre.huboArrastre = false;
    },
    true,
  );
  gal.addEventListener('dragstart', (e) => e.preventDefault());

  // ------------------------------------------------------- trackpad y teclado --
  let acumulado = 0;
  let bloqueada = false;
  let calma = 0;
  gal.addEventListener(
    'wheel',
    (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; // el scroll vertical sigue de largo
      e.preventDefault();
      clearTimeout(calma);
      calma = window.setTimeout(() => {
        bloqueada = false;
        acumulado = 0;
      }, C.ruedaReposo);
      if (bloqueada) return;
      acumulado += e.deltaX;
      if (Math.abs(acumulado) >= C.ruedaPaso) {
        mover(Math.sign(acumulado));
        bloqueada = true;
        acumulado = 0;
      }
    },
    { passive: false },
  );

  gal.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    mover(e.key === 'ArrowRight' ? 1 : -1);
  });

  // Solo con teclado: al tocar o hacer clic en una tarjeta-enlace también recibe foco, y
  // centrarla ahí haría saltar la tira en pleno arrastre.
  gal.addEventListener('focusin', (e) => {
    const el = e.target as HTMLElement;
    if (!el.matches(':focus-visible')) return;
    const i = diapos.indexOf(el.closest('[data-gal-diapo]') as HTMLElement);
    if (i < 0) return;
    centrar(i);
    tocar();
  });

  // ------------------------------------------------------------- observadores --
  new ResizeObserver(medir).observe(gal);

  new IntersectionObserver(([entrada]) => {
    enPantalla = entrada.isIntersecting;
    if (enPantalla) despertar();
  }).observe(gal);

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) despertar();
  });

  const videos = Array.from(gal.querySelectorAll('video'));
  if (videos.length) {
    const io = new IntersectionObserver(
      (entradas) => entradas.forEach((en) => (en.isIntersecting ? (en.target as HTMLVideoElement).play().catch(() => {}) : (en.target as HTMLVideoElement).pause())),
      { threshold: 0.02 },
    );
    videos.forEach((v) => io.observe(v));
  }

  reducido.addEventListener('change', despertar);
  medir();

  return {
    arrancar: () => {
      automatico = true;
      despertar();
    },
  };
}
