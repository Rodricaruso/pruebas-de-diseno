// El anillo vivo: un visor WebGL2 propio, sin librerías. Un solo programa dibuja la pieza en
// cualquiera de sus seis estados (los mismos pasos del taller) y la mezcla entre dos.
//   0 boceto · 1 modelo 3D · 2 resina · 3 cera · 4 fundido en bruto · 5 metal terminado
// Dos cambios tienen animación propia: 1→2 se imprime capa por capa con luz UV, y 3→4 derrite la
// cera, llena el hueco de metal líquido y lo deja enfriar. El boceto es un dibujo: no gira.
// Solo dibuja cuando hay algo que mover y el lienzo está en pantalla.
import type { Forma, Malla } from './geometria';
import { ALTO_FRENTE, MEDIO_COLGANTE, RADIO_GRABADO, contornos, esColgante } from './geometria';
import { alturasDe, LADO, type Simbolo } from './grabado';

export type Metal = 'plata' | 'oro' | 'alpaca' | 'bronce';

const F0: Record<Metal, [number, number, number]> = {
  plata: [0.95, 0.93, 0.9],
  oro: [1.0, 0.74, 0.34],
  alpaca: [0.83, 0.82, 0.74],
  bronce: [0.83, 0.5, 0.27],
};

const VERT = `#version 300 es
in vec3 aPos; in vec3 aNor; in vec3 aBor;
uniform mat4 uVP; uniform mat3 uRot; uniform vec3 uCentro;
out vec3 vPos; out vec3 vObj; out vec3 vNor; out vec3 vNorObj; out vec4 vClip; out vec3 vBor;
void main(){ vBor=aBor; vObj=aPos; vNorObj=aNor; vPos=uRot*(aPos-uCentro); vNor=uRot*aNor; vClip=uVP*vec4(vPos,1.); gl_Position=vClip; }`;

