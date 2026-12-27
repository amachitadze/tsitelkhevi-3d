// shared projection: metres, x east, z south, origin 42.7501,42.0960
export const O=[42.7501,42.0960];const f=O[1]*Math.PI/180;
export const KX=111412.84*Math.cos(f)-93.5*Math.cos(3*f)+0.118*Math.cos(5*f),KZ=111132.92-559.82*Math.cos(2*f)+1.175*Math.cos(4*f);
export const ll=(lon,lat)=>[(lon-O[0])*KX,-(lat-O[1])*KZ];
export const inv=(x,z)=>[O[0]+x/KX,O[1]-z/KZ];
export function utm(lon,lat,l0=45){const a=6378137,e=0.00669438,k=.9996,r=Math.PI/180,p=lat*r,ep=e/(1-e),N=a/Math.sqrt(1-e*Math.sin(p)**2),T=Math.tan(p)**2,C=ep*Math.cos(p)**2,A=Math.cos(p)*(lon-l0)*r;
 const M=a*((1-e/4-3*e*e/64-5*e**3/256)*p-(3*e/8+3*e*e/32+45*e**3/1024)*Math.sin(2*p)+(15*e*e/256+45*e**3/1024)*Math.sin(4*p)-35*e**3/3072*Math.sin(6*p));
 return[k*N*(A+(1-T+C)*A**3/6+(5-18*T+T*T+72*C-58*ep)*A**5/120)+5e5,k*(M+N*Math.tan(p)*(A*A/2+(5-T+9*C+4*C*C)*A**4/24+(61-58*T+T*T+600*C-330*ep)*A**6/720))]}
// world raster: 2.5 m, x -3000..3000, z -2400..2400
export const W={x0:-3000,z0:-2400,nx:2401,nz:1921,s:2.5};
