/* Shared stage for every page: music that keeps playing between pages, the curtain between
   pages, section entrances and the light/dark switch.

   How the music survives a page change: the page the visitor lands on stays loaded and owns the
   Spotify player. Links to other pages of this site open in a full-screen layer above it, and the
   address bar, title and back button follow. Every page still works on its own when opened directly. */
(()=>{
const ROOT=new URL('.',document.currentScript.src),H=document.documentElement;
const rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const store=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let host=null;try{if(window.parent!==window&&window.parent.joeStage)host=window.parent.joeStage}catch(e){}

/* ---------- links ---------- */
const clean=u=>u.pathname.replace(/index\.html$/,'');
const isPage=u=>u.origin===ROOT.origin&&u.pathname.startsWith(ROOT.pathname)&&/(\/|\.html)$/.test(u.pathname);
document.addEventListener('click',e=>{
 if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 const a=e.target.closest('a[href]');if(!a||a.hasAttribute('download')||(a.target&&a.target!=='_self'))return;
 const u=new URL(a.href);if(!/^https?:$/.test(u.protocol))return;
 if(clean(u)===clean(location)&&u.origin===location.origin&&a.getAttribute('href')[0]==='#')return;
 if(isPage(u)){e.preventDefault();(host||stage).go(u.href)}
 else if(host){e.preventDefault();window.top.location.href=u.href}
});

/* ---------- light / dark ---------- */
{
const T=document.getElementById('theme'),mc=document.querySelector('meta[name=theme-color]');
const dark=()=>H.dataset.theme==='dark';
const paint=()=>{const d=dark();if(T){T.innerHTML=`<span aria-hidden="true">${d?'☀':'☾'}</span>`;T.setAttribute('aria-label',d?'Switch to light mode':'Switch to dark mode')}if(mc)mc.content=d?'#1e1e20':'#f6f1e9'};
const set=d=>{if(d)H.dataset.theme='dark';else delete H.dataset.theme;paint()};
let busy=false;
if(T)T.addEventListener('click',()=>{
 if(busy)return;const d=!dark(),save=()=>store('theme',d?'dark':'light');
 T.classList.remove('turn');
 if(!document.startViewTransition){set(d);save();T.classList.add('turn');return}
 busy=true;const r=T.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,R=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
 H.classList.add('theming');
 const v=document.startViewTransition(()=>set(d));
 v.ready.then(()=>H.animate(rm?{opacity:[0,1]}:{clipPath:[`circle(0px at ${x}px ${y}px)`,`circle(${R}px at ${x}px ${y}px)`]},{duration:rm?250:750,easing:'cubic-bezier(.65,0,.35,1)',pseudoElement:'::view-transition-new(root)'})).catch(()=>{});
 v.finished.finally(()=>{H.classList.remove('theming');busy=false;save()});
 T.classList.add('turn');
});
/* the page underneath (or above) follows */
addEventListener('storage',e=>{if(e.key==='theme')set(e.newValue==='dark')});
paint();
}

/* ---------- section to section ---------- */
if('IntersectionObserver' in window){
 const secs=[...document.querySelectorAll('section')].filter(s=>s.querySelector('h2'));
 secs.forEach(s=>{
  const h=s.querySelector('h2');let w=0;
  [...h.childNodes].forEach(n=>{
   const add=(t,el)=>{const o=document.createElement('span'),i=document.createElement('span');o.className='hl';o.style.setProperty('--w',w++);if(el)i.append(el);else i.textContent=t;o.append(i);return o};
   if(n.nodeType===3){const f=document.createDocumentFragment();n.textContent.split(/(\s+)/).forEach(t=>{if(t)f.append(/\s/.test(t)?t:add(t))});n.replaceWith(f)}
   else{const m=document.createComment('');n.replaceWith(m);m.replaceWith(add('',n))}
  });
  s.classList.add('st');
 });
 /* plays again each time a section comes back on screen */
 const io=new IntersectionObserver(es=>es.forEach(x=>x.target.classList.toggle('on',x.isIntersecting)),{rootMargin:'0px 0px -22% 0px'});
 secs.forEach(s=>io.observe(s));
 const nav=[...document.querySelectorAll('nav a[href^="#"]:not(.logo)')].map(a=>[a,document.querySelector(a.getAttribute('href'))]).filter(x=>x[1]);
 if(nav.length){const n=new IntersectionObserver(es=>es.forEach(x=>{const a=nav.find(y=>y[1]===x.target)[0];if(x.isIntersecting)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')}),{rootMargin:'-45% 0px -54% 0px'});nav.forEach(x=>n.observe(x[1]))}
}

/* ---------- slow light behind the page, numbers that count up ---------- */
{const a=document.createElement('div');a.className='amb';a.setAttribute('aria-hidden','true');document.body.prepend(a)}
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 const io=new IntersectionObserver(es=>es.forEach(x=>{if(!x.isIntersecting)return;io.unobserve(x.target);
  const el=x.target,full=el.textContent,t0=performance.now();el.style.fontVariantNumeric='tabular-nums';
  const f=t=>{const k=Math.min(1,Math.max(0,(t-t0)/900)),e=1-Math.pow(1-k,4);el.textContent=k<1?full.replace(/\d+/g,n=>Math.round(n*e)):full;if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}),{threshold:.6});
 document.querySelectorAll('.strip strong').forEach(e=>io.observe(e));
}

if(host)return; /* a page inside the layer leaves the player and the curtain to the page below */

/* ---------- page to page ---------- */
const C=document.createElement('div');C.id='curtain';C.setAttribute('aria-hidden','true');C.innerHTML='<span><b></b></span>';document.body.append(C);
const NAMES={'':'joe.','method/':'my method.','pitch/':'the pitch.','#hire':'the services.','#work':'the work.','#path':'the path.','#structure':'the structure.','#beyond':'beyond games.','#handbook':'the playbook.','#contact':'say hi.'};
const HOME=clean(location),TITLE=document.title;
let at=HOME,layer=null,busy=false,next=null;
const label=u=>(u.hash&&NAMES[u.hash])||NAMES[clean(u).slice(ROOT.pathname.length)]||'joe.';
const below=on=>{[...document.body.children].forEach(x=>{if(x!==layer&&x!==C&&x.id!=='np'&&x.id!=='sp'&&x.tagName!=='SCRIPT'&&x.tagName!=='DIALOG')x.inert=on});H.classList.toggle('staged',on);if(window.lenis)on?lenis.stop():lenis.start()};
const stage=window.joeStage={async go(href,push=true){
 const u=new URL(href);
 if(busy){next=[href,push];return}busy=true;
 try{
  C.querySelector('b').textContent=label(u);C.className='';C.getBoundingClientRect();C.className='in';
  const closed=wait(rm?260:600);
  if(clean(u)===HOME){
   await closed;if(push)history.pushState(null,'',u.href);
   if(layer){layer.remove();layer=null}below(false);document.title=TITLE;
   if(push){const t=u.hash&&document.querySelector(u.hash);const y=t?t.getBoundingClientRect().top+scrollY:0;if(window.lenis)lenis.scrollTo(y,{immediate:true,force:true});else scrollTo({top:y,behavior:'instant'})}
  }else{
   const f=document.createElement('iframe');f.id='stage-layer';f.title='Page';
   const loaded=new Promise((ok,no)=>{f.onload=ok;f.onerror=no;setTimeout(no,9000)});
   f.src=u.href;document.body.append(f);
   await Promise.all([loaded,closed]);
   const title=f.contentDocument.title;
   if(push)history.pushState(null,'',u.href);
   if(layer)layer.remove();layer=f;f.title=title;document.title=title;below(true);f.classList.add('on');f.contentWindow.focus();
  }
  at=clean(u);
  C.className='out';await wait(rm?300:530);C.className='';
 }catch(e){location.href=u.href;return}
 busy=false;if(next){const n=next;next=null;stage.go(...n)}
}};
addEventListener('popstate',()=>{if(busy||clean(location)!==at)stage.go(location.href,false)});

/* ---------- music: Joe's Spotify playlist; plays only when the visitor presses the button.
   Spotify's player is hidden; the popup shows the song. ---------- */
const w=document.createElement('div');
w.innerHTML=`<div id="sp" aria-hidden="true"><div id="spi"></div></div><div id="np"><div class="pop" id="pop" role="status"><small id="nps">Press ♪ to play</small><b id="npt">joe’s playlist</b><span id="npa">shuffled</span><div><button id="pp" type="button">Play</button><button id="shuf" type="button">Shuffle</button><a href="https://open.spotify.com/playlist/0P0Rgbv2oksGYXrTlj7VeR" target="_blank" rel="noopener">Spotify ↗</a></div></div><span class="hint" id="nph" aria-hidden="true">click for some music<br>while you explore ♪<svg viewBox="0 0 70 50" width="56" height="40"><path d="M4 8 C 30 4, 52 14, 58 38" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M49 31 L58 39 L62 28" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span><button class="chip2" id="npb" type="button" aria-label="Play joe’s playlist" aria-controls="pop"><i></i><i></i><i></i></button></div>`;
document.body.append(...w.children);
const $=id=>document.getElementById(id),N=$('np'),D=$('npb');
let tr=[['7eAZT1tIeaVMvljSx0Rgeb','Before I Let Go','Maze, Frankie Beverly'],['7I2GzEUE2hADoq9uuAvYh7','Ana Ghaltan','Bahaa Sultan'],['7xAxfesAmS3AD6bqfBh9GN','Masadaat Etabelna','Ramy Sabry'],['4hjxVY7QYNDmOclMny7hVY','Dead Presidents II','JAY-Z'],['6urCAbunOQI4bLhmGpX7iS','Don’t Speak','No Doubt'],['3BaKLTlA5X7ApOxDMSZtoY','Circe','Zak Azoury']];
let cur=-1,ctl=null,playing=false,used=false,ended=false,pend=false,pos=0,resume=null;
const last=()=>{cur=tr.findIndex(t=>t[0]===store('lastTrack'))};
const uri=()=>'spotify:track:'+tr[cur][0];
const pick=()=>{let i;do{i=Math.random()*tr.length|0}while(tr.length>1&&i===cur);cur=i;pos=0;store('lastTrack',tr[i][0]);return uri()};
const ui=()=>{const t=tr[cur];if((used||resume)&&t){$('npt').textContent=t[1];$('npa').textContent=t[2]}
 $('nps').textContent=playing?'Now playing':used?'Paused':resume?'Press ♪ to carry on':'Press ♪ to play';$('pp').textContent=playing?'Pause':'Play';
 N.classList.toggle('playing',playing);D.setAttribute('aria-label',playing?'Pause music':'Play joe’s playlist')};
/* a refresh does reload the player: remember the song and the second it was on */
addEventListener('pagehide',()=>{try{if(used&&cur>-1)sessionStorage.setItem('music',JSON.stringify([tr[cur][0],pos]))}catch(e){}});
window.onSpotifyIframeApiReady=api=>{api.createController($('spi'),{uri:resume?uri():pick(),width:300,height:80},c=>{ctl=c;
 /* a new song normally adds a browser-history step, which makes Back look stuck: swap songs in place instead */
 const f=$('sp').querySelector('iframe');if(f){let v=f.src;Object.defineProperty(f,'src',{configurable:true,get:()=>v,set:x=>{v=x;f.contentWindow.location.replace(x)}})}
 if(pend){pend=false;c.play()}
 c.addListener('playback_update',e=>{const d=e.data;if(!d)return;playing=!d.isPaused;
  if(resume&&playing&&d.duration){const p=resume;resume=null;if(p<d.duration-5000)c.seek(p/1000)}else if(!resume)pos=d.position||0;
  if(d.duration&&!d.isPaused&&d.position<d.duration-1500)ended=false;
  if(d.duration&&d.position>=d.duration-1500&&!ended){ended=true;c.loadUri(pick());setTimeout(()=>c.play(),800)}ui()})})};
/* tracks.json is re-synced from the playlist every hour by a GitHub Action; the list above is only a fallback */
last();
fetch(new URL('tracks.json',ROOT),{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(j=>{if(Array.isArray(j)&&j.length&&j.every(t=>Array.isArray(t)&&t[0])){tr=j;last()}}).catch(()=>{}).finally(()=>{
 try{const m=JSON.parse(sessionStorage.getItem('music'));const i=m?tr.findIndex(t=>t[0]===m[0]):-1;if(i>-1){cur=i;resume=m[1]||1}}catch(e){}
 if(!used&&!resume)$('npa').textContent=tr.length+' tracks, shuffled';ui();
 const sc=document.createElement('script');sc.src='https://open.spotify.com/embed/iframe-api/v1';sc.async=true;document.body.append(sc)});
const toggle=()=>{if(!used){used=true;playing=true;if(ctl)ctl.play();else pend=true;ui();return}
 if(!ctl)return;if(playing){ctl.pause();playing=false}else{ctl.resume?ctl.resume():ctl.play();playing=true}ui()};
D.addEventListener('click',()=>{toggle();if(!matchMedia('(hover:hover)').matches)N.classList.add('show')});
$('pp').addEventListener('click',toggle);
$('shuf').addEventListener('click',()=>{used=true;playing=true;resume=null;if(ctl){ctl.loadUri(pick());setTimeout(()=>ctl.play(),800)}else pend=true;ui()});
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#np'))N.classList.remove('show')});
addEventListener('blur',()=>N.classList.remove('show'));
ui();
/* first-visit hint */
{const h=$('nph'),hide=()=>{h.classList.remove('on');store('musicHint','1')};
if(store('musicHint')!=='1'){setTimeout(()=>h.classList.add('on'),1500);setTimeout(hide,10000)}
D.addEventListener('click',hide)}
})();