const FRAG = `#version 300 es
precision highp float;
in vec3 vPos; in vec3 vObj; in vec3 vNor; in vec3 vNorObj; in vec4 vClip; in vec3 vBor;
uniform mat3 uRot; uniform vec3 uCam; uniform vec3 uF0; uniform float uMate;
uniform float uPaso, uNivel, uCapas, uPulso, uTemp, uFantasma, uNegra, uBanda;
uniform float uA, uB, uMezcla, uCalor, uT, uAspecto, uClaro, uPx;
uniform float uSopla; uniform vec2 uLuz; uniform vec3 uSoplete[8]; uniform sampler2D uGrabado;
out vec4 sale;

float hash(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float ruido(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f);
  return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z); }

// Estudio de fotos: cajas de luz pintadas a mano. Es lo que se refleja en el metal.
float caja(vec3 d, vec3 dir, vec2 medio, float s){
  vec3 w=normalize(dir), u=normalize(cross(vec3(0,1,.01),w)), v=cross(w,u);
  float z=dot(d,w); if(z<=.02) return 0.;
  vec2 p=abs(vec2(dot(d,u),dot(d,v))/z)-medio;
  return (1.-smoothstep(-s,s,p.x))*(1.-smoothstep(-s,s,p.y)); }
vec3 estudio(vec3 d, float asp){
  float s=mix(.05,.75,asp);
  vec3 c=mix(vec3(.03,.022,.02),vec3(.34,.32,.31),smoothstep(-.75,.9,d.y));
  c+=vec3(3.1,2.95,2.75)*caja(d,vec3(-.45,.85,.45),vec2(.55,.32),s);
  c+=vec3(2.1,1.75,1.45)*caja(d,vec3(1.,.18,.3),vec2(.2,.95),s);
  c+=vec3(1.5,1.6,1.75)*caja(d,vec3(-1.,.05,.12),vec2(.16,.8),s);
  c+=vec3(.72,.69,.67)*caja(d,vec3(.1,.35,1.),vec2(.75,.5),s+.2);
  c+=vec3(.5,.22,.1)*caja(d,vec3(.2,-1.,.3),vec2(.9,.35),s+.15);
  vec3 l=normalize(vec3(uLuz*1.3,.9)); float b=max(dot(d,l),0.);
  c+=vec3(1.5,1.2,.95)*pow(b,mix(38.,6.,asp));
  return c*mix(1.,1.18,uClaro); }

vec3 brasa(float t){ // color del metal caliente
  vec3 c=mix(vec3(.05,.001,0),vec3(.62,.022,.001),smoothstep(.05,.42,t));
  c=mix(c,vec3(1.,.13,.006),smoothstep(.36,.7,t)); return mix(c,vec3(1.,.46,.075),smoothstep(.72,1.,t)); }

vec3 N,V; float gH,gBorde,frente,luzDif,calor;

vec4 estado(float e){
  float nv=max(dot(N,V),0.);
  vec3 L=normalize(vec3(-.45,.8,.6)); float dif=max(dot(N,L),0.);
  if(e<.5){ // boceto: contorno, cambios de plano y un rayado a pluma
    float arriba=step(9.5,vObj.y); float ab=fwidth(vBor.x)*1.4; float pliegue=arriba*max(1.-smoothstep(ab,ab*2.,abs(vBor.x+.12)),1.-smoothstep(ab,ab*2.,abs(vBor.x+1.1)));
    float n=ruido(vObj*1.7);
    float borde=1.-smoothstep(.12+.12*n,.34+.12*n,nv);
    vec2 q=gl_FragCoord.xy/uPx; float f=(q.x+q.y+n*5.)/5.5;
    float raya=smoothstep(.62,.9,abs(fract(f)-.5)*2.)*step(dif,.42);
    float f2=(q.x-q.y+n*5.)/5.5; raya=max(raya,smoothstep(.62,.9,abs(fract(f2)-.5)*2.)*step(dif,.12));
    float t=max(max(borde,pliegue),max(raya*.5,smoothstep(.1,.5,gBorde)));
    vec3 tinta=mix(vec3(.949,.914,.875),vec3(.23,.14,.09),uClaro);
    float a=clamp(t,0.,1.); return vec4(tinta*a+vec3(.02,.002,.0015)*(1.-a),mix(.8,1.,a)); }
  if(e<1.5){ // modelo 3D: la malla del programa
    float an=atan(vObj.x,vObj.y)*28.648/6.; vec2 g=mix(vec2(an,vObj.z*.9),vObj.xz*.9,frente);
    vec2 w=fwidth(g); vec2 l=abs(fract(g-.5)-.5)/max(w,1e-4); float linea=1.-min(min(l.x,l.y),1.);
    linea*=1.-smoothstep(.25,.6,max(w.x,w.y));
    float fr=pow(1.-nv,2.5);
    vec3 c=vec3(.17,.1,.065)*(.35+dif*.9)+vec3(.75,.55,.36)*(linea*.55+fr*.75+smoothstep(.1,.5,gBorde)*.8);
    return vec4(c,1.); }
  if(e<2.5){ // resina gris translúcida, con las capas de la impresión
    float capa=.5+.5*sin(vObj.y*31.); float fr=pow(1.-nv,2.2);
    vec3 c=mix(vec3(.17,.21,.235),vec3(.5,.58,.61),dif*.75+.12)+vec3(.32,.38,.4)*fr;
    c+=estudio(reflect(-V,N),.3)*(.05+.22*fr); c=mix(c,c*vec3(.2,.19,.24)+estudio(reflect(-V,N),.45)*.09,uNegra);
    c*=.94+.06*capa; c*=mix(.6,1.,gH*frente+1.-frente); c+=vec3(.12,.7,.6)*calor*(.25+capa*.9)*uNegra;
    return vec4(c,1.); }
  if(e<3.5){ // cera de inyección, verde agua
    float w=dot(N,L)*.5+.5; float fr=pow(1.-nv,3.);
    vec3 c=mix(vec3(.07,.27,.225),vec3(.43,.79,.67),w*w)+vec3(.18,.3,.25)*fr;
    c+=estudio(reflect(-V,N),.75)*.07; c*=mix(.7,1.,gH*frente+1.-frente);
    return vec4(c,1.); }
  // metal: 4 sale del horno (en bruto y al rojo), 5 terminado
  float bruto=e<4.5?1.:0.;
  vec3 M=N; float asp=mix(.02,.62,uMate);
  if(uMate>.01||bruto>.5){ float k=bruto>.5?.2:.1*uMate; float fr=bruto>.5?7.:11.;
    M=normalize(N+k*(vec3(ruido(vObj*fr),ruido(vObj*fr+7.),ruido(vObj*fr+13.))-.5)); }
  if(bruto>.5) asp=.7;
  vec3 R=reflect(-V,M); vec3 F=uF0+(1.-uF0)*pow(1.-max(dot(M,V),0.),5.);
  vec3 c=estudio(R,asp)*F;
  float adentro=smoothstep(9.35,9.05,length(vObj.xy)); c*=mix(1.,.5,adentro);
  float patina=frente*(1.-gH); c*=mix(1.,.1,patina*(1.-bruto*.75));
  if(bruto>.5) c=(c*.5+uF0*vec3(1.,.97,.9)*(.07+.24*dif))*(.88+.2*ruido(vObj*24.))*mix(.62,1.,gH*frente+1.-frente);
  float piel=ruido(vObj*.42+vec3(0,uT*.14,0))*.82+ruido(vObj*1.3)*.18;
  float t=clamp(max(calor*uSopla,bruto*uTemp),0.,1.); t=clamp(t*1.25-(1.-t)*piel*1.15-patina*.12*t+(nv-.62)*.55*smoothstep(0.,.3,t),0.,1.);
  c=mix(c,c*.07,smoothstep(0.,.45,t))+brasa(t)*(.2+t*.75)*smoothstep(0.,.25,t)*(.35+.65*nv)*mix(.8,1.,gH*frente+1.-frente);
  return vec4(c,1.); }

// Las bandas del laboratorio tienen caras planas: la malla las redondea, así que la normal sale de
// la misma fórmula que las genera (ver geometria.ts).
float maxS(float a,float b,float k){ float q=max(k-abs(a-b),0.)/k; return max(a,b)+q*q*k*.25; }
float banda(vec3 p){
  float r=length(p.xy), an=atan(p.x,p.y);
  if(uBanda<1.5){
    float parte=6.2831853/18.; float a=mod(an+parte*.5,parte)-parte*.5; float plano=r*cos(a), costado=r*sin(a);
    float junta=min(abs(p.z),10.95*tan(parte*.5)-abs(costado))-.3;
    float d=maxS(plano-11.1,abs(p.z)-3.1,.35); d=maxS(d,-max(junta,10.2-r),.12); return maxS(d,9.-r,.4);
  }
  float parte=.78539816; float a=mod(an+parte*.5,parte)-parte*.5, b=mod(an,parte)-parte*.5;
  float cara=(r*cos(b)-12.12)*.9143+abs(p.z)*.405;
  return maxS(maxS(maxS(r*cos(a)-11.2,cara,.1),abs(p.z)-3.9,.18),9.-r,.3);
}
void main(){
  bool dorso=!gl_FrontFacing;
  N=normalize(vNor);
  if(uBanda>.5){ vec2 e=vec2(.03,0.); N=normalize(uRot*vec3(banda(vObj+e.xyy)-banda(vObj-e.xyy),banda(vObj+e.yxy)-banda(vObj-e.yxy),banda(vObj+e.yyx)-banda(vObj-e.yyx))); } V=normalize(uCam-vPos);
  float tapa=smoothstep(.8,.97,vNorObj.y)*step(${(ALTO_FRENTE - 1.2).toFixed(2)},vObj.y); float af=max(fwidth(vBor.x),.04);
  frente=smoothstep(-1.12+af,-1.12-af,vBor.x)*tapa;
  float pared=smoothstep(-1.4-af,-1.26,vBor.x)*smoothstep(-.98+af,-1.12,vBor.x)*tapa;
  N=normalize(N-uRot*vec3(vBor.y,0.,vBor.z)*pared*1.5);
  vec2 uv=vec2(vObj.x,vObj.z)/${(RADIO_GRABADO * 2).toFixed(2)}+.5; float p=1.5/${LADO}.;
  gH=texture(uGrabado,uv).r;
  vec2 g=vec2(texture(uGrabado,uv+vec2(p,0)).r-texture(uGrabado,uv-vec2(p,0)).r,texture(uGrabado,uv+vec2(0,p)).r-texture(uGrabado,uv-vec2(0,p)).r);
  gBorde=length(g)*frente;
  N=normalize(N-uRot*vec3(g.x,0.,g.y)*mix(3.2,2.,uNegra)*frente);
  if(dorso) N=-N;
  vec2 ndc=vClip.xy/vClip.w; calor=0.;
  for(int i=0;i<8;i++){ vec2 d=(ndc-uSoplete[i].xy)*vec2(uAspecto,1.); calor+=uSoplete[i].z*exp(-dot(d,d)*26.); }
  calor=clamp(max(uCalor,min(calor,.92)),0.,1.);

  vec4 a; float alfa=1.; float m=uMezcla; vec3 uvLuz=mix(vec3(.42,.17,1.),vec3(.12,.82,.7),uNegra);
  if(uPaso>.5&&uPaso<1.5){
    // Impresión: la pieza crece capa por capa y la luz UV cura la última. Lo que falta es malla.
    float d=uNivel-(vObj.y+11.4)/23.9;
    if(uFantasma<.5){
      if(d<0.) discard;
      if(dorso) a=vec4(uvLuz*(1.5+.7*uPulso)+vec3(.25),1.);
      else { a=estado(2.); float capa=smoothstep(.55,1.,abs(fract((vObj.y+11.4)/23.9*uCapas)-.5)*2.);
        a.rgb*=1.-.22*capa*exp(-d*3.); a.rgb+=uvLuz*(exp(-d*60.)*2.2+exp(-d*8.)*.45)*(.7+.5*uPulso)*(1.-uNegra*smoothstep(.86,1.,m)); }
    } else { if(d>=0.||dorso) discard; a=estado(1.); alfa=mix(1.,.17,smoothstep(0.,.1,m)); }
  } else if(uPaso>1.5){
    // Cera perdida: la cera se derrite y se va, queda el hueco, y el metal lo llena desde abajo.
    float y=(vPos.y+13.)/26.;
    float ola=.012*sin(vPos.x*1.1+uT*4.)+.009*sin(vPos.z*1.7-uT*3.1);
    float dm=mix(-.06,1.1,clamp((m-.34)/.4,0.,1.))+ola-y;
    float chorro=ruido(vec3(vObj.x*1.15,vObj.y*.3,vObj.z*1.15));
    float dc=mix(1.14,-.16,smoothstep(0.,1.,m/.42))+(chorro-.5)*.26-y;
    if(uFantasma<.5){
      if(dm>0.){ a=estado(4.); if(dorso) a.rgb=mix(a.rgb,brasa(1.)*1.25,uTemp); a.rgb+=vec3(1.,.62,.2)*exp(-dm*42.)*1.5*uTemp*step(m,.76); }
      else if(dc>0.){ a=estado(3.); if(dorso) a.rgb*=.55; float moja=exp(-dc*17.)*smoothstep(0.,.05,m);
        a.rgb+=estudio(reflect(-V,N),.08)*.3*moja+vec3(.5,.42,.2)*moja*.35; }
      else discard;
    } else { if(dm>0.||dc>0.||dorso) discard; float fr=pow(1.-max(dot(N,V),0.),2.2);
      a=vec4(mix(vec3(.62,.5,.42),vec3(1.,.5,.2),smoothstep(.3,.55,m)),1.); alfa=fr*.6+.045; }
  } else {
    if(dorso) discard;
    a=estado(uA);
    if(m>.001&&uA!=uB){
      // El cambio recorre la pieza de abajo hacia arriba, con un filo de luz.
      float y=(vPos.y+13.)/26.+(ruido(vObj*.45)-.5)*.14; float mm=m*1.35-.17;
      float k=smoothstep(mm+.012,mm-.012,y); vec4 b=estado(uB); a=mix(a,b,k);
      float filo=exp(-abs(y-mm)*62.)*smoothstep(0.,.08,m)*smoothstep(1.,.92,m);
      a.rgb+=mix(vec3(1.,.52,.2)*1.3,vec3(1.,.96,.9),step(4.5,uB))*filo; a.a=max(a.a,filo); }
  }
  vec3 c=a.rgb; c*=mix(1.,.14+.95*smoothstep(.12,.72,gH),frente*uNegra*step(4.5,uB)*step(1.5,uA));
c=mix(c,vec3(dot(c,vec3(.3,.55,.15)))*vec3(.9,1.04,1.03),uNegra*.85*step(1.5,uA)*smoothstep(0.,.2,uB-2.5+step(2.5,uA)));
  if(uA>1.5||uB>1.5){ c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); }
  alfa*=a.a; sale=vec4(pow(clamp(c,0.,1.),vec3(1./1.9))*alfa,alfa);
}`;

