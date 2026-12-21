/* shared motion + contact chooser for the sub-pages. Load after lenis.min.js.
   data-reveal on the script tag = CSS selector of elements that fade up when scrolled to. */
(()=>{
const me=document.currentScript,rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* glide scrolling: on for everyone, shorter with reduced motion */
let l=null;
if(window.Lenis&&getComputedStyle(document.documentElement).overflow!=='hidden'){
 l=new Lenis({lerp:rm?.16:.06,wheelMultiplier:rm?1:.9,smoothWheel:true,allowNestedScroll:true,autoRaf:true});window.lenis=l;
 document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||e.defaultPrevented)return;const id=a.getAttribute('href');const t=id==='#'||id==='#top'?0:document.querySelector(id);if(t===null)return;e.preventDefault();l.scrollTo(t,{offset:0,duration:rm?.6:1.4,easing:x=>1-Math.pow(1-x,4)});history.replaceState(null,'',id)});
}
/* scroll reveal */
const sel=me&&me.dataset.reveal;
if(sel&&'IntersectionObserver' in window){
 const els=[...document.querySelectorAll(sel)].filter(e=>e.getBoundingClientRect().top>innerHeight*.9);const sib=new Map();
 els.forEach(e=>{const p=e.parentElement,n=sib.get(p)||0;sib.set(p,n+1);e.style.setProperty('--d',Math.min(n,6)*.07+'s');e.classList.add('rv')});
 const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{rootMargin:'0px 0px -8% 0px',threshold:.08});
 els.forEach(e=>io.observe(e));
}
/* contact chooser: a bare mailto opens a blank page for anyone without a mail app */
const EM='yousefelyan411@gmail.com';
const D=document.createElement('dialog');D.id='mailbox';D.setAttribute('data-lenis-prevent','');D.setAttribute('aria-label','Contact Joe');D.tabIndex=-1;
D.innerHTML='<button class="x" type="button" aria-label="Close">✕</button><h3>Let’s talk</h3><p>Pick how you’d like to reach me. I reply within a day (Cairo, UTC+2).</p><div class="mopts"><a data-k="gm" target="_blank" rel="noopener">Gmail <small>opens in your browser</small></a><a data-k="ol" target="_blank" rel="noopener">Outlook <small>opens in your browser</small></a><a data-k="def">Mail app <small>your default app</small></a><button type="button" data-k="cp">Copy email <small>'+EM+'</small></button><button type="button" data-k="dc">Discord <small>copy @2makaveli</small></button></div>';
document.body.appendChild(D);
const q=k=>D.querySelector(`[data-k="${k}"]`);
const open=href=>{const su=new URL(href).searchParams.get('subject')||'Hello',s=encodeURIComponent(su);
 q('gm').href=`https://mail.google.com/mail/?view=cm&fs=1&to=${EM}&su=${s}`;q('ol').href=`https://outlook.live.com/mail/0/deeplink/compose?to=${EM}&subject=${s}`;q('def').href=`mailto:${EM}?subject=${s}`;
 q('cp').querySelector('small').textContent=EM;q('dc').querySelector('small').textContent='copy @2makaveli';D.showModal();D.focus({preventScroll:true})};
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="mailto:"]');if(!a||a===q('def'))return;e.preventDefault();open(a.href)});
const cp=async(t,el,ok)=>{try{await navigator.clipboard.writeText(t);el.textContent=ok}catch{el.textContent=t}};
q('cp').addEventListener('click',()=>cp(EM,q('cp').querySelector('small'),'Copied ✓'));
q('dc').addEventListener('click',()=>cp('2makaveli',q('dc').querySelector('small'),'Copied, add me on Discord ✓'));
D.querySelector('.x').addEventListener('click',()=>D.close());D.addEventListener('click',e=>{if(e.target===D)D.close()});
if(l)new MutationObserver(()=>D.open?l.stop():l.start()).observe(D,{attributes:true,attributeFilter:['open']});
})();
