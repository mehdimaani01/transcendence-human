// Static site generator — no dependencies. Usage: node build.mjs   (SITE_URL optional)
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const ROOT=path.dirname(fileURLToPath(import.meta.url)), OUT=path.join(ROOT,'dist');
const read=f=>JSON.parse(fs.readFileSync(path.join(ROOT,f),'utf8'));
const SITE=(process.env.SITE_URL||'https://YOUR-USERNAME.github.io/transcendence-human').replace(/\/$/,'');
const REVIEWED='2026-11-27';
const refs=read('data/references.json'), shared=read('data/shared.json'), pages=read('data/pages.json'),
 articles=read('data/articles.json'), glossary=read('data/glossary.json'), terms=read('data/terminology.json'),
 brain=read('data/brain.json'), quiz=read('data/assessment.json');
const subs=fs.readdirSync(path.join(ROOT,'data/substances')).sort().flatMap(f=>read('data/substances/'+f));
const T={fa:read('i18n/fa.json'),en:read('i18n/en.json')};

fs.rmSync(OUT,{recursive:true,force:true});
// ---- validation: fail the build on broken content ----
const ids=new Set(); const SECS=['overview','history','chemistry','mechanism','brain','psych','physical','dependency','short','long','withdrawal','treatment'];
for(const s of subs){ if(ids.has(s.id))throw Error('duplicate substance '+s.id); ids.add(s.id);
 for(const k of SECS){const v=typeof s[k]==='string'?shared[s[k]]:s[k]; if(!v||v.length!==2||!v[0]||!v[1])throw Error(`${s.id}.${k} missing`);}
 if(!s.refs.length)throw Error(s.id+' has no refs'); s.refs.forEach(r=>{if(!refs[r])throw Error('bad ref '+r)});
}
subs.forEach(s=>s.related.forEach(r=>{if(!ids.has(r))throw Error(`bad related ${s.id}>${r}`)}));
const kf=Object.keys(T.fa).sort().join(), ke=Object.keys(T.en).sort().join(); if(kf!==ke)throw Error('dictionary keys differ');

const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const li=l=>l==='fa'?0:1;
const ICON={search:'<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',up:'<path d="m6 15 6-6 6 6"/>'};
const icon=n=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">${ICON[n]}</svg>`;
const NAV=[['','home'],['mind/','mind'],['substances/','substances'],['neuroscience/','neuroscience'],['psychology/','psychology'],['recovery/','recovery'],['assessment/','assessment'],['philosophy/','philosophyNav'],['articles/','articles'],['resources/','resources'],['about/','about']];
const urls=[];

function write(file,html){const p=path.join(OUT,file);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,html)}