// El aire: el plano de luz UV de la impresora, y el humo y las chispas de la colada.
const AIRE_VERT = `#version 300 es
in vec2 aQ; uniform mat4 uVP; uniform mat3 uRot; uniform float uPlano, uY; out vec2 q;
void main(){ q=aQ; gl_Position=uPlano>.5?uVP*vec4(uRot*vec3(aQ.x*15.5,uY,aQ.y*13.),1.):vec4(aQ,0.,1.); }`;
const AIRE_FRAG = `#version 300 es
precision highp float; in vec2 q; out vec4 sale;
uniform float uPlano, uT, uPulso, uHumo, uChispa, uFuerza, uAspecto; uniform vec3 uTono;
float h(vec2 p){ uvec2 q=uvec2(ivec2(floor(p)))*uvec2(1597334673u,3812015801u); uint k=(q.x^q.y)*1597334673u; k^=k>>16; return float(k&0xffffffu)/16777215.; }
float n(vec2 x){ vec2 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float nube(vec2 p){ float v=0.,a=.5; for(int i=0;i<5;i++){ v+=a*n(p); p=p*2.03+vec2(1.7,9.2); a*=.5; } return v; }
void main(){
  if(uPlano>.5){
    float b=max(abs(q.x),abs(q.y)); vec2 g=abs(fract(q*vec2(24.,20.))-.5); vec2 w=fwidth(q*vec2(24.,20.));
    float linea=1.-min(min((.5-g.x)/w.x,(.5-g.y)/w.y),1.);
    float marco=1.-smoothstep(0.,fwidth(b)*1.6,abs(b-.985));
    vec3 c=uTono*(exp(-dot(q,q)*2.4)*.34*(.6+.7*uPulso)+linea*.1*(1.-b*.7)+marco*.55)*step(b,.995);
    sale=vec4(c*uFuerza,0.); return; }
  vec2 p=vec2(q.x*uAspecto,q.y);
  vec2 s=vec2(p.x*1.5,p.y*1.05-uT*.34); s+=.55*vec2(nube(s*1.3+uT*.05),nube(s*1.3+7.));
  float d=smoothstep(.36,.8,nube(s*1.6)); float ancho=.34+.34*smoothstep(-.3,1.,p.y);
  d*=exp(-p.x*p.x/(ancho*ancho))*smoothstep(-.55,.15,p.y)*smoothstep(1.,.45,q.y);
  float a=d*uHumo*.95; vec3 c=mix(vec3(.62,.57,.53),vec3(.95,.52,.26),smoothstep(.35,-.35,p.y)*uChispa*.8)*a;
  if(uChispa>.01) for(int k=0;k<3;k++){ float e=6.+float(k)*3.; vec2 z=vec2(p.x*e+sin(uT*1.3+p.y*3.+float(k))*.35,p.y*e-uT*(2.2+float(k))); vec2 i=floor(z); float r=h(i+float(k)*17.);
    if(r>.93){ vec2 f=fract(z)-.5-.3*(vec2(h(i+3.),h(i+5.))-.5); c+=vec3(1.,.45,.12)*exp(-dot(f,f)*140.)*uChispa*smoothstep(.8,-.3,p.y)*exp(-p.x*p.x*2.5)*1.6; } }
  sale=vec4(c,a);
}`;

