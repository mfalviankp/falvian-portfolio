'use strict';
const $=selector=>document.querySelector(selector);
const $$=selector=>[...document.querySelectorAll(selector)];
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl=url=>/^https:\/\//i.test(String(url??''))?String(url):'';
const icon=(name)=>{const paths={sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',moon:'<path d="M20 14a8 8 0 0 1-10-10 8 8 0 1 0 10 10Z"/>',pause:'<path d="M8 5v14M16 5v14"/>',play:'<path d="M8 4l12 8-12 8Z"/>'};return `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${paths[name]||paths.sun}</svg>`;};
const textFor=p=>p.content;
const tags=items=>`<div class="tags">${items.map(t=>`<span>${esc(t)}</span>`).join('')}</div>`;
const storage={get(key,fallback){try{return localStorage.getItem(key)||fallback;}catch{return fallback;}},set(key,value){try{localStorage.setItem(key,value);}catch{}}};
let theme=storage.get('portfolio-theme','dark')==='light'?'light':'dark';
let selectedFilter='all',searchTerm='',activeProject=null;
let scene='routing';
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
let motionEnabled=!reducedMotion.matches;
let exportSelection=new Set(PROJECTS.map(p=>p.id));
let credentialCategory='all',credentialIndex=0;
const modalTriggers=new Map();
const demo={running:false,busy:false,tick:0,timer:null,values:Array.from({length:30},(_,i)=>15+Math.sin(i*.65)*5+Math.cos(i*.37)*3)};

function visibleProjects(){const q=searchTerm.toLocaleLowerCase();return PROJECTS.filter(p=>(selectedFilter==='all'||p.category===selectedFilter)&&(!q||[p.id,p.type,...p.tags,p.content.title,p.content.desc].join(' ').toLocaleLowerCase().includes(q)));}
function projectVideo(p){
  const name=PROJECT_META[p.id]?.name||p.content.title;
  return `<div class="project-art project-video${p.content.videoPortrait?' project-video-portrait':''}" data-video-name="${esc(name)}" data-video-crop="${esc(p.content.videoCropTop??0.026)}"><div class="project-video-crop"><video class="project-preview-video" ${reducedMotion.matches?'':'autoplay'} muted loop playsinline disablepictureinpicture disableremoteplayback preload="metadata" ${p.content.image?`poster="${esc(p.content.image)}"`:''} aria-label="${esc(name)} demo video"><source src="${esc(p.content.video)}" type="video/mp4">Your browser cannot play this video.</video></div><div class="project-video-controls"><button type="button" class="video-toggle" aria-label="Play ${esc(name)} demo video">Play</button><input class="video-seek" type="range" min="0" max="100" step="0.1" value="0" aria-label="${esc(name)} playback position"><span class="video-time" aria-hidden="true">0:00 / 0:00</span></div></div>`;
}
function initProjectVideos(){
  const stamp=s=>{const n=Math.max(0,Math.floor(Number.isFinite(s)?s:0));return Math.floor(n/60)+':'+String(n%60).padStart(2,'0');};
  $$('#project-grid .project-video').forEach(frame=>{
    const video=frame.querySelector('video'),toggle=frame.querySelector('.video-toggle'),seek=frame.querySelector('.video-seek'),time=frame.querySelector('.video-time');
    video.muted=true;
    let lastVideoState='';
    const sync=()=>{
      const nextState=[video.paused,Math.floor(video.currentTime),Math.floor(video.duration||0)].join(':');
      if(nextState===lastVideoState)return;
      lastVideoState=nextState;
      const ready=Number.isFinite(video.duration)&&video.duration>0;
      toggle.textContent=video.paused?'Play':'Pause';
      toggle.setAttribute('aria-label',(video.paused?'Play ':'Pause ')+frame.dataset.videoName+' demo video');
      seek.disabled=!ready;
      seek.value=ready?String(video.currentTime/video.duration*100):'0';
      seek.setAttribute('aria-valuetext',stamp(video.currentTime)+' of '+stamp(video.duration));
      time.textContent=stamp(video.currentTime)+' / '+stamp(video.duration);
    };
    const crop=()=>{
      const raw=Number(frame.dataset.videoCrop),fraction=Number.isFinite(raw)?Math.min(0.4,Math.max(0,raw)):0.026,visible=1-fraction;
      video.style.top=-(fraction/visible*100)+'%';
      video.style.height=(100/visible)+'%';
      if(video.videoWidth&&video.videoHeight)frame.querySelector('.project-video-crop').style.aspectRatio=video.videoWidth+' / '+(video.videoHeight*visible);
      sync();
    };
    toggle.addEventListener('click',()=>{if(video.paused)video.play().catch(sync);else video.pause();});
    seek.addEventListener('input',()=>{if(Number.isFinite(video.duration)&&video.duration>0){video.currentTime=Number(seek.value)/100*video.duration;sync();}});
    ['play','pause','timeupdate','durationchange','ended'].forEach(event=>video.addEventListener(event,sync));
    video.addEventListener('loadedmetadata',crop);
    crop();
  });
}

function projectVisual(p){
  if(p.content.video)return projectVideo(p);
  if(p.content.previewPending)return `<div class="project-art"><span class="art-label">DASHBOARD PREVIEW</span><p class="core-note">Dashboard screenshot coming soon</p></div>`;
 const isAnatolab=Boolean(p.content.image);
 const label=p.id==='netradar'?'SIMULATED INTERFACE PREVIEW':(isAnatolab?'APPLICATION PREVIEW':'CONCEPT VIEW');
 let inner='';
 if(p.id==='netradar')inner=`<div class="netradar-preview" aria-hidden="true"><div class="preview-head"><span>NETRADAR</span><span>DEMO</span></div><div class="preview-values"><div><span>DOWNLOAD</span><strong>12.4</strong><span>Mbps</span></div><div><span>LATENCY</span><strong>28</strong><span>ms</span></div><div><span>PACKET LOSS</span><strong>0</strong><span>%</span></div></div><svg class="preview-chart" viewBox="0 0 400 90"><path d="M0 30H400M0 60H400M0 89H400" stroke="#29414c" fill="none"/><path d="M0 72L20 67L40 70L60 52L80 57L100 43L120 49L140 21L160 34L180 27L200 50L220 45L240 60L260 47L280 54L300 31L320 37L340 19L360 32L380 21L400 29" fill="none" stroke="#b8f07d" stroke-width="2.5"/></svg><div class="preview-bottom">REST / WEBSOCKET / WI-FI INTELLIGENCE</div></div>`;
 else if(p.id==='suricata')inner='<div class="terminal" aria-hidden="true"><span># Suricata / lab evidence excerpt</span><span class="green">alert icmp ... $HOME_NET</span><span>LAB ICMP Echo Request</span><span class="amber">[Drop] LAB IPS block test page</span><span class="green">"action": "blocked"</span></div>';
 else if(p.id==='open5gs')inner='<div class="core-visual" aria-hidden="true"><span>UE</span><i></i><span>AMF</span><span>SMF</span><span>UPF</span></div><p class="core-note">Open5GS / K3s / Calico</p>';
 else if(p.id==='ospf')inner='<svg class="mini-topology" viewBox="0 0 400 150" role="img" aria-label="OSPF routing area illustration"><path d="M65 80H153L200 40L247 80H335M153 80L200 120L247 80M200 40V120"/><g><circle cx="65" cy="80" r="15"/><circle cx="153" cy="80" r="12"/><circle cx="200" cy="40" r="12"/><circle cx="247" cy="80" r="12"/><circle cx="200" cy="120" r="12"/><circle cx="335" cy="80" r="15"/></g><text x="35" y="121">AREA 1</text><text x="175" y="17">AREA 0</text><text x="309" y="121">AREA 2</text></svg>';
 else if(p.id==='mediguard')inner='<div class="research-pair" aria-hidden="true"><div>PATIENT<small>REPORT INTAKE</small></div><div>CAREGIVER<small>VERIFY INTAKE</small></div></div><p class="core-note">ANDROID / TEAM PROJECT</p>';
  else if(p.id==='qos')inner='<div class="research-pair" aria-hidden="true"><div>OSPF<small>BASELINE</small></div><div>OSPF + PBR<small>POLICY-BASED</small></div></div><p class="core-note">DELAY / JITTER / LOSS / THROUGHPUT</p>';
 else inner=`<img src="${esc(p.content.image)}" alt="${esc(p.content.imageAlt || (p.id === 'road_rush' ? 'ROAD RUSH gameplay showing the village road, traffic, score, and speed' : 'AnatoLab application showing the 3D muscle model and information panel'))}" class="project-preview-img" width="1917" height="1168" loading="lazy" decoding="async" />`;
 return `<div class="project-art">${isAnatolab?'':`<span class="art-label">${label}</span>`}${inner}</div>`;
}
function renderProjects(){
 const c=COPY,list=visibleProjects();
 $('#project-grid').innerHTML=list.length?list.map(p=>{const t=textFor(p),m=PROJECT_META[p.id];return `<article class="project-card ${p.featured?'featured':''}">${projectVisual(p)}<div class="card-copy"><div class="card-meta">${esc(m?.date||'2026')} / ${esc(t.status)}</div><h3>${esc(m?.name||t.title)}</h3><p>${esc(t.desc)}</p>${tags(p.tags)}<div class="card-actions"><button class="button secondary" data-project="${p.id}">${c.caseStudy}</button>${p.id==='netradar'?`<button class="button primary" data-demo>${c.liveDemo}</button>`:''}${safeUrl(p.repository)?`<a class="button secondary" href="${esc(p.repository)}" target="_blank" rel="noopener noreferrer">GitHub</a>`:''}</div></div></article>`}).join(''):`<div class="empty-projects"><p>${c.noProjects}</p><button class="button secondary" id="reset-filters">${c.resetFilters}</button></div>`;
 $('#project-count').textContent=`${list.length} ${c.count}`;
 $$('[data-filter]').forEach(b=>{const on=b.dataset.filter===selectedFilter;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));});
 $('#project-total').textContent=String(PROJECTS.length);
  initProjectVideos();
}
function labChart(){const c=COPY;return `<div class="lab-chart"><h3>${c.metricsTitle}</h3><div class="lab-bar-row"><span>UPF gateway</span><div class="lab-bar"><i style="width:29.8%"></i></div><strong>4.056 ms</strong></div><div class="lab-bar-row"><span>8.8.8.8</span><div class="lab-bar"><i style="width:100%"></i></div><strong>13.617 ms</strong></div><p>${c.metricsNote}</p></div>`;}
function renderCase(id){
 const p=PROJECTS.find(p=>p.id===id);if(!p)return;
 const t=textFor(p),c=COPY;
 $('#dialog-content').innerHTML=`<div class="dialog-head"><p class="eyebrow">${esc(p.type)}</p><h2 id="dialog-title">${esc(t.title)}</h2><p>${esc(t.desc)}</p><span class="dialog-status">${esc(t.status)}</span></div><div class="dialog-body"><div class="result-grid">${t.results.map(([a,b])=>`<div><strong>${esc(a)}</strong><span>${esc(b)}</span></div>`).join('')}</div>${p.id==='open5gs'?labChart():''}<div class="dialog-section"><h3>${c.context}</h3><p>${esc(t.context)}</p></div><div class="dialog-section"><h3>${c.work}</h3><ul>${t.work.map(w=>`<li>${esc(w)}</li>`).join('')}</ul></div><div class="dialog-section"><h3>${c.validation}</h3><p>${esc(t.validation)}</p></div><div class="dialog-section"><h3>${c.learning}</h3><p>${esc(t.learning)}</p></div>${tags(p.tags)}<div class="dialog-actions"><button class="button secondary" data-case-export="${p.id}">${c.download}</button>${safeUrl(p.repository)?`<a class="button secondary" href="${esc(p.repository)}" target="_blank" rel="noopener noreferrer">${c.viewRepository}</a>`:''}${p.id==='netradar'?`<button class="button primary" data-case-demo>${c.openDemo}</button>`:''}</div><p class="dialog-note">${esc(t.note)}</p></div>`;
 $('#project-dialog .dialog-close').setAttribute('aria-label',c.close);
}
function renderJourney(){
 $('#journey-list').innerHTML=JOURNEY.map(j=>`<article class="journey-item"><span class="mono">${j.date}</span><h3>${esc(j.title)}</h3><p>${esc(j.body)}</p>${tags(j.tags)}</article>`).join('');
 $('#experience-list').innerHTML=EXPERIENCES.map(e=>`<article class="experience-card"><div class="experience-meta"><span class="mono">2026</span><p>${esc(e.role)}</p></div><div><h3>${esc(e.title)}</h3><p class="org">${esc(e.organization)}</p><ul>${e.points.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>${tags(e.tags)}<button class="text-link" data-project="${e.project}">${COPY.caseStudy}</button></div></article>`).join('');
 $('#skill-list').innerHTML=SKILLS.map(s=>`<article class="skill-card"><h3>${s.title}</h3><p>${s.description}</p>${tags(s.tags)}</article>`).join('');
}
function renderCredentials(){
 $('#credentials').hidden=CERTIFICATIONS.length===0;
 $('#certification-nav').hidden=CERTIFICATIONS.length===0;
 $('#credential-filters').hidden=new Set(CERTIFICATIONS.map(c=>c.category||'Other')).size<2;
 $('#credentials .carousel-actions').hidden=CERTIFICATIONS.length<2;
 if(!CERTIFICATIONS.length)return;
 const categories=['all',...new Set(CERTIFICATIONS.map(c=>c.category||'Other'))];
 if(!categories.includes(credentialCategory))credentialCategory='all';
 $('#credential-filters').innerHTML=categories.map(cat=>`<button data-credential-category="${esc(cat)}" aria-pressed="${cat===credentialCategory}">${cat==='all'?COPY.credentialAll:esc(cat)}</button>`).join('');
 const list=CERTIFICATIONS.filter(c=>credentialCategory==='all'||(c.category||'Other')===credentialCategory);
 credentialIndex=Math.max(0,Math.min(credentialIndex,list.length-1));
 const c=list[credentialIndex];
 const href=c?(safeUrl(c.url)||(/^\.\/[a-z0-9-]+\.pdf$/i.test(c.url||'')?c.url:'')):'';
 $('#credential-card').innerHTML=c?`<article class="credential-entry"><div class="credential-symbol" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 3 20 6v6c0 4-4 7-8 9-4-2-8-5-8-9V6Z"/><path d="m8 12 3 3 5-6"/></svg></div><div class="credential-details"><p class="eyebrow">${esc(c.issuer||'')}</p><h3>${esc(c.title)}</h3><p class="credential-type">${esc(c.type||'Certificate')}</p><p class="credential-date">Issued ${esc(c.issued||c.year||'')}</p>${c.description?`<p class="credential-description">${esc(c.description)}</p>`:''}${href?`<a class="button secondary small" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${COPY.credentialView} (PDF)</a>`:''}</div></article>`:'';
 $('#credential-count').textContent=`${list.length?credentialIndex+1:0} / ${list.length}`;
 $('#credential-prev').disabled=credentialIndex<=0;$('#credential-next').disabled=credentialIndex>=list.length-1;
}
function renderOrganizations(){
 const c=COPY,empty=ORGANIZATIONS.length===0;
 $('#organizations').hidden=empty;
 $('#organization-nav').hidden=empty;
 $('#export-organization-note').hidden=empty;
 $('#organization-list').innerHTML=ORGANIZATIONS.map(o=>{const t=o;return `<article class="organization-card"><div class="organization-meta"><p class="mono">${esc(o.period)}</p><span>${esc(o.location)}</span><span class="organization-kind">${esc(c[o.category==='committee'?'committeeLabel':'organizationLabel'])}</span>${o.ongoing?`<span class="organization-ongoing"><i aria-hidden="true"></i>${esc(c.organizationOngoing)}</span>`:''}</div><div class="organization-content"><h3>${esc(t.role)}</h3><p class="organization-name">${esc(o.name)}</p><ul>${t.points.map(point=>`<li>${esc(point)}</li>`).join('')}</ul></div></article>`;}).join('');
}
function renderContent(){
 const c=COPY;document.documentElement.lang='en';
 $$('[data-i18n]').forEach(el=>{if(c[el.dataset.i18n]!==undefined)el.textContent=c[el.dataset.i18n];});
 $$('[data-i18n-html]').forEach(el=>{if(c[el.dataset.i18nHtml]!==undefined)el.innerHTML=c[el.dataset.i18nHtml];});
 $('#project-search').placeholder=c.searchPlaceholder;$('#project-search').setAttribute('aria-label',c.searchLabel);
 $('#main-nav').setAttribute('aria-label','Main navigation');
 $('.skip-link').textContent='Skip to content';
 $('.filters').setAttribute('aria-label','Filter projects');
 $('.focus-tabs').setAttribute('aria-label','Areas of exploration');
 $('.demo-close').setAttribute('aria-label','Close demo');
 $('.export-close').setAttribute('aria-label',c.closeExport);
 $('#export-language').textContent=c.exportLanguage;
 $('#menu-toggle').setAttribute('aria-label',c[$('#menu-toggle').getAttribute('aria-expanded')==='true'?'menuClose':'menuOpen']);
 renderProjects();renderJourney();renderCredentials();renderOrganizations();renderScene();applyTheme(theme);applyMotion(false);updateDemo();
 if(activeProject)renderCase(activeProject);
 if($('#export-dialog').open)renderExportChoices();
}
function applyTheme(value){theme=value==='light'?'light':'dark';document.documentElement.dataset.theme=theme;$('#theme-toggle').innerHTML=icon(theme==='dark'?'sun':'moon');$('#theme-toggle').setAttribute('aria-label',COPY[theme==='dark'?'themeLight':'themeDark']);$('meta[name="theme-color"]').setAttribute('content',theme==='dark'?'#0b1219':'#f5f8fb');storage.set('portfolio-theme',theme);}
function renderScene(){const key={routing:'Route',observability:'Observe',security:'Secure'}[scene];$('#hero-scene').dataset.focus=scene;$('#scene-title').textContent=COPY['scene'+key];$('#scene-description').textContent=COPY['scene'+key+'Text'];$$('[data-scene]').forEach(b=>{const selected=b.dataset.scene===scene;b.setAttribute('aria-selected',String(selected));b.tabIndex=selected?0:-1;});}
function applyMotion(persist=true){
 document.documentElement.dataset.motion=motionEnabled?'on':'off';$('#motion-toggle').innerHTML=icon(motionEnabled?'pause':'play');$('#motion-toggle').setAttribute('aria-pressed',String(!motionEnabled));$('#motion-toggle').setAttribute('aria-label',COPY[motionEnabled?'pauseMotion':'playMotion']);
 const svg=$('.network-sculpture');if(motionEnabled)svg.unpauseAnimations?.();else svg.pauseAnimations?.();
 if(persist)storage.set('portfolio-motion',motionEnabled?'on':'off');
}
function showToast(message){$('#toast').textContent=message;$('#toast').classList.add('visible');clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>$('#toast').classList.remove('visible'),3200);}
function syncScrollLock(){document.body.classList.toggle('dialog-open',!!document.querySelector('dialog[open]'));}
function openModal(id,trigger){const d=$('#'+id);modalTriggers.set(id,trigger||document.activeElement);if(!d.open)d.showModal();syncScrollLock();d.scrollTop=0;}
function openCase(id,trigger){activeProject=id;renderCase(id);openModal('project-dialog',trigger);}
function renderExportChoices(){$('#export-project-options').innerHTML=PROJECTS.map(p=>{const t=textFor(p);return `<label class="project-choice"><input type="checkbox" name="projects" value="${p.id}" ${exportSelection.has(p.id)?'checked':''}><span><strong>${esc(PROJECT_META[p.id]?.name||t.title)}</strong><small>${esc(t.status)}</small></span></label>`;}).join('');$('#export-language').textContent=COPY.exportLanguage;}
function openExport(trigger,ids){exportSelection=new Set(ids||(visibleProjects().length?visibleProjects():PROJECTS).map(p=>p.id));renderExportChoices();$('#export-error').textContent='';openModal('export-dialog',trigger);}
async function copyText(text,message,trigger){
 try{await navigator.clipboard.writeText(text);showToast(message);}
 catch{activeProject=null;$('#dialog-content').innerHTML=`<div class="dialog-head"><h2 id="dialog-title">${COPY.copyProfile}</h2><p>${COPY.manualCopy}</p></div><div class="dialog-body"><textarea class="copy-fallback" readonly aria-label="Copy text">${esc(text)}</textarea></div>`;openModal('project-dialog',trigger);$('.copy-fallback').select();}
}
function updateDemo(){
 const c=COPY,last=demo.values.at(-1),up=demo.busy?8.4+Math.sin(demo.tick*.8)*1.3:2.1+Math.sin(demo.tick*.8)*.5,ping=demo.busy?Math.round(51+Math.sin(demo.tick*.5)*10):Math.round(28+Math.sin(demo.tick*.5)*3);
 $('#demo-down').innerHTML=`${last.toFixed(1)} <small>Mbps</small>`;$('#demo-up').innerHTML=`${up.toFixed(1)} <small>Mbps</small>`;$('#demo-ping').innerHTML=`${ping} <small>ms</small>`;$('#demo-loss').innerHTML=`${demo.busy?'1.2':'0'} <small>%</small>`;
 const points=demo.values.map((v,i)=>`${(i*660/(demo.values.length-1)).toFixed(1)},${(178-Math.min(100,v)*1.6).toFixed(1)}`);
 $('#demo-line').setAttribute('points',points.join(' '));$('#demo-area').setAttribute('d',`M0 180L${points.join('L')}L660 180Z`);
 $('#demo-status').textContent=c[demo.busy?'demoBusy':'demoHealthy'];$('#demo-status').classList.toggle('busy',demo.busy);$('#demo-play').textContent=c[demo.running?'demoPause':'demoPlay'];
}
function stopDemo(){demo.running=false;clearInterval(demo.timer);demo.timer=null;updateDemo();}
function toggleDemo(){if(demo.running){stopDemo();return;}demo.running=true;updateDemo();demo.timer=setInterval(()=>{demo.tick++;const base=demo.busy?69:15,amplitude=demo.busy?16:5;demo.values.push(Math.max(0,base+Math.sin(demo.tick*.65)*amplitude+Math.cos(demo.tick*.37)*3));demo.values.shift();updateDemo();},850);}
function openDemo(trigger){stopDemo();openModal('demo-dialog',trigger);}
function closeMenu(){$('#main-nav').classList.remove('open');$('#menu-toggle').setAttribute('aria-expanded','false');$('#menu-toggle').setAttribute('aria-label',COPY.menuOpen);}

