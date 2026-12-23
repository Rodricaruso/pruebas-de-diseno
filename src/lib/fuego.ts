// La portada: una foto del taller con el fuego vivo. Arranca casi a oscuras, el soplete se prende,
// la llama llega al anillo y la escena se ilumina. Todo sale de la misma foto, en WebGL.
const VERT = `#version 300 es
in vec2 a; out vec2 v; void main(){ v=a*.5+.5; v.y=1.-v.y; gl_Position=vec4(a,0.,1.); }`;

// Puntos de la foto (0 a 1, desde arriba a la izquierda): la boquilla y el anillo.
const FRAG = `#version 300 es
precision highp float; in vec2 v; out vec4 sale;
uniform sampler2D uFoto; uniform vec2 uEsc, uOff, uPuntero; uniform float uT, uEnc, uCalor, uBaja;
const vec2 BOCA=vec2(.783,.478), ANILLO=vec2(.547,.49);
float h(vec2 p){ uvec2 q=uvec2(ivec2(floor(p)))*uvec2(1597334673u,3812015801u); uint k=(q.x^q.y)*1597334673u; k^=k>>16; return float(k&0xffffffu)/16777215.; }
float n(vec2 x){ vec2 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float s=0.,a=.5; for(int i=0;i<4;i++){ s+=a*n(p); p=p*2.03+7.3; a*=.5; } return s; }
void main(){
  vec2 uv=uOff+v*uEsc;
  float hondo=smoothstep(.42,.95,uv.y);
  uv+=uPuntero*mix(-.0035,.006,hondo);
  // El aire caliente: la llama tiembla cada vez más lejos de la boquilla, y arriba del anillo ondula.
  float lejos=clamp((BOCA.x-uv.x)/.58,0.,1.);
  float eje=(uv.y-BOCA.y)/(.026+lejos*.05);
  float banda=exp(-eje*eje)*step(uv.x,BOCA.x+.004);
  float sube=exp(-pow((uv.x-ANILLO.x+.04)/.13,2.))*smoothstep(ANILLO.y+.02,ANILLO.y-.05,uv.y)*smoothstep(0.,.3,uv.y);
  float t=uT;
  vec2 tiembla=vec2(n(vec2(uv.x*22.+t*13.,uv.y*30.))-.5, n(vec2(uv.x*16.+t*11.,uv.y*22.+9.))-.5);
  uv+=tiembla*vec2(.011,.02)*banda*lejos*smoothstep(.37,.45,uv.x)*uEnc;
  uv+=(vec2(n(vec2(uv.x*34.,uv.y*26.+t*2.6)),n(vec2(uv.x*30.+5.,uv.y*24.+t*2.4)))-.5)*.006*sube*uEnc;
  vec3 c=texture(uFoto,uv).rgb; c*=c;
  float lum=dot(c,vec3(.3,.55,.15));

  // Qué parte de la foto es llama, y hasta dónde llegó.
  float azul=smoothstep(.02,.3,c.b-c.r*.55), brasa=smoothstep(.12,.5,c.r)*banda;
  float llama=clamp(max(azul*banda,brasa),0.,1.);
  float parpadeo=.86+.28*n(vec2(t*9.,3.))+.16*(n(vec2(t*23.,8.))-.5);
  float llega=smoothstep(lejos-.12,lejos+.03,uEnc*1.2-.1);
  float lengua=.72+.62*fbm(vec2(uv.x*26.+t*15.,uv.y*60.));

  // La luz: nace en el anillo y se abre a toda la escena.
  vec2 d=(uv-ANILLO)*vec2(1.5,1.);
  float luz=exp(-dot(d,d)*7.)*1.15+.34;
  float ilum=mix(.018,luz*(.93+.16*(parpadeo-1.)*2.),uEnc);
  vec3 r=c*ilum*mix(1.,1.18,uEnc);
  r=mix(r,c*lengua*parpadeo*1.55*llega,llama);

  // El anillo: frío al principio, después toma el rojo.
  vec2 q=(uv-vec2(.549,.54))*vec2(1.5,1.); float aro=exp(-pow((length(q)-.062)/.02,2.))*smoothstep(.56,.45,uv.y);
  r=mix(r,vec3(lum)*.4*(.12+ilum),aro*(1.-uCalor)*(1.-azul));
  r+=vec3(1.,.27,.05)*aro*smoothstep(.05,.5,lum)*uCalor*(.5+.3*parpadeo);
  r+=vec3(1.,.36,.1)*exp(-dot(q,q)*26.)*.075*uCalor*parpadeo;
  r+=vec3(.12,.3,1.)*exp(-pow(length((uv-BOCA)*vec2(1.2,2.2))/.07,2.))*.16*uEnc*parpadeo;

  // Chispas que se lleva la llama.
  vec2 e=vec2((uv.x-.06)*1.5,uv.y);
  for(int k=0;k<3;k++){ float z=13.+float(k)*7.; float vel=.16+.07*float(k);
    vec2 g=vec2(e.x*z+t*vel*z*.62, e.y*z+t*vel*z*.42+sin(t*.8+e.x*7.+float(k)*2.)*.5); vec2 i=floor(g); float s=h(i+float(k)*31.);
    if(s>.945){ vec2 f=fract(g)-.5-.5*(vec2(h(i+3.),h(i+9.))-.5); float br=.55+.45*sin(t*9.+s*400.);
      float zona=smoothstep(.62,.5,uv.x)*smoothstep(.0,.2,uv.x)*smoothstep(.56,.44,uv.y)*smoothstep(.02,.24,uv.y);
      r+=vec3(1.,.42,.1)*exp(-dot(f,f)*(190.+float(k)*60.))*br*zona*uCalor*1.6; } }

  r*=1.-uBaja*.85;
  sale=vec4(pow(clamp(r/(1.+max(max(r.r,r.g),r.b)*.12),0.,1.),vec3(.5)),1.);
}`;

