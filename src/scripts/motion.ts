// Movimiento de las páginas de caso: scroll suave (Lenis), textos que aparecen por líneas,
// fotos que se destapan, parallax y el hero que abre la portada con el scroll.
//
// Reglas:
// - El HTML sale completo y visible. Un script en línea pone `js-motion` en <html> y solo bajo
//   esa clase existen los estados ocultos (.hide). Sin JS, o para un buscador, se ve todo.
// - Las entradas son transiciones CSS (caso.css): acá solo se saca .hide una vez, al entrar.
// - GSAP queda para lo que va atado al scroll (scrub): portada, título del hero y parallax.
// - Con movimiento reducido: sin Lenis, sin parallax, sin blur, sin scrub (solo fundidos).
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

gsap.registerPlugin(ScrollTrigger, SplitText);

const MOBILE = '(max-width: 680px)';

let lenis: Lenis | undefined;
let visor: IntersectionObserver | undefined;
let videos: IntersectionObserver | undefined;
let contexto: gsap.Context | undefined;
let partidos: SplitText[] = [];
let alCambiarTamano: (() => void) | undefined;
let alCargar: (() => void) | undefined;

const reducido = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// A y B: parte el texto en líneas. A las enmascara (cada línea sube desde abajo); B las deja
// sueltas (cada una se enfoca). autoSplit vuelve a partir si cambia el ancho o carga la fuente.
export const splitReveal = (raiz: ParentNode = document) => {
  raiz.querySelectorAll<HTMLElement>('[data-reveal="lineas"], [data-reveal="suave"]').forEach((el) => {
    const conMascara = el.dataset.reveal === 'lineas';
    partidos.push(
      SplitText.create(el, {
        type: 'lines',
        linesClass: 'linea',
        mask: conMascara ? 'lines' : undefined,
        autoSplit: true,
        onSplit: (self) => {
          self.lines.forEach((linea, i) => (linea as HTMLElement).style.setProperty('--i', String(i)));
          el.classList.add('partido');
        },
      }),
    );
  });
};

// Cualquier [data-reveal] con .hide: se le saca una sola vez, al entrar en pantalla.
export const imageReveal = (raiz: ParentNode = document) => {
  visor = new IntersectionObserver(
    (entradas) => {
      for (const { target, isIntersecting } of entradas) {
        if (!isIntersecting) continue;
        target.classList.remove('hide');
        visor?.unobserve(target);
      }
    },
    { threshold: 0.15 },
  );
  raiz.querySelectorAll('[data-reveal].hide').forEach((el) => visor!.observe(el));
};

// C: la foto se desliza más lento que la página. El marco recorta; el envoltorio se mueve.
export const parallax = (raiz: ParentNode = document) => {
  const mm = gsap.matchMedia();
  mm.add({ mobile: MOBILE, desktop: `not ${MOBILE}` }, (ctx) => {
    const [desde, hasta] = ctx.conditions!.mobile ? [-0.1, 0.05] : [-0.2, 0.1];
    raiz.querySelectorAll<HTMLElement>('[data-parallax]').forEach((marco) => {
      const capa = marco.querySelector<HTMLElement>('.parallax');
      if (!capa) return;
      gsap.fromTo(
        capa,
        { y: () => desde * marco.offsetHeight },
        {
          y: () => hasta * marco.offsetHeight,
          ease: 'none',
          scrollTrigger: { trigger: marco, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true },
        },
      );
    });
  });
};

// El hero, en la compu: la foto ocupa la mitad derecha y crece hasta cubrir la pantalla.
const hero = () => {
  const seccion = document.querySelector<HTMLElement>('.caso-hero');
  const imagen = seccion?.querySelector<HTMLElement>('.hero-imagen');
  if (!seccion || !imagen) return;
  gsap.matchMedia().add('(min-width: 900px)', () => {
    gsap.fromTo(
      imagen,
      { width: '46%' },
      { width: '100%', ease: 'none', scrollTrigger: { trigger: seccion, start: 'top top', end: () => `+=${innerHeight * 0.75}`, scrub: true } },
    );
  });
};

// Videos de las etapas: se bajan al acercarse, corren lento y solo mientras se ven.
const videosLentos = () => {
  const lista = document.querySelectorAll<HTMLVideoElement>('[data-video-caso]');
  if (!lista.length) return;
  videos = new IntersectionObserver(
    (entradas) => {
      for (const { target, isIntersecting } of entradas) {
        const video = target as HTMLVideoElement;
        if (isIntersecting && !video.src && video.dataset.src) video.src = video.dataset.src;
        if (reducido()) {
          video.controls = true;
          continue;
        }
        if (isIntersecting) {
          video.playbackRate = Number(video.dataset.velocidad ?? 0.6);
          video.play().catch(() => (video.controls = true));
        } else video.pause();
      }
    },
    { rootMargin: '200px 0px' },
  );
  lista.forEach((v) => videos!.observe(v));
};

// Celular, sin hover: la tarjeta cambia a la segunda foto una vez, cuando queda en el centro.
const tarjetasCentro = () => {
  if (matchMedia('(hover: hover)').matches) return;
  const centro = new IntersectionObserver(
    (entradas) => {
      for (const { target, isIntersecting } of entradas) {
        if (!isIntersecting) continue;
        target.classList.add('cambiada');
        centro.unobserve(target);
      }
    },
    { rootMargin: '-40% 0px' },
  );
  document.querySelectorAll('.tarjeta-caso').forEach((t) => centro.observe(t));
  limpiezas.push(() => centro.disconnect());
};
const limpiezas: (() => void)[] = [];

export const initMotion = () => {
  const html = document.documentElement;
  html.classList.add('js-motion');
  (window as unknown as { __motion?: boolean }).__motion = true;
  const quieto = reducido();
  html.classList.toggle('motion-reducido', quieto);

  if (!quieto) {
    lenis = new Lenis();
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
  }

  contexto = gsap.context(() => {
    splitReveal();
    if (!quieto) {
      hero();
      parallax();
    }
  });
  imageReveal();
  videosLentos();
  tarjetasCentro();

  alCargar = () => ScrollTrigger.refresh();
  window.addEventListener('load', alCargar);
  let espera: number | undefined;
  alCambiarTamano = () => {
    clearTimeout(espera);
    espera = window.setTimeout(() => ScrollTrigger.refresh(), 200);
  };
  window.addEventListener('resize', alCambiarTamano);
};

const tick = (t: number) => lenis?.raf(t * 1000);

export const destroyMotion = () => {
  contexto?.revert();
  ScrollTrigger.getAll().forEach((t) => t.kill());
  partidos.forEach((s) => s.revert());
  partidos = [];
  visor?.disconnect();
  videos?.disconnect();
  limpiezas.splice(0).forEach((f) => f());
  gsap.ticker.remove(tick);
  lenis?.destroy();
  lenis = undefined;
  if (alCargar) window.removeEventListener('load', alCargar);
  if (alCambiarTamano) window.removeEventListener('resize', alCambiarTamano);
};