$('#theme-toggle').addEventListener('click',()=>applyTheme(theme==='dark'?'light':'dark'));
$('#motion-toggle').addEventListener('click',()=>{motionEnabled=!motionEnabled;applyMotion();});
if(storage.get('portfolio-motion','')==='off')motionEnabled=false;
reducedMotion.addEventListener('change',e=>{if(e.matches){motionEnabled=false;applyMotion();}});
$('.focus-tabs').addEventListener('click',e=>{const button=e.target.closest('[data-scene]');if(button){scene=button.dataset.scene;renderScene();}});
$('.focus-tabs').addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const order=['routing','observability','security'];let i=order.indexOf(scene);i=e.key==='Home'?0:e.key==='End'?2:(i+(e.key==='ArrowRight'?1:2))%3;scene=order[i];renderScene();$(`[data-scene="${scene}"]`).focus();});
$('.filters').addEventListener('click',e=>{const b=e.target.closest('[data-filter]');if(b){selectedFilter=b.dataset.filter;renderProjects();}});
$('#project-search').addEventListener('input',e=>{searchTerm=e.target.value.trim();renderProjects();});
document.addEventListener('click',e=>{
 const caseButton=e.target.closest('[data-project]');if(caseButton){openCase(caseButton.dataset.project,caseButton);return;}
 const demoButton=e.target.closest('[data-demo]');if(demoButton){openDemo(demoButton);return;}
 if(e.target.closest('#reset-filters')){selectedFilter='all';searchTerm='';$('#project-search').value='';renderProjects();}
});
$('#dialog-content').addEventListener('click',e=>{
 const exportButton=e.target.closest('[data-case-export]');if(exportButton){const id=exportButton.dataset.caseExport;$('#project-dialog').close();openExport(modalTriggers.get('project-dialog'),[id]);}
 if(e.target.closest('[data-case-demo]')){$('#project-dialog').close();openDemo(modalTriggers.get('project-dialog'));}
});
$$('dialog').forEach(d=>{
 d.querySelector('.dialog-close')?.addEventListener('click',()=>d.close());
 d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}});
 d.addEventListener('close',()=>{if(d.id==='demo-dialog')stopDemo();if(d.id==='project-dialog')activeProject=null;syncScrollLock();if(!document.querySelector('dialog[open]')){const trigger=modalTriggers.get(d.id);if(trigger?.isConnected)trigger.focus();}});
});
$$('.export-trigger').forEach(b=>b.addEventListener('click',()=>openExport(b)));
$('#export-project-options').addEventListener('change',e=>{if(e.target.name==='projects'){if(e.target.checked)exportSelection.add(e.target.value);else exportSelection.delete(e.target.value);$('#export-error').textContent='';}});
$('#select-all').addEventListener('click',()=>{exportSelection=new Set(PROJECTS.map(p=>p.id));renderExportChoices();$('#export-error').textContent='';});
$('#select-focus').addEventListener('click',()=>{exportSelection=new Set(PROJECTS.filter(p=>p.category!=='development').map(p=>p.id));renderExportChoices();$('#export-error').textContent='';});
$('#export-form').addEventListener('submit',e=>{e.preventDefault();const form=new FormData(e.currentTarget),ids=form.getAll('projects');if(!ids.length){$('#export-error').textContent=COPY.exportEmpty;return;}try{PortfolioPDF.download({profile:PROFILE,projects:PROJECTS,skills:SKILLS,copy:COPY,organizations:ORGANIZATIONS,certifications:CERTIFICATIONS,format:form.get('format'),selectedIds:ids});$('#export-dialog').close();showToast(COPY.exportSuccess);}catch(error){$('#export-error').textContent=COPY.exportFailure;console.error('PDF export failed',error);}});
$('#email-link').href='mailto:'+PROFILE.email;$('#email-link').textContent=PROFILE.email;
$('#copy-email').addEventListener('click',e=>copyText(PROFILE.email,COPY.emailCopied,e.currentTarget));
$('#copy-profile').addEventListener('click',e=>copyText([COPY.profile,PROFILE.email,PROFILE.linkedin,PROFILE.github].filter(Boolean).join('\n'),COPY.copied,e.currentTarget));
$('#demo-play').addEventListener('click',toggleDemo);
$('#demo-scenario').addEventListener('click',()=>{demo.busy=!demo.busy;demo.tick=0;const base=demo.busy?69:15;demo.values=Array.from({length:30},(_,i)=>base+Math.sin(i*.65)*(demo.busy?16:5)+Math.cos(i*.37)*3);updateDemo();});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopDemo();});
$('#menu-toggle').addEventListener('click',()=>{const on=$('#menu-toggle').getAttribute('aria-expanded')!=='true';$('#main-nav').classList.toggle('open',on);$('#menu-toggle').setAttribute('aria-expanded',String(on));$('#menu-toggle').setAttribute('aria-label',COPY[on?'menuClose':'menuOpen']);});
$('#main-nav').addEventListener('click',e=>{if(e.target.closest('a'))closeMenu();});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});
$('#credential-filters').addEventListener('click',e=>{const b=e.target.closest('[data-credential-category]');if(b){credentialCategory=b.dataset.credentialCategory;credentialIndex=0;renderCredentials();}});
$('#credential-prev').addEventListener('click',()=>{credentialIndex--;renderCredentials();});$('#credential-next').addEventListener('click',()=>{credentialIndex++;renderCredentials();});
let scrollFrame=0;
function updateScroll(){
 const available=document.documentElement.scrollHeight-window.innerHeight;
 $('#reading-progress').style.width=(available>0?Math.min(100,Math.max(0,window.scrollY/available*100)):0)+'%';
 let active='';
 for(const id of ['journey','experience','projects','skills','credentials','organizations','connect']){const section=$('#'+id);if(!section.hidden&&section.getBoundingClientRect().top<=160)active=id;}
 if(available>0&&window.scrollY>=available-5)active='connect';
 $$('#main-nav a').forEach(a=>{const on=a.getAttribute('href')==='#'+active;a.classList.toggle('active',on);if(on)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});
}
function queueScroll(){cancelAnimationFrame(scrollFrame);scrollFrame=requestAnimationFrame(updateScroll);}
window.addEventListener('scroll',queueScroll,{passive:true});window.addEventListener('resize',queueScroll);window.addEventListener('hashchange',queueScroll);
renderContent();updateScroll();