const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,root=document.documentElement;

/* THEME: follows system by default; icon cycles auto > light > dark */
const modes=['light','dark'],icons={auto:'◐',light:'☀',dark:'☾'};
let mode='auto';try{mode=localStorage.getItem('theme')||'auto'}catch(e){}
function setTheme(m){mode=m;m==='auto'?root.removeAttribute('data-theme'):root.dataset.theme=m;
  try{localStorage.setItem('theme',m)}catch(e){}
  $('#theme').textContent=icons[m];$('#theme').title='Theme: '+m+' (click to change)'}
const systemDark=matchMedia('(prefers-color-scheme: dark)');
$('#theme').onclick=()=>setTheme(mode==='auto'?(systemDark.matches?'light':'dark'):modes[(modes.indexOf(mode)+1)%2]);
setTheme(mode);

/* MOBILE NAV */
$('#burger').onclick=()=>$('#side').classList.toggle('open');
$$('#nav a').forEach(a=>a.addEventListener('click',()=>$('#side').classList.remove('open')));

/* SCROLL PROGRESS + ACTIVE LINK */
addEventListener('scroll',()=>{$('#bar').style.width=scrollY/(root.scrollHeight-innerHeight)*100+'%'},{passive:true});
const so=new IntersectionObserver(es=>es.forEach(e=>{
  if(!e.isIntersecting)return;
  const links=$$('#nav a, #top-nav a');
  links.forEach(a=>a.classList.toggle('on',a.hash==='#'+e.target.id));
  $('#side').classList.toggle('home-view',e.target.id==='home');
  updateBuddyForSection(e.target.id);
}),{rootMargin:'-40% 0px -55% 0px'});
$$('section[id]').forEach(s=>so.observe(s));
$('#nav-trigger').addEventListener('pointerenter',()=>{if(!root.classList.contains('cv-mode'))$('#side').classList.add('menu-open')});
$('#side').addEventListener('pointerleave',()=>$('#side').classList.remove('menu-open'));
$('#nav-trigger').addEventListener('focus',()=>{if(!root.classList.contains('cv-mode'))$('#side').classList.add('menu-open')});
$$('#nav a, #top-nav a').forEach(a=>a.addEventListener('click',()=>$('#side').classList.remove('open','menu-open')));

/* TYPING EFFECT */
function type(el,words){
  if(reduce){el.textContent=words[0];return ()=>{}}
  let w=0,i=0,del=false;
  let timer;
  (function tick(){
    const s=words[w];el.textContent=s.slice(0,i);
    if(!del&&i===s.length){del=true;timer=setTimeout(tick,900);return}
    if(del&&i===0){del=false;w=(w+1)%words.length}
    i+=del?-1:1;timer=setTimeout(tick,del?28:55);
  })();
  return ()=>clearTimeout(timer);
}

