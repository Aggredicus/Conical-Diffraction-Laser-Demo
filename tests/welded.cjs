'use strict';
const O=require('../optics.js');
const assert=require('node:assert/strict');
function runTests(O,assert,log){
 const close=(a,b,t=1e-10)=>assert(Math.abs(a-b)<=t,`${a} vs ${b}`);
 let rays=0,shadows=0;
 for(const t of [0,45,75,90,105,180,270,360])for(const az of [-43,0,93]){
  const a=O.rotate([1,0,0],t,az,23),b=O.rotate([0,1,0],t,az,23);close(O.norm(a),1);close(O.norm(b),1);close(O.dot(a,b),0);
  for(let j=0;j<36;j++){const s=O.cone(a,j*Math.PI/18);close(O.norm(s),1);close(O.dot(a,s),a[2]);const p=O.screen(s,1000,20);if(p){const q=O.direction(...p,1000,20);close(O.dot(q,s),1);}rays++;}
 }
 const a=O.cone(O.rotate([1,0,0],75),Math.PI),b=O.cone(O.rotate([1,0,0],105),Math.PI);close(a[0],-b[0]);close(a[2],b[2]);
 const one=O.rods('single',.2,2)[0];const hit=O.interval(one,0,0);close(hit[0],-.1);close(hit[1],.1);assert(!O.interval(one,0,.2),'ray misses');assert(!O.interval(one,1.1,0),'finite end');
 const arms=O.rods('miter',.2,2);assert(!O.inside(arms[0],[.02,.07,0]),'miter rejects wrong sector');assert(O.inside(arms[0],[.07,.02,0]),'miter keeps right sector');for(const f of O.mesh(arms))for(const p of f.points)assert(arms.some(a=>O.inside(a,p)),'mesh lies on solid');
 const stacked=O.rods('stacked',.2,2),parallel=O.rods('parallel',.2,2);close(O.norm(O.sub(stacked[0].o,stacked[1].o)),.2);close(O.dot(stacked[0].u,stacked[1].u),0);close(O.dot(parallel[0].u,parallel[1].u),1);
 const n=64;
 for(const kind of ['single','stacked','parallel','miter'])for(const t of [0,75,90,105,180,360]){
  const p=O.orient(O.rods(kind,.2,2),t,0,0),m=O.mask(p,n,4);assert(m.some(v=>v>0)&&m.every(v=>v>=0&&v<=1),'valid nonempty shadow');shadows++;
  const far=O.diffraction(m,n,4,1,.00065,1000);assert(far.intensity.every(Number.isFinite)&&far.peak>0,'finite far field');close(far.pitch,.1625);close(far.peak,far.intensity[32*n+32],1e-8);
  for(let j=1;j<n;j++)for(let i=1;i<n;i++)close(far.intensity[j*n+i],far.intensity[(n-j)*n+n-i],1e-7);
  const near=O.diffraction(m,n,4,1,.00065,0,'near');for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=(i+.5-n/2)*4/n,y=(j+.5-n/2)*4/n;close(near.intensity[j*n+i],(m[j*n+i]*Math.exp(-x*x-y*y))**2);}
 }
 const M1=O.mask(stacked,n,4),M2=O.mask(arms,n,4);assert(M1.every((v,i)=>v===M2[i]),'equal normal-incidence shadows for these ideal dimensions');
 const ob1=O.mask(O.orient(stacked,75,15,0),n,4),ob2=O.mask(O.orient(arms,75,15,0),n,4);assert(ob1.some((v,i)=>v!==ob2[i]),'oblique shadows distinguish welds');
 const re=Float64Array.from({length:64},(_,i)=>Math.sin(i*.6)),im=Float64Array.from({length:64},(_,i)=>Math.cos(i*.7)),r0=re.slice(),i0=im.slice(),energy=(a,b)=>a.reduce((sum,v,i)=>sum+v*v+b[i]*b[i],0);
 O.fft2(re,im,8);close(energy(re,im),64*energy(r0,i0),1e-8);O.fft2(re,im,8,true);for(let i=0;i<64;i++){close(re[i],r0[i]);close(im[i],i0[i]);}
 for(const t of [0,75,90,105,180,360])for(const kind of ['stacked','miter','parallel','single']){const w=O.wide(O.orient(O.rods(kind,.2,2),t,13,20),32,500,1000,.00065,.5,.4,15);assert(w.intensity.every(v=>Number.isFinite(v)&&v>=0),'finite wide field');}
 log(`PASS: ${rays} cone rays and tilted-screen projections, ${shadows} finite masks + scalar far/near fields, FFT inversion/Parseval, weld geometry, 24 wide-angle fields.`);
}
runTests(O,assert.ok,console.log);
