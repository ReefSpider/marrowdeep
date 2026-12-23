'use strict';
/* ===== ink: how a cutscene is printed =====
   The set is real 3D (render/geo.js), the people are flat cut-outs from the story panels standing in it. Both are drawn
   into the same buffers as a level, then SHD.ink turns the lot into the book's three inks on one grid of pixels:
   bone where light falls, ink where it doesn't, a checkerboard between, red for blood, fire and the sky.
     SHD.cutV/F    a cut-out: red channel = bone, green = red ink, blue = halftone, alpha = the figure (tools/cutouts)
     SHD.partV/F   ash, embers, snow, rain: worked out from the clock alone, nothing to keep track of
     SHD.ink       light, one hard shadow, distance, outlines, then the three inks
     SHD.cineOut   glow, grain, the bars, and dissolves from shot to shot */
SHD.cutV = `precision highp float;
in vec3 position; in vec2 uv; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; uniform float uTime; uniform vec4 uMove; uniform vec2 uSize; out vec2 vU;
void main(){ vU=uv; vec3 p=position; float t=floor(uTime*12.)/12.; float up=uv.y, side=smoothstep(.1,.5,abs(uv.x-.5));
  p.y+=uMove.x*sin(t*1.9+uMove.w)*smoothstep(.2,.7,up)*uSize.y;                       /* breath */
  p.x+=uMove.y*(sin(t*1.7+uMove.w+(1.-up)*3.)+.4*sin(t*3.9+uMove.w*2.+up*5.))*side*(1.-up*.7)*uSize.x;   /* cloth at the edges */
  p.x+=uMove.z*up*up*sin(t*.9+uMove.w)*uSize.y;                                        /* weight shifting */
  gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(p,1.); }`;
SHD.cutF = `precision highp float;
in vec2 vU; layout(location=0) out vec4 oA; layout(location=1) out vec4 oN; uniform sampler2D tCut; uniform float uLit,uGone; uniform vec4 uClip; uniform vec2 uEdge; /* one step of the ink outline, for figures drawn live */
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){ vec4 c=texture(tCut,vU);
  if(c.a<.5&&uEdge.x>0.){ float a=max(max(texture(tCut,vU+vec2(uEdge.x,0.)).a,texture(tCut,vU-vec2(uEdge.x,0.)).a),max(texture(tCut,vU+vec2(0.,uEdge.y)).a,texture(tCut,vU-vec2(0.,uEdge.y)).a)); vec2 e=uEdge*.7; a=max(a,max(max(texture(tCut,vU+e).a,texture(tCut,vU-e).a),max(texture(tCut,vU+vec2(e.x,-e.y)).a,texture(tCut,vU+vec2(-e.x,e.y)).a))); if(a>.5) c=vec4(0.,0.,0.,1.); }
  if(c.a<.5||vU.x<uClip.x||vU.x>uClip.z||vU.y<uClip.y||vU.y>uClip.w) discard; if(uGone>0.&&h(floor(vU*vec2(90.,120.)))<uGone) discard;
  oA=vec4(c.rgb,clamp(uLit,0.,1.)); oN=vec4(uEdge.x>0.?1.:.5,.5,1.,1.); }`;

SHD.partV = `precision highp float;
in vec4 seed; uniform mat4 viewMatrix, projectionMatrix; uniform float uTime,uPx; uniform vec3 uBox0,uBox1; uniform vec3 uVel; uniform vec4 uWob; /* amount, speed, spread of speeds, size */
out float vK;
void main(){ vec3 sz=uBox1-uBox0; float sp=1.+(seed.w-.5)*uWob.z; vec3 p=seed.xyz+uVel*uTime*sp/sz; vec3 q=fract(p); vec3 w=uBox0+q*sz;
  w.x+=sin(uTime*uWob.y*(.6+seed.w)+seed.x*40.)*uWob.x; w.z+=cos(uTime*uWob.y*(.5+seed.y)+seed.z*40.)*uWob.x*.6;
  vK=seed.w; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); gl_PointSize=clamp(uWob.w*uPx/gl_Position.w,1.6,14.)*(.6+.8*seed.y); }`;