/* PLAYFUL HERO BUDDY */
const buddy=$('#play-buddy');
const buddyHost=$('#play-buddy-host');
const buddyClose=$('#play-buddy-close');
const buddySectionComments={
  home:['Hi! Wanna play?','Ready for a tiny adventure?'],
  about:['A little about the human behind the code.','Plot twist: there’s a person here!'],
  experience:['Work mode: activated!','Collecting experience, one quest at a time.'],
  skills:['Which skill is your favorite?','Power-ups unlocked!'],
  work:['Ooh — shiny projects incoming!','Pick a project. I’ll cheer from here.'],
  recognition:['Look! A trophy collection!','Achievements: officially impressive.'],
  certs:['Certified skills — with a tiny spark!','Badges collected. Skills leveled up.'],
  contact:['Say hi! I’m listening.','Got a message? Send it my way!']
};
const buddySections=Object.keys(buddySectionComments);
let buddyCurrentSection='home',buddyCommentIndex=0;
function updateBuddyForSection(id){
  if(!buddy||!buddySectionComments[id])return;
  buddyCurrentSection=id;
  buddyCommentIndex=0;
  const position=buddySections.indexOf(id);
  if(!buddyHost.classList.contains('is-dragged'))buddyHost.classList.toggle('is-left',position%2===1);
  $('.play-buddy__comment',buddy).textContent=buddySectionComments[id][0];
}
function clampBuddyToFreeSpace(x,y){
  const hostWidth=buddyHost.offsetWidth,hostHeight=buddyHost.offsetHeight;
  const edgeGap=0,topGap=78,bottomGap=24;
  const edgeX=x<innerWidth/2?edgeGap:innerWidth-hostWidth-edgeGap;
  const maxY=Math.max(0,innerHeight-hostHeight-bottomGap);
  const clampedY=maxY<topGap?maxY/2:Math.max(topGap,Math.min(y,maxY));
  return{x:edgeX,y:clampedY};
}
if(buddy){
  const buddyMessages=['Boop!','Wheee!','Hi there!','Again?','You found me!'];
  let buddyCount=0;
  let buddySuppressClick=false;
  buddy.addEventListener('click',()=>{
    if(buddySuppressClick){buddySuppressClick=false;return}
    buddyHost.classList.add('is-close-visible');
    buddyCount++;
    buddy.classList.remove('is-playing','is-winking','is-surprised');
    void buddy.offsetWidth;
    buddy.classList.add('is-playing');
    buddy.classList.toggle('is-winking',buddyCount%3===0);
    buddy.classList.toggle('is-surprised',buddyCount%4===0);
    $('.play-buddy__message',buddy).textContent=buddyMessages[(buddyCount-1)%buddyMessages.length];
    const comments=buddySectionComments[buddyCurrentSection];
    buddyCommentIndex=(buddyCommentIndex+1)%comments.length;
    $('.play-buddy__comment',buddy).textContent=comments[buddyCommentIndex];
  });
  buddy.addEventListener('animationend',e=>{
    if(e.animationName==='buddy-jump')buddy.classList.remove('is-playing');
  });
  let buddyDrag=null;
  buddy.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    const rect=buddyHost.getBoundingClientRect();
    buddyDrag={
      id:e.pointerId,
      x:e.clientX-rect.left,
      y:e.clientY-rect.top,
      startX:e.clientX,
      startY:e.clientY,
      moved:false
    };
    buddy.classList.add('is-dragging');
    buddy.setPointerCapture(e.pointerId);
  });
  buddy.addEventListener('pointermove',e=>{
    if(!buddyDrag||e.pointerId!==buddyDrag.id)return;
    const x=e.clientX-buddyDrag.x,y=e.clientY-buddyDrag.y;
    if(Math.abs(e.clientX-buddyDrag.startX)>4||Math.abs(e.clientY-buddyDrag.startY)>4)buddyDrag.moved=true;
    const maxX=innerWidth-buddyHost.offsetWidth,maxY=innerHeight-buddyHost.offsetHeight;
    const viewportX=Math.max(0,Math.min(x,maxX)),viewportY=Math.max(0,Math.min(y,maxY));
    const freeSpace=clampBuddyToFreeSpace(viewportX,viewportY);
    const clampedX=freeSpace.x,clampedY=freeSpace.y;
    buddyHost.style.left=clampedX+'px';
    buddyHost.style.top=clampedY+'px';
    buddyHost.style.right='auto';
    buddyHost.style.bottom='auto';
    buddyHost.classList.add('is-dragged','is-left');
    buddyHost.classList.toggle('is-left',clampedX<innerWidth/2);
  });
  const finishBuddyDrag=e=>{
    if(!buddyDrag||e.pointerId!==buddyDrag.id)return;
    buddySuppressClick=buddyDrag.moved&&e.type==='pointerup';
    buddyDrag=null;
    buddy.classList.remove('is-dragging');
  };
  buddy.addEventListener('pointerup',finishBuddyDrag);
  buddy.addEventListener('pointercancel',finishBuddyDrag);
  buddyClose.addEventListener('click',()=>{buddyHost.hidden=true});
  updateBuddyForSection('home');
}

/* TEXT SCRAMBLE for section titles */
function scramble(el){
  if(reduce)return;const t=el.dataset.t||el.textContent;el.dataset.t=t;let f=0;
  const id=setInterval(()=>{
    el.textContent=[...t].map((c,i)=>i<f/2||c===' '?c:'01<>/#_'[Math.random()*8|0]).join('');
    if(++f>t.length*2){clearInterval(id);el.textContent=t}
  },30);
}

