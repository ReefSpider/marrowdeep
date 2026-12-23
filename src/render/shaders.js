'use strict';
/* ===== shaders: how the picture is lit and finished =====
   1. SHD.solid   draws 3D things into two buffers: what colour they are, and which way they face.
   2. SHD.light   lights that picture, lays the painted 2D layer (heroes, foes, chests, blood) over it at the play
                  plane, draws the sky and the water, and inks the outlines.
   3. SHD.down/up spread the glow.
   4. SHD.final   grades the colours for the region, adds hurt/slow/fade effects, and scales to the screen.
   Coordinates in SHD.light are the game's own: x right, y down, z toward you, one unit per game pixel. */
const LMAX = 32;
const SHD = {};
SHD.quad = `precision highp float; in vec3 position; in vec2 uv; out vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;

SHD.solidV = `precision highp float;
in vec3 position; in vec3 normal; in vec4 color; in vec4 aux;
uniform mat4 modelMatrix, viewMatrix, projectionMatrix; uniform float uTime, uWind; uniform vec3 uHero; /* x, y, how hard he pushes */ uniform vec4 uBurn[4]; /* wheat that has burned: from x, to x, its ground, how far gone */
out vec3 vP, vN; out vec4 vC; flat out vec3 vA;
void main(){
  vec4 w=modelMatrix*vec4(position,1.);
  if(aux.z>0.){ float s=sin(uTime*1.3+w.x*.021+w.z*.013)+.5*sin(uTime*2.9+w.x*.07); w.x+=aux.z*(s*.55+uWind)*2.4; w.y-=abs(aux.z*uWind)*.5; if(uHero.z>0.&&abs(w.z)<26.){ float hx=w.x-uHero.x, hk=exp(-hx*hx/260.)*smoothstep(46.,30.,abs(w.y-uHero.y-14.)); w.x+=(hx<0.?-1.:1.)*hk*aux.z*7.*uHero.z+sin(uTime*21.+w.x)*hk*aux.z*1.4*uHero.z; w.y-=hk*aux.z*2.6*uHero.z; } }
  vec4 col=color; if(aux.z>.3) for(int i=0;i<4;i++){ vec4 b=uBurn[i]; if(b.w>0.&&abs(w.y-b.z-20.)<44.){ float k=smoothstep(b.x-10.,b.x+16.,w.x)*smoothstep(b.y+10.,b.y-16.,w.x)*b.w; w.y=mix(w.y,b.z+2.5+aux.z*2.,k); col.rgb=mix(col.rgb,vec3(.05,.035,.03),k); } }
  vP=w.xyz; vN=mat3(modelMatrix)*normal; vC=col; vA=vec3(aux.x,aux.y,aux.w);
  gl_Position=projectionMatrix*viewMatrix*w; }`;
SHD.solidF = `precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DArray;
in vec3 vP, vN; in vec4 vC; flat in vec3 vA; uniform float uTime;
layout(location=0) out vec4 oA; layout(location=1) out vec4 oN;
uniform sampler2DArray tMat; uniform sampler2D tNoise; uniform vec4 uTint; uniform float uCut; uniform vec3 cameraPosition;
float dith(vec2 p){ ivec2 q=ivec2(p)&3; int b[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5); return (float(b[q.x+q.y*4])+.5)/16.; }
void main(){
  if(vA.x>13.5){ /* fire (14) and smoke (15): the normal carries where on the sheet we are */
    float sd=vN.z*3.7, bz=dith(gl_FragCoord.xy); vec2 q=vec2(vN.x,clamp(vN.y*.5+.5,0.,1.)); q=floor(q*vA.y*vec2(.5,1.)+.5)/(vA.y*vec2(.5,1.));
    if(vA.x<14.5){ float t=uTime*.62+sd*5.; float x=q.x+(texture(tNoise,vec2(q.y*.16-t*.42,sd)).r-.5)*1.5*q.y;
      float n1=texture(tNoise,vec2(x*.17+sd,q.y*.16-t*.5)).r, n2=texture(tNoise,vec2(x*.34-sd,q.y*.34-t*1.05)).g; float env=1.-pow(abs(x)/(.06+.92*pow(max(0.,1.-q.y),.62)),2.);
      float h=env*.86-q.y*(.62-.3*n2)+(n1-.5)*2.1*(.3+q.y)+(n2-.5)*1.5-.02; h*=smoothstep(-.01,.05,q.y); if(h<.05||env<0.) discard;
      vec3 c=h>.92?vec3(1.,.93,.66):h>.64?vec3(1.,.74,.3):h>.38?vec3(.98,.47,.13):h>.18?vec3(.8,.22,.07):vec3(.42,.08,.05); oA=vec4(c*vC.rgb,h>.38?1.:h>.18?.72:.4); oN=vec4(.5,.5,1.,.5); return; }
    float t=uTime*.055+sd*5.; float x=q.x+(texture(tNoise,vec2(q.y*.2-t*.7,sd)).r-.5)*1.3*q.y; vec2 p=vec2(x*.24+sd,q.y*.5-t);
    float a=texture(tNoise,p).r, b2=texture(tNoise,p*2.1+vec2(.3,-t)).g, up=texture(tNoise,p+vec2(.012,-.035)).r; float wd=mix(.3,1.,pow(q.y,.6));
    float d=smoothstep(1.05,.15,abs(x)/wd)*1.2*smoothstep(0.,.07,q.y)*smoothstep(1.,.3,q.y)+(a-.5)*2.3+(b2-.5)*.9-.5; d*=vC.a; if(d<bz*.12) discard;
    float lit=clamp(.5+(a-up)*7.+(b2-.5)*.6,0.,1.); vec3 c=vC.rgb*(lit>.68?1.5:lit>.46?1.12:.78); c+=vec3(.9,.32,.08)*pow(1.-q.y,5.)*.55; oA=vec4(c,0.); oN=vec4(.5,.5,1.,.5); return; }
  vec3 n=normalize(vN); if(dot(n,cameraPosition-vP)<0.) n=-n; vec3 a=abs(n); vec2 uv; vec3 T,B; /* thin things show both sides */
  if(a.z>=a.x&&a.z>=a.y){ uv=vec2(vP.x,-vP.y); T=vec3(1.,0.,0.); B=vec3(0.,-1.,0.); }
  else if(a.y>=a.x){ uv=vP.xz; T=vec3(1.,0.,0.); B=vec3(0.,0.,1.); }
  else { uv=vec2(vP.z,-vP.y); T=vec3(0.,0.,1.); B=vec3(0.,-1.,0.); }
  vec4 m=texture(tMat,vec3(uv*vA.y/128.,vA.x+.01));
  vec2 s=(m.rg*2.-1.);
  n=normalize(n+T*s.x*1.15+B*s.y*1.15);
  oA=vec4(clamp(vC.rgb*uTint.rgb*(m.b*2.),0.,1.),vC.a);
  oN=vec4(n*.5+.5,1.); oN.w=clamp(m.a,0.,.98)*.5+.5*fract(vA.z); }`;

SHD.light = `precision highp float; precision highp int; precision highp sampler2D;
in vec2 vUv; layout(location=0) out vec4 oCol; layout(location=1) out vec4 oGlow;
uniform sampler2D gA,gN,gD,tBase,tEmis,tBack,tSdf,tNoise;
uniform vec2 uRes,uLvl,uNF; uniform vec4 uView; uniform vec3 uEye; uniform float uTime,uBackOn,uDepth,uIndoor,uShadow,uInkK,uFlash,uLiq,uDim;
uniform int uN; uniform vec4 uL[${LMAX}]; uniform vec4 uC[${LMAX}];
uniform vec3 uAmb,uAmbS,uKeyDir,uKeyCol,uRim,uFogCol,uFogHot,uDeep,uMist,uWater,uFoam; uniform vec4 uFog; /* start, density, mist, glow */ uniform vec4 uBank; /* a bank of fog lying in the low ground: its top, how deep it fades, how thick */ uniform float uStorm;
uniform vec3 uSky[4]; uniform vec4 uCloud; uniform vec3 uCloudLo,uCloudHi; uniform vec4 uMoon; uniform vec3 uMoonCol; uniform vec4 uWound; uniform float uStars,uHorizon,uBands;
float bayer(vec2 p){ ivec2 q=ivec2(p)&3; int i=q.x+q.y*4; int b[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5); return (float(b[i])+.5)/16.; }
float lin(float d){ return uNF.x*uNF.y/(uNF.y-d*(uNF.y-uNF.x)); }
vec4 sdt(vec2 p){ vec2 u=p/uLvl; vec2 c=clamp(u,0.,1.); vec4 t=texture(tSdf,c); if(u.x<0.||u.x>1.) t.r=0.; return t; }
float sd(vec2 p){ return (sdt(p).r*2.-1.)*64.; }
/* how much of a light reaches a spot: walk toward it through the level and see how close the stone comes */
float shade(vec3 P,vec3 L){ vec2 d=L.xy-P.xy; float len=length(d); if(len<4.) return 1.; d/=len;
  float slab=P.z<0.?clamp(-P.z/(L.z-P.z),0.,1.):1.; float end=len*slab, t=3., r=1.;
  for(int i=0;i<12;i++){ if(t>end) break; float h=sd(P.xy+d*t); r=min(r,(h+2.)*5./t+.12); if(r<.02) return 0.; t+=clamp(h,3.5,22.); }
  return smoothstep(0.,1.,clamp(r,0.,1.)); }
