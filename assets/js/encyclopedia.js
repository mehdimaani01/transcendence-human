import {matches,norm} from './text.js';
const $=id=>document.getElementById(id), q=$('f-q'), broad=$('f-broad'), cls=$('f-class');
const cards=[...document.querySelectorAll('#cards .sub')], letters=[...document.querySelectorAll('[data-letter]')].filter(x=>x.tagName==='BUTTON');
const params=new URLSearchParams(location.search); let letter=params.get('letter')||'';
q.value=params.get('q')||''; broad.value=params.get('broad')||''; cls.value=params.get('class')||'';
function apply(){
 let n=0;
 for(const c of cards){const ok=(!norm(q.value)||matches(c.dataset.q,q.value))&&(!broad.value||c.dataset.broad===broad.value)&&(!cls.value||c.dataset.class.split(' ').includes(cls.value))&&(!letter||c.dataset.letter===letter);c.hidden=!ok;if(ok)n++}
 $('f-count').textContent=n.toLocaleString(document.body.dataset.lang); $('f-empty').hidden=n>0;
 letters.forEach(b=>b.setAttribute('aria-pressed',b.dataset.letter===letter));
 const p=new URLSearchParams(); for(const [k,v] of [['q',q.value],['broad',broad.value],['class',cls.value],['letter',letter]])if(v)p.set(k,v);
 history.replaceState(null,'',location.pathname+(p.size?'?'+p:'')+location.hash);
}
q.addEventListener('input',apply); broad.addEventListener('change',apply); cls.addEventListener('change',apply);
letters.forEach(b=>b.addEventListener('click',()=>{letter=b.dataset.letter;apply()}));
$('f-reset').addEventListener('click',()=>{q.value=broad.value=cls.value=letter='';apply()});
apply();
