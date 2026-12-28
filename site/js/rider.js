// The visitor: on a motorcycle, on foot or under a paraglider. Physics, collisions and the camera.
import{THREE,D,height,surface,road,around,segNear,clamp,lerp,splat}from'./core.js';import{motorcycle,glider}from'./gear.js';
const ease=(k,dt)=>1-Math.exp(-dt*k);
export class Rider{
 constructor(cam,scene){this.cam=cam;this.p=new THREE.Vector3();this.h=0;this.v=0;this.steer=0;this.lean=0;this.look=[0,0];this.mode='moto';this.in={f:0,b:0,l:0,r:0,u:0,d:0,x:0,y:0,boost:0};this.pd=0;this.shake=0;this.thr=0;this.bank=0;this.vy=0;this.jy=0;this.jv=0;this.walk=0;this.steps=0;this.land=null;this.on=()=>{};
  const g=this.g=new THREE.Group();scene.add(g);this.m=motorcycle();this.w=glider();g.add(this.m.g,this.w.g);this.w.g.visible=false;
  this.lt=new THREE.SpotLight(0xffe2b0,0,70,.46,.6,1.3);this.lt.position.set(0,.95,-.9);this.lt.target.position.set(0,-.5,-10);this.m.g.add(this.lt,this.lt.target);this.parked=false;this.at=new THREE.Vector3()}
 get fly(){return this.mode==='fly'}
 // change of the way of travelling; from the air this first lands
 go(m){const p=this.p;if(m===this.mode){this.land=null;return}
  if(this.fly){const r=m==='moto'&&this.near(p.x,p.z);this.land={m,x:r?r[0]:p.x,z:r?r[1]:p.z};return}
  if(this.mode==='moto')this.park();
  if(m==='fly'){this.v=Math.max(5,this.v);this.to=p.y+26;this.vy=2;this.look=[0,-.16];this.bank=0;p.y+=1.7}
  else if(m==='walk'){p.x-=Math.cos(this.h)*.95;p.z-=Math.sin(this.h)*.95;this.v=0;this.jy=this.jv=0;this.look=[0,-.03]}
  else{if(Math.hypot(p.x-this.at.x,p.z-this.at.z)<6){p.copy(this.at);this.h=this.ah}this.v=0;this.look=[0,0]}
  this.set(m)}
 set(m){this.mode=m;this.land=null;this.w.g.visible=m==='fly';this.parked=m!=='moto';this.m.hands.visible=this.parked?false:true;this.m.g.traverse(o=>{if(o.isMesh&&o!==this.m.shade)o.castShadow=this.parked});this.on(m)}
 // the machine is left at the side of the road, out of the way of the cars
 park(){this.at.copy(this.p);this.ah=this.h;const R=road(this.p.x,this.p.z);if(R&&R.d<0&&R.R.rank<4){const a=R.R.P[R.i-1],b=R.R.P[R.i],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,rx=Math.cos(this.h),rz=Math.sin(this.h),side=((this.p.x-a[0])*-(b[1]-a[1])+(this.p.z-a[1])*(b[0]-a[0]))/l*Math.sign(-(b[1]-a[1])*rx+(b[0]-a[0])*rz||1),go=clamp(R.R.w/2-.45-side,0,4);this.p.x+=rx*go;this.p.z+=rz*go;this.at.copy(this.p);this.p.y=this.at.y=surface(this.p.x,this.p.z)}const g=this.m.g;g.position.set(this.p.x,surface(this.p.x,this.p.z),this.p.z);g.rotation.set(this.pt||0,-this.h,.13,'YXZ');this.m.fork.rotation.y=.35;this.v=0}
 near(x,z){let b=null,m=1e9;for(const R of D.roads){if(R.rank>5)continue;for(const q of R.P){const d=(q[0]-x)**2+(q[1]-z)**2;if(d<m){m=d;b=q}}}return b}
 // stand at a place, in the present way of travelling
 place(x,z,h){this.p.set(x,surface(x,z)+(this.fly?40:0),z);this.h=h;this.v=this.fly?11:0;this.vy=this.jy=this.jv=0;this.to=0;this.land=null;this.look=[0,0];if(this.mode==='walk'){this.park();this.p.x-=Math.cos(h)*1.1;this.p.z-=Math.sin(h)*1.1}}
 hit(r,life){const p=this.p;let hit=0;const push=(nx,nz,d)=>{p.x+=nx*d;p.z+=nz*d;hit=Math.max(hit,d)};
  for(const o of around(p.x,p.z)){if(o.k==='box'){const dx=p.x-o.x,dz=p.z-o.z,u=dx*o.c+dz*o.s,v=-dx*o.s+dz*o.c,a=o.w+r-Math.abs(u),b=o.d+r-Math.abs(v);if(a>0&&b>0){if(a<b){const s=Math.sign(u);push(o.c*s,o.s*s,a)}else{const s=Math.sign(v);push(-o.s*s,o.c*s,b)}}}
   else if(o.k==='seg'){const[d,t]=segNear(p.x,p.z,o.a,o.b);if(d<r+(o.r||.1)){const cx=lerp(o.a[0],o.b[0],t),cz=lerp(o.a[1],o.b[1],t),m=d||1;push((p.x-cx)/m,(p.z-cz)/m,r+(o.r||.1)-d)}}
   else if(o.k==='dot'){const d=Math.hypot(p.x-o.x,p.z-o.z);if(d<r+o.r)push((p.x-o.x)/(d||1),(p.z-o.z)/(d||1),r+o.r-d)}}
  if(this.plants)for(const t of this.plants.near2(p.x,p.z,3)){if(t[3]===5)continue;const d=Math.hypot(p.x-t[0],p.z-t[2]);if(d<r+.25)push((p.x-t[0])/(d||1),(p.z-t[2])/(d||1),r+.25-d)}
  for(const[x,z,q]of life?.solid||[]){const d=Math.hypot(p.x-x,p.z-z);if(d<r+q)push((p.x-x)/(d||1),(p.z-z)/(d||1),(r+q-d)*.7)}
  if(this.mode==='walk'){for(const o of[-.45,.1,.65]){const x=this.at.x-Math.sin(this.ah)*o,z=this.at.z+Math.cos(this.ah)*o,d=Math.hypot(p.x-x,p.z-z);if(d<r+.3)push((p.x-x)/(d||1),(p.z-z)/(d||1),r+.3-d)}}return hit}
 update(dt,life){const i=this.in,f=clamp(i.f+Math.max(0,i.y),0,1),b=clamp(i.b+Math.max(0,-i.y),0,1),s=clamp(i.r-i.l+i.x,-1,1);this[this.mode==='fly'?'soar':this.mode==='walk'?'stroll':'drive'](dt,f,b,s,life);this.lt.intensity=this.mode==='moto'?this.nightK*220:0}
 slope(fx,fz,o){const p=this.p;return(surface(p.x+fx*o,p.z+fz*o)-surface(p.x-fx*o,p.z-fz*o))/(o*2)}
 drive(dt,f,b,s,life){const i=this.in,p=this.p,c=this.cam,fx=Math.sin(this.h),fz=-Math.cos(this.h),R=road(p.x,p.z),on=R&&R.d<.3,g=clamp(this.slope(fx,fz,.9),-.5,.5),paved=on&&R.R.p;
  const top=(i.boost?24:14)*(paved?1:on?.72:.45),av=Math.abs(this.v);this.thr=lerp(this.thr,f,ease(5,dt));let a=f?(i.boost?7:4.6)*clamp((top-this.v)/3,-1,1):-Math.sign(this.v)*Math.min(av*3,1.5+av*.09);a-=9.81*g*(f?.3:.55);if(b)a-=this.v>.3?9:this.v>-2?2:0;if(!f&&!b&&av<.4&&Math.abs(g)<.22)a=-this.v*6;this.v=clamp(this.v+a*dt,-2,25);
  const ms=.6/(1+av*.24);this.steer=lerp(this.steer,s*ms,ease(6,dt));const w=this.v*Math.tan(this.steer)/1.38;this.h+=w*dt;p.x+=Math.sin(this.h)*this.v*dt;p.z-=Math.cos(this.h)*this.v*dt;const h=this.free?0:this.hit(.42,life);if(h>.01){this.v*=Math.max(0,1-h*8);this.shake=Math.min(.5,h*2)}p.x=clamp(p.x,-2900,2900);p.z=clamp(p.z,-2300,2300);
  const y=surface(p.x,p.z);p.y+=(y-p.y)*ease(20,dt);if(Math.abs(p.y-y)>1.5)p.y=y;this.lean=lerp(this.lean,clamp(Math.atan(w*this.v/9.81),-.6,.6),ease(5,dt));this.pt=lerp(this.pt||0,Math.atan(clamp(this.slope(fx,fz,.7),-.6,.6)),ease(8,dt));this.pd+=this.v*dt/.32;this.shake*=Math.exp(-dt*5);this.clock=(this.clock||0)+dt;
  const bump=(paved?.0016:.011)*Math.min(1,av/6),bob=Math.sin(this.pd*1.7)*bump+Math.sin(this.pd*4.1)*bump*.5,hum=Math.sin(this.clock*95)*.0007*(1-Math.min(1,av/9)),q=this.m.g;q.position.copy(p);q.position.y+=bob*.5;q.rotation.set(this.pt-this.thr*.012,-this.h,-this.lean,'YXZ');this.m.fork.rotation.y=-this.steer*1.1;this.m.fork.position.y=hum;{const n=this.m.needles;n[0].rotation.y=2.2-Math.min(1,av/28)*4.4;n[1].rotation.y=2.2-(.16+this.thr*.3+(av%7)/7*.35)*4.4}this.m.front.rotation.x=this.m.rear.rotation.x=-this.pd;
  const e=new THREE.Vector3(0,1.53,.36).applyEuler(q.rotation);c.position.copy(q.position).add(e);c.position.y+=bob*.5;this.calm(dt,av>1);c.rotation.set(this.pt*.75-.1+this.look[1]+Math.sin(this.clock*50)*this.shake*.05,-(this.h+this.look[0]),-this.lean*.6,'YXZ')}
 calm(dt,go){if(this.drag||!go)return;this.look[0]*=Math.exp(-dt*.8);this.look[1]*=Math.exp(-dt*.5)}
 stroll(dt,f,b,s,life){const i=this.in,p=this.p,c=this.cam;this.h+=s*dt*(f?1.5:1.9);const want=f*(i.boost?4.4:1.75)-b*1.1;this.v=lerp(this.v,want,ease(9,dt));if(Math.abs(this.v)<.02)this.v=0;p.x+=Math.sin(this.h)*this.v*dt;p.z-=Math.cos(this.h)*this.v*dt;if(!this.free){this.hit(.3,life)}p.x=clamp(p.x,-2900,2900);p.z=clamp(p.z,-2300,2300);
  if(i.u&&this.jy===0)this.jv=3.1;this.jv-=9.81*dt;this.jy=Math.max(0,this.jy+this.jv*dt);if(!this.jy)this.jv=0;const y=surface(p.x,p.z);p.y+=(y-p.y)*ease(14,dt);if(Math.abs(p.y-y)>1.5)p.y=y;const n=this.walk|0;if(!this.jy)this.walk+=Math.abs(this.v)*dt/(this.v>2.5?1.15:.74);if((this.walk|0)!==n)this.steps++;
  const k=Math.min(1,Math.abs(this.v)/1.5),run=this.v>2.5?1.7:1;this.pt=Math.atan(clamp(this.slope(Math.sin(this.h),-Math.cos(this.h),.8),-.6,.6));c.position.set(p.x+Math.cos(this.h)*Math.sin(this.walk*Math.PI)*.014*k,p.y+1.66+this.jy+Math.abs(Math.sin(this.walk*Math.PI))*.034*k*run,p.z+Math.sin(this.h)*Math.sin(this.walk*Math.PI)*.014*k);if(!this.drag&&this.v>1)this.look[1]=lerp(this.look[1],-.03,ease(.25,dt));c.rotation.set(this.look[1],-(this.h+this.look[0]),Math.sin(this.walk*Math.PI)*.003*k,'YXZ');this.thr=0}
 soar(dt,f,b,s){const i=this.in,p=this.p,c=this.cam,L=this.land,gy=surface(p.x,p.z),alt=p.y-gy;let v=b?6.5:f?(i.boost?46:19):i.boost?34:11,up=i.u?(i.boost?15:5.5):i.d?-(i.boost?15:5):0;
  if(L){const d=Math.hypot(L.x-p.x,L.z-p.z);up=-clamp(alt*.75,2.2,38);v=6;const k=L.m==='moto'?ease(1.6,dt):0;p.x+=(L.x-p.x)*k;p.z+=(L.z-p.z)*k;if(L.m==='moto'){v=.5;if(d>2.5&&alt<7)up=0}}
  else if(this.to>p.y&&!i.d)up=Math.max(up,6);else{this.to=0;if(alt<13&&!i.d)up=Math.max(up,(13-alt)*.6)}
  this.thr=lerp(this.thr,clamp(.25+(up>0?.6:up<-1?-.25:0)+f*.2,0,1),ease(2,dt));this.v=lerp(this.v,v,ease(1.1,dt));this.vy=lerp(this.vy,up,ease(L?3:1.8,dt));this.bank=lerp(this.bank,s*.62,ease(2.2,dt));this.h+=Math.tan(this.bank)*.95*dt;p.x=clamp(p.x+Math.sin(this.h)*this.v*dt,-2950,2950);p.z=clamp(p.z-Math.cos(this.h)*this.v*dt,-2350,2350);p.y=Math.min(1400,p.y+this.vy*dt);
  const floor=surface(p.x,p.z)+1.75;if(p.y<=floor){p.y=floor;if(L||i.d){const m=L?.m||'walk';p.y=floor-1.75;this.vy=0;if(m==='moto'){const r=L?[L.x,L.z]:[p.x,p.z],q=road(...r);if(q){const a=q.R.P[q.i-1],e=q.R.P[q.i];this.h=Math.atan2(e[0]-a[0],-(e[1]-a[1]))}const o=q?Math.min(1.4,q.R.w/4):0;p.x=r[0]+Math.cos(this.h)*o;p.z=r[1]+Math.sin(this.h)*o;p.y=surface(p.x,p.z)}else if(Math.hypot(this.at.x-p.x,this.at.z-p.z)<1){p.x+=1.2}this.v=0;this.look=[0,m==='walk'?-.03:0];this.set(m);return}}
  this.clock=(this.clock||0)+dt;const t=this.clock,sw=Math.sin(t*.9)*.012+Math.sin(t*2.3)*.005,g=this.w.g;g.position.copy(p);g.rotation.set(sw+(this.v-11)*-.004,-this.h,-this.bank*.85+Math.sin(t*.7)*.01,'YXZ');this.w.cloth.color.setScalar(lerp(.95,.07,this.nightK||0));this.w.seat.rotation.set(0,0,this.bank*.12);c.position.copy(p);if(!this.drag){this.look[0]*=Math.exp(-dt*.5)}c.rotation.set(this.look[1]+sw*.5,-(this.h+this.look[0]),-this.bank*.55,'YXZ');this.pt=0}
}