function layout(l,route,{title,desc,body,scripts=[],ld}){
 const t=T[l], other=l==='fa'?'en':'fa', depth=route.split('/').filter(Boolean).length+1;
 const asset='../'.repeat(depth), home='../'.repeat(depth-1)||'./';
 const full=route?`${title} | Transcendence Human`:`Transcendence Human — ${t.siteTagline}`;
 const canon=`${SITE}/${l}/${route}`; urls.push(route);
 const links=NAV.map(([r,k])=>`<li><a href="${home}${r}"${(r&&route.startsWith(r))||r===route?' aria-current="page"':''}>${t[k]}</a></li>`).join('');
 const data=ld||{'@context':'https://schema.org','@type':'WebPage',name:full,description:desc,inLanguage:l,url:canon};
 write(`${l}/${route}index.html`,`<!doctype html>
<html lang="${l}" dir="${t.dir}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(full)}</title>
<meta name="description" content="${esc(desc)}">
<!-- Canonical base comes from SITE_URL (set automatically by the deploy workflow) -->
<link rel="canonical" href="${canon}">
<link rel="alternate" hreflang="fa" href="${SITE}/fa/${route}"><link rel="alternate" hreflang="en" href="${SITE}/en/${route}"><link rel="alternate" hreflang="x-default" href="${SITE}/en/${route}">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(full)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${canon}"><meta property="og:locale" content="${l==='fa'?'fa_IR':'en_US'}">
<meta name="theme-color" content="#07080f">
<link rel="icon" href="${asset}assets/icons/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700;800&family=Vazirmatn:wght@400;500;700;800&display=swap">
<link rel="stylesheet" href="${asset}assets/css/main.css">
<script type="application/ld+json">${JSON.stringify(data).replace(/</g,'\\u003c')}</script>
</head>
<body data-lang="${l}" data-root="${asset}" data-home="${home}">
<a class="skip" href="#main">${t.skip}</a>
<canvas id="neural" aria-hidden="true"></canvas>
<header class="top">
 <a class="logo" href="${home}" dir="ltr"><span aria-hidden="true"></span>TRANSCENDENCE <b>HUMAN</b></a>
 <div class="tools">
  <button class="icon-btn" id="search-open" aria-label="${t.search}">${icon('search')}</button>
  <a class="lang" id="lang-switch" data-to="${other}" href="${asset}${other}/${route}" lang="${other}">${t.other}</a>
  <button class="icon-btn" id="menu-btn" aria-expanded="false" aria-controls="nav" aria-label="${t.menu}">${icon('menu')}</button>
 </div>
 <nav id="nav" aria-label="${t.menu}"><ul>${links}</ul></nav>
</header>
<div class="urgent" role="note">${t.emergencyBar} <a href="${home}recovery/#emergency">${t.emergencyLink}</a></div>
<noscript><p class="urgent">${t.noscript}</p></noscript>
<main id="main">${body}</main>
<footer><div class="wrap">
 <p class="logo" dir="ltr">TRANSCENDENCE <b>HUMAN</b></p><p>${t.philosophy}</p>
 <ul class="foot">${links}</ul>
 <p class="muted">${t.disclaimer} ${t.safety}</p>
</div></footer>
<button id="to-top" class="icon-btn" hidden aria-label="${t.toTop}">${icon('up')}</button>
<dialog id="search-dialog" aria-label="${t.search}">
 <div class="dlg-head"><input id="search-input" type="search" placeholder="${t.searchPh}" aria-label="${t.search}" autocomplete="off"><button class="btn ghost" id="search-close">${t.close}</button></div>
 <p id="search-status" role="status" data-empty="${t.noResults}" data-error="${t.loadError}" data-loading="${t.loading}"></p><ul id="search-results"></ul>
</dialog>
<script type="module" src="${asset}assets/js/app.js"></script>
${scripts.map(s=>`<script type="module" src="${asset}assets/js/${s}"></script>`).join('')}
</body></html>`);
}

const meta=(l)=>`<p class="status">${T[l].status}<br>${T[l].reviewed}: <time datetime="${REVIEWED}">${REVIEWED}</time></p>`;
const refList=(l,list)=>list.length?`<section class="refs" id="references"><h2>${T[l].refs}</h2><ol>${list.map(r=>`<li><a href="${refs[r].url}" rel="noopener" target="_blank" dir="ltr">${esc(refs[r].org)} — ${esc(refs[r].title)}</a></li>`).join('')}</ol></section>`:'';
const head=(title,lead,kicker='')=>`<header class="page-head wrap">${kicker?`<p class="kicker">${kicker}</p>`:''}<h1>${title}</h1><p class="lead">${lead}</p></header>`;
const card=(href,title,text,tag='')=>`<a class="card reveal" href="${href}">${tag?`<span class="tag">${tag}</span>`:''}<h3>${title}</h3><p>${text}</p></a>`;
const toc=(l,secs)=>`<nav class="toc" aria-label="${T[l].onThisPage}"><strong>${T[l].onThisPage}</strong><ul>${secs.map(([id,h])=>`<li><a href="#${id}">${h}</a></li>`).join('')}</ul></nav>`;

function diagram(l,kind){const fa=l==='fa';
 const steps=kind==='synapse'
  ?[[['آزادسازی','Release'],['پیام‌رسان از نورون فرستنده آزاد می‌شود.','The sending neuron releases transmitter.']],[['عبور','Crossing'],['از شکاف سیناپسی می‌گذرد.','It crosses the synaptic gap.']],[['اتصال','Binding'],['به گیرنده می‌چسبد و پاسخی ایجاد می‌کند.','It binds a receptor and triggers a response.']],[['پاکسازی','Clearance'],['بازجذب، تجزیه یا پراکنده می‌شود.','It is taken back, broken down or diffuses.']]]
  :[[['نشانه','Cue'],['موقعیتی آشنا توجه را جلب می‌کند.','A familiar situation draws attention.']],[['پیش‌بینی','Anticipation'],['مغز پاداش یا تسکین را انتظار می‌کشد.','The brain expects reward or relief.']],[['رفتار','Behaviour'],['فرد عملی انجام می‌دهد.','The person acts.']],[['یادگیری','Learning'],['نتیجه، پیوند را قوی یا ضعیف می‌کند.','The outcome strengthens or weakens the link.']]];
 return `<div class="diagram" data-diagram><div class="flow">${steps.map((s,i)=>`<button type="button" aria-pressed="${i===0}" data-text="${esc(s[1][li(l)])}"><span>${(i+1).toLocaleString(fa?'fa':'en')}</span>${s[0][li(l)]}</button>`).join('')}</div><p aria-live="polite">${steps[0][1][li(l)]}</p></div>`}

