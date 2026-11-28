// Dependency-free 3D point-cloud brain (Canvas 2D + perspective projection).
// Educational / artistic representation only — NOT an anatomical model.
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const COLORS={frontal:'#a78bfa',parietal:'#67e8f9',temporal:'#e9c46a',occipital:'#f0abfc',cerebellum:'#5eead4',brainstem:'#cbd5e1'};
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
function cloud(n){
 const P=[];
 const sphere=()=>{const u=rnd()*2-1,a=rnd()*Math.PI*2,s=Math.sqrt(1-u*u);return [s*Math.cos(a),u,s*Math.sin(a)]};
 for(let i=0;i<n;i++){ // cerebrum: two hemispheres with folded surface
  const [a,b,c]=sphere(), side=i%2?1:-1, fold=1+.065*Math.sin(11*b+5*Math.sin(6*c))*Math.cos(9*c+4*a);
  const x=side*(.07+Math.abs(a)*.74*fold); let y=b*.68*fold+.12; const z=c*1.08*fold;
  if(y<-.28)y=-.28+(y+.28)*.25;
  const region=z>.28?'frontal':z<-.68?'occipital':(y<.05&&Math.abs(x)>.38)?'temporal':y>.2?'parietal':z>0?'frontal':'parietal';
  P.push([x,y,z,region]);
 }
 for(let i=0;i<n*.17;i++){const [a,b,c]=sphere();P.push([a*.55,b*.25-.52+.015*Math.sin(b*38),c*.37-.68,'cerebellum'])}
 for(let i=0;i<n*.07;i++){const a=rnd()*Math.PI*2,k=rnd(),rad=.17-.07*k;P.push([Math.cos(a)*rad,-.25-k*.75,Math.sin(a)*rad-.18-k*.1,'brainstem'])}
 return P;
}
function scene(canvas,{interactive,regions=[],onSelect}){
 const ctx=canvas.getContext&&canvas.getContext('2d');
 if(!ctx){canvas.replaceWith(Object.assign(document.createElement('p'),{textContent:'3D view unavailable — use the region list. / نمای سه‌بعدی در دسترس نیست؛ از فهرست ناحیه‌ها استفاده کنید.'}));return null}
 const small=innerWidth<700, P=cloud(small?900:1800);
 const links=[];for(let i=0;i<P.length;i+=3){let k=0;for(let j=i+1;j<P.length&&k<2;j++){const a=P[i],b=P[j];if((a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2<.025){links.push([i,j]);k++}}}
 let yaw=-1.15,pitch=.12,zoom=1,spin=!reduced,selected=interactive?regions[0]?.id:null,visible=true,W=0,H=0,marks=[],drag=null,pinch=0,raf=0,last=0;
 const pointers=new Map();
 function project([x,y,z]){const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);const x1=x*cy+z*sy,z1=-x*sy+z*cy,y1=y*cp-z1*sp,z2=y*sp+z1*cp;const f=3.6/(3.6-z2),s=Math.min(W/2.6,H/2.25)*zoom*f;return [W/2+x1*s,H/2-(y1+.05)*s,z2,f]}
 function draw(){
  ctx.clearRect(0,0,W,H);const Q=P.map(project);const sel=regions.find(r=>r.id===selected);
  ctx.lineWidth=.6;ctx.strokeStyle='rgba(139,92,246,.2)';ctx.beginPath();for(const [i,j] of links){ctx.moveTo(Q[i][0],Q[i][1]);ctx.lineTo(Q[j][0],Q[j][1])}ctx.stroke();
  for(let i=0;i<P.length;i++){const [px,py,z,f]=Q[i],on=P[i][3]===selected;ctx.globalAlpha=Math.max(.12,Math.min(1,.55+z*.4))*(selected&&!on?.5:1);ctx.fillStyle=COLORS[P[i][3]];const r=(on?2.4:1.5)*f;ctx.fillRect(px-r/2,py-r/2,r,r)}
  ctx.globalAlpha=1;marks=[];
  if(interactive)for(const reg of regions){const pos=[...reg.pos];const [px,py,z]=project(pos),on=reg.id===selected;marks.push({id:reg.id,px,py,z});ctx.beginPath();ctx.arc(px,py,on?9:5,0,7);ctx.fillStyle=on?'#fff':(reg.deep?'rgba(233,196,106,.8)':'rgba(255,255,255,.65)');ctx.fill();if(on){ctx.beginPath();ctx.arc(px,py,16,0,7);ctx.strokeStyle='#e9c46a';ctx.lineWidth=2;ctx.stroke()}}
  canvas.dataset.yaw=yaw.toFixed(2);canvas.dataset.zoom=zoom.toFixed(2);canvas.dataset.selected=sel?sel.id:'';
 }
 function frame(t){raf=0;if(!visible||document.hidden)return;if(spin&&!drag){if(t-last>32){yaw+=.006;last=t;draw()}raf=requestAnimationFrame(frame)}}
 const wake=()=>{if(!raf&&spin&&visible)raf=requestAnimationFrame(frame)};
 function size(){const b=canvas.getBoundingClientRect(),k=Math.min(devicePixelRatio||1,2);W=b.width;H=b.height;canvas.width=W*k;canvas.height=H*k;ctx.setTransform(k,0,0,k,0,0);draw()}
 const api={rotate(v){yaw+=v;draw()},zoom(v){zoom=Math.min(2.2,Math.max(.6,zoom*v));draw()},toggle(){spin=!spin;wake()},select(id){selected=id;const r=regions.find(x=>x.id===id);if(r){spin=false;yaw=-Math.atan2(r.pos[0],r.pos[2])-.35;pitch=.15}draw()}};
 new ResizeObserver(size).observe(canvas);
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;wake()}).observe(canvas);
 document.addEventListener('visibilitychange',wake);
 if(interactive){
  canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);drag={x:e.clientX,y:e.clientY,moved:0};pinch=0});
  canvas.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;pointers.set(e.pointerId,[e.clientX,e.clientY]);
   if(pointers.size===2){const [a,b]=[...pointers.values()],dist=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)api.zoom(dist/pinch);pinch=dist;if(drag)drag.moved=99;return}
   if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.moved+=Math.abs(dx)+Math.abs(dy);yaw+=dx*.008;pitch=Math.max(-1,Math.min(1,pitch+dy*.006));drag.x=e.clientX;drag.y=e.clientY;draw()});
  const end=e=>{if(e.type==='pointerup'&&drag&&drag.moved<6){const b=canvas.getBoundingClientRect(),mx=e.clientX-b.left,my=e.clientY-b.top;const hit=marks.map(m=>({...m,d:Math.hypot(m.px-mx,m.py-my)})).filter(m=>m.d<26).sort((a,b)=>a.d-b.d)[0];if(hit){selected=hit.id;spin=false;draw();onSelect(hit.id)}}pointers.delete(e.pointerId);if(!pointers.size){drag=null;wake()}};
  canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);
  canvas.addEventListener('wheel',e=>{if(!e.ctrlKey)return;e.preventDefault();api.zoom(e.deltaY<0?1.08:.92)},{passive:false});
  canvas.addEventListener('keydown',e=>{const m={ArrowLeft:()=>api.rotate(-.2),ArrowRight:()=>api.rotate(.2),'+':()=>api.zoom(1.15),'=':()=>api.zoom(1.15),'-':()=>api.zoom(.87),ArrowUp:()=>{pitch=Math.max(-1,pitch-.15);draw()},ArrowDown:()=>{pitch=Math.min(1,pitch+.15);draw()}}[e.key];if(m){e.preventDefault();m()}});
 }
 size();wake();return api;
}
const hero=document.getElementById('brain-hero'); if(hero)scene(hero,{interactive:false});
const main=document.getElementById('brain3d');
if(main){
 const regions=JSON.parse(document.getElementById('brain-data').textContent);
 const show=id=>{document.querySelectorAll('[data-region]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.region===id));document.querySelectorAll('[data-info]').forEach(a=>a.hidden=a.dataset.info!==id)};
 const api=scene(main,{interactive:true,regions,onSelect:show});
 document.getElementById('brain-list').addEventListener('click',e=>{const b=e.target.closest('[data-region]');if(b){show(b.dataset.region);api?.select(b.dataset.region)}});
 const actions={rotL:()=>api?.rotate(-.35),rotR:()=>api?.rotate(.35),zoomIn:()=>api?.zoom(1.18),zoomOut:()=>api?.zoom(.85),pause:()=>api?.toggle()};
 document.querySelectorAll('[data-brain]').forEach(b=>b.addEventListener('click',()=>actions[b.dataset.brain]()));
}