/* COMMAND PALETTE (Ctrl/Cmd + K) */
const modeAction={t:'Open Full Portfolio',f:()=>$('#simple-mode').click(),cv:true};
const themeAction={t:'Change theme',f:()=>$('#theme').click(),cv:true};
const acts=[modeAction,themeAction,...$$('#nav a').map(a=>({t:'Go to '+a.textContent,f:()=>{location.hash=a.hash}}))];
const po=$('#pal-o'),pi=$('#pal-i'),pl=$('#pal-l');let sel=0,list=[];
function render(){
  const q=pi.value.toLowerCase();list=acts.filter(a=>a.t.toLowerCase().includes(q)&&(!root.classList.contains('cv-mode')||a.cv));
  sel=Math.min(sel,Math.max(list.length-1,0));
  pl.innerHTML=list.map((a,i)=>`<li class="${i===sel?'sel':''}" data-i="${i}">${esc(a.t)}</li>`).join('');
}
const openP=()=>{po.classList.add('show');pi.value='';sel=0;render();pi.focus()};
const closeP=()=>po.classList.remove('show');
const run=i=>{const a=list[i];closeP();a&&a.f()};
pi.oninput=()=>{sel=0;render()};
pl.onclick=e=>{const li=e.target.closest('li');li&&run(+li.dataset.i)};
po.onclick=e=>{if(e.target===po)closeP()};
$('#pal').onclick=openP;
addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();po.classList.contains('show')?closeP():openP();return}
  if(!po.classList.contains('show'))return;
  if(e.key==='Escape')closeP();
  if(e.key==='ArrowDown'){e.preventDefault();sel=Math.min(sel+1,list.length-1);render()}
  if(e.key==='ArrowUp'){e.preventDefault();sel=Math.max(sel-1,0);render()}
  if(e.key==='Enter')run(sel);
});

/* CARD SPOTLIGHT */
document.addEventListener('pointermove',e=>{
  const c=e.target.closest&&e.target.closest('.card');
  if(c){const r=c.getBoundingClientRect();c.style.setProperty('--x',e.clientX-r.left+'px');c.style.setProperty('--y',e.clientY-r.top+'px')}
});

/* CONTACT FORM (Web3Forms + hCaptcha, no page redirect) */
$('#form').onsubmit=async e=>{
  e.preventDefault();const f=e.target,m=$('#msg');m.textContent='Sending...';
  try{
    const r=await fetch('https://api.web3forms.com/submit',{method:'POST',body:new FormData(f)});
    const j=await r.json();
    if(j.success){m.textContent='Message sent. Thanks!';f.reset();window.hcaptcha&&hcaptcha.reset()}
    else m.textContent='Could not send: '+(j.message||'please complete the captcha and try again.');
  }catch(_){m.textContent='Network error. Please try again.'}
};

function renderCv(d){
  const profile=d.profile;
  const links=d.links||{};
  $('#recruiter-content').innerHTML=`
    <div class="cv-page">
      <header class="cv-page__header">
        <div>
          <p class="cv-page__availability">${esc(profile.availability)}</p>
          <h1 id="cv-name">${esc(profile.name)}</h1>
          <p class="cv-page__role">${esc(profile.role)}</p>
        </div>
        ${links.resume?`<a class="btn" href="${esc(links.resume)}" target="_blank" rel="noopener">View résumé</a>`:''}
      </header>
      <div class="cv-page__sections">
        <section class="cv-block cv-block--experience">
          <h2>Experience</h2>
          ${(d.experience||[]).map(e=>`<article class="cv-entry">
            <div class="cv-entry__heading"><div><h3>${esc(e.company)}</h3><span>${esc(e.role)}</span></div><p>${esc(e.timeline)}${e.location?' · '+esc(e.location):''}</p></div>
            <p class="cv-entry__summary">${esc(e.summary)}</p>
          </article>`).join('')}
        </section>
        <section class="cv-block">
          <h2>Skills</h2>
          <div class="cv-skills">${(d.skills||[]).map(skill=>`<span>${esc(skill)}</span>`).join('')}</div>
        </section>
        <section class="cv-block">
          <h2>Certifications</h2>
          <div class="cv-certifications">${(d.certifications||[]).map(c=>`<article>
            <h3>${esc(c.name)}</h3><p>${esc([c.issuer,c.issued].filter(Boolean).join(' · '))}</p>
          </article>`).join('')}</div>
        </section>
        <section class="cv-block">
          <h2>Projects</h2>
          <div class="cv-projects">${(d.projects||[]).map(p=>`${p.url?`<a class="cv-project" href="${esc(p.url)}" target="_blank" rel="noopener">`:'<article class="cv-project">'}
            <h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p><small>${esc(p.stack)}</small>
          ${p.url?'</a>':'</article>'}`).join('')}</div>
        </section>
        <section class="cv-block">
          <h2>Recognition</h2>
          <div class="cv-recognition">${(d.recognition||[]).map(a=>`<article><h3>${esc(a.title)}</h3><p>${esc([a.issuer,a.date].filter(Boolean).join(' · '))}</p>${a.summary?`<p>${esc(a.summary)}</p>`:''}</article>`).join('')}</div>
        </section>
      </div>
      <nav class="cv-page__links" aria-label="Contact links">
        ${links.linkedin?`<a href="${esc(links.linkedin)}" target="_blank" rel="noopener">LinkedIn</a>`:''}
        ${links.email?`<a href="mailto:${esc(links.email)}">Email</a>`:''}
      </nav>
    </div>`;
}

