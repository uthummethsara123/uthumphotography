const sb=supabase.createClient(CFG.URL,CFG.KEY),$=s=>document.querySelector(s),root=document.documentElement,
esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function setTheme(t){root.setAttribute('data-bs-theme',t);localStorage.t=t}
document.addEventListener('click',e=>{if(e.target.closest('#themeBtn'))setTheme(root.dataset.bsTheme=='dark'?'light':'dark')});
// Deterrents only: a visible photo can always be screenshotted
const tip=document.createElement('div');tip.className='prot-tip';
tip.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg><span>All photographs are protected. Saving, copying or reusing them without written permission isn&rsquo;t allowed. Please get in touch to license an image.</span>';
document.body.appendChild(tip);
let tt;const showTip=e=>{const w=tip.offsetWidth||260,h=tip.offsetHeight||70;tip.style.left=Math.max(8,Math.min(e.clientX+14,innerWidth-w-8))+'px';tip.style.top=Math.max(8,Math.min(e.clientY+14,innerHeight-h-8))+'px';tip.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>tip.classList.remove('on'),900)};
['contextmenu','dragstart'].forEach(v=>document.addEventListener(v,e=>{if(e.target.tagName=='IMG'||e.target.closest('.protect')){e.preventDefault();showTip(e)}}));
const vid=localStorage.vid||(localStorage.vid=crypto.randomUUID()),liked=new Set(JSON.parse(localStorage.liked||'[]'));
const CAT={events:'Events',nature:'Nature &amp; Wildlife',street:'Street &amp; Travel',mono:'Monochrome'};
const card=p=>{const r=p.width/p.height;return `<figure class="g" data-id="${p.id}" style="flex:${r*100} 1 calc(var(--h)*${r})"><div class="protect"><img loading="lazy" decoding="async" src="${p.thumb||p.url}" width="${p.width}" height="${p.height}" alt="${esc(p.title)}"></div><figcaption>${p.categories.map(c=>CAT[c]).join(' · ')}</figcaption></figure>`};
const bf=$('#bf');
const t0=Date.now(),cool=(k,sec)=>Date.now()-(+localStorage[k]||0)<sec*1000,stamp=k=>{localStorage[k]=Date.now()};
if(bf)bf.onsubmit=async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(bf)),done=()=>{$('#bm').textContent='Thank you! I will get back to you soon.';bf.reset()};
 if(d.hp_trap||Date.now()-t0<2500){done();return}
 if(cool('lastBk',60)){$('#bm').textContent='Please wait a minute before sending another request.';return}
 delete d.hp_trap;if(!d.event_date)delete d.event_date;
 const{error}=await sb.from('bookings').insert(d);
 if(error){$('#bm').textContent=/too many/i.test(error.message)?'Too many requests. Please try again later.':'Something went wrong, please try again.';return}
 stamp('lastBk');done();window.FX&&FX.s.ok()};
