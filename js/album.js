(()=>{if(typeof sb==='undefined'||!$('#agrid'))return;
const id=new URLSearchParams(location.search).get('id'),grid=$('#agrid'),more=$('#amore'),STEP=36,
 dtf=s=>s?new Date(s+'T00:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}):'';
const stop=(t,s)=>{$('#ah').innerHTML=`<h1>${esc(t)}</h1>${s?`<p class="alb-desc">${esc(s)}</p>`:''}`};
(async()=>{
 if(!/^[0-9a-f-]{36}$/i.test(id||''))return stop('Album not found','Please check the link, or browse the albums in the portfolio.');
 const a=await sb.from('albums').select('id,title,event_date,description').eq('id',id).maybeSingle();
 if(a.error||!a.data)return stop('Album not found','Please check the link, or browse the albums in the portfolio.');
 const al=a.data;document.title=al.title+' | UTHUM Photography';
 let photos=[];
 for(let from=0;;from+=1000){
  const r=await sb.from('album_photos').select('id,url,thumb,width,height').eq('album_id',id).order('position').order('created_at').range(from,from+999);
  if(r.error)return stop('Could not load this album','Please refresh the page and try again.');
  photos=photos.concat(r.data||[]);if((r.data||[]).length<1000)break}
 if(!photos.length)return stop(al.title,'No photos have been added to this album yet.');
 $('#ah').innerHTML=`<span class="alb-eye">Event album</span><h1>${esc(al.title)}</h1><p class="alb-meta">${[dtf(al.event_date),photos.length+' photos'].filter(Boolean).join(' &middot; ')}</p>${al.description?`<p class="alb-desc">${esc(al.description)}</p>`:''}<button id="albShare" class="alb-share" type="button" aria-label="Share this album" title="Share this album"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></svg><span id="albShl">Share album</span></button>`;
 const card=(p,i)=>{const r=p.width/p.height;return `<figure class="g" data-i="${i}" style="flex:${r*100} 1 calc(var(--h)*${r})"><div class="protect"><img loading="lazy" decoding="async" src="${esc(p.thumb)}" width="${p.width}" height="${p.height}" alt="${esc(al.title)}, photo ${i+1}"></div></figure>`};
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -5% 0px'});
 let n=0;
 const show=()=>{const s=photos.slice(n,n+STEP);grid.insertAdjacentHTML('beforeend',s.map((p,k)=>card(p,n+k)).join(''));[...grid.children].slice(n).forEach(f=>io.observe(f));n+=s.length;more.hidden=n>=photos.length};
 show();more.onclick=show;
 $('#albShare').onclick=async()=>{const u=location.origin+location.pathname+'?id='+id,t=al.title+' | UTHUM Photography',lab=$('#albShl');
  try{if(matchMedia('(pointer:coarse)').matches&&navigator.share){await navigator.share({title:t,text:al.title,url:u});return}}catch(err){if(err.name=='AbortError')return}
  try{await navigator.clipboard.writeText(u);lab.textContent='Link copied';setTimeout(()=>{lab.textContent='Share album'},1800)}catch(err){prompt('Copy this link',u)}};

 /* ---- viewer ---- */
 const m=new bootstrap.Modal('#albLb'),lbm=$('#albLb'),img=$('#lbImg'),rmo=matchMedia('(prefers-reduced-motion:reduce)').matches;let cur=0;$('#lbCap').textContent=[al.title,dtf(al.event_date)].filter(Boolean).join('  \u00b7  ');
 const url=i=>location.pathname+location.search+(i==null?'':'#'+photos[i].id);
 const open=(i,d)=>{cur=(i+photos.length)%photos.length;const p=photos[cur];
  img.alt=al.title+', photo '+(cur+1);img.src=p.thumb;
  const im=new Image();im.onload=()=>{if(photos[cur]===p)img.src=p.url};im.src=p.url;
  $('#lbN').innerHTML=`<b>${String(cur+1).padStart(2,'0')}</b> / ${String(photos.length).padStart(2,'0')}`;$('#lbProg').style.width=((cur+1)/photos.length*100)+'%';
  if(d&&!rmo)img.animate([{opacity:0,transform:`translateX(${d*36}px)`},{opacity:1,transform:'none'}],{duration:280,easing:'ease-out'});
  try{history.replaceState(null,'',url(cur))}catch(e){}
  if(!lbm.classList.contains('show'))m.show();
  [photos[(cur+1)%photos.length],photos[(cur-1+photos.length)%photos.length]].forEach(x=>{new Image().src=x.url})};
 const go=d=>{if(photos.length<2)return;open(cur+d,d);window.FX&&FX.s.advance()};
 grid.onclick=e=>{const f=e.target.closest('.g');if(f)open(+f.dataset.i)};
 $('#lbPrev').onclick=()=>go(-1);$('#lbNext').onclick=()=>go(1);
 document.addEventListener('keydown',e=>{if(!lbm.classList.contains('show'))return;if(e.key=='ArrowLeft')go(-1);else if(e.key=='ArrowRight')go(1)});
 let sx=0,sy=0;const body=$('#albLb .modal-body');
 body.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
 body.addEventListener('touchend',e=>{const t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)go(dx<0?1:-1)},{passive:true});
 lbm.addEventListener('hidden.bs.modal',()=>{try{history.replaceState(null,'',url())}catch(e){}});
 const sh=$('#ashare');
 sh.onclick=async()=>{const u=location.origin+url(cur),t=al.title+' | UTHUM Photography';
  try{if(matchMedia('(pointer:coarse)').matches&&navigator.share){await navigator.share({title:t,url:u});return}}catch(err){if(err.name=='AbortError')return}
  try{await navigator.clipboard.writeText(u);$('#ashl').textContent='Link copied';setTimeout(()=>{$('#ashl').textContent=''},1800)}catch(err){prompt('Copy this link',u)}};
 const hh=location.hash.slice(1),k=photos.findIndex(p=>p.id==hh);if(k>=0)open(k);
})();
})();