/* BUILD PAGE FROM content.json */
function init(d,cvData){
  document.title=d.name+' | Portfolio';
  $('#logo').textContent=d.logo;$('#hero-name').textContent=d.name;$('#hero-tag').textContent=d.tagline;
  $('#yr').textContent=new Date().getFullYear();$('#key').value=d.formKey;
  let stopTyping=type($('#typed'),d.roles);
  const simpleButton=$('#simple-mode'),cursor=$('.cur');
  renderCv(cvData);
  const setCvMode=(enabled,updateUrl)=>{
    $('#side').classList.remove('open','menu-open');
    root.classList.toggle('cv-mode',enabled);
    $('#recruiter-summary').hidden=!enabled;
    document.title=enabled?cvData.profile.name+' | CV':d.name+' | Portfolio';
    simpleButton.setAttribute('aria-pressed',String(enabled));
    modeAction.t=enabled?'Open Full Portfolio':'Open CV Mode';
    if(enabled){stopTyping();$('#typed').textContent=d.roles[0];cursor.hidden=true}
    else{cursor.hidden=false;stopTyping=type($('#typed'),d.roles)}
    if(updateUrl){
      const url=new URL(location.href);
      if(enabled)url.searchParams.delete('view');
      else url.searchParams.set('view','fp');
      if(url.href!==location.href)history.pushState({},'',url);
    }
  };
  simpleButton.onclick=()=>setCvMode(!root.classList.contains('cv-mode'),true);
  const viewFromUrl=()=>new URLSearchParams(location.search).get('view')!=='fp';
  addEventListener('popstate',()=>setCvMode(viewFromUrl(),false));
  setCvMode(viewFromUrl(),false);
  $('#whoami').innerHTML=d.whoami.map(([k,v])=>`<div><b>${esc(k)}</b> ${esc(v)}</div>`).join('');
  $('#about-text').innerHTML=d.about.map(p=>`<p>${esc(p)}</p>`).join('');
  $('#experience-list').innerHTML=(d.experience||[]).map(e=>`<article class="experience">
    <div class="experience__company">
      <h3>${esc(e.company)}</h3>
      <p class="mono">${esc(e.timeline)}</p>
      ${e.location?`<small>${esc(e.location)}</small>`:''}
    </div>
    <div class="experience__details">
      <h3>${esc(e.role)}</h3>
      <ul>${e.details.map(detail=>`<li>${esc(detail)}</li>`).join('')}</ul>
    </div>
  </article>`).join('');
  $('#skills-list').innerHTML=d.skills.map(g=>`<div class="term"><b class="mono">${esc(g.group)}</b><div class="chips">${g.items.map(i=>`<span class="chip">${esc(i)}</span>`).join('')}</div></div>`).join('');

  const tags=[...new Set(d.projects.flatMap(p=>p.tags))];
  $('#filters').innerHTML=['All',...tags].map((t,i)=>`<button class="chip${i?'':' on'}" data-t="${esc(t)}">${esc(t)}</button>`).join('');
  $('#proj').innerHTML=d.projects.map(p=>{const t=p.link?'a':'div';return `<${t} class="card"${p.link?` href="${esc(p.link)}" target="_blank" rel="noopener"`:''} data-tags="${esc(p.tags.join('|'))}">${p.image?`<img src="${esc(p.image)}" alt="${esc(p.title)}" loading="lazy">`:''}<div><h3>${esc(p.title)}</h3><p>${esc(p.desc)}</p><small class="mono">${p.tags.map(esc).join(', ')}</small></div></${t}>`}).join('');
  $('#filters').onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    $$('#filters .chip').forEach(c=>c.classList.toggle('on',c===b));
    $$('#proj .card').forEach(c=>c.hidden=!(b.dataset.t==='All'||c.dataset.tags.split('|').includes(b.dataset.t)));
  };
    $('#cert-list').innerHTML=d.certs.map(c=>c.items
    ?`<details class="card cert"><summary><h3>${esc(c.title)}</h3><small class="mono">${c.items.length} certificates</small></summary><div class="cert__list">${c.items.map(i=>`<div class="cert__item">${i.image?`<img src="${esc(i.image)}" alt="${esc(i.name)}" loading="lazy">`:''}<div><b>${esc(i.name)}</b><p>${esc(i.issuer)}</p><small>Issued: ${esc(i.issued)}</small><small>${i.expires?'Expires: '+esc(i.expires):'No expiry'}</small></div></div>`).join('')}</div></details>`
    :`<a class="card" href="${esc(c.link)}" target="_blank" rel="noopener"><div><h3>${esc(c.title)}</h3><p>${esc(c.desc)}</p></div></a>`).join('');
  // $('#cert-list').innerHTML=d.certs.map(c=>`<a class="card" href="${esc(c.link)}" target="_blank" rel="noopener"><div><h3>${esc(c.title)}</h3><p>${esc(c.desc)}</p></div></a>`).join('');
      // $('#awards').innerHTML=(d.awards||[]).map(g=>`<h3 class="sub mono">${esc(g.group)}</h3><div class="grid">${g.items.map(a=>`<div class="card"><div><h3>${esc(a.title)}</h3><small class="mono">${esc([a.issuer,a.date].filter(Boolean).join(', '))}</small><p>${esc(a.desc)}</p></div></div>`).join('')}</div>`).join('');  
  //  $('#awards').innerHTML=(d.awards||[]).map(g=>`<h3 class="sub mono">${esc(g.group)}</h3><div class="grid">${g.items.map(a=>`<div class="card">${a.image?`<img src="${esc(a.image)}" alt="${esc(a.title)}" loading="lazy">`:''}<div><h3>${esc(a.title)}</h3><small class="mono">${esc([a.issuer,a.date].filter(Boolean).join(', '))}</small><p>${esc(a.desc)}</p></div></div>`).join('')}</div>`).join('');
    $('#awards').innerHTML=`<div class="chips" id="tabs">${(d.awards||[]).map((g,i)=>`<button class="chip${i?'':' on'}" data-i="${i}">${esc(g.group)}</button>`).join('')}</div>`+(d.awards||[]).map((g,i)=>`<div class="grid tabp" data-i="${i}"${i?' hidden':''}>${g.items.map(a=>`<div class="card">${a.image?`<img src="${esc(a.image)}" alt="${esc(a.title)}" loading="lazy">`:''}<div><h3>${esc(a.title)}</h3><small class="mono">${esc([a.issuer,a.date].filter(Boolean).join(', '))}</small><p>${esc(a.desc)}</p></div></div>`).join('')}</div>`).join('');
  $('#tabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;$$('#tabs .chip').forEach(c=>c.classList.toggle('on',c===b));$$('#awards .tabp').forEach(p=>p.hidden=p.dataset.i!==b.dataset.i)};
  $('#footer-socials').innerHTML=Object.entries(d.links).map(([k,v])=>`<a href="${esc(v)}" target="_blank" rel="noopener">${esc(k)}</a>`).join('');
  if(d.email){$('#email-line').innerHTML=`Or email me at <a class="ac" href="mailto:${esc(d.email)}">${esc(d.email)}</a>`;acts.push({t:'Copy email',f:()=>navigator.clipboard.writeText(d.email),simple:true})}
  if(d.resume){$('#res-view').href=d.resume;$('#res-dl').href=d.resume;$('#resume-pair').hidden=false;acts.push({t:'Open resume',f:()=>open(d.resume,'_blank'),simple:true})}
  Object.entries(d.links).forEach(([k,v])=>acts.push({t:'Open '+k,f:()=>open(v,'_blank'),simple:k==='linkedin'}));

  /* scroll reveal + title scramble */
  const io=new IntersectionObserver(es=>es.forEach(e=>{
    if(!e.isIntersecting)return;e.target.classList.add('in');io.unobserve(e.target);
    if(e.target.classList.contains('st'))scramble(e.target);
  }),{threshold:.15});
  if(!reduce)$$('.st,.card,.term,form').forEach(el=>{el.classList.add('rv');io.observe(el)});
}
Promise.all([
  fetch('extras/data/content.json').then(r=>r.json()),
  fetch('extras/data/content2.json').then(r=>r.json())
]).then(([d,cvData])=>init(d,cvData))
  .catch(error=>{
    console.error('Could not load portfolio content.',error);
    $('#hero-tag').textContent='Could not load portfolio content. Run with Live Server or deploy to Vercel (file:// blocks it).';
    $('#recruiter-content').textContent='Could not load CV content.';
  });