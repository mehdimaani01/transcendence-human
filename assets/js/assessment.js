// Privacy: answers live only in this variable. No storage, no network requests.
const data=JSON.parse(document.getElementById('quiz-data').textContent), box=document.getElementById('quiz');
const {t,r,questions}=data; let answers={}, step=0;
const num=n=>n.toLocaleString(document.body.dataset.lang);
const el=(tag,props={},...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e};
const button=(label,fn,cls='btn ghost')=>el('button',{type:'button',className:cls,textContent:label,onclick:fn});
const link=(label,href)=>el('a',{className:'btn ghost',href,textContent:label});
function show(node){box.replaceChildren(node);node.querySelector('h2').focus()}
function ask(){
 const q=questions[step];
 const card=el('div',{className:'quiz-card'},
  el('p',{textContent:`${t.step} ${num(step+1)} ${t.of} ${num(questions.length)}`}),
  el('progress',{max:questions.length,value:step+1,ariaLabel:`${step+1}/${questions.length}`}),
  el('h2',{tabIndex:-1,textContent:q.q}), el('p',{className:'muted',textContent:q.why}),
  el('div',{className:'answers'},...['yes','no','unsure'].map(a=>{const b=button(t[a],()=>answer(a));b.setAttribute('aria-pressed',answers[q.id]===a);return b})));
 if(step)card.append(button(t.back,()=>{step--;ask()}));
 show(card);
}
function answer(a){const q=questions[step];answers[q.id]=a;if(q.urgent&&a==='yes')return urgent();next()}
function next(){step++;step<questions.length?ask():result()}
function urgent(){
 show(el('div',{className:'emergency',role:'alert'},el('h2',{tabIndex:-1,textContent:r.urgent}),link(r.help,'../recovery/#emergency'),el('p',{textContent:r.cont}),button(r.contBtn,next),' ',button(t.restart,restart)));
}
function result(){
 const yes=f=>questions.some(q=>f(q)&&answers[q.id]==='yes'), notes=[];
 if(yes(q=>q.urgent))notes.push(r.urgent);
 if(yes(q=>q.medical)||questions.some(q=>q.medical&&answers[q.id]==='unsure'))notes.push(r.medical);
 if(yes(q=>!q.urgent&&!q.medical))notes.push(r.pro);
 else if(Object.values(answers).includes('unsure'))notes.push(r.unsure);
 if(!notes.length)notes.push(r.general);
 show(el('div',{className:'quiz-card'},el('h2',{tabIndex:-1,textContent:r.title}),...notes.map(n=>el('p',{className:'warn',textContent:n})),link(r.learn,'../recovery/'),' ',link(r.help,'../recovery/#emergency'),' ',button(t.restart,restart,'btn')));
}
function restart(){answers={};step=0;ask()}
document.getElementById('quiz-start').addEventListener('click',restart);
addEventListener('pagehide',()=>{answers={}});
addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
