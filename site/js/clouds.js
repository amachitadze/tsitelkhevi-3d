// Clouds with real volume: rays walk through a layer 1.1 to 2.4 km up, light is followed towards the sun. The picture of the
// whole dome is renewed strip by strip (about once a second) and the sky blends from one to the next, so a frame costs little.
// The same sky, clouds included, is then turned into the HDR environment that lights and reflects in walls, glass and metal.
import{THREE,U}from'./core.js';
const N3=64;
function noise3(){const cells=n=>{const p=new Float32Array(n*n*n*3);let q=n*7919+13;for(let i=0;i<p.length;i++){q=q*16807%2147483647;p[i]=q/2147483647}return(x,y,z)=>{x*=n;y*=n;z*=n;const a=x|0,b=y|0,c=z|0;let m=9;for(let k=-1;k<2;k++)for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const o=(((c+k+n)%n*n+(b+j+n)%n)*n+(a+i+n)%n)*3,X=a+i+p[o]-x,Y=b+j+p[o+1]-y,Z=c+k+p[o+2]-z,d=X*X+Y*Y+Z*Z;if(d<m)m=d}return 1-Math.min(1,Math.sqrt(m))}},A=cells(4),B=cells(9),C=cells(18),d=new Uint8Array(N3**3*2);let o=0;for(let z=0;z<N3;z++)for(let y=0;y<N3;y++)for(let x=0;x<N3;x++){const X=x/N3,Y=y/N3,Z=z/N3,b=B(X,Y,Z),c=C(X,Y,Z);d[o++]=255*(A(X,Y,Z)*.62+b*.27+c*.11);d[o++]=255*(b*.6+c*.4)}
 const t=new THREE.Data3DTexture(d,N3,N3,N3);t.format=THREE.RGFormat;t.minFilter=t.magFilter=THREE.LinearFilter;t.wrapS=t.wrapT=t.wrapR=THREE.RepeatWrapping;t.unpackAlignment=1;t.needsUpdate=true;return t}
export class Clouds{
 constructor(r,tN,phone){this.r=r;const W=this.W=phone?768:1280;this.n=phone?64:72;this.k=0;this.first=1;this.t=[0,1,2].map(()=>new THREE.WebGLRenderTarget(W,W,{type:THREE.HalfFloatType,depthBuffer:false}));
  this.u={cA:{value:this.t[0].texture},cB:{value:this.t[1].texture},cF:{value:0},cw:{value:1/W}};this.eye={value:new THREE.Vector3()};this.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);this.sc=new THREE.Scene();
  const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,uniforms:{t3:{value:noise3()},tN:{value:tN},sunDir:{value:new THREE.Vector3(0,1,0)},eye:this.eye},defines:{STEPS:phone?22:36},vertexShader:'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:`precision highp sampler3D;varying vec2 v;uniform sampler3D t3;uniform sampler2D tN;uniform vec3 sunDir,eye;
const float B=1100.,T=2400.;
float dens(vec3 p,float fine){float h=(p.y-B)/(T-B);if(h<0.||h>1.)return 0.;float c=textureLod(tN,p.xz/21000.,0.).r*.66+textureLod(tN,p.xz/6100.+.37,0.).r*.34;c=smoothstep(.47,.70,c);if(c<=0.)return 0.;
 float g=smoothstep(0.,.10,h)*(1.-smoothstep(.25,1.,h/(.30+.70*c)));vec3 q=vec3(p.x,p.y*1.25,p.z);vec2 n=textureLod(t3,q/2700.,0.).rg;float d=c*g*1.25-(1.-n.r)*.72;if(d<=0.)return 0.;if(fine>0.)d-=(1.-textureLod(t3,q/620.,0.).g)*.30*(1.-d);return clamp(d*3.2,0.,1.);}
void main(){float r2=dot(v,v);gl_FragColor=vec4(0.);if(r2>.96)return;vec3 d=vec3(2.*v.x,1.-r2,2.*v.y)/(1.+r2);float t0=B/d.y,t1=min(T/d.y,t0+9000.),st=(t1-t0)/float(STEPS),t=t0+st*fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
 float tr=1.,sun=0.,amb=0.;vec3 L=normalize(vec3(sunDir.x,max(sunDir.y,.12),sunDir.z));float mu=dot(d,L),ph=.62+.5*pow(max(mu,0.),3.)+1.3*pow(max(mu,0.),24.);
 for(int i=0;i<STEPS;i++){vec3 p=vec3(eye.x,0.,eye.z)+d*t;float a=dens(p,1.);if(a>.004){float o=dens(p+L*70.,0.)*70.+dens(p+L*190.,0.)*130.+dens(p+L*430.,0.)*260.;float e=max(exp(-o*.0125),.42*exp(-o*.0032));float s=1.-exp(-a*st*.0125);float h=(p.y-B)/(T-B);sun+=tr*s*e*ph*(1.-.35*exp(-a*7.));amb+=tr*s*(.72+.45*h);tr*=1.-s;if(tr<.012)break;}t+=st;}
 float f=smoothstep(.025,.17,d.y);gl_FragColor=vec4(sun,amb,0.,1.-tr)*f;}`}));q.frustumCulled=false;this.m=q.material.uniforms;this.sc.add(q)}
 strip(i,n){const r=this.r,t=this.t[2],y=Math.floor(this.W*i/n),h=Math.floor(this.W*(i+1)/n)-y,o=r.getRenderTarget();t.scissorTest=true;t.scissor.set(0,y,this.W,h);r.setRenderTarget(t);r.render(this.sc,this.cam);r.setRenderTarget(o)}
 begin(p){this.eye.value.set(p.x-U.time.value*7,0,p.z-U.time.value*3);this.m.sunDir.value.copy(U.sunDir.value)}
 swap(){const[a,b,c]=this.t;this.t=[b,c,a];this.u.cA.value=b.texture;this.u.cB.value=c.texture}
 // true when a new picture of the sky is complete
 tick(p,all){if(this.first||all){this.first=0;for(let j=0;j<2;j++){this.begin(p);this.strip(0,1);this.swap()}this.k=0;this.u.cF.value=0;this.begin(p);return true}this.strip(this.k,this.n);this.k++;this.u.cF.value=this.k/this.n;if(this.k<this.n)return false;this.swap();this.k=0;this.u.cF.value=0;this.begin(p);return true}}
