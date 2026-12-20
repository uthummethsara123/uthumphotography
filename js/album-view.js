/* Album viewer: one implementation used in three places
   - as an in-page overlay on the home page and the portfolio (AlbumView.open(id))
   - as the standalone album.html page (renders into #aroot) */
(()=>{if(typeof sb==='undefined')return;
const STEP=36,cache={},
 dtf=s=>s?new Date(s+'T00:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}):'';
const I=(w,p)=>`<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const P={share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
 ext:'<path d="M14 4h6v6"/><path d="M20 4 10 14"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
 x:'<path d="M6 6l12 12M18 6 6 18"/>',prev:'<path d="m15 18-6-6 6-6"/>',next:'<path d="m9 18 6-6-6-6"/>'};
const rmo=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const albumUrl=id=>new URL('album.html?id='+id,location.href).href;
const copyLink=async(u,tip,label)=>{try{await navigator.clipboard.writeText(u);if(tip){tip.textContent=label||'Link copied';setTimeout(()=>{tip.textContent=tip.dataset.def||''},1800)}return true}catch(e){prompt('Copy this link',u);return false}};

async function load(id){
 if(cache[id])return cache[id];
 let a=await sb.from('albums').select('id,title,event_date,description,full_album_url').eq('id',id).maybeSingle();
 if(a.error)a=await sb.from('albums').select('id,title,event_date,description').eq('id',id).maybeSingle();   /* works before the SQL update is run */
 if(a.error)throw a.error;
 if(!a.data)return null;
 let photos=[];
 for(let from=0;;from+=1000){
  const r=await sb.from('album_photos').select('id,url,thumb,width,height').eq('album_id',id).order('position').order('created_at').range(from,from+999);
  if(r.error)throw r.error;photos=photos.concat(r.data||[]);if((r.data||[]).length<1000)break}
 return cache[id]={al:a.data,photos};
}

/* ---------- full-screen photo viewer (one shared instance) ---------- */
let LB=null;
function viewer(){
 if(LB)return LB;
 const el=document.createElement('div');el.className='modal fade';el.id='avLb';el.tabIndex=-1;el.setAttribute('aria-label','Photo viewer');
 el.innerHTML=`<div class="modal-dialog modal-fullscreen"><div class="modal-content"><div class="modal-body p-0"><div class="alv-top"><span class="alv-n"></span><span class="alv-btns"><button class="alv-b av-sh" type="button" aria-label="Share this photo" title="Share this photo">${I(17,P.share)}<span class="alv-tip"></span></button><button class="alv-b" type="button" data-bs-dismiss="modal" aria-label="Close" title="Close">${I(18,P.x)}</button></span></div><div class="alv-stage"><div class="protect"><img alt=""></div></div><button class="alv-arrow alv-prev" type="button" aria-label="Previous photo">${I(22,P.prev)}</button><button class="alv-arrow alv-next" type="button" aria-label="Next photo">${I(22,P.next)}</button><div class="alv-cap"></div><div class="alv-prog"><i></i></div></div></div></div>`;
 document.body.appendChild(el);
 const q=s=>el.querySelector(s);
 LB={el,modal:new bootstrap.Modal(el),img:q('.protect img'),n:q('.alv-n'),cap:q('.alv-cap'),prog:q('.alv-prog i'),tip:q('.alv-tip'),ctx:null,hidAt:0};
 const go=d=>LB.ctx&&LB.ctx.go(d);
 q('.alv-prev').onclick=()=>go(-1);q('.alv-next').onclick=()=>go(1);
 document.addEventListener('keydown',e=>{if(!el.classList.contains('show'))return;if(e.key=='ArrowLeft')go(-1);else if(e.key=='ArrowRight')go(1)});
 let sx=0,sy=0;const body=q('.modal-body');
 body.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
 body.addEventListener('touchend',e=>{const t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)go(dx<0?1:-1)},{passive:true});
 q('.av-sh').onclick=async()=>{const c=LB.ctx;if(!c)return;const u=c.photoLink(),t=c.title+' | UTHUM Photography';
  try{if(matchMedia('(pointer:coarse)').matches&&navigator.share){await navigator.share({title:t,url:u});return}}catch(err){if(err.name=='AbortError')return}
  copyLink(u,LB.tip)};
 el.addEventListener('hide.bs.modal',()=>{LB.hidAt=Date.now()});
 el.addEventListener('hidden.bs.modal',()=>{LB.ctx&&LB.ctx.closed&&LB.ctx.closed()});
 return LB}

/* ---------- render an album into any container ---------- */
async function render(root,id,o={}){
 const stand=!!o.standalone,back=stand?'<a class="alb-back" href="portfolio.html#events">&larr; Event albums</a>':'';
 const msg=(t,s)=>root.innerHTML=back+`<div class="alb-head"><h1>${esc(t)}</h1>${s?`<p class="alb-desc">${esc(s)}</p>`:''}</div>`;
 root.innerHTML=back+'<div class="alb-head"><h1>Loading...</h1></div>';
 if(!/^[0-9a-f-]{36}$/i.test(id||''))return msg('Album not found','Please check the link, or browse the albums in the portfolio.');
 let d;try{d=await load(id)}catch(e){return msg('Could not load this album','Please refresh the page and try again.')}
 if(!d)return msg('Album not found','Please check the link, or browse the albums in the portfolio.');
 const{al,photos}=d;
 if(stand)document.title=al.title+' | UTHUM Photography';
 if(!photos.length)return msg(al.title,'No photos have been added to this album yet.');
 const full=al.full_album_url&&/^https:\/\//i.test(al.full_album_url)?al.full_album_url:'';
 root.innerHTML=back+`<div class="alb-head"><span class="alb-eye">Event album</span><h1>${esc(al.title)}</h1><p class="alb-meta">${[dtf(al.event_date),photos.length+' photos'].filter(Boolean).join(' &middot; ')}</p>${al.description?`<p class="alb-desc">${esc(al.description)}</p>`:''}<div class="alb-actions"><button type="button" class="alb-share" data-a="share" aria-label="Share this album" title="Share this album">${I(15,P.share)}<span data-def="Share album">Share album</span></button>${full?`<a class="alb-share" href="${esc(full)}" target="_blank" rel="noopener noreferrer">${I(15,P.ext)}<span>View full album</span></a>`:''}</div></div><div class="grid av-grid"></div><div class="text-center mt-5"><button type="button" class="btn btn-ac av-more" hidden>Load more</button></div>`;
 const grid=root.querySelector('.av-grid'),more=root.querySelector('.av-more');
 const card=(p,i)=>{const r=p.width/p.height;return `<figure class="g" data-i="${i}" style="flex:${r*100} 1 calc(var(--h)*${r})"><div class="protect"><img loading="lazy" decoding="async" src="${esc(p.thumb)}" width="${p.width}" height="${p.height}" alt="${esc(al.title)}, photo ${i+1}"></div></figure>`};
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -5% 0px'});
 let n=0;
 const show=()=>{const s=photos.slice(n,n+STEP);grid.insertAdjacentHTML('beforeend',s.map((p,k)=>card(p,n+k)).join(''));[...grid.children].slice(n).forEach(f=>io.observe(f));n+=s.length;more.hidden=n>=photos.length};
 show();

 /* photo viewer for this album */
 const ctx={cur:0,title:al.title,
  photoLink:()=>new URL('album.html?id='+id+'#'+photos[ctx.cur].id,location.href).href,
  go(dd){if(photos.length<2)return;openPhoto(ctx.cur+dd,dd);window.FX&&FX.s.advance&&FX.s.advance()},
  closed(){if(stand)try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}}};
 const openPhoto=(i,dd)=>{const v=viewer();v.ctx=ctx;ctx.cur=(i+photos.length)%photos.length;const p=photos[ctx.cur];
  v.img.alt=al.title+', photo '+(ctx.cur+1);v.img.src=p.thumb;
  const im=new Image();im.onload=()=>{if(photos[ctx.cur]===p&&v.ctx===ctx)v.img.src=p.url};im.src=p.url;
  v.n.innerHTML=`<b>${String(ctx.cur+1).padStart(2,'0')}</b> / ${String(photos.length).padStart(2,'0')}`;
  v.prog.style.width=((ctx.cur+1)/photos.length*100)+'%';
  v.cap.textContent=[al.title,dtf(al.event_date)].filter(Boolean).join('  \u00b7  ');
  v.tip.dataset.def='';
  if(dd&&!rmo())v.img.animate([{opacity:0,transform:`translateX(${dd*36}px)`},{opacity:1,transform:'none'}],{duration:280,easing:'ease-out'});
  if(stand)try{history.replaceState(null,'',location.pathname+location.search+'#'+p.id)}catch(e){}
  if(!v.el.classList.contains('show'))v.modal.show();
  [photos[(ctx.cur+1)%photos.length],photos[(ctx.cur-1+photos.length)%photos.length]].forEach(x=>{new Image().src=x.url})};
 const shareAlbum=async()=>{const u=albumUrl(id),t=al.title+' | UTHUM Photography',lab=root.querySelector('[data-a="share"] span');
  try{if(matchMedia('(pointer:coarse)').matches&&navigator.share){await navigator.share({title:t,text:al.title,url:u});return}}catch(err){if(err.name=='AbortError')return}
  copyLink(u,lab,'Link copied')};
 root.onclick=e=>{
  const g=e.target.closest('.g');if(g&&root.contains(g)){openPhoto(+g.dataset.i);return}
  if(e.target.closest('[data-a="share"]')){shareAlbum();return}
  if(e.target.closest('.av-more'))show()};
 if(stand){const k=photos.findIndex(p=>p.id==location.hash.slice(1));if(k>=0)openPhoto(k)}
}

/* ---------- in-page overlay (home page and portfolio) ---------- */
let ov,ovBody,ovOpen=false,pushed=false;
function mkOverlay(){
 ov=document.createElement('div');ov.className='avo';ov.hidden=true;ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','Event album');
 ov.innerHTML=`<div class="avo-bar"><button type="button" class="avo-back">&larr; Back</button><button type="button" class="avo-x" aria-label="Close album" title="Close">${I(18,P.x)}</button></div><div class="alb-page avo-page"></div>`;
 document.body.appendChild(ov);ovBody=ov.querySelector('.avo-page');
 ov.querySelector('.avo-back').onclick=ov.querySelector('.avo-x').onclick=()=>closeAlbum();
}
function openAlbum(id,fromHash){
 if(!ov)mkOverlay();
 if(!ovOpen){pushed=false;if(!fromHash){try{history.pushState({av:1},'',location.pathname+location.search+'#album='+id);pushed=true}catch(e){}}}
 ovOpen=true;document.documentElement.classList.add('av-lock');ov.hidden=false;ov.scrollTop=0;void ov.offsetWidth;ov.classList.add('on');
 window.FX&&FX.s.open&&FX.s.open();
 render(ovBody,id,{});
}
function closeAlbum(viaPop){
 if(!ovOpen)return;ovOpen=false;ov.classList.remove('on');document.documentElement.classList.remove('av-lock');
 const done=()=>{if(!ovOpen){ov.hidden=true;ovBody.innerHTML=''}};setTimeout(done,rmo()?0:450);
 if(!viaPop){if(pushed){pushed=false;history.back()}else{try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}}}
}
const albumHash=()=>/^#album=([0-9a-f-]{36})$/i.exec(location.hash);
addEventListener('popstate',()=>{const m=albumHash();if(ovOpen&&!m)closeAlbum(true);else if(!ovOpen&&m)openAlbum(m[1],true)});
document.addEventListener('keydown',e=>{if(e.key!='Escape'||!ovOpen)return;if(LB&&(LB.el.classList.contains('show')||Date.now()-LB.hidAt<350))return;closeAlbum()});
window.AlbumView={render,open:openAlbum,close:closeAlbum};

/* standalone album.html */
const root=document.getElementById('aroot');
if(root)render(root,new URLSearchParams(location.search).get('id'),{standalone:true});
else{const m=albumHash();if(m)openAlbum(m[1],true)}
})();
