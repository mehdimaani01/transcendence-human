// Lightweight neural-network background. Static when reduced motion is requested.
export function initBackground(){
 const c=document.getElementById('neural'), x=c.getContext&&c.getContext('2d'); if(!x)return;
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches; let w,h,pts=[],last=0;
 function size(){w=c.width=innerWidth;h=c.height=innerHeight;const n=Math.min(70,Math.floor(w*h/22000));pts=Array.from({length:n},()=>({x:Math.random()*w,y:Math.random()*h,vx:(Math.random()-.5)*.35,vy:(Math.random()-.5)*.35}));draw()}
 function draw(){x.clearRect(0,0,w,h);for(let i=0;i<pts.length;i++){const a=pts[i];x.fillStyle='#67e8f9';x.fillRect(a.x,a.y,2,2);for(let j=i+1;j<pts.length;j++){const b=pts[j],d=Math.hypot(a.x-b.x,a.y-b.y);if(d<130){x.strokeStyle=`rgba(139,92,246,${(1-d/130)*.5})`;x.beginPath();x.moveTo(a.x,a.y);x.lineTo(b.x,b.y);x.stroke()}}}}
 function tick(t){requestAnimationFrame(tick);if(document.hidden||t-last<40)return;last=t;for(const p of pts){p.x=(p.x+p.vx+w)%w;p.y=(p.y+p.vy+h)%h}draw()}
 let timer;addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(size,200)});
 size();if(!still)requestAnimationFrame(tick);
}