export const prenderFuego = (lienzo: HTMLCanvasElement, foto: HTMLImageElement, { deUna = false } = {}) => {
  const gl = lienzo.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
  if (!gl) return false;
  const p = gl.createProgram()!;
  for (const [tipo, fuente] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const s = gl.createShader(tipo)!;
    gl.shaderSource(s, fuente);
    gl.compileShader(s);
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    console.error('Portada:', gl.getProgramInfoLog(p), ...gl.getAttachedShaders(p)!.map((s) => gl.getShaderInfoLog(s)));
    return false;
  }
  gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(gl.getAttribLocation(p, 'a'));
  gl.vertexAttribPointer(gl.getAttribLocation(p, 'a'), 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, foto);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  const u = (n: string) => gl.getUniformLocation(p, n);
  const [uEsc, uOff, uPuntero, uT, uEnc, uCalor, uBaja] = ['uEsc', 'uOff', 'uPuntero', 'uT', 'uEnc', 'uCalor', 'uBaja'].map(u);

  const puntero = [0, 0], destino = [0, 0];
  let visible = true, raf = 0, antes = 0, tiempo = 0, baja = 0;
  let encuadre = { zoom: 1, fx: 0.5, fy: 0.5 };
  const suave = (a: number, b: number, v: number) => {
    const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };

  const medir = () => {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    lienzo.width = Math.round(lienzo.clientWidth * dpr);
    lienzo.height = Math.round(lienzo.clientHeight * dpr);
    const css = getComputedStyle(lienzo);
    const v = (n: string) => parseFloat(css.getPropertyValue(n));
    encuadre = { zoom: v('--zoom'), fx: v('--fx'), fy: v('--fy') };
  };

  const cuadro = (ahora: number) => {
    raf = 0;
    const dt = Math.min(0.05, (ahora - antes) / 1000);
    antes = ahora;
    tiempo += dt;
    for (let i = 0; i < 2; i++) puntero[i] += (destino[i] - puntero[i]) * (1 - Math.exp(-dt * 4));
    const { width: w, height: h } = lienzo;
    const iw = foto.naturalWidth, ih = foto.naturalHeight;
    // El mismo encuadre que la foto en CSS; al bajar, la cámara se acerca al anillo.
    const s = Math.max((encuadre.zoom * w) / iw, (encuadre.zoom * h) / ih);
    const esc = [w / (s * iw), h / (s * ih)];
    const off = [(1 - esc[0]) * encuadre.fx, (1 - esc[1]) * encuadre.fy];
    const acerca = 1 - baja * 0.3;
    const foco = [0.549, 0.54];
    gl.viewport(0, 0, w, h);
    gl.uniform2f(uEsc, esc[0] * acerca, esc[1] * acerca);
    gl.uniform2f(uOff, foco[0] + (off[0] - foco[0]) * acerca, foco[1] + (off[1] - foco[1]) * acerca);
    gl.uniform2f(uPuntero, puntero[0], puntero[1]);
    gl.uniform1f(uT, tiempo + 3);
    // Chasquido: dos intentos de la llama antes de quedar prendida.
    const intento = 0.16 * Math.exp(-Math.pow((tiempo - 0.45) / 0.06, 2)) + 0.24 * Math.exp(-Math.pow((tiempo - 0.72) / 0.07, 2));
    gl.uniform1f(uEnc, deUna ? 1 : Math.min(1, intento + suave(0.95, 2.3, tiempo)));
    gl.uniform1f(uCalor, deUna ? 1 : suave(1.7, 4.4, tiempo));
    gl.uniform1f(uBaja, baja);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    pedir();
  };
  const pedir = () => {
    if (!raf && visible && !document.hidden) raf = requestAnimationFrame(cuadro);
  };

  new ResizeObserver(medir).observe(lienzo);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    antes = performance.now();
    pedir();
  }).observe(lienzo);
  document.addEventListener('visibilitychange', () => {
    antes = performance.now();
    pedir();
  });
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    destino[0] = (e.clientX / innerWidth) * 2 - 1;
    destino[1] = (e.clientY / innerHeight) * 2 - 1;
  }, { passive: true });
  const bajar = () => {
    baja = Math.min(1, Math.max(0, scrollY / lienzo.clientHeight));
  };
  addEventListener('scroll', bajar, { passive: true });
  lienzo.addEventListener('webglcontextlost', () => delete lienzo.dataset.listo);
  medir();
  bajar();
  antes = performance.now();
  cuadro(antes);
  lienzo.dataset.listo = '';
  return true;
};
