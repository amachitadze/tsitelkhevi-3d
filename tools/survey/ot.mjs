import fs from'fs';import{ll}from'../../tools/geo.mjs';export const X=(lon,z)=>(lon+180)/360*2**z,Y=(lat,z)=>{const r=lat*Math.PI/180;return(1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*2**z};