// La nube de puntos (laboratorio): los vértices de la pieza, sueltos en el espacio, formando una
// palabra o en su lugar. Los que ya se imprimieron desaparecen.
const NUBE_VERT = `#version 300 es
in vec3 aPos, aNor; in vec2 aPal; uniform mat4 uVP; uniform mat3 uRot; uniform sampler2D uGrabado;
uniform float uDisperso, uPalabra, uNivel, uT, uPx, uAspecto; uniform vec2 uMundo, uCorrido, uPunta; out float luz;
vec3 azar(uint k){ uvec3 v=uvec3(k,k*7u+13u,k*31u+101u)*1664525u+1013904223u; v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y; v^=v>>16u; v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y; return vec3(v&0xffffffu)/16777215.; }
void main(){
  vec3 r=azar(uint(gl_VertexID)); vec3 p=aPos; float cara=step(.9,aNor.y)*step(11.1,aPos.y)*step(aBorde(),-1.12); float alto=0.;
  if(cara>.5){ alto=textureLod(uGrabado,aPos.xz/${(RADIO_GRABADO * 2).toFixed(2)}+.5,0.).r; p.y+=alto*1.3-.4; }
  p+=aNor*(.05+.12*sin(uT*1.4+r.x*40.));
  vec3 n=uRot*aNor, w=uRot*p; float frente=smoothstep(-.1,.5,n.z);
  float demora=r.y*.45; float s=smoothstep(demora,demora+.55,uDisperso), q=smoothstep(demora,demora+.55,uPalabra);
  vec3 lejos=(r-.5)*vec3(uMundo*2.5,64.); lejos.xy-=uCorrido*uMundo; lejos+=vec3(sin(uT*.21+r.z*30.),cos(uT*.17+r.x*30.),0.)*1.6;
  float a=s*(1.-s)*3.; w=vec3(w.x*cos(a)+w.z*sin(a),w.y,-w.x*sin(a)+w.z*cos(a)); w=mix(w,lejos,s);
  vec3 letra=vec3((aPal-uCorrido)*uMundo,(r.z-.5)*3.); letra.xy+=vec2(sin(uT*.9+r.x*50.),cos(uT*.8+r.y*50.))*.09;
  w=mix(w,letra,q); w.z+=q*(1.-q)*(r.x-.5)*90.;
  vec4 c=uVP*vec4(w,1.); vec2 d=(c.xy/c.w-uPunta)*vec2(uAspecto,1.); float e=exp(-dot(d,d)*34.);
  c.xy+=normalize(d+1e-4)/vec2(uAspecto,1.)*e*(.05+.16*r.x)*c.w;
  gl_Position=c; luz=mix(mix(mix(.16,1.,frente)*mix(1.,.03+1.25*alto*alto,cara),.6*r.x+.1,s),.85,q)+e*.4;
  float nivel=(aPos.y+11.4)/23.9; float listo=step(nivel,uNivel);
  gl_PointSize=(1.-listo)*uPx*(1.75+r.z*1.1+s*r.x*1.8+q*.35+e*1.6)*78./c.w;
  if(listo>.5) gl_Position=vec4(9.,9.,9.,1.);
}`.replace('in vec2 aPal;', 'in vec2 aPal; in vec3 aBor;').replace('aBorde()', 'aBor.x');
const NUBE_FRAG = `#version 300 es
precision highp float; in float luz; out vec4 sale;
void main(){ float d=length(gl_PointCoord-.5); float a=smoothstep(.5,.28,d)*clamp(luz,0.,1.); sale=vec4(a); }`;

// ----------------------------------------------------------------- mallas compartidas --
const cache = new Map<string, Promise<Malla>>();
let obrero: Worker | undefined;
const pedirMalla = (forma: Forma, celda: number) => {
  const clave = `${forma}-${celda}`;
  let promesa = cache.get(clave);
  if (!promesa) {
    promesa = new Promise<Malla>((ok, mal) => {
      obrero ??= new Worker(new URL('./geometria.worker.ts', import.meta.url), { type: 'module' });
      const w = obrero;
      const oir = (e: MessageEvent<{ forma: Forma; malla: Malla }>) => {
        if (e.data.forma !== forma) return;
        w.removeEventListener('message', oir);
        ok(e.data.malla);
      };
      w.addEventListener('message', oir);
      w.addEventListener('error', mal, { once: true });
      w.postMessage({ forma, celda });
    });
    cache.set(clave, promesa);
  }
  return promesa;
};

export interface Opciones {
  forma?: Forma;
  metal?: Metal;
  mate?: boolean;
  simbolo?: Simbolo;
  estado?: number;
  pose?: [number, number, number]; // inclinación, giro y ladeo de reposo, en radianes
  escala?: number; // cuánto del alto del lienzo ocupa la pieza
  centrar?: boolean; // la mantiene centrada a lo alto, gire como gire
  soplete?: boolean; // el puntero calienta el metal
  arrastrable?: boolean; // solo con mouse: en el celular la pieza se mueve sola
  claro?: boolean; // va sobre fondo claro
  vaiven?: number; // giro lento de reposo
  corrido?: [number, number]; // corre la pieza del centro, en medios lienzos
  nube?: boolean; // en el estado 1 la pieza es una nube de puntos (ver `nube`)
  negra?: boolean; // la resina de las piezas del laboratorio; el puntero la ilumina
}

export interface Anillo {
  ajustar: (o: Partial<Opciones>) => void;
  estado: (desde: number, hasta: number, mezcla: number) => void;
  girar: (x: number, y: number) => void; // giro extra que se suma a la pose
  nube: (disperso: number, palabra: number) => void; // 0 a 1: puntos sueltos, y formando la palabra
  precargar: (formas: Forma[]) => void; // para que el cambio de pieza sea inmediato
  escribir: (lineas: string[]) => void; // qué palabra forman los puntos
  forjar: (segundos?: number) => void; // se pone al rojo vivo y se enfría
  frente: () => void; // vuelve a mostrar la cara del sello
  foto: () => Promise<Blob | null>; // la vista actual, sobre el color de la marca
  listo: Promise<void>;
}

const compilar = (gl: WebGL2RenderingContext, vert = VERT, frag = FRAG) => {
  const prog = gl.createProgram()!;
  for (const [tipo, fuente] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]] as const) {
    const s = gl.createShader(tipo)!;
    gl.shaderSource(s, fuente);
    gl.compileShader(s);
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  return prog;
};