vec3 lamps(vec3 P,vec3 N,float flat_){ vec3 s=vec3(0.);
  for(int i=0;i<${LMAX};i++){ if(i>=uN) break; vec4 L=uL[i]; vec3 v=vec3(L.xy,15.)-P; float d=length(v*vec3(1.,1.,.7)); if(d>=L.z) continue;
    float a=1.-d/L.z; a*=a; float nl=mix(max(0.,dot(N,normalize(v+vec3(0.,0.,8.)))*.86+.14),1.,flat_);
    if(nl*a*L.w<.004) continue; float sh=uC[i].w>.5&&uShadow>.5?shade(P,vec3(L.xy,15.)):1.; s+=uC[i].rgb*(a*L.w*nl*sh); }
  return s; }
vec3 cel(vec3 l,float dz){ float v=max(l.r,max(l.g,l.b)); float q=floor(v*uBands+dz*.9)/uBands; return l*mix(1.,q/max(v,1e-3),.42); }
vec3 sky(vec2 uv,vec2 ip,float dz){
  float y=clamp(uv.y/uHorizon,0.,1.); vec3 c=y<.42?mix(uSky[0],uSky[1],y/.42):y<.76?mix(uSky[1],uSky[2],(y-.42)/.34):mix(uSky[2],uSky[3],(y-.76)/.24);
  vec2 q=vec2(uv.x*uRes.x/uRes.y,uv.y);
  float px=uEye.x*.00003;
  if(uStars>0.){ vec2 g=floor(ip/3.+vec2(floor(uEye.x*.02),0.)); float s=texture(tNoise,(g+.5)/256.).a; float t=fract(s*91.7+uTime*.13); c+=vec3(.85,.88,1.)*step(.9965,s)*uStars*(1.-smoothstep(.2,.62,y))*(.5+.5*sin(t*6.28)); }
  if(uMoon.z>0.){ vec2 m=q-vec2(uMoon.x*uRes.x/uRes.y-px*2.,uMoon.y); float r=length(m); float k=texture(tNoise,m*.9+.3).g; c+=uMoonCol*(exp(-r/uMoon.z*.9)*.34*uMoon.w); c=mix(c,uMoonCol*(.82+.4*k-.18*step(.58,k)),step(r,uMoon.z)); }
  c=mix(c,uFogCol*.8,smoothstep(.02,.4,uv.y-uHorizon)*.9); /* below the horizon the glow dies away into the haze */
  float a=0.;
  if(uCloud.x>0.){ float hh=max(.02,uHorizon-uv.y)+.09; vec2 cu=vec2((q.x-.89)*.075/hh+px*9.+uTime*uCloud.y,.085/hh+uTime*uCloud.y*.25); float n=texture(tNoise,cu).r*.64+texture(tNoise,cu*2.6+vec2(uTime*uCloud.y*1.4,.3)).g*.36; vec2 cv=cu+vec2(.006,-.016)*(.5+.1/hh); float hi=texture(tNoise,cv).r*.64+texture(tNoise,cv*2.6+vec2(uTime*uCloud.y*1.4,.3)).g*.36;
    a=smoothstep(uCloud.z,uCloud.z+.17,n+uCloud.w*(y-.5)); float lit=clamp((n-hi)*9.+.34,0.,1.); vec3 cc=mix(uCloudLo,uCloudHi,floor(lit*5.+dz)/5.); c=mix(c,cc,a*uCloud.x*smoothstep(1.02,.8,y)); }
  if(uWound.z>0.){ vec2 w=q-vec2(uWound.x*uRes.x/uRes.y-px*2.4,uWound.y); w.y+=sin(w.x*26.+uTime*.7)*.0035; float ww=uWound.z, hh=uWound.w*(1.+.06*sin(uTime*.9)); float e=abs(w.y)/max(1e-4,hh*pow(max(0.,1.-pow(abs(w.x)/ww,1.6)),.85)+.0001); float inside=step(abs(w.x),ww)*step(e,1.);
    float rr=length(w*vec2(1./ww,1./(hh*5.5))); c+=vec3(.95,.07,.05)*exp(-rr*rr*1.7)*.62+vec3(.5,.02,.03)*exp(-rr*.95)*.32;
    float iris=length(w/vec2(ww*.17,hh*.95)); vec3 wc=mix(vec3(1.,.26,.12),vec3(.62,.03,.05),smoothstep(.15,1.,e)); wc=mix(wc,vec3(1.,.55,.3),smoothstep(1.35,.7,iris)*.75); wc=mix(wc,vec3(.05,0.,.01),smoothstep(.62,.5,length(w/vec2(ww*.055,hh*.9)))); 
    float vein=texture(tNoise,vec2(w.x*3.,w.y*.8+uTime*.004)).g; wc*=.74+.6*vein; c=mix(c,wc*1.35,inside); }
  c+=vec3(.62,.6,.8)*uFlash*(.35+.65*a);
  return floor(c*30.+dz)/30.; }