function brainBlock(l){const t=T[l],i=li(l);
 return `<section class="brain-box wrap" id="brain" aria-labelledby="brain-h"><h2 id="brain-h">${t.brainTitle}</h2><p class="status">${t.brainNote}</p>
<div class="brain-grid"><div><div class="stage"><canvas id="brain3d" tabindex="0" role="img" aria-label="${t.brainTitle}. ${t.brainHelp}"></canvas></div>
<div class="brain-tools">${[['rotL','⟲'],['rotR','⟳'],['zoomIn','+'],['zoomOut','−'],['pause','⏯']].map(([a,s])=>`<button type="button" data-brain="${a}" aria-label="${t[a]}" title="${t[a]}">${s}</button>`).join('')}</div><p class="muted">${t.brainHelp}</p></div>
<div><h3>${t.regions}</h3><div class="chips" id="brain-list">${brain.map((r,n)=>`<button type="button" data-region="${r.id}" aria-pressed="${n===0}">${r.name[i]}</button>`).join('')}</div>
<div id="brain-info" aria-live="polite">${brain.map((r,n)=>`<article data-info="${r.id}"${n?' hidden':''}><h4>${r.name[i]}</h4><p>${r.text[i]}</p><a class="btn ghost" href="../${r.link}">${t.related}</a></article>`).join('')}</div></div></div>
<script type="application/json" id="brain-data">${JSON.stringify(brain.map(({id,pos,deep})=>({id,pos,deep:!!deep})))}</script></section>`}

const philosophyArt=`<svg class="art" viewBox="0 0 800 260" role="img" aria-label="Light emerging from darkness"><defs><radialGradient id="g" cx="50%" cy="100%" r="75%"><stop offset="0" stop-color="#e9c46a" stop-opacity=".95"/><stop offset=".35" stop-color="#8b5cf6" stop-opacity=".45"/><stop offset="1" stop-color="#07080f" stop-opacity="0"/></radialGradient></defs><rect width="800" height="260" fill="url(#g)"/><g fill="none" stroke="#e9c46a" stroke-opacity=".35">${[60,100,145,195,250].map(r=>`<path d="M${400-r} 260a${r} ${r} 0 0 1 ${r*2} 0"/>`).join('')}</g><g fill="#05060b"><circle cx="400" cy="178" r="15"/><path d="M383 260c0-50 5-62 17-62s17 12 17 62z"/></g></svg>`;