// Preguntar enseguida si compiló frena la página: se espera a que la placa avise.
const compilado = async (gl: WebGL2RenderingContext, prog: WebGLProgram) => {
  const ext = gl.getExtension('KHR_parallel_shader_compile');
  while (ext && !gl.isContextLost() && !gl.getProgramParameter(prog, ext.COMPLETION_STATUS_KHR)) await new Promise((ok) => setTimeout(ok, 16));
  if (!gl.isContextLost() && !gl.getProgramParameter(prog, gl.LINK_STATUS))
    throw new Error(`Anillo: ${gl.getProgramInfoLog(prog)} ${gl.getAttachedShaders(prog)?.map((s) => gl.getShaderInfoLog(s)).join(' ')}`);
};

export const crearAnillo = (lienzo: HTMLCanvasElement, inicial: Opciones = {}): Anillo | undefined => {
  const gl = lienzo.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
  if (!gl) return undefined;
  const o: Required<Omit<Opciones, 'estado'>> = {
    forma: 'redondo', metal: 'plata', mate: false, simbolo: { tipo: 'dibujo', id: 'vulcan' },
    pose: [0.95, 0.45, -0.12], escala: 0.8, centrar: false, soplete: false, arrastrable: false, claro: false, vaiven: 0.16, corrido: [0, 0], nube: false, negra: false, ...inicial,
  };
  const reducido = matchMedia('(prefers-reduced-motion: reduce)');
  const chico = matchMedia('(max-width: 767px)').matches;
  const celda = chico ? 0.3 : 0.24;
  const tactil = matchMedia('(max-width: 767px), (pointer: coarse)');

  let prog: WebGLProgram;
  let u: Record<string, WebGLUniformLocation | null> = {};
  let aire: WebGLProgram;
  let ua: Record<string, WebGLUniformLocation | null> = {};
  let cuadrado: WebGLVertexArrayObject | null = null;
  let puntos: WebGLProgram | undefined;
  let un: Record<string, WebGLUniformLocation | null> = {};
  let vaoNube: WebGLVertexArrayObject | null = null;
  let bufPalabra: WebGLBuffer | null = null;
  let vertices = 0, disperso = 0, palabra = 0;
  let lineas: string[] = [];
  let palabraAsp = 0;
  let tinta: { clave: string; ancho: number; alto: number; px: number[] } | undefined; // dónde hay letra
  const punta = [9, 9], puntaDestino = [9, 9]; // lejos: todavía no hay puntero
  let vao: WebGLVertexArrayObject | null = null;
  let cuantos = 0;
  let enlazado = false;
  let textura: WebGLTexture | null = null;
  let formaPuesta = '';

  let desde = inicial.estado ?? 5, hasta = desde, mezcla = 0;
  let mate = o.mate ? 1 : 0;
  const color = [...F0[o.metal]];
  let calor = 0, forjaInicio = -1, forjaDura = 0;
  let extra = [0, 0];
  const giro = [0, 0], destino = [0, 0], impulso = [0, 0];
  const luz = [-0.2, 0.3], luzDestino = [-0.2, 0.3];
  const soplete = new Float32Array(24);
  let turno = 0, ultimoSoplete = 0;
  let visible = false, raf = 0, antes = 0, t0 = performance.now(), agarrado = false;

  const preparar = () => {
    prog = compilar(gl);
    aire = compilar(gl, AIRE_VERT, AIRE_FRAG);
    if (o.nube) puntos = compilar(gl, NUBE_VERT, NUBE_FRAG);
    enlazado = false;
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    textura = gl.createTexture();
    grabar();
  };

  const enlazar = async () => {
    const este = prog;
    await Promise.all([compilado(gl, este), compilado(gl, aire), puntos && compilado(gl, puntos)]);
    if (enlazado || este !== prog || gl.isContextLost()) return;
    const lugares = (p: WebGLProgram) =>
      Object.fromEntries(
        Array.from({ length: gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) }, (_, i) => gl.getActiveUniform(p, i)!.name).map((nombre) => [nombre.replace('[0]', ''), gl.getUniformLocation(p, nombre)]),
      );
    u = lugares(prog);
    ua = lugares(aire);
    if (puntos) un = lugares(puntos);
    cuadrado = gl.createVertexArray();
    gl.bindVertexArray(cuadrado);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const q = gl.getAttribLocation(aire, 'aQ');
    gl.enableVertexAttribArray(q);
    gl.vertexAttribPointer(q, 2, gl.FLOAT, false, 0, 0);
    enlazado = true;
  };

  const grabar = () => {
    gl.bindTexture(gl.TEXTURE_2D, textura);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, LADO, LADO, 0, gl.RED, gl.UNSIGNED_BYTE, alturasDe(o.simbolo, !o.forma.endsWith('redondo')));
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  };

  // La palabra se escribe en un lienzo aparte y cada punto se queda con un lugar de la tinta.
  const repartirPalabra = () => {
    if (!vaoNube || !lineas.length) return;
    const asp = lienzo.width / lienzo.height;
    palabraAsp = asp;
    const lugares = new Float32Array(vertices * 2);
    const { ancho: an, alto: al, px: donde } = leerPalabra(asp);
    for (let i = 0; i < vertices; i++) {
      const p = donde[Math.floor(Math.random() * donde.length)] ?? 0;
      lugares[i * 2] = (((p % an) + Math.random()) / an) * 2 - 1;
      lugares[i * 2 + 1] = 1 - ((Math.floor(p / an) + Math.random()) / al) * 2;
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, bufPalabra);
    gl.bufferData(gl.ARRAY_BUFFER, lugares, gl.STATIC_DRAW);
  };

  // Se dibuja una sola vez por tamaño: al cambiar de pieza no hay que volver a leerla.
  const leerPalabra = (asp: number) => {
    const clave = `${lineas.join('|')} ${asp.toFixed(3)}`;
    if (tinta?.clave === clave) return tinta;
    const c = document.createElement('canvas');
    c.width = 1200;
    c.height = Math.round(1200 / asp);
    const ctx = c.getContext('2d', { willReadFrequently: true })!;
    ctx.font = '600 200px "IBM Plex Sans", sans-serif';
    const ancho = Math.max(...lineas.map((l) => ctx.measureText(l).width));
    const tam = Math.min((200 * 1200 * 0.9) / ancho, (c.height * 0.62) / lineas.length / 0.86);
    ctx.font = `600 ${tam}px "IBM Plex Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    lineas.forEach((l, i) => ctx.fillText(l, 600, c.height * 0.46 + (i - (lineas.length - 1) / 2) * tam * 0.86));
    const px = ctx.getImageData(0, 0, c.width, c.height).data;
    const puestos: number[] = [];
    for (let i = 3; i < px.length; i += 4) if (px[i] > 128) puestos.push((i - 3) / 4);
    tinta = { clave, ancho: c.width, alto: c.height, px: puestos };
    return tinta;
  };

  const cargarForma = async () => {
    const { forma } = o;
    const malla = await pedirMalla(forma, celda);
    // En la nube, el relieve del frente necesita más puntos que los de la malla.
    let { posiciones, normales, bordes } = malla;
    if (o.nube && forma === 'escudo') {
      const p: number[] = [];
      while (p.length < 60000) {
        const x = Math.random() * 15 - 7.5, z = Math.random() * 18 - 7.5;
        if (contornos.escudo(x, z) < -1.2) p.push(x, ALTO_FRENTE - 0.3, z);
      }
      const sumar = (a: Float32Array, b: ArrayLike<number>) => {
        const c = new Float32Array(a.length + b.length);
        c.set(a);
        c.set(b, a.length);
        return c;
      };
      posiciones = sumar(posiciones, p);
      normales = sumar(normales, p.map((_, i) => (i % 3 === 1 ? 1 : 0)));
      bordes = sumar(bordes, p.map((_, i) => (i % 3 ? 0 : -2)));
    }
    await enlazar();
    if (!enlazado || o.forma !== forma || gl.isContextLost()) return;
    const viejo = vao;
    vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const bufs: Record<string, WebGLBuffer> = {};
    for (const [nombre, datos, lados] of [['aPos', posiciones, 3], ['aNor', normales, 3], ['aBor', bordes, 3]] as const) {
      const lugar = gl.getAttribLocation(prog, nombre);
      gl.bindBuffer(gl.ARRAY_BUFFER, (bufs[nombre] = gl.createBuffer()!));
      gl.bufferData(gl.ARRAY_BUFFER, datos, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(lugar);
      gl.vertexAttribPointer(lugar, lados, gl.FLOAT, false, 0, 0);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, malla.indices, gl.STATIC_DRAW);
    cuantos = malla.indices.length;
    if (viejo) gl.deleteVertexArray(viejo);
    if (puntos) {
      if (vaoNube) gl.deleteVertexArray(vaoNube);
      vertices = posiciones.length / 3;
      vaoNube = gl.createVertexArray();
      bufPalabra = gl.createBuffer();
      repartirPalabra();
      gl.bindVertexArray(vaoNube);
      for (const [nombre, buf, lados] of [['aPos', bufs.aPos, 3], ['aNor', bufs.aNor, 3], ['aBor', bufs.aBor, 3], ['aPal', bufPalabra, 2]] as const) {
        const lugar = gl.getAttribLocation(puntos, nombre);
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        if (nombre === 'aPal' && !lineas.length) gl.bufferData(gl.ARRAY_BUFFER, vertices * 8, gl.STATIC_DRAW);
        gl.enableVertexAttribArray(lugar);
        gl.vertexAttribPointer(lugar, lados, gl.FLOAT, false, 0, 0);
      }
    }
    formaPuesta = forma;
    lienzo.dataset.listo = '';
    pedir();
  };

  const medir = () => {
    const dpr = Math.min(devicePixelRatio || 1, chico ? (o.nube ? 1.5 : 1.75) : 2);
    const w = Math.round(lienzo.clientWidth * dpr), h = Math.round(lienzo.clientHeight * dpr);
    if (w && h && (lienzo.width !== w || lienzo.height !== h)) {
      lienzo.width = w;
      lienzo.height = h;
      if (palabraAsp && Math.abs(w / h - palabraAsp) > 0.02) repartirPalabra();
    }
    pedir();
  };

  // El boceto es plano: queda quieto, en isométrico. Recién cuando aparece el volumen se puede girar.
  const ISO = [0.6155, 0.7854, 0];
  const libre = () => {
    if (desde !== 0) return 1;
    const m = Math.min(1, Math.max(0, (mezcla - 0.35) / 0.65));
    return m * m * (3 - 2 * m);
  };
  const paso = () => (mezcla <= 0.001 ? 0 : desde === 1 && hasta === 2 ? 1 : desde === 3 && hasta === 4 ? 2 : 0);
  const CAPAS = 72;

  const dibujar = (t: number) => {
    const { width: w, height: h } = lienzo;
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (!cuantos || !enlazado) return;
    const asp = w / h;
    const vaiven = reducido.matches || agarrado ? 0 : o.vaiven;
    const l = libre();
    const entre = (i: number, v: number) => ISO[i] + (v - ISO[i]) * l;
    const ax = entre(0, o.pose[0] + giro[1] + extra[1] + Math.sin(t * 0.5) * vaiven * 0.3);
    const ay = entre(1, o.pose[1] + giro[0] + extra[0] + Math.sin(t * 0.37) * vaiven);
    const az = entre(2, o.pose[2]);
    const [cx, sx, cy, sy, cz, sz] = [Math.cos(ax), Math.sin(ax), Math.cos(ay), Math.sin(ay), Math.cos(az), Math.sin(az)];
    // R = Y(giro) · X(inclinación) · Z(ladeo), por columnas
    const R = [
      cy * cz + sy * sx * sz, cx * sz, -sy * cz + cy * sx * sz,
      -cy * sz + sy * sx * cz, cx * cz, sy * sz + cy * sx * cz,
      sy * cx, -sx, cy * cx,
    ];
    const D = 78;
    // Medallas y dijes giran sobre su propio centro y, sin el aro, se ven más de cerca.
    const chata = esColgante(formaPuesta);
    const conArgolla = formaPuesta.startsWith('dije');
    const f = (D / 13.6) * o.escala * (chata ? (conArgolla ? 1.12 : 1.55) : 1) * Math.min(1, asp);
    const cerca = 40, lejos = 120;
    const VP = [f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (cerca + lejos) / (cerca - lejos), -1, 0, 0, 0, 0];
    VP[14] = -D * VP[10] + (2 * cerca * lejos) / (cerca - lejos);
    VP[15] = D;
    if (o.centrar && !chata) {
      // El eje de giro es el hueco del dedo, no el medio de la pieza: se mide el alto que ocupa
      // en esta pose y se corre, para que entre entera en cualquier posición.
      let min = 99, max = -99;
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        for (const [x, y, z] of [[Math.cos(a) * 9.6, 12.3, Math.sin(a) * 9.6], [Math.cos(a) * 11, Math.sin(a) * 11, 0]]) {
          const alto = R[1] * x + R[4] * y + R[7] * z;
          min = Math.min(min, alto);
          max = Math.max(max, alto);
        }
      }
      VP[13] = (-f * (min + max)) / 2;
    }
    const [corrX, corrY] = o.corrido;
    VP[8] = -corrX;
    VP[9] = -corrY;
    VP[12] = corrX * D;
    VP[13] += corrY * D;
    gl.useProgram(prog);
    gl.uniformMatrix4fv(u.uVP, false, VP);
    gl.uniformMatrix3fv(u.uRot, false, R);
    gl.uniform3f(u.uCam, 0, 0, D);
    gl.uniform3f(u.uCentro, 0, chata ? MEDIO_COLGANTE : 0, conArgolla ? -3.1 : 0);
    gl.uniform3fv(u.uF0, color);
    gl.uniform1f(u.uMate, mate);
    gl.uniform1f(u.uA, desde);
    gl.uniform1f(u.uB, hasta);
    gl.uniform1f(u.uMezcla, mezcla);
    gl.uniform1f(u.uCalor, calor);
    gl.uniform1f(u.uT, t);
    gl.uniform1f(u.uAspecto, asp);
    gl.uniform1f(u.uClaro, o.claro ? 1 : 0);
    gl.uniform1f(u.uPx, w / lienzo.clientWidth);
    gl.uniform2fv(u.uLuz, luz);
    gl.uniform3fv(u.uSoplete, soplete);
    // Las dos animaciones propias: qué tan alta va la capa y qué tan caliente está el metal.
    const cual = paso();
    const capa = Math.min(1, Math.max(0, (mezcla - 0.07) / 0.88)) * CAPAS;
    const nivel = Math.ceil(capa) / CAPAS;
    const pulso = reducido.matches ? 0.5 : 0.5 + 0.5 * Math.sin(t * 8);
    const frio = Math.min(1, Math.max(0, (mezcla - 0.74) / 0.24));
    gl.uniform1f(u.uPaso, cual);
    gl.uniform1f(u.uNivel, nivel);
    gl.uniform1f(u.uCapas, CAPAS);
    gl.uniform1f(u.uPulso, pulso);
    gl.uniform1f(u.uTemp, cual === 2 ? 1 - frio * frio * (3 - 2 * frio) : 0);
    gl.uniform1f(u.uNegra, o.negra ? 1 : 0);
    gl.uniform1f(u.uBanda, formaPuesta === 'opus' ? 1 : formaPuesta === 'prisma' ? 2 : 0);
    gl.uniform1f(u.uSopla, o.negra ? 0 : 1);
    gl.uniform1f(u.uFantasma, 0);
    gl.bindTexture(gl.TEXTURE_2D, textura);
    gl.bindVertexArray(vao);
    const nube = o.nube && desde === 1;
    const dibujarNube = () => {
      gl.useProgram(puntos!);
      gl.bindVertexArray(vaoNube);
      gl.uniformMatrix4fv(un.uVP, false, VP);
      gl.uniformMatrix3fv(un.uRot, false, R);
      gl.uniform1f(un.uDisperso, disperso);
      gl.uniform1f(un.uPalabra, palabra);
      gl.uniform1f(un.uNivel, cual === 1 ? nivel : -1);
      gl.uniform1f(un.uT, reducido.matches ? 0 : t);
      gl.uniform1f(un.uPx, w / lienzo.clientWidth);
      gl.uniform1f(un.uAspecto, asp);
      gl.uniform2f(un.uMundo, (asp * D) / f, D / f);
      gl.uniform2f(un.uCorrido, corrX, corrY);
      gl.uniform2f(un.uPunta, punta[0], punta[1]);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      gl.drawArrays(gl.POINTS, 0, vertices);
      gl.depthMask(true);
    };
    if (nube && !cual) return dibujarNube();
    gl.disable(gl.BLEND);
    if (cual) gl.disable(gl.CULL_FACE); // se ve el corte de la pieza
    gl.drawElements(gl.TRIANGLES, cuantos, gl.UNSIGNED_INT, 0);
    gl.enable(gl.CULL_FACE);
    if (!cual) return;

    // Segunda pasada: lo que todavía no está (la malla sin imprimir, el hueco que dejó la cera).
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (nube) dibujarNube();
    else {
      gl.uniform1f(u.uFantasma, 1);
      gl.drawElements(gl.TRIANGLES, cuantos, gl.UNSIGNED_INT, 0);
    }

    gl.useProgram(aire);
    gl.bindVertexArray(cuadrado);
    gl.disable(gl.CULL_FACE);
    gl.depthMask(false);
    gl.uniform1f(ua.uT, t);
    gl.uniform1f(ua.uPulso, pulso);
    gl.uniform1f(ua.uAspecto, asp);
    const tramo = (a: number, b: number) => Math.min(1, Math.max(0, (mezcla - a) / (b - a)));
    if (cual === 1) {
      gl.uniformMatrix4fv(ua.uVP, false, VP);
      gl.uniformMatrix3fv(ua.uRot, false, R);
      gl.uniform1f(ua.uPlano, 1);
      gl.uniform3fv(ua.uTono, o.negra ? [0.16, 0.78, 0.68] : [0.4, 0.17, 1]);
      gl.uniform1f(ua.uY, nivel * 23.9 - 11.4);
      gl.uniform1f(ua.uFuerza, tramo(0, 0.07) * (1 - tramo(0.95, 1)));
    } else {
      gl.disable(gl.DEPTH_TEST);
      gl.uniform1f(ua.uPlano, 0);
      gl.uniform1f(ua.uHumo, tramo(0.03, 0.2) * (1 - tramo(0.72, 0.97)));
      gl.uniform1f(ua.uChispa, tramo(0.34, 0.44) * (1 - tramo(0.7, 0.86)));
    }
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    gl.depthMask(true);
  };

  const cuadro = (ahora: number) => {
    raf = 0;
    const dt = Math.min(0.05, (ahora - antes) / 1000 || 0.016);
    antes = ahora;
    const k = 1 - Math.exp(-dt * 7);
    let mueve = !reducido.matches && ((o.vaiven > 0 && libre() > 0) || paso() > 0);
    const tirar = (a: number[], b: ArrayLike<number>, v: number) => {
      for (let i = 0; i < a.length; i++) {
        const d = b[i] - a[i];
        if (Math.abs(d) > 0.0008) mueve = true;
        a[i] += d * v;
      }
    };
    if (!agarrado) {
      destino[0] += impulso[0] * dt;
      destino[1] += impulso[1] * dt;
      impulso[0] *= Math.exp(-dt * 2.6);
      impulso[1] *= Math.exp(-dt * 2.6);
      if (Math.abs(impulso[0]) + Math.abs(impulso[1]) > 0.01) mueve = true;
    }
    tirar(giro, destino, 1 - Math.exp(-dt * 12));
    tirar(luz, luzDestino, k);
    if (puntaDestino[0] < 5) tirar(punta, puntaDestino, 1 - Math.exp(-dt * 10));
    tirar(color, F0[o.metal], k);
    const m = o.mate ? 1 : 0;
    if (Math.abs(m - mate) > 0.002) { mate += (m - mate) * k; mueve = true; } else mate = m;
    for (let i = 2; i < 24; i += 3) {
      if (soplete[i] > 0.004) mueve = true;
      soplete[i] *= Math.exp(-dt * 1.25);
    }
    if (forjaInicio >= 0) {
      const p = Math.min(1, (ahora - forjaInicio) / forjaDura);
      // Sube rápido al rojo y se enfría despacio.
      calor = 0.95 * (p < 0.16 ? 1 - Math.pow(1 - p / 0.16, 2) : Math.pow(1 - (p - 0.16) / 0.84, 1.3));
      mueve = true;
      if (p === 1) forjaInicio = -1;
    }
    dibujar((ahora - t0) / 1000);
    if (mueve && visible && !document.hidden) pedir();
  };
  const pedir = () => {
    if (!raf && visible) raf = requestAnimationFrame(cuadro);
  };

  // ------------------------------------------------------------------ puntero --
  const zona = lienzo.closest<HTMLElement>('[data-anillo-zona]') ?? lienzo;
  zona.addEventListener('pointermove', (e) => {
    const r = lienzo.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 2 - 1;
    const y = 1 - ((e.clientY - r.top) / r.height) * 2;
    luzDestino[0] = Math.max(-1.2, Math.min(1.2, x));
    luzDestino[1] = Math.max(-1.2, Math.min(1.2, y));
    if (o.nube && e.pointerType === 'mouse') {
      if (puntaDestino[0] > 5) punta.splice(0, 2, x, y);
      puntaDestino.splice(0, 2, x, y);
    }
    if (o.soplete && e.pointerType === 'mouse' && !reducido.matches && Math.abs(x) < 1 && Math.abs(y) < 1 && e.timeStamp - ultimoSoplete > 55) {
      ultimoSoplete = e.timeStamp;
      soplete.set([x, y, 0.62], turno * 3);
      turno = (turno + 1) % 8;
    }
    pedir();
  }, { passive: true });

  if (o.arrastrable) {
    let px = 0, py = 0, pt = 0;
    if (!tactil.matches) lienzo.style.touchAction = 'pan-y';
    lienzo.style.cursor = tactil.matches || libre() < 0.9 ? 'default' : 'grab';
    lienzo.addEventListener('pointerdown', (e) => {
      if (e.button || tactil.matches || e.pointerType === 'touch' || libre() < 0.9) return;
      agarrado = true;
      [px, py, pt] = [e.clientX, e.clientY, e.timeStamp];
      impulso[0] = impulso[1] = 0;
      lienzo.setPointerCapture(e.pointerId);
      lienzo.style.cursor = 'grabbing';
    });
    lienzo.addEventListener('pointermove', (e) => {
      if (!agarrado) return;
      const k = 5.2 / Math.max(280, lienzo.clientWidth);
      const dx = (e.clientX - px) * k, dy = (e.clientY - py) * k;
      const dt = Math.max(0.008, (e.timeStamp - pt) / 1000);
      destino[0] += dx;
      destino[1] = Math.max(-1.5, Math.min(1.3, destino[1] + dy));
      impulso[0] = impulso[0] * 0.5 + (dx / dt) * 0.5;
      [px, py, pt] = [e.clientX, e.clientY, e.timeStamp];
      pedir();
    });
    const soltar = () => {
      if (!agarrado) return;
      agarrado = false;
      lienzo.style.cursor = 'grab';
      if (reducido.matches) impulso[0] = 0;
      pedir();
    };
    lienzo.addEventListener('pointerup', soltar);
    lienzo.addEventListener('pointercancel', soltar);
    lienzo.addEventListener('keydown', (e) => {
      const d = { ArrowLeft: [-0.25, 0], ArrowRight: [0.25, 0], ArrowUp: [0, -0.2], ArrowDown: [0, 0.2] }[e.key];
      if (!d || tactil.matches || libre() < 0.9) return;
      e.preventDefault();
      destino[0] += d[0];
      destino[1] = Math.max(-1.5, Math.min(1.3, destino[1] + d[1]));
      pedir();
    });
  }

  // ------------------------------------------------------------------- arranque --
  preparar();
  new ResizeObserver(medir).observe(lienzo);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    antes = performance.now();
    pedir();
  }).observe(lienzo);
  document.addEventListener('visibilitychange', pedir);
  lienzo.addEventListener('webglcontextlost', (e) => e.preventDefault());
  lienzo.addEventListener('webglcontextrestored', () => {
    preparar();
    vao = null;
    void cargarForma();
  });
  const listo = cargarForma();

  return {
    listo,
    frente: () => {
      const vuelta = Math.PI * 2;
      destino[0] = Math.round(destino[0] / vuelta) * vuelta; // por el camino más corto
      destino[1] = 0;
      impulso[0] = impulso[1] = 0;
      pedir();
    },
    foto: () => {
      dibujar((performance.now() - t0) / 1000);
      const c = document.createElement('canvas');
      c.width = c.height = 1200;
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = '#1d0605';
      ctx.fillRect(0, 0, 1200, 1200);
      const k = 1200 / Math.min(lienzo.width, lienzo.height);
      ctx.drawImage(lienzo, 600 - (lienzo.width * k) / 2, 600 - (lienzo.height * k) / 2, lienzo.width * k, lienzo.height * k);
      return new Promise((ok) => c.toBlob(ok, 'image/png'));
    },
    ajustar: (n) => {
      Object.assign(o, n);
      if (n.simbolo || n.forma) grabar();
      if (n.forma && n.forma !== formaPuesta) void cargarForma();
      pedir();
    },
    estado: (a, b, m) => {
      if (a === desde && b === hasta && m === mezcla) return;
      [desde, hasta, mezcla] = [a, b, m];
      if (o.arrastrable && !agarrado) lienzo.style.cursor = tactil.matches || libre() < 0.9 ? 'default' : 'grab';
      pedir();
    },
    nube: (d, p) => {
      if (d === disperso && p === palabra) return;
      [disperso, palabra] = [d, p];
      pedir();
    },
    precargar: (formas) => {
      void listo.then(async () => {
        for (const f of formas) await pedirMalla(f, celda);
      });
    },
    escribir: (l) => {
      lineas = l;
      repartirPalabra();
      pedir();
    },
    girar: (x, y) => {
      extra = [x, y];
      pedir();
    },
    forjar: (segundos = 3.4) => {
      if (reducido.matches) return;
      forjaInicio = performance.now();
      forjaDura = segundos * 1000;
      calor = 0;
      pedir();
    },
  };
};
