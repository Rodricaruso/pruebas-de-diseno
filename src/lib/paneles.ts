// Abre el panel que se señala, se enfoca o se toca (ver src/styles/paneles.css).
document.querySelectorAll<HTMLElement>('[data-paneles]').forEach((tira) => {
  const paneles = [...tira.querySelectorAll<HTMLElement>('.panel')];
  const abrir = (p: HTMLElement) => paneles.forEach((x) => x.classList.toggle('abierto', x === p));
  paneles.forEach((p) => {
    p.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && abrir(p));
    p.addEventListener('focusin', () => abrir(p));
    // Con el dedo, en tablet: el primer toque abre, el segundo entra.
    p.addEventListener('click', (e) => {
      if (p.classList.contains('abierto') || !matchMedia('(min-width: 900px)').matches) return;
      e.preventDefault();
      abrir(p);
    });
  });
});
export {};