SHD.partF = `precision highp float;
in float vK; layout(location=0) out vec4 oA; layout(location=1) out vec4 oN; uniform vec4 uKind; uniform float uTime; /* bone, red, blink, shape */
void main(){ if(uKind.z>0.&&fract(uTime*uKind.z+vK*17.)>.6) discard; vec2 p=gl_PointCoord-.5; if(uKind.w>.5&&abs(p.x)+abs(p.y)>.5) discard;
  oA=vec4(uKind.x,uKind.y,0.,1.); oN=vec4(.5,.5,1.,1.); }`;
/* rain and speed lines: the same idea, drawn as short streaks */
SHD.streakV = `precision highp float;
in vec4 seed; in float end; uniform mat4 viewMatrix, projectionMatrix; uniform float uTime,uPx; uniform vec3 uBox0,uBox1,uVel; uniform vec4 uWob; out float vK;
void main(){ vec3 sz=uBox1-uBox0; float sp=1.+(seed.w-.5)*uWob.z; vec3 q=fract(seed.xyz+uVel*uTime*sp/sz); vec3 w=uBox0+q*sz+normalize(uVel)*uWob.w*end*(.6+.8*seed.y); vK=seed.w; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`;

const INK_LAMPS = 8;
SHD.ink = `precision highp float; precision highp int; precision highp sampler2D;
in vec2 vUv; layout(location=0) out vec4 oCol; layout(location=1) out vec4 oGlow;
uniform sampler2D gA,gN,gD,tNoise,tSh; uniform vec2 uNF; uniform mat4 uInv,uShM; uniform vec3 uCam; uniform float uTime,uShOn,uFine;
uniform vec4 uKeyP; /* where the main light is (w=1) or comes from (w=0) */ uniform vec4 uKey; /* strength, reach, softness, flicker */
uniform vec4 uAmb; /* from above, from below, from the camera, overall gain */
uniform int uN; uniform vec4 uLp[${INK_LAMPS}]; uniform vec4 uLc[${INK_LAMPS}]; /* place+reach; strength, red */
uniform vec4 uFog; /* start, end, what it fades to (0 ink, 1 bone), how much */ uniform vec4 uLine; /* ink lines, bone rims, rim reach, crease */
uniform vec4 uSky; /* top, horizon, height of the horizon, stars */ uniform vec4 uCloud; /* amount, red (else bone), speed, scale */ uniform vec4 uMoon; /* azimuth, elevation, size, crescent */
uniform vec3 cBone,cInk,cRed,cRed2,cGrey,cGrey2;
float lin(float d){ return uNF.x*uNF.y/(uNF.y-d*(uNF.y-uNF.x)); }
float b2(ivec2 p){ int i=(p.x&1)+(p.y&1)*2; return i==0?.125:i==1?.625:i==2?.875:.375; }
float b4(ivec2 p){ ivec2 q=p&3; int b[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5); return (float(b[q.x+q.y*4])+.5)/16.; }
vec3 world(ivec2 t,float d){ vec2 u=(vec2(t)+.5)/vec2(textureSize(gD,0)); vec4 w=uInv*vec4(u*2.-1.,d*2.-1.,1.); return w.xyz/w.w; }
float shadow(vec3 P,vec3 N){ if(uShOn<.5) return 1.; vec4 s=uShM*vec4(P+N*1.2,1.); s.xyz/=s.w; if(s.w<0.||any(lessThan(s.xy,vec2(.002)))||any(greaterThan(s.xy,vec2(.998)))||s.z>1.) return 1.; return texture(tSh,s.xy).r<s.z-.0012?0.:1.; }
/* light on a spot of the set: 0 black … 1 full */
float light(vec3 P,vec3 N){
  float fl=1.-uKey.w*(.5+.5*sin(uTime*9.)*sin(uTime*13.7+1.));
  vec3 L=uKeyP.w>.5?uKeyP.xyz-P:uKeyP.xyz; float d=length(L); L/=d; float a=uKeyP.w>.5?clamp(1.-d/uKey.y,0.,1.):1.; a=uKeyP.w>.5?a*(2.-a):a;
  float k=clamp((dot(N,L)+uKey.z)/(1.+uKey.z),0.,1.); float v=uKey.x*fl*a*k; if(v>.01) v*=shadow(P,N);
  v+=mix(uAmb.y,uAmb.x,N.y*.5+.5)+uAmb.z*max(0.,dot(N,normalize(uCam-P)));
  for(int i=0;i<${INK_LAMPS};i++){ if(i>=uN) break; vec3 q=uLp[i].xyz-P; float r=length(q); if(r>uLp[i].w) continue; float f=1.-r/uLp[i].w; float fk=1.-uLc[i].z*(.5+.5*sin(uTime*(8.+float(i)*2.3)+float(i)*4.)); v+=uLc[i].x*fk*f*f*(.25+.75*max(0.,dot(N,q/r))); }
  return v*uAmb.w; }
vec4 sky(ivec2 ip,out float red){ vec2 u=(vec2(ip)+.5)*2./vec2(textureSize(gD,0)); vec4 w=uInv*vec4(u*2.-1.,1.,1.); vec3 d=normalize(w.xyz/w.w-uCam); float az=atan(d.x,-d.z), el=asin(clamp(d.y,-1.,1.)); red=0.;
  float v=mix(uSky.y,uSky.x,smoothstep(uSky.z,uSky.z+.6,el));
  if(uSky.w>0.){ vec2 g=floor(vec2(az*cos(el),el)*170.); float s=texture(tNoise,(g+.5)/256.).a; if(s>1.-.006*uSky.w&&el>uSky.z) v=max(v,step(.25,fract(s*91.+uTime*.21))); }
  if(uMoon.z>0.){ vec2 m=vec2((az-uMoon.x)*cos(uMoon.y),el-uMoon.y); float r=length(m); float in_=step(r,uMoon.z); if(uMoon.w>0.) in_*=step(uMoon.z*.94,length(m-vec2(-uMoon.w,uMoon.w*.3)*uMoon.z)); float k=texture(tNoise,m*2.6+.3).g; v=mix(v,k>.6?.5:1.,in_); }
  if(uCloud.x>0.){ vec2 c=vec2(az*1.1+uTime*uCloud.z,el*3.6)*uCloud.w; c.x+=el*.6; float n=texture(tNoise,c*.13).r*.62+texture(tNoise,c*.34+vec2(uTime*uCloud.z*.7,.4)).g*.38; float cut=1.-uCloud.x; float e=n-cut-.16*smoothstep(.5,.0,abs(el-uSky.z))*0.; if(e>0.){ if(uCloud.y>.5){ red=e>.075?1.:.5; v=0.; } else v=mix(v,e>.07?uCloud.y+.5:.5,1.); } }
  return vec4(v,0.,0.,0.); }
void main(){
  ivec2 ip=ivec2(gl_FragCoord.xy), t0=ip*2; float dz=b2(ip), dz4=b4(ip); bool par=((ip.x+ip.y)&1)==0;
  float v=0., red=0., nG=0., nC=0., nF=0., nS=0., cb=0., cr=0., ck=0., cl=0., em=0., far_=0., rG=0., heat=0., dist=0.;
  int step_=uFine>.5?1:2;
  for(int j=0;j<2;j+=step_) for(int i=0;i<2;i+=step_){ ivec2 t=t0+ivec2(i,j); float d=texelFetch(gD,t,0).r; if(d>=.99999){ nS+=1.; continue; }
    vec4 A=texelFetch(gA,t,0), Nn=texelFetch(gN,t,0); dist+=lin(d);
    if(Nn.w>.97){ nC+=1.; cb+=A.r; cr+=A.g; ck+=A.b; cl+=A.a; continue; }
    if(A.a>.3&&abs(Nn.w-.5)<.012&&A.r>.3){ nF+=1.; heat+=A.g>.7?1.:A.g>.4?.62:.3; continue; }
    vec3 N=normalize(Nn.xyz*2.-1.), P=world(t,d); float cav=fract(Nn.w*2.)*.999; float alb=dot(A.rgb,vec3(.3,.5,.2)); float rd=smoothstep(.16,.26,A.r-max(A.g,A.b)*1.15);
    float q=light(P,N)*smoothstep(.2,.62,cav)*(.35+1.3*alb)+A.a*1.4*(1.-rd); nG+=1.; v+=q; rG+=rd; em+=A.a; }
  float n=max(1.,4./float(step_*step_)); vec3 col; vec3 glow=vec3(0.); float hit=nG+nC+nF; dist/=max(1.,hit);
  float fg=clamp((dist-uFog.x)/max(1.,uFog.y-uFog.x),0.,1.)*uFog.w;
  vec3 paint=fg<.3?cBone:fg<.66?cGrey:cGrey2; vec3 dark=cInk; if(uFog.z>.5){ paint=cBone; dark=fg<.3?cInk:fg<.62?cGrey2:cGrey; }
  if(nS>=n*.5&&hit<n*.5+.01&&nC<n*.5&&nF<n*.5){ float r; vec4 s=sky(ip,r); col=r>.75?cRed:r>.25?cRed2:s.x>dz4?cBone:cInk; if(r>.25) glow+=vec3(.8,.1,.07)*r*.1; if(s.x>.95) glow+=cBone*.02; }
  else if(nC>=n*.5){ cb/=nC; cr/=nC; ck/=nC; cl/=nC; bool on=ck>.5?par:cb>.5; if(cl<.999) on=on&&cl>dz; col=on?paint:dark; if(cr>.42){ col=cr>.6||cb>.2?cRed:cRed2; if(cl<.999&&cl<dz) col=cRed2; glow+=vec3(.8,.1,.06)*.18; } }
  else if(nF>=n*.5){ heat/=nF; col=heat>.8?cRed:heat>.5?(par?cRed:cRed2):cRed2; glow+=vec3(.8,.12,.05)*(.08+heat*.5); }
  else { nG=max(nG,1.); v/=nG; rG/=nG; em/=nG;
    /* lines: where the depth jumps or a surface turns */
    ivec2 c=t0; float z=lin(texelFetch(gD,c,0).r), zl=lin(texelFetch(gD,c-ivec2(2,0),0).r), zr=lin(texelFetch(gD,c+ivec2(2,0),0).r), zu=lin(texelFetch(gD,c+ivec2(0,2),0).r), zd=lin(texelFetch(gD,c-ivec2(0,2),0).r);
    float e=max(zl+zr-2.*z,zu+zd-2.*z)/z; vec3 n0=texelFetch(gN,c,0).xyz, n1=texelFetch(gN,c+ivec2(2,0),0).xyz, n2=texelFetch(gN,c+ivec2(0,2),0).xyz; float cr_=max(length(n0-n1),length(n0-n2));
    bool sil=e>.035; bool cre=cr_>.42&&uLine.w>0.; float q=clamp(v,0.,1.); q=mix(q,uFog.z,fg*fg*.55);
    float lv=q<.2?0.:q>.72?1.:q<.36?.25:q<.56?.5:.75; bool on=lv>=1.?true:lv<=0.?false:lv==.5?par:lv>dz;
    if(uLine.x>0.&&(sil||cre)&&lv>=.5) on=false; else if(sil&&lv<.5&&z<uLine.z&&uLine.y>0.) on=uLine.y>dz;
    col=on?paint:dark; if(rG>.5) col=on?(lv>=1.?cRed:(par?cRed:cRed2)):lv>.0?cRed2:mix(cInk,cRed2,.55);
    if(em>.97&&rG<.5) col=cBone; /* a lamp is a lamp however far off */
    if(em>.3&&rG<.5) glow+=cBone*em*(em>.97?.5:.07); if(em>.3&&rG>=.5) glow+=cRed*em*.7; }
  /* a figure drawn live gets a thin bone line round it wherever it stands on black */
  if(nC<n*.5&&dot(col,vec3(1.))<1.1){ float h=0.; for(int k=0;k<4;k++){ ivec2 o=k==0?ivec2(2,0):k==1?ivec2(-2,0):k==2?ivec2(0,2):ivec2(0,-2); vec4 q=texelFetch(gN,t0+o,0); if(q.w>.97&&q.x>.9&&texelFetch(gD,t0+o,0).r<.99999) h=1.; } if(h>.5) col=paint; }
  oCol=vec4(col,1.); oGlow=vec4(glow,1.); }`;

