/* GPL-3.0; browser controller */
(function startLaboratory(O,document,window){
'use strict';
const $=id=>document.getElementById(id),N=256,TAU=2*Math.PI;
const settings=[
 ['theta','Rotation θ',0,360,1,75,'°'],['az','Azimuth ψ',-180,180,1,0,'°'],['roll','Roll φ',-180,180,1,0,'°'],
 ['diam','Rod diameter',.08,1,.01,.2,' mm'],['length','Rod length',1,8,.1,4,' mm'],['overlap','Weld overlap',0,.5,.01,0,' r'],
 ['wave','Wavelength λ',400,700,1,650,' nm'],['beam','Beam radius',.15,2,.05,.65,' mm'],['distance','Screen distance L',5,2000,5,1000,' mm'],
 ['maskSpan','Mask window',2,20,.25,8,' mm'],['wideSpan','Wide screen half-width',10,2000,10,700,' mm'],['screenTilt','Wide screen tilt',-65,65,1,0,'°'],
 ['reflect','Reflection amplitude',0,1,.01,.5,''],['exposure','Display exposure',1,8,.1,5,''],['camera','Camera orbit',-180,180,1,35,'°']
];
for(const [id,name,min,max,step,value,suffix] of settings){
 const div=document.createElement('div');div.className='control';const label=document.createElement('label');label.htmlFor=id;label.append(document.createTextNode(name));const out=document.createElement('output');out.id=id+'O';label.append(out);const input=document.createElement('input');Object.assign(input,{id,type:'range',min,max,step,value});div.append(label,input);$('controls').append(div);
}
const names={single:'Single full rod',stacked:'Two perpendicular stacked rods',parallel:'Two parallel tangent rods',miter:'Four 90° mitered arms'};
const cards=[];
for(const [idx,initial] of ['stacked','miter'].entries()){
 const el=document.createElement('section');el.className='panel';const h=document.createElement('h2');h.textContent='Assembly '+(idx?'B':'A');const sel=document.createElement('select');sel.setAttribute('aria-label','Assembly '+(idx?'B':'A')+' construction');
 for(const [value,name] of Object.entries(names)){const opt=document.createElement('option');opt.value=value;opt.textContent=name;sel.append(opt);}sel.value=initial;
 const views=document.createElement('div');views.className='views';const card={sel,canvases:{},captions:{}};
 for(const [key,title] of [['scene','3D construction'],['mask','Laser-view silhouette'],['diffract','Scalar diffraction'],['wide','Wide-angle scattering']]){
 const fig=document.createElement('figure'),heading=document.createElement('h3'),c=document.createElement('canvas'),cap=document.createElement('figcaption');heading.textContent=title;c.width=c.height=N;c.setAttribute('aria-label',title+' assembly '+(idx?'B':'A'));if(key==='scene')c.className='scene';fig.append(heading,c,cap);views.append(fig);card.canvases[key]=c;card.captions[key]=cap;
 }const save=document.createElement('button');save.textContent='Export wide-angle PNG';save.addEventListener('click',()=>{const a=document.createElement('a');a.download='welded-'+sel.value+'-wide.png';a.href=card.canvases.wide.toDataURL('image/png');a.click();});
 el.append(h,sel,views,save);$('comparison').append(el);cards.push(card);sel.addEventListener('change',()=>schedule(true));
}
function get(){const s={};for(const [id,name,min,max,step,value,suffix] of settings){s[id]=Number($(id).value);$(id+'O').textContent=s[id].toFixed(step<.1?2:step<1?1:0)+suffix;}s.res=Number($('res').value);s.mode=$('mode').value;s.cones=$('cones').checked;s.guide=$('guide').checked;return s;}
function path(ctx,points,stroke,width=1){if(points.length<2)return;ctx.beginPath();ctx.moveTo(...points[0]);for(let i=1;i<points.length;i++)ctx.lineTo(...points[i]);ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
function scene(canvas,parts,s){
 const ctx=canvas.getContext('2d'),n=canvas.width,cam=O.unit([Math.sin(s.camera*Math.PI/180)*.9,.55,Math.cos(s.camera*Math.PI/180)*.9]),right=O.unit(O.cross([0,1,0],cam)),up=O.cross(cam,right),scale=n/(Math.max(s.length,s.diam*3)*1.65);
 const project=p=>[n/2+O.dot(p,right)*scale,n/2-O.dot(p,up)*scale],depth=p=>O.dot(p,cam);
 ctx.fillStyle='#090c13';ctx.fillRect(0,0,n,n);
 const z=s.length*.62,plane=z*.83,half=s.length*.45,rot=s.screenTilt*Math.PI/180,screenPoint=(x,y)=>[x*Math.cos(rot),y,plane-x*Math.sin(rot)];
 const border=[screenPoint(-half,-half),screenPoint(half,-half),screenPoint(half,half),screenPoint(-half,half)].map(project);
 ctx.beginPath();ctx.moveTo(...border[0]);border.slice(1).forEach(p=>ctx.lineTo(...p));ctx.closePath();ctx.fillStyle='#8198c011';ctx.fill();ctx.strokeStyle='#8198c055';ctx.stroke();
 path(ctx,[project([0,0,-z]),project([0,0,0]),project([0,0,z])],'#ff525b',1.5);
 if(s.cones)for(const p of parts){for(let j=0;j<32;j++){const d=O.cone(p.u,j*TAU/32),xy=O.screen(d,plane,s.screenTilt);if(!xy||Math.abs(xy[0])>half||Math.abs(xy[1])>half)continue;path(ctx,[project(p.o),project(screenPoint(...xy))],'#ff53633b',.7);}}
 const light=O.unit([-.4,.7,1]),palette=[[149,178,215],[204,174,134],[165,195,220],[214,192,154]];
 const faces=parts.flatMap((p,i)=>O.mesh([p],32).map(f=>({...f,color:palette[i%4],z:f.points.reduce((v,q)=>v+depth(q),0)/f.points.length}))).sort((a,b)=>a.z-b.z);
 for(const f of faces){const shade=.34+.66*Math.max(0,O.dot(f.normal,light)),color=f.color.map(v=>Math.round(v*shade));ctx.beginPath();ctx.moveTo(...project(f.points[0]));f.points.slice(1).forEach(p=>ctx.lineTo(...project(p)));ctx.closePath();ctx.fillStyle='rgb('+color.join(',')+')';ctx.fill();ctx.strokeStyle='#0a111a38';ctx.lineWidth=.4;ctx.stroke();}
 ctx.fillStyle='#bac5db';ctx.font='10px system-ui';ctx.fillText('Laser +z · screen schematic',9,15);ctx.fillText('θ '+s.theta+'° · camera '+s.camera+'°',9,n-9);
}
function raster(canvas,values,n,peak,exposure,gray=false){
 canvas.width=canvas.height=n;const ctx=canvas.getContext('2d'),img=ctx.createImageData(n,n),gain=10**exposure,den=Math.log1p(gain);
 for(let i=0;i<values.length;i++){const f=gray?values[i]:(peak>0?Math.log1p(gain*values[i]/peak)/den:0),v=Math.max(0,Math.min(1,f));img.data[4*i]=Math.round(gray?255*v:255*Math.min(1,1.6*v));img.data[4*i+1]=Math.round(gray?255*v:255*v**3);img.data[4*i+2]=Math.round(gray?255*v:255*v**4);img.data[4*i+3]=255;}ctx.putImageData(img,0,0);
}
function guides(canvas,parts,s){const ctx=canvas.getContext('2d'),n=canvas.width,scale=n/(2*s.wideSpan);ctx.setLineDash([3,5]);for(const p of parts){let last=null;for(let j=0;j<=720;j++){const xy=O.screen(O.cone(p.u,j*TAU/720),s.distance,s.screenTilt);if(!xy||Math.abs(xy[0])>s.wideSpan*1.05||Math.abs(xy[1])>s.wideSpan*1.05){last=null;continue;}const pt=[n/2+xy[0]*scale,n/2-xy[1]*scale];if(last&&Math.hypot(pt[0]-last[0],pt[1]-last[1])<n/3)path(ctx,[last,pt],'#ffffff80',.6);last=pt;}}ctx.setLineDash([]);ctx.strokeStyle='#ffffff80';ctx.beginPath();ctx.arc(n/2,n/2,2,0,TAU);ctx.stroke();}
let timer=0,anim=null,dirty=true;
function render(full=true){
 const s=get();const lambda=s.wave*1e-6;
 for(const card of cards){
  const parts=O.orient(O.rods(card.sel.value,s.diam,s.length,s.overlap),s.theta,s.az,s.roll);scene(card.canvases.scene,parts,s);
  card.captions.scene.textContent=names[card.sel.value]+' · '+s.length.toFixed(1)+' mm nominal length';
  const wide=O.wide(parts,N,s.wideSpan,s.distance,lambda,s.beam,s.reflect,s.screenTilt);
  raster(card.canvases.wide,wide.intensity,N,wide.peak,s.exposure);if(s.guide)guides(card.canvases.wide,parts,s);
  card.captions.wide.textContent='±'+s.wideSpan+' mm · '+wide.pitch.toFixed(2)+' mm/px · heuristic field';
  if(full||!card.cache){
   const mask=O.mask(parts,s.res,s.maskSpan),diff=O.diffraction(mask,s.res,s.maskSpan,s.beam,lambda,s.distance,s.mode);
   card.cache={mask,diff,res:s.res};
  }
  const {mask,diff,res}=card.cache;raster(card.canvases.mask,mask,res,1,s.exposure,true);raster(card.canvases.diffract,diff.intensity,res,diff.peak,s.exposure);
  card.captions.mask.textContent=s.maskSpan.toFixed(2)+' mm sampled window · '+(s.maskSpan/res*1000).toFixed(1)+' µm/px'+(full?'':' · held during animation');
  card.captions.diffract.textContent=(s.mode==='far'?'Fraunhofer':'Angular spectrum')+' · '+(diff.pitch*res/2).toPrecision(3)+' mm half-width · '+(diff.pitch*1000).toPrecision(3)+' µm/px'+(full?'':' · held during animation');
 }
 const warnings=[];if(s.maskSpan<s.length+s.diam*2)warnings.push('Mask may crop the object; increase its window.');if(s.diam/(s.maskSpan/s.res)<4)warnings.push('Rod diameter is under four mask pixels; increase resolution.');if(s.maskSpan<4*s.beam)warnings.push('Gaussian beam extends near the mask boundary.');if(s.mode==='near')warnings.push('Angular-spectrum periodic wraparound is possible.');if(Math.abs(Math.cos(s.theta*Math.PI/180))<.05)warnings.push('Near axial alignment: end-face scattering is omitted.');
 $('status').textContent=(full?'All four views updated. ':'Animation: 3D and wide-angle live; FFT updates on stop. ')+warnings.join(' ');
}
function schedule(full=true){dirty=true;clearTimeout(timer);timer=setTimeout(()=>{dirty=false;try{render(full);}catch(e){$('status').textContent='Rendering error: '+e.message;console.error(e);}},70);}
for(const [id] of settings)$(id).addEventListener('input',()=>{get();schedule(!anim);});
for(const id of ['res','mode','cones','guide'])$(id).addEventListener('change',()=>schedule(!anim));
function stop(){if(anim){clearInterval(anim);anim=null;}$('animate').setAttribute('aria-pressed','false');$('animate').textContent='Animate θ';}
for(const [id,value] of [['cross',0],['right',75],['align',90],['left',105]])$(id).addEventListener('click',()=>{stop();$('theta').value=value;schedule(true);});
$('animate').addEventListener('click',()=>{if(anim){stop();schedule(true);return;}$('animate').setAttribute('aria-pressed','true');$('animate').textContent='Stop animation';anim=setInterval(()=>{if(dirty)return;$('theta').value=(Number($('theta').value)+2)%360;schedule(false);},180);});
$('reset').addEventListener('click',()=>{stop();for(const [id,,,,,value] of settings)$(id).value=value;$('mode').value='far';$('res').value='256';$('cones').checked=$('guide').checked=true;cards[0].sel.value='stacked';cards[1].sel.value='miter';schedule(true);});
schedule(true);
})(window.Optics,document,window);