(async()=>{
 if(!$('#slides')&&!$('#strip')&&!$('#grid'))return;
 const{data}=await sb.from('photos').select('*'),photos=data||[];
for(let i=photos.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[photos[i],photos[j]]=[photos[j],photos[i]]}
 const hs=$('#slides');
 if(hs){hs.innerHTML=[...photos].sort(()=>Math.random()-.5).slice(0,6).map(p=>`<div class="slide" style="background-image:url('${p.url}')"></div>`).join('');const s=hs.children;let i=0;if(s.length){s[0].classList.add('on');setInterval(()=>{s[i].classList.remove('on');i=(i+1)%s.length;s[i].classList.add('on')},6000)}}
 const st=$('#strip');
 if(st){const h=photos.slice(0,14).map(p=>`<div class="protect"><img loading="lazy" src="${p.url}" alt=""></div>`).join('');st.innerHTML=h+h}
 const gr=$('#grid');if(!gr)return;
  let cat='all',n=0;const STEP=12,list=()=>photos.filter(p=>cat=='all'||(cat=='sale'?p.for_sale:p.categories.includes(cat)));
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -5% 0px'});
 const show=reset=>{if(reset){gr.innerHTML='';n=0}const l=list(),s=l.slice(n,n+STEP);gr.insertAdjacentHTML('beforeend',s.map(card).join(''));[...gr.children].slice(n).forEach(f=>io.observe(f));n+=s.length;$('#more').hidden=n>=l.length};
 show(true);$('#more').onclick=()=>show();
 document.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-c]').forEach(x=>x.classList.remove('active'));b.classList.add('active');cat=b.dataset.c;show(true);paintAlb()});
 const alb=$('#albums'),albg=$('#albg');let albums=[];
 albg.addEventListener('click',e=>{const a=e.target.closest('.alb');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.button||!window.AlbumView)return;e.preventDefault();AlbumView.open(a.dataset.id)});
 const adt=d=>d?new Date(d+'T00:00:00').toLocaleDateString('en-GB',{month:'short',year:'numeric'}):'';
 const paintAlb=()=>{const on=cat=='events'&&albums.length>0;alb.hidden=!on;$('#evph').hidden=!(on&&list().length)};
 Promise.resolve(sb.from('albums').select('id,title,event_date,photo_count,cover_url,cover_thumb').eq('listed',true).gt('photo_count',0).order('event_date',{ascending:false,nullsFirst:false}).order('created_at',{ascending:false})).then(({data})=>{
  albums=data||[];
  albg.innerHTML=albums.map(x=>`<a class="alb" data-id="${x.id}" href="album.html?id=${x.id}"><div class="protect"><img loading="lazy" decoding="async" src="${esc(x.cover_url||x.cover_thumb)}" alt="${esc(x.title)}"></div><span class="alb-tag">Album</span><div class="alb-cap"><b>${esc(x.title)}</b><span>${[adt(x.event_date),x.photo_count+' photos'].filter(Boolean).join(' &middot; ')}</span></div></a>`).join('');
  paintAlb();if(location.hash=='#events'){const c=document.querySelector('[data-c=events]');if(c)c.click()}}).catch(()=>{});
 const m=new bootstrap.Modal('#lb');let cur;
 async function social(id){
  $('#cm').innerHTML='';
  const[c,l]=await Promise.all([sb.from('comments').select('name,body').eq('photo_id',id).order('created_at'),sb.from('likes').select('*',{count:'exact',head:true}).eq('photo_id',id)]);
  if(!cur||cur.id!=id)return;
  $('#cm').innerHTML=(c.data||[]).map(x=>`<p class="mb-2"><b>${esc(x.name)}</b><br>${esc(x.body)}</p>`).join('')||'<p class="opacity-50">No comments yet.</p>';
  $('#lc').textContent=l.count||0;$('#lk').classList.toggle('on',liked.has(id));
 }
  const lbi=$('#lbImg'),lbm=$('#lb'),rmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const open=(p,d)=>{cur=p;lbi.alt=p.title||'';lbi.src=p.thumb||p.url;
   if(p.thumb){const im=new Image();im.onload=()=>{if(cur===p)lbi.src=p.url};im.src=p.url}
   $('#lt').textContent=p.title||'';
   if(d&&!rmo)lbi.animate([{opacity:0,transform:`translateX(${d*36}px)`},{opacity:1,transform:'none'}],{duration:280,easing:'ease-out'});
   try{history.replaceState(null,'','#'+p.id)}catch(e){}
   document.dispatchEvent(new CustomEvent('photochange',{detail:p}));
   if(!lbm.classList.contains('show'))m.show();
   social(p.id);
   const l=list(),i=l.findIndex(x=>x.id==p.id);if(l.length>1)[l[(i+1)%l.length],l[(i-1+l.length)%l.length]].forEach(x=>{new Image().src=x.url})};
  const go=d=>{const l=list();if(l.length<2||!cur)return;const i=l.findIndex(x=>x.id==cur.id);open(l[(i+d+l.length)%l.length],d);window.FX&&FX.s.advance()};
  $('#lbPrev').onclick=()=>go(-1);$('#lbNext').onclick=()=>go(1);
  document.addEventListener('keydown',e=>{if(!lbm.classList.contains('show')||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;if(e.key=='ArrowLeft')go(-1);else if(e.key=='ArrowRight')go(1)});
  let sx=0,sy=0;const lcol=$('#lb .col-lg-8');
  lcol.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
  lcol.addEventListener('touchend',e=>{const t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)go(dx<0?1:-1)},{passive:true});
  lbm.addEventListener('hidden.bs.modal',()=>{try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}});
  gr.onclick=e=>{const f=e.target.closest('.g');if(!f)return;open(photos.find(p=>p.id==f.dataset.id))};
  const shb=$('#sh');
  shb.onclick=async()=>{const u=location.origin+location.pathname+'#'+cur.id,t=(cur.title||'Photograph')+' | UTHUM Photography';
   try{if(matchMedia('(pointer:coarse)').matches&&navigator.share){await navigator.share({title:t,url:u});return}}catch(err){if(err.name=='AbortError')return}
   try{await navigator.clipboard.writeText(u);shb.classList.add('done');$('#shl').textContent='Link copied';setTimeout(()=>{shb.classList.remove('done');$('#shl').textContent=''},1800)}catch(err){prompt('Copy this link',u)}};
  const hh=location.hash.slice(1),hp=hh&&photos.find(p=>p.id==hh);if(hp)open(hp);
 $('#lk').onclick=async()=>{if(liked.has(cur.id))return;const{error}=await sb.from('likes').insert({photo_id:cur.id,visitor:vid});if(error&&error.code!='23505')return;liked.add(cur.id);localStorage.liked=JSON.stringify([...liked]);social(cur.id);window.FX&&FX.s.like()};
 $('#cf').onsubmit=async e=>{e.preventDefault();const mm=$('#cmsg');mm.textContent='';
  if($('#chp').value||Date.now()-t0<2500)return;
  if(cool('lastCm',20)){mm.textContent='Please wait a few seconds before posting again.';return}
  const{error}=await sb.from('comments').insert({photo_id:cur.id,name:$('#cn').value,body:$('#cb').value});
  if(error){mm.textContent=/link/i.test(error.message)?'Links are not allowed in comments.':/too many/i.test(error.message)?'Too many comments. Please try again later.':'Could not post your comment. Please try again.';return}
  stamp('lastCm');$('#cb').value='';social(cur.id)};
})();