SHD.cineOut = `precision highp float; precision highp int; in vec2 vUv; out vec4 o; uniform sampler2D tInk,tPrev,tB0,tB1,tB2,tNoise; uniform vec2 uRes,uOut; uniform float uTime,uBar,uFade,uMix,uMode,uFlash,uGlow,uVig; uniform vec2 uJolt; uniform vec3 uTint; uniform sampler2D tGame; uniform vec4 uGame; /* the game's own picture: how much of it shows, where the change starts, which way it runs */
float hash(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
float b4(vec2 p){ ivec2 q=ivec2(p)&3; int b[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5); return (float(b[q.x+q.y*4])+.5)/16.; }
vec2 snap(vec2 u,vec2 res){ vec2 p=u*res, c=fract(p)-.5, s=max(vec2(1.),uOut/res), k=.5-.5/s; return (floor(p)+(c-clamp(c,-k,k))*s+.5)/res; }
void main(){ vec2 j=vUv+uJolt; vec2 uv=snap(j,uRes), g=floor(vUv*uRes); vec3 col=texture(tInk,uv).rgb;
  if(uMix<1.){ float th; if(uMode<.5) th=texture(tNoise,g/vec2(190.,150.)).g*.75+b4(g)*.25; else if(uMode<1.5) th=g.x/uRes.x*.85+b4(g)*.15; else th=length((vUv-.5)*vec2(1.78,1.))*.8+b4(g)*.12; th=(th-.12)/.76; if(th>uMix) col=texture(tPrev,uv).rgb; }
  vec2 l=(g+.5)/uRes; vec3 bl=texture(tB0,l).rgb*.5+texture(tB1,l).rgb*.6+texture(tB2,l).rgb*.8; col+=bl*uGlow*.8;
  vec2 c=vUv-.5; col*=uTint; col*=1.-smoothstep(.16,.62,dot(c,c)*1.5)*uVig; col+=(hash(g+fract(uTime*7.)*61.)-.5)*.022;
  col=mix(col,vec3(.93,.9,.85),clamp(uFlash,0.,1.)); col=mix(col,vec3(.72,.06,.07),clamp(-uFlash,0.,1.));
  if(uGame.x>0.){ vec2 k=vec2(1.78,1.), q=(vUv-uGame.yz)*k, m=max(uGame.yz,1.-uGame.yz)*k; float th=length(q)/length(m)*.62+(texture(tNoise,g/vec2(210.,170.)).g-.32)*.62+(texture(tNoise,g/vec2(46.,38.)).r-.5)*.16; th=clamp(th,.02,.98);
    float d=uGame.w>.5?uGame.x-th:th-(1.-uGame.x); vec3 gm=texture(tGame,snap(j,uRes*2.)).rgb; if(uGame.x>=.999||d>0.) col=gm; else if(d>-.016) col=vec3(.93,.9,.85); else if(d>-.05&&b4(g)<.6+d*12.) col=vec3(.05,.036,.038); }
  float bar=step(uBar,vUv.y)*step(vUv.y,1.-uBar); o=vec4(clamp(col,0.,1.)*uFade*bar,1.); }`;
