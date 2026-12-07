/* GPL-3.0; welded optics educational model */
(function(root){
function createOptics(){
'use strict';
const TAU=2*Math.PI, RAD=Math.PI/180;
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,s)=>a.map(v=>v*s),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>Math.hypot(...a),unit=a=>mul(a,1/norm(a));
function rotate(p,theta=0,az=0,roll=0){
  // Rz(az) Ry(-theta) Rx(roll): +theta tilts the x rod toward +z.
  const [x,y,z]=p,cr=Math.cos(roll*RAD),sr=Math.sin(roll*RAD),ct=Math.cos(theta*RAD),st=Math.sin(theta*RAD),ca=Math.cos(az*RAD),sa=Math.sin(az*RAD);
  const yy=cr*y-sr*z,zz=sr*y+cr*z,xx=ct*x-st*zz;
  return [ca*xx-sa*yy,sa*xx+ca*yy,st*x+ct*zz];
}
function rods(kind,d,length,overlap=0){
 const r=d/2,h=length/2, x=[1,0,0],y=[0,1,0],z=[0,0,1];
 const rod=(u,o,lo,hi,miter=false)=>({u,o,lo,hi,r,miter,v:cross(z,u),w:z});
 if(kind==='single')return [rod(x,[0,0,0],-h,h)];
 if(kind==='stacked'){const offset=r*(1-overlap);return [rod(x,[0,0,offset],-h,h),rod(y,[0,0,-offset],-h,h)];}
 if(kind==='parallel')return [rod(x,[0,r*(1-overlap),0],-h,h),rod(x,[0,-r*(1-overlap),0],-h,h)];
 if(kind==='miter')return [x,y,mul(x,-1),mul(y,-1)].map(u=>rod(u,[0,0,0],0,h,true));
 throw Error('Unknown geometry');
}
function orient(parts,t,a,r){return parts.map(p=>({...p,o:rotate(p.o,t,a,r),u:rotate(p.u,t,a,r),v:rotate(p.v,t,a,r),w:rotate(p.w,t,a,r)}));}
function localPoint(p,s,v,w){return add(p.o,add(mul(p.u,s),add(mul(p.v,v),mul(p.w,w))));}
function inside(p,q,tol=1e-10){const a=sub(q,p.o),s=dot(a,p.u),v=dot(a,p.v),w=dot(a,p.w);return s>=p.lo-tol&&s<=p.hi+tol&&v*v+w*w<=p.r*p.r+tol&&(!p.miter||s>=Math.abs(v)-tol);}
function interval(p,x,y){
 // Intersect an infinite laser ray (x,y,z) with the finite cylinder and its miter planes.
 const a=sub([x,y,0],p.o),dir=[0,0,1],s=dot(a,p.u),v=dot(a,p.v),w=dot(a,p.w),ds=dot(dir,p.u),dv=dot(dir,p.v),dw=dot(dir,p.w);
 let lo=-Infinity,hi=Infinity;
 const A=dv*dv+dw*dw,B=2*(v*dv+w*dw),C=v*v+w*w-p.r*p.r;
 if(A<1e-20){if(C>0)return null;}else{const D=B*B-4*A*C;if(D<0)return null;lo=(-B-Math.sqrt(D))/(2*A);hi=(-B+Math.sqrt(D))/(2*A);}
 function clip(a,b){ // a+b*z >= 0
  if(Math.abs(b)<1e-12)return a>=-1e-12;
  const t=-a/b;if(b>0)lo=Math.max(lo,t);else hi=Math.min(hi,t);return hi>=lo;
 }
 if(!clip(s-p.lo,ds)||!clip(p.hi-s,-ds))return null;
 if(p.miter&&(!clip(s-v,ds-dv)||!clip(s+v,ds+dv)))return null;
 return hi>=lo?[lo,hi]:null;
}
function mask(parts,n,span){
 const data=new Float64Array(n*n),dx=span/n;
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
 // Four subpixel rays reduce edge aliasing; union, not sum, of shadow areas.
 let hits=0;for(const oy of [-.25,.25])for(const ox of [-.25,.25]){
 const x=(i+.5+ox-n/2)*dx,y=(n/2-j-.5-oy)*dx;
 if(parts.some(p=>interval(p,x,y)))hits++;
 }data[j*n+i]=hits/4;
 }return data;
}
function fft1(re,im,inverse=false){
 const n=re.length;if(n<1||(n&(n-1))!==0||im.length!==n)throw Error('FFT length must be power of two');
 for(let i=1,j=0;i<n;i++){let bit=n>>1;for(;j&bit;bit>>=1)j^=bit;j^=bit;if(i<j){[re[i],re[j]]=[re[j],re[i]];[im[i],im[j]]=[im[j],im[i]];}}
 for(let size=2;size<=n;size*=2){const step=(inverse?1:-1)*TAU/size;for(let i=0;i<n;i+=size)for(let j=0;j<size/2;j++){const c=Math.cos(step*j),s=Math.sin(step*j),a=i+j,b=a+size/2,rr=re[b]*c-im[b]*s,ii=re[b]*s+im[b]*c;re[b]=re[a]-rr;im[b]=im[a]-ii;re[a]+=rr;im[a]+=ii;}}
 if(inverse)for(let i=0;i<n;i++){re[i]/=n;im[i]/=n;}
}
function fft2(re,im,n,inverse=false){const a=new Float64Array(n),b=new Float64Array(n);
 for(let y=0;y<n;y++){a.set(re.subarray(y*n,(y+1)*n));b.set(im.subarray(y*n,(y+1)*n));fft1(a,b,inverse);re.set(a,y*n);im.set(b,y*n);}
 for(let x=0;x<n;x++){for(let y=0;y<n;y++){a[y]=re[y*n+x];b[y]=im[y*n+x];}fft1(a,b,inverse);for(let y=0;y<n;y++){re[y*n+x]=a[y];im[y*n+x]=b[y];}}}
function diffraction(m,n,span,beam,lambda,L,mode='far'){
 // Coordinates mm, wavelength mm; Gaussian amplitude radius beam.
 const re=new Float64Array(n*n),im=new Float64Array(n*n),dx=span/n;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
 const xx=(x+.5-n/2)*dx,yy=(y+.5-n/2)*dx;
 re[y*n+x]=-m[y*n+x]*Math.exp(-(xx*xx+yy*yy)/(beam*beam));
 }
 fft2(re,im,n);
 if(mode==='near'){
 // Angular spectrum of the collapsed opaque mask; scattered field only, periodic computational window.
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
 const fx=(x<n/2?x:x-n)/span,fy=(y<n/2?y:y-n)/span,q=1-lambda*lambda*(fx*fx+fy*fy),i=y*n+x;
 if(q<0){re[i]=im[i]=0;continue;}
 // Remove carrier phase for numerical conditioning.
 const phase=-(TAU*L*lambda*(fx*fx+fy*fy))/(1+Math.sqrt(q)),c=Math.cos(phase),s=Math.sin(phase),a=re[i],b=im[i];re[i]=a*c-b*s;im[i]=a*s+b*c;
 }fft2(re,im,n,true);
 }
 const out=new Float64Array(n*n);let peak=0;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,k=mode==='far'?((y+n/2)%n)*n+(x+n/2)%n:i;out[k]=re[i]*re[i]+im[i]*im[i];peak=Math.max(peak,out[k]);}
 return {intensity:out,peak,pitch:mode==='far'?lambda*L/span:dx,nyquist:mode==='far'?lambda/(2*dx):null};
}
const sinc=x=>Math.abs(x)<1e-8?1:Math.sin(x)/x;
function cone(u,phi){const k=[0,0,1],a=dot(k,u),b=sub(k,mul(u,a)),c=norm(b);if(c<1e-12)return k;const v=mul(b,1/c),w=cross(u,v);return add(mul(u,a),mul(add(mul(v,Math.cos(phi)),mul(w,Math.sin(phi))),c));}
function screen(s,L,tilt=0){
 // Screen centered at (0,0,L), normal rotated about y. Returns local coordinates.
 const a=tilt*RAD,n=[Math.sin(a),0,Math.cos(a)],e=[Math.cos(a),0,-Math.sin(a)],den=dot(n,s);
 if(den<=1e-9)return null;const t=L*n[2]/den;if(t<=0)return null;const q=sub(mul(s,t),[0,0,L]);return [dot(q,e),q[1]];
}
function direction(X,Y,L,tilt){const a=tilt*RAD;return unit([X*Math.cos(a),Y,L-X*Math.sin(a)]);}
function wide(parts,n,half,L,lambda,beam,reflect,tilt){
 // Heuristic coherent scalar rod model. NOT a Maxwell solver.
 // Finite illuminated axial extent produces a sinc/Gaussian envelope; phase from rod center.
 // A stationary-phase-inspired specular term is confined to same cone.
 const out=new Float64Array(n*n),k=TAU/lambda,pix=2*half/n/L;let peak=0;
 const prepared=parts.map(p=>{const mid=(p.lo+p.hi)/2,len=p.hi-p.lo,trans=Math.hypot(p.u[0],p.u[1]),ell=Math.min(len,2*beam/Math.max(trans,1e-9)),center=localPoint(p,Math.max(p.lo,Math.min(p.hi,-dot([p.o[0],p.o[1],0],[p.u[0],p.u[1],0])/Math.max(trans*trans,1e-12))),0,0),start=dot(sub(center,p.o),p.u),a=Math.max(p.lo,start-ell/2),b=Math.min(p.hi,start+ell/2),c=localPoint(p,(a+b)/2,0,0);return {...p,ell:Math.max(b-a,lambda),center:c,trans,weight:Math.exp(-(c[0]*c[0]+c[1]*c[1])/(beam*beam))};});
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
 const s=direction((i+.5-n/2)*2*half/n,(n/2-j-.5)*2*half/n,L,tilt),q=[s[0],s[1],s[2]-1];let re=0,im=0;
 for(const p of prepared){
  const axial=dot(q,p.u),perp=norm(sub(q,mul(p.u,axial))),delta=Math.max(lambda/(p.ell*TAU),pix*.38),env=Math.exp(-.5*(axial/delta)**2);
  if(env<1e-8)continue;
  const phi=-k*dot(q,p.center),d=p.r*2,ap=p.weight*p.ell*p.trans*d*env,ad=sinc(k*p.r*perp),ar=reflect*Math.sqrt(Math.min(1,perp/2));
  // Surface stationary-phase path offset is a heuristic; miter bevels are buried, not independent mirrors.
  const pr=k*p.r*perp+Math.PI/4;
  re+=ap*(ad*Math.cos(phi)+ar*Math.cos(phi+pr));im+=ap*(ad*Math.sin(phi)+ar*Math.sin(phi+pr));
 }const I=re*re+im*im;out[j*n+i]=I;peak=Math.max(peak,I);
 }return {intensity:out,peak,pitch:2*half/n};
}
function mesh(parts,segments=32){
 const faces=[];
 for(const p of parts){
 const ring=(a,end)=>{const v=p.r*Math.cos(a),w=p.r*Math.sin(a);return localPoint(p,end?p.hi:(p.miter?Math.abs(v):p.lo),v,w);};
 for(let i=0;i<segments;i++){
 const a=i*TAU/segments,b=(i+1)*TAU/segments,A=ring(a,false),B=ring(b,false),C=ring(b,true),D=ring(a,true);
 faces.push({points:[A,B,C,D],normal:unit(add(mul(p.v,Math.cos((a+b)/2)),mul(p.w,Math.sin((a+b)/2)))),type:'side'});
 faces.push({points:[localPoint(p,p.hi,0,0),D,C],normal:p.u,type:'end'});
 if(!p.miter)faces.push({points:[localPoint(p,p.lo,0,0),B,A],normal:mul(p.u,-1),type:'end'});
 }
 }return faces;
}
return {rotate,rods,orient,inside,interval,mask,fft1,fft2,diffraction,cone,screen,direction,wide,mesh,dot,norm,sub,add,mul,cross,unit};
}
const optics=createOptics();if(typeof module==='object'&&module.exports)module.exports=optics;else root.Optics=optics;
})(typeof globalThis==='object'?globalThis:this);
