import { RAIN } from "./config";

/** Original GLSL ES 1.00 shaders. No page capture, image, tint or backdrop blur. */
export const dropVertex = `
attribute vec2 aCorner;
attribute vec4 aDrop;
attribute vec4 aStyle;
uniform vec2 uSize;
varying vec2 vLocal;
varying vec4 vStyle;
void main(){
 vLocal=aCorner*1.35;
 vStyle=aStyle;
 vec2 p=aDrop.xy+vLocal*vec2(aDrop.z,aDrop.z*aDrop.w);
 gl_Position=vec4(p.x/uSize.x*2.-1.,1.-p.y/uSize.y*2.,0.,1.);
}`;
export const dropFragment = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 vLocal;
varying vec4 vStyle;
void main(){
 vec2 p=vLocal;
 // Screen-space +Y points down: the neck is above a broad lower bulb.
 float flow=vStyle.z;
 float taper=flow*${RAIN.shape.taper};
 float width=max(.2,1.-flow*${RAIN.shape.neck}+taper*p.y);
 p.x/=width;
 float angle=atan(p.y,p.x);
 float edge=1.+(1.-flow*.6)*(.045*sin(angle*3.+vStyle.y)+.025*sin(angle*5.-vStyle.y*1.7));
 float d=length(p)/edge;
 float mask=1.-smoothstep(.90,1.,d);
 if(mask<.01) discard;
 // Differentiate the tapered surface so the reflection follows its silhouette.
 float height=sqrt(max(.015,1.-dot(p,p)));
 vec3 normal=normalize(vec3(p.x/width,
   (p.y-p.x*p.x*taper/width)/max(1.,vStyle.w),height));
 gl_FragColor=vec4(normal*.5+.5,mask*vStyle.x);
}`;
export const screenVertex = `
attribute vec2 aCorner;
varying vec2 vUv;
void main(){vUv=aCorner*.5+.5;gl_Position=vec4(aCorner,0.,1.);}`;
export const compositeFragment = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D uNormal;
uniform sampler2D uWet;
uniform vec2 uSize;
uniform float uGutter;
uniform float uDark;
uniform float uFade;
varying vec2 vUv;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void layer(inout vec4 c,float value,float a){a=clamp(a,0.,1.);c.rgb=vec3(value)*a+c.rgb*(1.-a);c.a=a+c.a*(1.-a);}
void main(){
 vec2 pixel=vec2(vUv.x,1.-vUv.y)*uSize;
 float side=step(uSize.x*.5,pixel.x);
 float x=pixel.x-side*(uSize.x-uGutter);
 if(x<0.||x>uGutter) discard;
 vec2 wetUV=vec2(x/uGutter,(pixel.y/uSize.y+side)*.5);
 vec4 water=texture2D(uWet,wetUV);
 float wet=water.r;
 float cellSize=${RAIN.mistCell.toFixed(1)};
 vec2 cell=floor(vec2(x,pixel.y)/cellSize);
 vec4 color=vec4(0.);
 // Most cells are dry: skip the extra noise and lens calculations together.
 if(hash(cell+83.)<${RAIN.mistCoverage}){
   vec2 centre=vec2(hash(cell+side*97.),hash(cell+13.+side*97.))*.7+.15;
   float radius=mix(${RAIN.mistRadius[0]},${RAIN.mistRadius[1]},hash(cell+29.));
   vec2 q=(fract(vec2(x,pixel.y)/cellSize)-centre)*cellSize;
   float mist=(1.-smoothstep(radius*.55,radius+.3,length(q)))*(1.-wet);
   layer(color,mix(.1,.85,uDark),mist*mix(.105,.12,uDark));
   layer(color,1.,mist*(1.-smoothstep(.05,.55,length(q+vec2(.25,.35))))*.24);
 }
 layer(color,mix(0.,1.,uDark),water.g*mix(.045,.055,uDark));
 vec4 bead=texture2D(uNormal,vUv);
 if(bead.a>.01){
   vec3 n=normalize(bead.rgb*2.-1.);
   float rim=pow(1.-max(0.,n.z),2.);
   // Upside-down synthetic window gradient refracted inside the water.
   float environment=smoothstep(-.8,.8,n.y);
   float reflection=pow(max(dot(n,normalize(vec3(-.43,-.57,1.))),0.),70.);
   float lower=pow(max(dot(n,normalize(vec3(.1,.9,.3))),0.),12.);
   float upper=rim*smoothstep(-.2,.9,-n.x-n.y);
   layer(color,mix(.02,.9,uDark),bead.a*(.035+environment*.065));
   layer(color,0.,bead.a*rim*mix(.48,.24,uDark));
   layer(color,1.,bead.a*(reflection*.82+upper*.36+lower*.20));
 }
 gl_FragColor=color*uFade;
}`;
