import {matches,norm} from './text.js';
const q=document.getElementById('gloss-q'), items=[...document.querySelectorAll('#gloss details')];
q.addEventListener('input',()=>{let n=0;for(const x of items){x.hidden=!!norm(q.value)&&!matches(x.textContent,q.value);if(!x.hidden)n++}document.getElementById('gloss-empty').hidden=n>0});
