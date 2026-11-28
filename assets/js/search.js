import {norm,matches} from './text.js';
export function initSearch(){
 const d=document,{lang,root,home}=d.body.dataset;
 const dlg=d.getElementById('search-dialog'),input=d.getElementById('search-input'),list=d.getElementById('search-results'),status=d.getElementById('search-status');
 let index;
 async function load(){if(index)return;status.textContent=status.dataset.loading;
  try{const r=await fetch(`${root}assets/data/search-${lang}.json`);if(!r.ok)throw 0;index=await r.json();status.textContent=''}catch{status.textContent=status.dataset.error}}
 function run(){if(!index)return;const q=input.value;list.replaceChildren();status.textContent='';if(!norm(q))return;
  const hits=index.filter(x=>matches(`${x.t} ${x.k} ${x.d}`,q)).map(x=>({x,s:matches(`${x.t} ${x.k}`,q)?0:1})).sort((a,b)=>a.s-b.s).slice(0,20);
  if(!hits.length)status.textContent=status.dataset.empty;
  for(const {x} of hits){const li=d.createElement('li'),a=d.createElement('a'),s=d.createElement('strong'),m=d.createElement('small');a.href=home+x.u;s.textContent=x.t;m.textContent=`${x.c} — ${x.d}`;a.append(s,m);a.addEventListener('click',()=>dlg.close());li.append(a);list.append(li)}}
 d.getElementById('search-open').addEventListener('click',async()=>{dlg.showModal();input.focus();await load();run()});
 d.getElementById('search-close').addEventListener('click',()=>dlg.close());
 input.addEventListener('input',run);
}
