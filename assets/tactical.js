/* Tactical SPA: hash navigation and local dossiers; no fetch or page reload for content. */
(() => {
  const P=window.Portfolio,D=window.PortfolioDocuments;
  const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const panel=document.getElementById('view-content'),modal=document.getElementById('dossier-modal');
  const nav=['overview','blog','projects','about','resume','research','contact','logos','widgets'];
  const names=['OVERVIEW','FIELD NOTEBOOK','PROJECT INDEX','OWNER PROFILE','RESUME','RESEARCH','CONTACT','LOGO DESIGN','SESSION WIDGETS'];
  const studioPaths={overview:'/#intro',blog:'/#notebook',projects:'/#work',about:'/#profile',resume:'/resume/',research:'/#research',contact:'/#contact',logos:'/design/logos/',widgets:'/'};
  let currentView='overview',lastFocus=null;
  const motion=matchMedia('(prefers-reduced-motion: reduce)'),scrambleRuns=new WeakMap();
  // Decode only newly opened headings. Accessible labels retain the final wording.
  function revealText(scope){
    if(motion.matches||window.PortfolioMotion?.enabled===false)return;
    scope.querySelectorAll('.view-heading h2,.view-heading .hud-label,.hud-record h3,.feature-copy h3,.hud-research-record h3,.logo-project h2,#dossier-title,.dossier-content h2,.dossier-content h3').forEach(el=>{
      const bounds=el.getBoundingClientRect(),clip=(el.closest('#view-content,.dossier-content')||scope).getBoundingClientRect();if(!bounds.width||bounds.bottom<=clip.top||bounds.top>=clip.bottom)return;
      const run=Symbol();scrambleRuns.set(el,run);const label=el.textContent;el.setAttribute('aria-label',label);
      const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),nodes=[];let node;
      while(node=walker.nextNode())nodes.push([node,node.nodeValue]);
      const chars='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/+#_';let start,last=0;
      function frame(now){
        if(!el.isConnected||scrambleRuns.get(el)!==run)return;
        if(start===undefined)start=now;const progress=motion.matches||window.PortfolioMotion?.enabled===false?1:Math.min(1,(now-start)/640);
        if(now-last>40||progress===1){last=now;for(const [node,text] of nodes){const end=Math.ceil(text.length*progress);node.nodeValue=Array.from(text,(c,i)=>i<end||/\s/.test(c)?c:chars[Math.floor(Math.random()*chars.length)]).join('');}}
        if(progress<1)requestAnimationFrame(frame);else el.removeAttribute('aria-label');
      }
      requestAnimationFrame(frame);
    });
  }
  // Native dialog stays in the top layer, but its frame follows the main panel.
  const main=document.getElementById('view-panel');
  function placeDossier(){
    const r=main.getBoundingClientRect();
    modal.style.left=r.left+'px';modal.style.top=r.top+'px';modal.style.width=r.width+'px';modal.style.height=r.height+'px';
  }
  new ResizeObserver(placeDossier).observe(main);window.addEventListener('resize',placeDossier);

  const record=(path,title,text,extra='')=>`<a class="hud-record" href="#${path.replace(/^\//,'').replace(/\/$/,'')}"><small>${extra}</small><h3>${escape(title)}</h3><p>${escape(text)}</p><span>OPEN DOSSIER ↗</span></a>`;
  const projects=()=>P.projects.map((p,i)=>record(p.path,p.title,p.text,'0'+(i+1)+' / '+escape(p.category.toUpperCase()))).join('');
  const notes=()=>P.articles.map(p=>record(p.path,p.title,p.text||'Work, research, and the thinking behind it.',escape(p.date)+' / '+escape(p.kind.toUpperCase()))).join('');
  const logoLoads=new Map(),assetLoads=new Map();
  const logoAsset=file=>{if(!assetLoads.has(file))assetLoads.set(file,new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=P.url(file);script.onload=resolve;script.onerror=reject;document.head.append(script);}));return assetLoads.get(file);};
  const loadLogos=(path='/design/logos/')=>{
    if(!/^\/design\/logos\/(?:[a-z0-9-]+\/)?$/.test(path))return Promise.reject(Error('Invalid logo path'));
    if(!logoLoads.has(path)){const slug=path==='/design/logos/'?'index':path.split('/').filter(Boolean).at(-1);logoLoads.set(path,(async()=>{await logoAsset('/assets/logos/documents/'+slug+'.js?v=23');await logoAsset('/assets/logos.js?v=23');})());}return logoLoads.get(path);
  };
  // Warm the collection on navigation intent; idle work yields to interaction.
  const warmLogos=()=>{if(navigator.connection?.saveData)return;loadLogos().catch(()=>{});};
  const warmDossier=e=>{if(navigator.connection?.saveData)return;const a=e.target.closest('[data-document]');if(a?.dataset.document.startsWith('/design/logos/'))loadLogos(a.dataset.document).catch(()=>{});else if(e.target.closest('a[href="#logos"],a[href="#design/logos"]'))warmLogos();};
  document.addEventListener('pointerover',warmDossier,{passive:true});
  document.addEventListener('focusin',warmDossier);
  if('requestIdleCallback' in window)requestIdleCallback(warmLogos,{timeout:4000});
  const resolveLocal=root=>root.querySelectorAll('a[href],img[src]').forEach(el=>{const attr=el.tagName==='IMG'?'src':'href',value=el.getAttribute(attr);if(value.startsWith('/'))el.setAttribute(attr,P.url(value));});
  function render(view){
    currentView=view;document.body.dataset.view=view;
    document.querySelectorAll('.hud-nav a,.hud-mobile-nav a').forEach(a=>{if(a.hash==='#'+view)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
    document.querySelector('.studio-switch').href=P.url(studioPaths[view]);
    document.getElementById('hud-more-toggle').classList.toggle('current',['resume','research','contact','logos','widgets'].includes(view));
    const index=nav.indexOf(view);document.getElementById('view-code').textContent='SECTION '+String(index+1).padStart(2,'0')+' / '+(view==='overview'?'EXECUTIVE BRIEF':names[index]);document.getElementById('view-status').textContent='VIEW 0'+(index+1)+' / '+names[index];
    const heading=(label,title,description='')=>`<div class="view-heading"><span class="release-stamp" aria-hidden="true">PUBLIC RECORD<br>RELEASED</span><p class="hud-label">${label}</p><h2>${title}</h2>${description?'<div class="hud-scroll-statement"><p>'+description+'</p></div>':''}</div>`;
    if(view==='overview'){
      const latest=P.articles[0],artwork=latest.path==='/blog/uk-php2shell-cyber-emergency/'?'/assets/images/blog/php2shell-social.png':'/assets/images/social.png';
      panel.innerHTML=`${heading('PERSONNEL RECORD / MA-001','IDEAS INTO<br><em>WORKING SYSTEMS</em>','I build software, lead engineering teams, and work on applied research.')}<p class="dossier-brief">Connecting research, engineering, and people to deliver working systems.</p><div class="overview-stats"><div><b>10+</b><span>YEARS BUILDING<br>SOFTWARE &amp; TEAMS</span></div><div><b>04</b><span>PROJECT DOSSIERS<br>REAL-WORLD SYSTEMS</span></div><div><b>02</b><span>CS DEGREES<br>ACADEMIC FOUNDATION</span></div></div><div class="view-section-title"><span>FIELD NOTEBOOK / LATEST ENTRY</span><a href="#blog">ALL NOTES ↗</a></div><article class="dossier-feature"><a href="#${latest.path.slice(1,-1)}" aria-label="Read ${escape(latest.title)}"><img src="${P.url(artwork)}" alt="Artwork for ${escape(latest.title)}" width="1200" height="630" decoding="async"></a><div class="feature-copy"><p class="hud-label">${escape(latest.date)} / ${escape(latest.kind.toUpperCase())}</p><h3><a href="#${latest.path.slice(1,-1)}">${escape(latest.title)}</a></h3><p>${escape(latest.text)}</p><a href="#${latest.path.slice(1,-1)}">READ DOSSIER ↗</a></div></article><div class="view-section-title"><span>SELECTED OPERATIONS / ENGINEERING</span><a href="#projects">PROJECT INDEX ↗</a></div><div class="overview-projects">${P.projects.slice(0,2).map((p,i)=>`<a href="#${p.path.slice(1,-1)}"><span>0${i+1}</span><b>${escape(p.title)}</b><small>${escape(p.category)}</small><i>↗</i></a>`).join('')}</div>`;
    }
    if(view==='projects')panel.innerHTML=`${heading('ENGINEERING / PROJECT INDEX','SELECTED WORK.','Industrial AI, acoustic intelligence, physical modelling, and research delivery.')}<div class="hud-record-grid">${projects()}</div><button class="hud-button" data-document="/projects/android-apps/">ANDROID / 09 APPS &amp; GAMES ↗</button><div class="view-section-title personal-tactical-heading"><span>PERSONAL PROJECTS</span><a href="#projects/my">VIEW ALL ↗</a></div><div class="personal-tactical-list">${P.personalProjects.map(p=>`<a class="personal-tactical-record" href="#${p.path.slice(1,-1)}"><img src="${P.url(p.image)}" alt="Our Sofa, a modular furniture design" width="768" height="512" loading="lazy" decoding="async"><div><small>${escape(p.category.toUpperCase())}</small><h3>${escape(p.title)}</h3><p>${escape(p.text)}</p><span>OPEN DOSSIER ↗</span></div></a>`).join('')}</div>`;
    if(view==='blog')panel.innerHTML=`${heading('WRITING / FIELD NOTES','THE NOTEBOOK.','AI, engineering, research, and the process of building. AI assistance is disclosed on each note.')}<label class="hud-search">SEARCH NOTES<input type="search" id="hud-note-search" placeholder="Title or topic…"></label><div class="hud-note-list">${notes()}</div><p class="hud-empty" hidden>No notes match your search.</p>`;
    if(view==='about')panel.innerHTML=`${heading('OWNER / BACKGROUND','ENGINEER.<br>RESEARCHER. LEADER.','Based in Dhaka, Bangladesh. Working across software, AI, and deep-tech research.')}<div class="hud-summary"><p>I started in game and web development in 2014. My work now spans technology strategy, full-stack systems, interpretable machine learning, and research delivery.</p><div class="capability-grid"><div><b>BUILD</b><span>Software architecture<br>Cloud & full-stack systems</span></div><div><b>RESEARCH</b><span>AI & machine learning<br>Quantum systems</span></div><div><b>LEAD</b><span>Technical direction<br>Engineering teams</span></div></div><button class="hud-button" data-document="/about/">READ FULL PROFILE ↗</button></div>`;
    if(view==='resume')panel.innerHTML=`${heading('CAREER / EXPERIENCE','THE RESUME.','Engineering, leadership, and applied research.')}<div class="hud-timeline">${[['2023 → NOW','CTO','Quantonova'],['2020 → 2023','CTO','143Play'],['2016 → 2020','Software & game engineer','143Play'],['2014 → 2016','Game & web developer','143Play']].map(([date,role,org])=>`<div><span>${date}</span><h3>${role}</h3><p>${org}</p></div>`).join('')}</div><div class="hud-summary"><p>MSc, Computer Science / Jahangirnagar University, 2017<br>BSc, Computer Science / Daffodil International University, 2016</p><button class="hud-button" data-document="/resume/">OPEN FULL RESUME ↗</button></div>`;
    if(view==='research')panel.innerHTML=`${heading('RESEARCH / PUBLICATIONS','FOLLOW THE EVIDENCE.','Quantum error correction, reinforcement learning, and applied computing.')}<div class="research-records">${P.research.map(([title,topic],i)=>`<button data-document="/research/" class="hud-research-record"><span>0${i+1} / PUBLISHED RESEARCH</span><h3>${escape(title)}</h3><p>${escape(topic)} <b>↗</b></p></button>`).join('')}</div><button class="hud-button" data-document="/research/">ALL PUBLICATIONS & SOURCES ↗</button>`;
    if(view==='contact')panel.innerHTML=`${heading('CONTACT / OPEN CHANNEL','START A CONVERSATION.','Engineering, research collaboration, or turning an idea into a working system.')}${P.contactForm}<div class="hud-contact-links"><a href="https://www.linkedin.com/in/imalimohsin/"><span>LINKEDIN</span><b>/in/imalimohsin</b><i>↗</i></a></div><p class="contact-location">DHAKA, BANGLADESH / UTC +06</p>`;
    if(view==='logos'){panel.innerHTML=heading('DESIGN / VISUAL IDENTITIES','LOGO ARCHIVE.','48 projects / 86 version previews. Search by name, filename or year.');loadLogos().then(()=>{if(currentView!=='logos')return;panel.innerHTML=D['/design/logos/'].html;panel.querySelector('h1')?.remove();panel.querySelector('.content-breadcrumbs')?.remove();resolveLocal(panel);PortfolioLogoSearch.init(panel,{query:new URL(location.href).searchParams.get('q')||''});if(!modal.open){revealText(panel);window.PortfolioTacticalReveals?.reveal(panel);}}).catch(()=>{if(currentView==='logos')panel.innerHTML='<p>Archive unavailable.</p><a href="'+P.url('/design/logos/')+'">Open Studio logo archive ↗</a>';});}
    if(view==='widgets')panel.innerHTML=heading('SESSION / LOCAL READOUT','SESSION WIDGETS.','The globe and visitor instruments show available browser details and optional location information. IP positions are approximate.');
    panel.querySelector('#hud-note-search')?.addEventListener('input',e=>{let count=0;panel.querySelectorAll('.hud-note-list .hud-record').forEach(card=>{card.hidden=!card.textContent.toLowerCase().includes(e.target.value.toLowerCase());if(!card.hidden)count++;});panel.querySelector('.hud-empty').hidden=count>0;});
    panel.scrollTop=0;revealText(panel);window.PortfolioTacticalReveals?.reveal(panel);
  }
  async function openDocument(path,query=''){
    if(path.startsWith('/design/logos/')){const expected=location.hash;try{await loadLogos(path);}catch{location.href=P.url(path);return;}if(location.hash!==expected)return;}

    const doc=D[path];if(!doc)return;lastFocus=document.activeElement;
    document.getElementById('dossier-title').textContent=doc.title.replace(/&amp;/g,'&');
    const studioURL=new URL(P.url(path));if(query)studioURL.searchParams.set('q',query);document.querySelector('.studio-switch').href=studioURL.href;
    const body=document.getElementById('dossier-content');body.innerHTML=doc.html;
    body.querySelector('h1')?.remove();
    const ids=new Map();body.querySelectorAll('[id]').forEach(el=>{const old=el.id;el.id='dossier-'+old;ids.set(old,el.id);});
    body.querySelectorAll('[for],[aria-labelledby],[aria-describedby],[aria-controls]').forEach(el=>{for(const attr of ['for','aria-labelledby','aria-describedby','aria-controls'])if(el.hasAttribute(attr))el.setAttribute(attr,el.getAttribute(attr).split(/\s+/).map(id=>ids.get(id)||id).join(' '));});
    body.querySelectorAll('a[href^="#"]').forEach(link=>{const id=ids.get(link.getAttribute('href').slice(1));if(id)link.setAttribute('href','#'+id);});
    body.querySelectorAll('a[href],img[src]').forEach(el=>{const attr=el.tagName==='IMG'?'src':'href';const value=el.getAttribute(attr);if(value.startsWith('/'))el.setAttribute(attr,P.url(value));});
    body.querySelectorAll('x-copy-button[copy-current-url]').forEach(el=>el.setAttribute('text',location.href));
    body.querySelector('.detail-back')?.remove();
    body.querySelector('.resume-toolbar')?.remove();
    body.querySelector('.filter-row')?.remove();
    window.PortfolioLogoSearch?.init(body,{query});
    placeDossier();modal.showModal();document.getElementById('dossier-close').focus();body.scrollTop=0;revealText(modal);window.PortfolioTacticalReveals?.reveal(body);
  }
  function route(){
    let key;try{key=decodeURIComponent(location.hash.slice(1)).replace(/\/$/,'')||'overview';}catch{key='overview';}
    if(nav.includes(key)){if(modal.open)modal.close();render(key);return;}
    if(key==='design/logos'){if(modal.open)modal.close();render('logos');return;}
    const path='/'+key+'/';
    if(D[path]||path.startsWith('/design/logos/')){if(modal.open)modal.close();render(key.startsWith('design/logos')?'logos':nav.includes(key.split('/')[0])?key.split('/')[0]:'overview');openDocument(path,new URL(location.href).searchParams.get('q')||'');}else{if(modal.open)modal.close();render('overview');}
  }
  document.addEventListener('click',e=>{
    if(e.target.closest('a.skip')){e.preventDefault();if(document.body.dataset.view==='widgets')document.querySelector('.hud-widgets button:not(:disabled)')?.focus();else document.getElementById('view-panel').focus();return;}
    const button=e.target.closest('[data-document]');if(button){e.preventDefault();openDocument(button.dataset.document,window.PortfolioLogoSearch?.queryFrom(button)||'');return;}
    const link=e.target.closest('#dossier-content a[href]');if(!link)return;
    if(link.target==='_blank'||link.hasAttribute('download'))return;
    const fragment=link.getAttribute('href');
    if(fragment.startsWith('#')){const target=document.getElementById(fragment.slice(1));if(target&&document.getElementById('dossier-content').contains(target)){e.preventDefault();target.scrollIntoView({block:'start',behavior:motion.matches||window.PortfolioMotion?.enabled===false?'auto':'smooth'});target.setAttribute('tabindex','-1');target.focus({preventScroll:true});return;}}
    const u=new URL(link.href);if(u.origin===new URL(P.url('/')).origin){const base=new URL(P.url('/')).pathname;let path='/'+u.pathname.slice(base.length);path=path.replace(/index\.html$/,'');if(D[path]){e.preventDefault();modal.close();location.hash=path.slice(1,-1);}}
  });
  const close=()=>{modal.close();if(location.hash.slice(1).includes('/'))location.hash=currentView;if(lastFocus?.isConnected)lastFocus.focus();else document.getElementById('view-panel').focus();};
  document.getElementById('dossier-close').addEventListener('click',close);
  modal.addEventListener('close',()=>{if(modal.open)return;window.PortfolioTacticalReveals?.clear(modal);document.querySelector('.studio-switch').href=P.url(studioPaths[currentView]||'/');});
  modal.addEventListener('cancel',e=>{e.preventDefault();close();});
  modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();}});
  const more=document.getElementById('hud-more-modal'),moreButton=document.getElementById('hud-more-toggle');
  moreButton.addEventListener('click',()=>{more.showModal();moreButton.setAttribute('aria-expanded','true');});
  const closeMore=()=>{if(more.open)more.close();moreButton.setAttribute('aria-expanded','false');};
  document.getElementById('hud-more-close').addEventListener('click',closeMore);more.addEventListener('close',()=>moreButton.setAttribute('aria-expanded','false'));
  more.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMore));
  const tick=()=>{const now=new Date();const local=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).format(now);document.getElementById('hud-time').textContent=local;document.getElementById('hud-footer-clock').textContent=local;document.getElementById('hud-date').textContent=new Intl.DateTimeFormat('en-GB',{day:'2-digit',month:'short',year:'numeric'}).format(now).toUpperCase();document.getElementById('dhaka-time').textContent=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Dhaka',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).format(now);};
  tick();setInterval(tick,1000);window.addEventListener('hashchange',()=>{closeMore();route();});route();
})();