for(const l of ['fa','en']){
 const t=T[l], i=li(l);
 // ---- topic pages ----
 for(const [key,p] of Object.entries(pages)){
  const secs=p.sections.map(s=>`<section id="${s.id}" class="topic reveal"><h2>${s.h[i]}</h2>${(s.p||[]).map(x=>`<p>${x[i]}</p>`).join('')}${s.myth?`<div class="myth"><p><strong>${l==='fa'?'باور رایج نادرست':'Common misconception'}:</strong> ${s.myth[0][i]}</p><details><summary>${l==='fa'?'شواهد چه می‌گویند؟':'What does the evidence say?'}</summary><p>${s.myth[1][i]}</p></details></div>`:''}${s.diagram?diagram(l,s.diagram):''}</section>`).join('');
  const emergency=p.emergency?`<div class="wrap"><div class="warn" role="note">${p.warning[i]}</div>
<section class="emergency" id="emergency"><h2>${l==='fa'?'راهنمای اورژانس':'Emergency guidance'}</h2><p>${l==='fa'?'در این موارد فوراً با اورژانس تماس بگیرید: بیدار نشدن، تنفس کند یا دشوار، لب‌های کبود، تشنج، درد قفسه‌ی سینه، داغی شدید بدن، گیجی یا توهم هنگام ترک، یا خطر خودکشی و آسیب. فرد را تنها نگذارید.':'Call emergency services at once for: being unwakeable, slow or difficult breathing, blue lips, seizures, chest pain, severe overheating, confusion or hallucinations in withdrawal, or risk of suicide or harm. Do not leave the person alone.'}</p>
<ul><li>${l==='fa'?'ایران: اورژانس پزشکی ۱۱۵ · اورژانس اجتماعی ۱۲۳ · مشاوره‌ی بهزیستی ۱۴۸۰':'Iran: ambulance 115 · social emergency 123 · counselling 1480'}</li><li>${l==='fa'?'ایران، خط ملی اعتیاد: ۰۹۶۲۸ (از فهرست‌های شخص ثالث؛ پیش از انتشار تأیید شود)':'Iran addiction line: 09628 (from third-party directories; confirm before publishing)'}</li><li>${l==='fa'?'آمریکا: ۹۱۱ · بحران ۹۸۸ · راهنمای درمان SAMHSA: 1-800-662-4357':'United States: 911 · crisis 988 · SAMHSA treatment referral 1-800-662-4357'}</li><li>${l==='fa'?'بریتانیا: ۹۹۹. کشورهای دیگر: شماره‌ی اورژانس محلی':'United Kingdom: 999. Elsewhere: your local emergency number'}</li></ul>
<p><a class="btn" href="../assessment/">${t.assessment}</a></p></section></div>`:'';
  layout(l,key+'/',{title:p.title[i],desc:p.desc[i],scripts:p.brain?['brain3d.js']:[],
   body:head(p.title[i],p.desc[i])+(p.editorial?`<div class="wrap">${philosophyArt}<p class="status">${p.note[i]}</p></div>`:'')+emergency+(p.brain?brainBlock(l):'')+
   `<div class="wrap layout">${toc(l,p.sections.map(s=>[s.id,s.h[i]]))}<div class="${p.editorial?'editorial':''}">${secs}${!p.editorial&&key!=='about'?meta(l):''}${refList(l,p.refs)}</div></div>`});
 }
 // ---- encyclopedia ----
 const sorted=[...subs].sort((a,b)=>a.name[i].localeCompare(b.name[i],l));
 const letters=[...new Set(sorted.map(s=>s.name[i][0].toUpperCase()))];
 const classKeys=Object.keys(t.classes);
 layout(l,'substances/',{title:t.substances,desc:l==='fa'?'دانشنامه‌ی علمی و قابل جستجوی مواد روان‌گردان.':'A searchable, filterable scientific encyclopedia of psychoactive substances.',scripts:['encyclopedia.js'],
  body:head(t.substances,`${t.varies} ${t.notExhaustive}`)+`<div class="wrap"><form class="filters" id="filters" onsubmit="return false">
<label>${t.search}<input type="search" id="f-q" placeholder="${t.searchPh}"></label>
<label>${t.broadLabel}<select id="f-broad"><option value="">${t.all}</option>${Object.entries(t.broad).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label>
<label>${t.classLabel}<select id="f-class"><option value="">${t.all}</option>${classKeys.map(k=>`<option value="${k}">${t.classes[k]}</option>`).join('')}</select></label>
<button type="button" class="btn ghost" id="f-reset">${t.reset}</button></form>
<div class="chips alpha" role="group" aria-label="${t.alpha}"><button type="button" data-letter="" aria-pressed="true">${t.all}</button>${letters.map(c=>`<button type="button" data-letter="${c}" aria-pressed="false">${c}</button>`).join('')}</div>
<p role="status"><span id="f-count">${subs.length}</span> ${t.results}</p>
<p id="f-empty" class="warn" hidden>${t.noResults}</p>
<div class="grid" id="cards">${sorted.map(s=>`<a class="card sub" href="${s.id}/" data-q="${esc([...s.name,...s.aliases].join(' | '))}" data-broad="${s.broad}" data-class="${s.classes.join(' ')}" data-letter="${s.name[i][0].toUpperCase()}"><span class="tag">${t.broad[s.broad]}</span><h2>${s.name[i]}</h2><p>${s.overview[i]}</p><p class="pills">${s.classes.map(c=>`<span>${t.classes[c]}</span>`).join('')}</p></a>`).join('')}</div>
<section id="verification" class="topic"><h2>${t.verifyTitle}</h2><p>${t.verifyIntro}</p><div class="grid">${terms.map(x=>`<article class="card"><span class="tag warn-tag">${t.unverified}</span><h3>${l==='fa'?x.fa:x.term}</h3><p>${x.note[i]}</p></article>`).join('')}</div></section></div>`});
 sorted.forEach((s,n)=>{
  const get=k=>(typeof s[k]==='string'?shared[s[k]]:s[k])[i];
  const order=['overview','class','history','chemistry','mechanism','brain','psych','physical','dependency','short','long','withdrawal','treatment'];
  const danger=['alcohol','benzodiazepines','other-sedatives','gabapentinoids'].includes(s.id);
  const classText=`${t.broadLabel}: ${t.broad[s.broad]} — ${t.classLabel}: ${s.classes.map(c=>t.classes[c]).join(l==='fa'?'، ':', ')}`;
  const nav=[sorted[n-1],sorted[n+1]];
  layout(l,`substances/${s.id}/`,{title:s.name[i],desc:get('overview'),body:head(s.name[i],get('overview'),`<a href="../">${t.substances}</a>`)+`<div class="wrap"><p class="muted">${t.aliases}: <bdi>${s.aliases.map(esc).join(' · ')}</bdi></p><p class="warn">${t.safety} ${t.varies}${danger?' '+get('withdrawal'):''}</p></div>
<div class="wrap layout">${toc(l,order.map(k=>[k,t.sec[k]]))}<article>${order.map(k=>`<section id="${k}" class="topic"><h2>${t.sec[k]}</h2><p>${k==='class'?classText:get(k)}</p>${k==='treatment'?`<a class="btn ghost" href="../../recovery/">${t.recovery}</a>`:''}</section>`).join('')}
${meta(l)}${refList(l,s.refs)}<section class="topic"><h2>${t.related}</h2><div class="grid">${s.related.map(r=>{const x=subs.find(v=>v.id===r);return card(`../${r}/`,x.name[i],x.overview[i])}).join('')}</div></section>
<p class="pager">${nav[0]?`<a class="btn ghost" href="../${nav[0].id}/">${t.prev}: ${nav[0].name[i]}</a>`:'<span></span>'}${nav[1]?`<a class="btn ghost" href="../${nav[1].id}/">${t.next}: ${nav[1].name[i]}</a>`:''}</p></article></div>`});
 });
 // ---- articles ----
 const artCards=(pre)=>articles.map(a=>card(`${pre}${a.id}/`,a.title[i],a.summary[i])).join('');
 layout(l,'articles/',{title:t.articles,desc:l==='fa'?'مقالات آموزشی کوتاه.':'Short educational articles.',body:head(t.articles,l==='fa'?'مقالات آموزشی کوتاه.':'Short educational articles.')+`<div class="wrap grid">${artCards('')}</div>`});
 articles.forEach((a,n)=>layout(l,`articles/${a.id}/`,{title:a.title[i],desc:a.summary[i],
  ld:{'@context':'https://schema.org','@type':'Article',headline:a.title[i],description:a.summary[i],inLanguage:l,dateModified:REVIEWED},
  body:head(a.title[i],a.summary[i],`<a href="../">${t.articles}</a>`)+`<article class="wrap narrow">${a.body.map(x=>`<p>${x[i]}</p>`).join('')}${meta(l)}${refList(l,a.refs)}<h2>${t.related}</h2><div class="chips">${a.related.map(r=>`<a href="../../${r}/">${t[r]}</a>`).join('')}</div><p class="pager">${n?`<a class="btn ghost" href="../${articles[n-1].id}/">${t.prev}</a>`:'<span></span>'}${articles[n+1]?`<a class="btn ghost" href="../${articles[n+1].id}/">${t.next}</a>`:''}</p></article>`}));
 // ---- resources ----
 const orgs=[['WHO','https://www.who.int/teams/mental-health-and-substance-use/alcohol-drugs-and-addictive-behaviours/drugs-psychoactive'],['NIDA','https://nida.nih.gov/research-topics/drugs-a-to-z'],['NINDS','https://www.ninds.nih.gov/health-information/public-education/brain-basics'],['SAMHSA National Helpline','https://www.samhsa.gov/find-help/national-helpline'],['FindTreatment.gov','https://www.findtreatment.gov'],['NHS','https://www.nhs.uk/conditions/alcohol-use-disorder/']];
 layout(l,'resources/',{title:t.resources,desc:l==='fa'?'کتاب‌شناسی، سازمان‌ها و واژه‌نامه‌ی فارسی–انگلیسی.':'Bibliography, organisations and a Persian–English glossary.',scripts:['glossary.js'],
  body:head(t.resources,l==='fa'?'کتاب‌شناسی، سازمان‌ها و واژه‌نامه‌ی فارسی–انگلیسی.':'Bibliography, organisations and a Persian–English glossary.')+`<div class="wrap">
<section class="topic" id="organisations"><h2>${l==='fa'?'سازمان‌ها و منابع بیرونی':'Organisations and external resources'}</h2><div class="chips">${orgs.map(([n,u])=>`<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join('')}</div></section>
<section class="topic" id="glossary"><h2>${l==='fa'?'واژه‌نامه و اصطلاحات فارسی–انگلیسی':'Glossary: Persian–English terminology'}</h2><input type="search" id="gloss-q" aria-label="${t.glossFilter}" placeholder="${t.glossFilter}"><p id="gloss-empty" hidden>${t.noResults}</p><div id="gloss">${glossary.map(g=>`<details><summary><bdi lang="fa">${g[0]}</bdi> — <bdi lang="en">${g[1]}</bdi></summary><p>${g[2+i]}</p></details>`).join('')}</div></section>
${refList(l,Object.keys(refs))}
<section class="topic" id="citations"><h2>${l==='fa'?'استنادهای مقالات':'Article citations'}</h2><ul>${articles.map(a=>`<li><a href="../articles/${a.id}/">${a.title[i]}</a>: <bdi>${a.refs.map(r=>refs[r].org+', '+refs[r].title).join('; ')}</bdi></li>`).join('')}</ul></section></div>`});
 // ---- self-reflection ----
 layout(l,'assessment/',{title:t.assessment,desc:l==='fa'?'خودارزیابی آموزشی و خصوصی؛ ابزار تشخیصی نیست.':'A private educational self-reflection; not a diagnostic tool.',scripts:['assessment.js'],
  body:head(t.assessment,l==='fa'?'چند پرسش برای تأمل و یافتن گام بعدی.':'A few questions to reflect and find a next step.')+`<div class="wrap narrow">
<div class="warn"><p><strong>${l==='fa'?'این پرسش‌نامه ابزار تشخیصی بالینیِ اعتبارسنجی‌شده نیست و جای ارزیابی پزشکی را نمی‌گیرد.':'This questionnaire is not a validated clinical diagnostic instrument and does not replace medical evaluation.'}</strong></p><p>${l==='fa'?'پاسخ‌ها فقط در حافظه‌ی موقت همین صفحه می‌مانند؛ ارسال یا ذخیره نمی‌شوند و با بستن، تازه‌سازی یا تغییر زبان پاک می‌شوند.':'Answers stay only in this page’s temporary memory. They are not sent or saved, and are cleared when you close, reload or switch language.'}</p></div>
<div id="quiz"><button class="btn" id="quiz-start">${l==='fa'?'شروع':'Begin'}</button></div></div>
<script type="application/json" id="quiz-data">${JSON.stringify({questions:quiz.questions.map(q=>({id:q.id,urgent:!!q.urgent,medical:!!q.medical,q:q.q[i],why:q.why[i]})),t:{step:t.step,of:t.of,yes:t.yes,no:t.no,unsure:t.unsure,back:t.back,restart:t.restart},
 r:l==='fa'?{title:'گام‌های پیشنهادی',urgent:'همین حالا کمک فوری بگیرید. با اورژانس (در ایران ۱۱۵؛ اورژانس اجتماعی ۱۲۳) تماس بگیرید و تنها نمانید.',cont:'اگر خطر فوری برطرف شده یا تحت مراقبت هستید، می‌توانید ادامه دهید.',contBtn:'ادامه‌ی پرسش‌ها',medical:'پیش از قطع یا کاهش مصرف، فوراً با پزشک مشورت کنید. اگر تشنج، گیجی یا توهم دارید با اورژانس تماس بگیرید.',pro:'پاسخ‌هایتان نشان می‌دهد گفت‌وگو با یک متخصص سلامت یا مرکز مجاز درمان می‌تواند مفید باشد.',unsure:'برخی پاسخ‌ها نامشخص بود. یک متخصص می‌تواند کمک کند وضعیت را روشن‌تر ببینید.',general:'بر اساس این پاسخ‌ها مورد مشخصی برجسته نشد. این نتیجه نبودِ مشکل را ثابت نمی‌کند؛ اگر نگرانید با متخصص صحبت کنید.',learn:'آشنایی با درمان و بازیابی',help:'راهنمای اورژانس'}
 :{title:'Suggested next steps',urgent:'Get urgent help now. Call emergency services (115 in Iran, 911 in the US, 999 in the UK, or your local number) and do not stay alone.',cont:'If the immediate danger has passed or you are receiving care, you may continue.',contBtn:'Continue the questions',medical:'Speak to a doctor promptly before stopping or cutting down. Call emergency services if you have seizures, confusion or hallucinations.',pro:'Your answers suggest that talking with a qualified health professional or licensed treatment service could help.',unsure:'Some answers were uncertain. A professional can help you see the situation more clearly.',general:'Nothing specific stood out from these answers. This does not rule out a problem; if you are concerned, speak with a professional.',learn:'Learn about treatment and recovery',help:'Emergency guidance'}}).replace(/</g,'\\u003c')}</script>`});
 // ---- home ----
 const sec=(n,h,text,href,cta,extra='')=>`<section class="band reveal" id="${n}"><div class="wrap"><h2>${h}</h2><p class="lead">${text}</p>${extra}<a class="btn ghost" href="${href}">${cta}</a></div></section>`;
 const pg=(key,ids)=>`<div class="grid">${ids.map(id=>{const s=pages[key].sections.find(x=>x.id===id);const x=s.p?s.p[0][i]:s.myth[1][i];return card(`${key}/#${id}`,s.h[i],x)}).join('')}</div>`;
 layout(l,'',{title:'Transcendence Human',desc:l==='fa'?'بستر آموزشی دوزبانه درباره‌ی ذهن انسان، مغز، وابستگی به مواد و بازیابی.':'A bilingual educational platform on the human mind, the brain, substance dependency and recovery.',scripts:['brain3d.js'],
  ld:{'@context':'https://schema.org','@type':'WebSite',name:'Transcendence Human',url:`${SITE}/${l}/`,inLanguage:l},
  body:`<section class="hero"><div class="hero-art"><canvas id="brain-hero" aria-hidden="true"></canvas><small>${l==='fa'?'طرح تزئینی؛ مدل آناتومیک نیست':'Decorative artwork, not an anatomical model'}</small></div><div class="hero-copy"><h1 dir="ltr">TRANSCENDENCE<br><span>HUMAN</span></h1><p class="tagline">${t.siteTagline}</p><p>${l==='fa'?'جایی برای شناخت ذهن، فهم وابستگی و خطرهای آن و کشف راه‌های مبتنی بر شواهد به سوی بازیابی.':'A place to understand the mind, make sense of dependency and its risks, and explore evidence-based paths to recovery.'}</p><p class="cta"><a class="btn" href="mind/">${t.explore}</a><a class="btn gold" href="recovery/">${t.start}</a></p></div></section>`+
  sec('intro',l==='fa'?'درباره‌ی این پروژه':'About the project',t.philosophy,'about/',t.about)+
  sec('explore-mind',t.mind,pages.mind.desc[i],'mind/',t.more,pg('mind',['consciousness','memory','emotion']))+
  sec('explore-substances',t.substances,t.notExhaustive,'substances/',t.explore,`<div class="grid">${Object.entries(t.broad).map(([k,v])=>card(`substances/?broad=${k}`,v,`${subs.filter(s=>s.broad===k).length.toLocaleString(l)} ${t.results}`)).join('')}</div>`)+
  sec('neuro',t.neuroscience,pages.neuroscience.desc[i],'neuroscience/',t.more,pg('neuroscience',['dopamine','reward','plasticity']))+
  sec('psych',t.psychology,pages.psychology.desc[i],'psychology/',t.more,pg('psychology',['craving','triggers','cbt']))+
  sec('recover',t.recovery,pages.recovery.desc[i],'recovery/',t.start,pg('recovery',['detox','relapse','family']))+
  sec('featured',t.articles,l==='fa'?'گزیده‌ی مقالات':'Featured reading','articles/',t.more,`<div class="grid">${articles.slice(0,3).map(a=>card(`articles/${a.id}/`,a.title[i],a.summary[i])).join('')}</div>`)+
  sec('credibility',l==='fa'?'منابع علمی و اعتبار':'Scientific references and credibility',t.status,'resources/',t.refs,`<p class="chips">${['WHO','NIDA','NINDS','NHS','FDA','DEA'].map(x=>`<span>${x}</span>`).join('')}</p><p class="muted">${l==='fa'?'نام سازمان‌ها فقط منبع مطالعه را نشان می‌دهد و به معنای تأیید یا همکاری آن‌ها نیست.':'Names identify reading sources only; they imply no endorsement or affiliation.'}</p>`)+
  `<section class="finale reveal">${philosophyArt}<h2>${l==='fa'?'شناخت، آغازِ امکانِ انتخاب است.':'Understanding is where choice begins.'}</h2><a class="btn gold" href="recovery/">${t.start}</a></section>`});
 // search index
 const idx=[...subs.map(s=>({u:`substances/${s.id}/`,t:s.name[i],d:s.overview[i],k:[...s.name,...s.aliases].join(' '),c:t.substances})),
  ...Object.entries(pages).flatMap(([key,p])=>p.sections.map(s=>({u:`${key}/#${s.id}`,t:s.h[i],d:(s.p?s.p[0][i]:s.myth[1][i]),k:s.h.join(' '),c:p.title[i]}))),
  ...articles.map(a=>({u:`articles/${a.id}/`,t:a.title[i],d:a.summary[i],k:a.title.join(' '),c:t.articles})),
  ...glossary.map(g=>({u:'resources/#glossary',t:g[i],d:g[2+i],k:g[0]+' '+g[1],c:t.resources})),
  {u:'assessment/',t:t.assessment,d:'',k:'خودارزیابی self assessment reflection',c:t.assessment}];
 write(`assets/data/search-${l}.json`,JSON.stringify(idx));
}
fs.cpSync(path.join(ROOT,'assets'),path.join(OUT,'assets'),{recursive:true});

