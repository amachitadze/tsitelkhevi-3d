// The last step of a frame: contact shadows from the depth picture, glow, sun shafts, a little blur at speed, colour grade.
// Off on phones, in the photo ride and on computers that cannot keep up.
import{THREE,U}from'./core.js';
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const sh=(uniforms,fragmentShader,o={})=>new THREE.ShaderMaterial({uniforms,vertexShader:VS,fragmentShader:'varying vec2 v;\n'+fragmentShader,depthTest:false,depthWrite:false,toneMapped:false,...o});
const lin='uniform float near,far;float lz(float d){float z=d*2.-1.;return 2.*near*far/(far+near-z*(far-near));}\n';
export class Post{
 constructor(g){this.g=g;this.on=!g.phone&&g.r.extensions.has('EXT_color_buffer_float')&&!/[?&]plain\b/.test(location.search);this.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);this.sc=new THREE.Scene();this.q=new THREE.Mesh(new THREE.PlaneGeometry(2,2));this.q.frustumCulled=false;this.sc.add(this.q);this.w=0;if(!this.on)return;
  const H={type:THREE.HalfFloatType,depthBuffer:false},B={depthBuffer:false};this.main=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4,depthTexture:new THREE.DepthTexture(4,4,THREE.UnsignedIntType)});this.ao=[0,1].map(()=>new THREE.WebGLRenderTarget(4,4,B));this.gl=[0,1,2,3].map(()=>new THREE.WebGLRenderTarget(4,4,H));this.ray=new THREE.WebGLRenderTarget(4,4,H);
  const V=()=>({value:new THREE.Vector2()}),n={value:.12},f={value:16000},tC={value:this.main.texture},tD={value:this.main.depthTexture};this.pInv={value:new THREE.Matrix4()};this.pv={value:new THREE.Matrix4()};this.p11=V();
  this.mAO=sh({tD,near:n,far:f,px:V(),pk:this.p11},lin+`uniform sampler2D tD;uniform vec2 px,pk;
vec3 P(vec2 u){float z=lz(texture2D(tD,u).x);return vec3((u*2.-1.)/pk*z,z);}
void main(){vec3 p=P(v);if(p.z>90.){gl_FragColor=vec4(1.);return;}
 vec3 r=P(v+vec2(px.x,0.)),l=P(v-vec2(px.x,0.)),t=P(v+vec2(0.,px.y)),b=P(v-vec2(0.,px.y));
 vec3 dx=abs(r.z-p.z)<abs(p.z-l.z)?r-p:p-l,dy=abs(t.z-p.z)<abs(p.z-b.z)?t-p:p-b,n=normalize(cross(dx,dy));if(n.z>0.)n=-n;
 float a=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*6.283,R=.75,o=0.,sr=min(R*pk.y/p.z*.5,.14);
 for(int i=0;i<11;i++){float k=(float(i)+.6)/11.,q=a+float(i)*2.4;vec2 u=v+vec2(cos(q)*pk.x/pk.y,sin(q))*sr*k;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)continue;vec3 d=P(u)-p;float m=dot(d,d);o+=max(0.,dot(d,n)-.012*p.z*.12-.015)/(m+.03)*max(0.,1.-m/(R*R*1.6));}
 float s=clamp(1.-o*.27,0.,1.);gl_FragColor=vec4(mix(s,1.,max(smoothstep(45.,90.,p.z),1.-smoothstep(.5,2.2,p.z))),0.,0.,1.);}`);
  this.mBl=sh({t:{value:null},tD,near:n,far:f,d:V()},lin+`uniform sampler2D t,tD;uniform vec2 d;void main(){float z=lz(texture2D(tD,v).x),s=0.,w=0.;for(int i=-3;i<=3;i++){vec2 u=v+d*float(i);float k=exp(-float(i*i)*.12)*max(0.,1.-abs(lz(texture2D(tD,u).x)-z)/(.05*z+.05));s+=texture2D(t,u).x*k;w+=k;}gl_FragColor=vec4(s/max(w,.001),0.,0.,1.);}`);
  this.mBr=sh({tC,px:V()},`uniform sampler2D tC;uniform vec2 px;void main(){vec3 s=vec3(0.);for(int y=0;y<2;y++)for(int x=0;x<2;x++){vec3 c=min(texture2D(tC,v+(vec2(x,y)*2.-1.)*px).rgb,vec3(8.));float l=max(c.r,max(c.g,c.b));s+=c*smoothstep(.9,2.2,l);}gl_FragColor=vec4(s*.25,1.);}`);
  this.mGa=sh({t:{value:null},d:V()},`uniform sampler2D t;uniform vec2 d;void main(){vec3 s=texture2D(t,v).rgb*.227;s+=(texture2D(t,v+d*1.385).rgb+texture2D(t,v-d*1.385).rgb)*.316+(texture2D(t,v+d*3.231).rgb+texture2D(t,v-d*3.231).rgb)*.0703;gl_FragColor=vec4(s,1.);}`);
  this.mRy=sh({tC,tD,sun:V(),k:{value:0},asp:{value:1}},`uniform sampler2D tC,tD;uniform vec2 sun;uniform float k,asp;void main(){vec2 e=(sun-v)/20.;float s=0.,w=1.,j=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));for(int i=0;i<20;i++){vec2 u=v+e*(float(i)+j);vec2 q=(u-sun)*vec2(asp,1.);if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.)s+=step(.99999,texture2D(tD,u).x)*w*exp(-dot(q,q)*5.);w*=.95;}gl_FragColor=vec4(vec3(s/12.8*k),1.);}`);
  this.mEnd=sh({tC,tD,tA:{value:null},g1:{value:null},g2:{value:null},tR:{value:null},sunCol:U.sunCol,night:U.night,inv:this.pInv,prev:this.pv,mb:{value:0},ao:{value:1}},`uniform sampler2D tC,tD,tA,g1,g2,tR;uniform vec3 sunCol;uniform float night,mb,ao;uniform mat4 inv,prev;
void main(){vec3 c=texture2D(tC,v).rgb;float d=texture2D(tD,v).x;
 if(mb>.001){vec4 h=inv*vec4(v*2.-1.,d*2.-1.,1.);vec4 q=prev*vec4(h.xyz/h.w,1.);vec2 m=(v-(q.xy/q.w*.5+.5))*mb;float L=length(m);if(L>.0004&&q.w>0.){m*=min(1.,.022/L);for(int i=1;i<6;i++)c+=textureLod(tC,v-m*(float(i)/5.),0.).rgb;c/=6.;}}
 c*=mix(1.,texture2D(tA,v).x,ao);c+=(texture2D(g1,v).rgb*.6+texture2D(g2,v).rgb*.5)*mix(.16,.55,night);c+=texture2D(tR,v).r*sunCol*.075;
 vec2 e=v-.5;c*=1.-dot(e,e)*.24;float y=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(y),c,1.05)*mix(vec3(.985,.995,1.03),vec3(1.025,1.,.965),smoothstep(.02,.7,y));
 gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
 gl_FragColor.rgb+=(fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5)/255.;}`,{toneMapped:true});this.s=new THREE.Vector3();this.m4=new THREE.Matrix4();this.first=1}
 size(){const v=this.g.r.getDrawingBufferSize(new THREE.Vector2()),w=v.x,h=v.y;if(w===this.w&&h===this.h)return;this.w=w;this.h=h;const S=(t,k)=>t.setSize(Math.max(2,Math.ceil(w/k)),Math.max(2,Math.ceil(h/k)));S(this.main,1);this.ao.forEach(t=>S(t,2));S(this.gl[0],4);S(this.gl[1],4);S(this.gl[2],16);S(this.gl[3],16);S(this.ray,4);this.mAO.uniforms.px.value.set(2/w,2/h);this.mBr.uniforms.px.value.set(1/w,1/h)}
 pass(m,t){const r=this.g.r;this.q.material=m;r.setRenderTarget(t);r.render(this.sc,this.cam)}
 draw(speed){const{r,s,f,cam,fc}=this.g;this.size();r.setRenderTarget(this.main);r.clear();r.render(f,fc);r.clearDepth();r.render(s,cam);
  this.p11.value.set(cam.projectionMatrix.elements[0],cam.projectionMatrix.elements[5]);const bl=(m,a,b,x,y)=>{m.uniforms.t.value=a.texture;m.uniforms.d.value.set(x,0);this.pass(m,b);m.uniforms.t.value=b.texture;m.uniforms.d.value.set(0,y);this.pass(m,a)};
  this.pass(this.mAO,this.ao[0]);bl(this.mBl,this.ao[0],this.ao[1],2/this.w,2/this.h);
  const G=this.gl;this.pass(this.mBr,G[0]);bl(this.mGa,G[0],G[1],4/this.w,4/this.h);this.mGa.uniforms.t.value=G[0].texture;this.mGa.uniforms.d.value.set(4/this.w,0);this.pass(this.mGa,G[2]);bl(this.mGa,G[2],G[3],16/this.w,16/this.h);
  const p=this.s.copy(U.sunDir.value).multiplyScalar(1e3).add(cam.position).project(cam),up=U.sunDir.value.y,inF=p.z<1&&p.z>-1&&Math.abs(p.x)<1.4&&Math.abs(p.y)<1.5;this.mRy.uniforms.k.value=inF&&up>0?Math.min(1,up*6):0;this.mRy.uniforms.sun.value.set(p.x*.5+.5,p.y*.5+.5);this.mRy.uniforms.asp.value=this.w/this.h;this.pass(this.mRy,this.ray);
  const u=this.mEnd.uniforms,PV=this.m4.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);if(this.first){this.pv.value.copy(PV);this.first=0}this.pInv.value.copy(PV).invert();u.mb.value=speed>6?Math.min(.5,(speed-6)*.04):0;u.tA.value=this.ao[0].texture;u.g1.value=G[0].texture;u.g2.value=G[2].texture;u.tR.value=this.ray.texture;this.pass(this.mEnd,null);this.pv.value.copy(PV)}}