void main(){
  vec2 ip=gl_FragCoord.xy; vec2 w0=uView.xy+vec2(ip.x,uRes.y-ip.y)*uView.zw; float dz=bayer(ip);
  /* water at the play plane bends what is behind it, and mirrors what is above it near the surface */
  float wat=0., dep=0.; vec4 lq=vec4(0.);
  if(uLiq>0.){ lq=sdt(w0); if(lq.g>.5){ dep=lq.a*64.; wat=1.; float rip=sin(w0.x*.16+uTime*2.1)*1.1+sin(w0.x*.43-uTime*3.3)*.7; float mir=smoothstep(15.,1.,dep)*.72;
      if(dz<mir) ip+=vec2(rip*1.6,(dep*2.+2.)/uView.w); else ip+=vec2(sin(w0.y*.5+uTime*2.6)*1.5,0.); ip=clamp(ip,vec2(.5),uRes-.5); } }
  ivec2 q=ivec2(ip); vec2 uv=ip/uRes; vec2 w=uView.xy+vec2(ip.x,uRes.y-ip.y)*uView.zw;
  float d=texelFetch(gD,q,0).r; bool isSky=d>=.99999; float zv=lin(d); vec3 P=uEye+(vec3(w,0.)-uEye)*(zv/uEye.z);
  vec3 col, glow=vec3(0.); vec4 back=uBackOn>.5?texelFetch(tBack,q,0):vec4(0.);
  vec3 S=sky(vec2(uv.x,1.-uv.y),ip,dz);
  if(isSky) col=S;
  else { vec4 A=texelFetch(gA,q,0), Nn=texelFetch(gN,q,0); vec3 N=normalize(Nn.xyz*2.-1.); N.y=-N.y; float cav=fract(Nn.w*2.)*.999; float far_=max(0.,-P.z-uDepth-6.);
    float s=sd(P.xy), ao=1., deep=0.;
    if(far_<=0.){ if(P.z<-2.){ ao=mix(.34,1.,smoothstep(-3.,26.,s)); ao*=mix(1.,.62,smoothstep(0.,uDepth,-P.z)); } else if(P.z<5.) deep=smoothstep(7.,54.,-s+(texture(tNoise,P.xy/210.).r-.5)*28.); }
    vec3 sk=mix(uAmb*.62,uAmb*1.28,N.y<0.?-N.y*.5+.5:.5-N.y*.5);
    vec3 l=sk*ao*(.45+.55*cav)*(far_<=0.?1.55:1.)+uKeyCol*max(0.,dot(N,uKeyDir))*(far_<=0.?mix(1.,.55,uIndoor)*mix(.3,1.,ao):1.);
    if(far_<=0.) l+=lamps(P,N,0.)*(.5+.5*cav); else { l*=uDim; l+=lamps(vec3(P.xy,-uDepth),vec3(0.,0.,1.),.7)*.2*exp(-far_/120.); }
    if(uLiq>1.){ float ld=(sdt(P.xy).b*2.-1.)*64.; l+=vec3(1.,.36,.1)*exp(min(0.,ld)/24.)*1.15*(.6+.4*max(0.,N.y+.4)); }
    l=mix(l,.8+.42*(1.-exp(-(l-.8)/.42)),step(.8,l)); l=cel(l,dz); col=A.rgb*l; col=mix(col,uDeep,deep*.94);
    glow=A.rgb*A.a*A.a*.9; col=mix(col,A.rgb*1.3,clamp(A.a*1.35,0.,1.));
    /* air: colour washes in with distance, thicker near the ground */
    float f=1.-exp(-max(0.,far_-uFog.x)*uFog.y); float mist=texture(tNoise,vec2(P.x*.00045+uTime*.006,P.y*.0016)).r; vec3 fc=mix(uFogCol,uFogHot,clamp(uFog.w*(uv.y<.5?1.-uv.y*2.:0.),0.,1.));
    col=mix(col,fc,clamp(f*(.86+.28*mist),0.,.97)*(1.-A.a*.75)); glow*=1.-f*.7;
    /* ink: lines where depth or facing breaks */
    float k=uInkK*exp(-far_/520.); if(k>.02){ float zr=lin(texelFetch(gD,q+ivec2(1,0),0).r),zl=lin(texelFetch(gD,q-ivec2(1,0),0).r),zu=lin(texelFetch(gD,q+ivec2(0,1),0).r),zd=lin(texelFetch(gD,q-ivec2(0,1),0).r);
      float e=max(abs(zr+zl-2.*zv),abs(zu+zd-2.*zv)); float th=2.6+far_*.02; float near_=step(min(min(zr,zl),min(zu,zd))+th*.6,zv);
      float line=smoothstep(th,th*2.6,e)*near_; col=mix(col,uDeep*.55,line*k); }
  }
  if(back.a>0.&&(isSky||P.z<-uDepth-24.)) col=mix(col,back.rgb/max(back.a,.004)*(uAmbS*1.25+.05),back.a);
  /* light hanging in the air round every flame */
  if(isSky||P.z<-uDepth*.5){ vec3 h=vec3(0.); for(int i=0;i<${LMAX};i++){ if(i>=uN) break; vec4 L=uL[i]; float r=distance(w,L.xy)/L.z; if(r<1.){ float a=1.-r; h+=uC[i].rgb*(a*a*a*L.w); } } float n=texture(tNoise,w/300.+vec2(uTime*.01,-uTime*.02)).g; col+=h*(.09+.12*n); }
  col=mix(col,uMist,uFog.z*smoothstep(.42,0.,uv.y)*(.3+.9*texture(tNoise,vec2(w.x*.0016-uTime*.012,w.y*.004)).r)*(isSky||P.z<-uDepth?1.:.12));
  /* the painted layer: heroes, foes, chests, blood. Lit where it stands. */
  vec4 b=texelFetch(tBase,q,0);
  if(b.a>0.&&(isSky||P.z<7.)){ vec3 sp=vec3(w,4.); vec3 l=uAmbS+uKeyCol*.3+lamps(sp,vec3(0.,0.,1.),.55); if(uLiq>1.){ float ld=(sdt(w).b*2.-1.)*64.; l+=vec3(1.,.36,.1)*exp(min(0.,ld)/22.)*.9; }
    float ins=sd(w); l*=mix(.5,1.,smoothstep(-14.,-1.,ins)); l=min(l,vec3(.92)+l*.16); l=cel(l,dz); vec3 bc=b.rgb*l; col=col*(1.-b.a)+bc; glow*=1.-b.a; }
  if(wat>0.){ float n=texture(tNoise,vec2(w0.x/170.+uTime*.012,w0.y/60.-uTime*.02)).g; float dp=clamp(dep/40.,0.,1.); vec3 tc=mix(col*(uWater*1.2+.42),uWater*.3,.2+.62*dp); tc+=uFoam*.10*step(.62,n)*(1.-dp);
    float crest=sin(w0.x*.16+uTime*2.1)*.7+sin(w0.x*.43-uTime*3.3)*.5; float line=step(dep,.9+crest*.45); tc=mix(tc,uFoam*(uAmbS*.9+lamps(vec3(w0,4.),vec3(0.,-.5,.8),.4)*.8),line*.7); col=tc; glow*=.4; }
  if(uLiq>1.&&lq.b>.5){ float ld=lq.a*64.; vec2 lu=vec2(w0.x/120.+uTime*.012,w0.y/70.+uTime*.007); float n=texture(tNoise,lu).r, n2=texture(tNoise,lu*2.3-uTime*.01).g; float cr=smoothstep(.46,.6,n*.6+n2*.4+ld*.002); vec3 hot=mix(vec3(1.,.78,.3),vec3(.95,.25,.05),clamp(ld/26.,0.,1.)); vec3 lv=mix(hot,vec3(.13,.03,.02),cr*(.55+.45*clamp(ld/10.,0.,1.))); float top=step(ld,2.); lv=mix(lv,vec3(1.,.9,.55),top); col=lv; glow=lv*(1.-cr*.8)*.7; }
  if(uBank.z>0.){ float wv=texture(tNoise,vec2(w.x*.0021+uTime*.011,uTime*.004)).r-.5; float k=smoothstep(uBank.x-14.+wv*46.,uBank.x+uBank.y+wv*30.,w0.y); float bl=texture(tNoise,vec2(w.x*.004-uTime*.013,w.y*.009)).g; col=mix(col,uMist*(.86+.3*bl),k*uBank.z*(.72+.45*bl)); }
  if(uStorm>0.){ float n=texture(tNoise,vec2(w.x*.0013-uTime*.32,w.y*.0044)).r*.6+texture(tNoise,vec2(w.x*.0032-uTime*.7,w.y*.011)).g*.4; col=mix(col,uFogHot*(.72+.5*n),uStorm*clamp(.24+n*.62,0.,.86)); }
  vec4 em=texelFetch(tEmis,ivec2(gl_FragCoord.xy),0); if(isSky||P.z<20.){ col=col*(1.-em.a*.35)+em.rgb; glow+=em.rgb; }
  glow+=max(vec3(0.),min(col,2.)-1.15)*.45;
  oCol=vec4(max(col,0.),1.); oGlow=vec4(max(glow,0.),1.); }`;

SHD.down = `precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D t; uniform vec2 px;
void main(){ vec3 c=texture(t,vUv).rgb*4.; for(int i=0;i<4;i++){ vec2 s=vec2((i&1)==0?-1.:1.,(i&2)==0?-1.:1.); c+=texture(t,vUv+s*px).rgb; } o=vec4(c/8.,1.); }`;
SHD.up = `precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D t; uniform vec2 px;
void main(){ vec3 c=vec3(0.); c+=texture(t,vUv+vec2(-2.,0.)*px).rgb+texture(t,vUv+vec2(2.,0.)*px).rgb+texture(t,vUv+vec2(0.,2.)*px).rgb+texture(t,vUv+vec2(0.,-2.)*px).rgb;
  c+=2.*(texture(t,vUv+px).rgb+texture(t,vUv-px).rgb+texture(t,vUv+vec2(px.x,-px.y)).rgb+texture(t,vUv+vec2(-px.x,px.y)).rgb); o=vec4(c/12.,1.); }`;

SHD.final = `precision highp float; precision highp int; in vec2 vUv; out vec4 o;
uniform sampler2D tCol,tB0,tB1,tB2,tNoise; uniform vec2 uRes,uOut; uniform float uTime,uImpact,uHurt,uLow,uFade,uSlow,uRed,uWhite,uAlt,uBloom;
uniform vec3 uLift,uGain; uniform vec4 uGrade; /* exposure, contrast, saturation, vignette */ uniform vec3 uVig; uniform vec4 uInk; /* on, pixel, threshold, red */
float hash(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
float bayer(vec2 p){ ivec2 q=ivec2(p)&3; int i=q.x+q.y*4; int b[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5); return (float(b[i])+.5)/16.; }
vec2 snap(vec2 u,vec2 res){ vec2 p=u*res, c=fract(p)-.5, s=max(vec2(1.),uOut/res), k=.5-.5/s; return (floor(p)+(c-clamp(c,-k,k))*s+.5)/res; }
void main(){ vec2 c=vUv-.5; float d=dot(c,c); vec2 uv=snap(vUv,uRes);
  vec3 col=texture(tCol,uv).rgb; vec2 lr=floor(vUv*uRes)/uRes+.5/uRes;
  vec3 bl=texture(tB0,lr).rgb*.55+texture(tB1,lr).rgb*.6+texture(tB2,lr).rgb*.75; col+=bl*uBloom;
  col*=uGrade.x; float l=dot(col,vec3(.299,.587,.114));
  if(uInk.x>0.){ /* the story panels' look: bone, ink, dots between, and one red */
    vec2 pr=uRes/uInk.y; vec2 g=(floor(vUv*pr)+.5)/pr; vec3 k=texture(tCol,g).rgb+bl*uBloom; k*=uGrade.x; float v=dot(k,vec3(.32,.5,.18)); float red=smoothstep(.1,.2,k.r-max(k.g,k.b)*1.35)*uInk.w; float bz=bayer(vUv*pr);
    float e=step(uInk.z*(.62+bz*.76),v); vec3 bone=vec3(.925,.9,.845), ink=vec3(.047,.035,.035); vec3 ik=mix(ink,bone,e); vec3 rd=mix(vec3(.22,.02,.03),mix(vec3(.62,.06,.08),vec3(.86,.14,.13),step(.55,v+bz*.2-.1)),step(.12,k.r)); ik=mix(ik,rd,step(.5,red)); col=mix(col,ik,uInk.x); }
  else { col=mix(vec3(l),col,uGrade.z-uLow*.5); col=(col-.42)*uGrade.y+.42; col=col*uGain+uLift*(1.-clamp(l*1.6,0.,1.)); col=max(col,0.); col=mix(col,.7+.32*(1.-exp(-(col-.7)/.32)),step(.7,col)); }
  l=dot(col,vec3(.299,.587,.114));
  col=mix(col,vec3(l)*vec3(.8,.95,1.2),uSlow*.6); col=mix(col,col*vec3(1.4,.5,.45)+vec3(.04,0.,0.),uRed*.5);
  col=mix(col,vec3(l)*vec3(.8,.93,1.16),uAlt*.38);
  col=mix(col,vec3(.45,.02,.02),clamp(uHurt*(d*3.2+.06),0.,.8)); col=mix(col,vec3(.3,0.,0.),clamp(uLow*d*2.2*(.6+.4*sin(uTime*7.)),0.,.6));
  float vg=smoothstep(.12,.62,d*uGrade.w*1.35); col=mix(col,uVig,vg*.86);
  col+=(hash(floor(vUv*uRes)+fract(uTime*7.)*91.)-.5)*.018;
  if(uImpact>0.) col=mix(col,vec3(step(.3,l))*vec3(.95,.92,.86),uImpact);
  col=mix(col,vec3(1.,.97,.92),uWhite); o=vec4(clamp(col,0.,1.)*uFade,1.); }`;