// ---- root gateway, 404, sitemap, robots ----
write('index.html',`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Transcendence Human</title><meta name="description" content="Understand Your Mind. Reclaim Your Life."><link rel="canonical" href="${SITE}/en/"><link rel="stylesheet" href="assets/css/main.css">
<script>var l;try{l=localStorage.getItem('th-lang')}catch(e){}if(l!=='fa'&&l!=='en')l=(navigator.language||'').indexOf('fa')===0?'fa':'en';location.replace(l+'/'+location.search+location.hash)</script></head><body><main class="gate"><h1>TRANSCENDENCE HUMAN</h1><p><a class="btn" href="fa/" lang="fa">فارسی</a> <a class="btn" href="en/">English</a></p></main></body></html>`);
const basePath=new URL(SITE+'/').pathname;
write('404.html',`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>404 | Transcendence Human</title><style>body{margin:0;min-height:100vh;display:grid;place-content:center;text-align:center;padding:24px;background:#07080f;color:#eef0f8;font-family:system-ui,Tahoma,sans-serif}a{display:inline-block;margin:8px;padding:12px 22px;border:1px solid #67e8f9;border-radius:99px;color:#67e8f9;text-decoration:none}h1{font-size:4rem;margin:0;color:#e9c46a}</style></head><body><main><h1>404</h1><p lang="fa" dir="rtl">${T.fa.notFound}. ${T.fa.notFoundText}</p><p>${T.en.notFound}. ${T.en.notFoundText}</p><a data-to="fa/" href="${basePath}fa/" lang="fa">خانه</a><a data-to="en/" href="${basePath}en/">Home</a></main></body></html>`);
const routes=[...new Set(urls)];
write('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['fa','en'].flatMap(l=>routes.map(r=>`<url><loc>${SITE}/${l}/${r}</loc><lastmod>${REVIEWED}</lastmod></url>`)).join('\n')}\n</urlset>\n`);
write('robots.txt',`User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
write('.nojekyll','');
console.log(`Built ${urls.length} pages, ${subs.length} substances → dist/`);
