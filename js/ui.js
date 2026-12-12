(()=>{const r=document.documentElement;
addEventListener('pointermove',e=>{r.style.setProperty('--mx',e.clientX+'px');r.style.setProperty('--my',e.clientY+'px')},{passive:true});
let tk=0;addEventListener('scroll',()=>{if(tk)return;tk=requestAnimationFrame(()=>{tk=0;r.style.setProperty('--sy',scrollY)})},{passive:true});
const nav=document.querySelector('.navbar'),ul=document.querySelector('#n ul');
if(nav)nav.addEventListener('pointermove',e=>nav.style.setProperty('--nx',(e.clientX-nav.getBoundingClientRect().left)+'px'));
const nt=document.querySelector('.navbar-toggler'),tb=document.getElementById('themeBtn');
if(tb&&!tb.querySelector('.tg'))tb.innerHTML='<span class="tg">&#9680;</span><span class="tlbl">Theme</span>';
if(nav&&nt&&ul){
const mq=matchMedia('(max-width:767px)'),rm=matchMedia('(prefers-reduced-motion:reduce)').matches,
 DUR=650,EASE='cubic-bezier(.65,0,.35,1)',brand=nav.querySelector('.navbar-brand');
let anims=[],ghosts=[],timer;
const R=e=>e.getBoundingClientRect();
const items=()=>[...ul.children].filter(x=>x.tagName=='LI').map(li=>({ico:li.querySelector('.ico,.tg'),lbl:li.querySelector('.lbl,.tlbl')})).filter(p=>p.ico);
const cancel=()=>{clearTimeout(timer);anims.forEach(a=>a.cancel());anims=[];ghosts.forEach(g=>g.remove());ghosts=[];nav.classList.remove('anim')};
const play=(el,kf,o={})=>{try{anims.push(el.animate(kf,{duration:DUR,easing:EASE,...o}))}catch(e){}};
const morph=(el,a,b)=>{const dx=a.left-b.left,dy=a.top-b.top,sx=b.width?a.width/b.width:1,sy=b.height?a.height/b.height:1;
 if(Math.abs(dx)<.5&&Math.abs(dy)<.5&&Math.abs(sx-1)<.01&&Math.abs(sy-1)<.01)return;
 play(el,[{transformOrigin:'0 0',transform:`translate(${dx}px,${dy}px) scale(${sx},${sy})`},{transformOrigin:'0 0',transform:'none'}])};
const rad=(e,h)=>Math.min(parseFloat(getComputedStyle(e).borderTopLeftRadius)||0,h/2);
const set=o=>{
 nt.setAttribute('aria-expanded',o);
 if(nav.classList.contains('open')===o)return;
 if(!mq.matches||rm){nav.classList.toggle('open',o);nav.classList.toggle('wide',o);return}
 /* FIRST: measure where everything is now */
 const P=items(),h0=R(nav).height,r0=rad(nav,h0),
  f={b:R(brand),t:R(nt),i:P.map(p=>R(p.ico)),l:P.map(p=>p.lbl?R(p.lbl):null)},
  st=P.map(p=>{if(!p.lbl)return null;const s=getComputedStyle(p.lbl);return{font:s.font,color:s.color,ls:s.letterSpacing,tt:s.textTransform,txt:p.lbl.textContent}});
 cancel();nav.classList.add('anim');
 /* LAST: switch to the final layout, then animate from old to new */
 nav.classList.toggle('open',o);nav.classList.toggle('wide',o);
 const h1=R(nav).height,r1=rad(nav,h1);
 play(nav,[{height:h0+'px',borderRadius:r0+'px'},{height:h1+'px',borderRadius:r1+'px'}]);
 morph(brand,f.b,R(brand));morph(nt,f.t,R(nt));
 P.forEach((p,k)=>{
  morph(p.ico,f.i[k],R(p.ico));
  if(o&&p.lbl)play(p.lbl,[{opacity:0,transform:'translateX(-14px)'},{opacity:1,transform:'none'}],{duration:DUR*.7,delay:DUR*.3,easing:'ease-out',fill:'backwards'});
  if(!o&&st[k]){const g=document.createElement('span'),r=f.l[k],s=st[k];g.textContent=s.txt;
   g.style.cssText=`position:fixed;left:${r.left}px;top:${r.top}px;margin:0;white-space:nowrap;pointer-events:none;z-index:1100;font:${s.font};color:${s.color};letter-spacing:${s.ls};text-transform:${s.tt}`;
   document.body.appendChild(g);ghosts.push(g);
   g.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateX(-10px)'}],{duration:DUR*.35,easing:'ease-out',fill:'forwards'})}});
 timer=setTimeout(cancel,DUR+80)};
nt.onclick=()=>set(!nav.classList.contains('open'));
document.querySelectorAll('#n .nav-link').forEach(a=>a.addEventListener('click',()=>set(false)));
mq.addEventListener('change',()=>{cancel();nav.classList.remove('open','wide')})}
const links=[...document.querySelectorAll('#n .nav-link')],map={};
links.forEach(a=>{const h=a.getAttribute('href');if(h&&h.length>1&&h[0]=='#')map[h.slice(1)]=a});
const secs=Object.keys(map).map(id=>document.getElementById(id)).filter(Boolean);
if(secs.length){const spy=()=>{let cur=secs[0];secs.forEach(s=>{if(s.getBoundingClientRect().top<=innerHeight*.4)cur=s});
 if(innerHeight+scrollY>=document.documentElement.scrollHeight-4)cur=secs[secs.length-1];
 links.forEach(a=>a.classList.toggle('active',a===map[cur.id]))};
 addEventListener('scroll',spy,{passive:true});spy()}
if(!ul)return;const p=document.createElement('i');p.className='nav-pill';ul.prepend(p);
ul.addEventListener('pointerover',e=>{const a=e.target.closest('.nav-link');if(!a)return;const was=p.style.opacity==='1';
 if(!was)p.style.transition='none';p.style.width=a.offsetWidth+'px';p.style.height=a.offsetHeight+'px';p.style.transform=`translate(${a.offsetLeft}px,${a.offsetTop}px)`;
 if(!was){p.offsetWidth;p.style.transition=''}p.style.opacity=1});
ul.addEventListener('pointerleave',()=>p.style.opacity=0)})();
