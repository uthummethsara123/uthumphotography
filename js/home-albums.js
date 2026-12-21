(()=>{if(typeof sb==='undefined')return;const sec=$('#home-albums');if(!sec)return;
const box=$('#acards'),LIMIT=3,
 dt=d=>d?new Date(d+'T00:00:00').toLocaleDateString('en-GB',{month:'short',year:'numeric'}):'';
const ARROW='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16"/><path d="m14 6 6 6-6 6"/></svg>';
Promise.resolve(sb.from('albums').select('id,title,event_date,photo_count,cover_url,cover_thumb',{count:'exact'}).eq('listed',true).gt('photo_count',0).order('event_date',{ascending:false,nullsFirst:false}).order('created_at',{ascending:false}).limit(LIMIT)).then(({data,count})=>{
 const a=data||[];if(!a.length)return;
 box.innerHTML=a.map((x,i)=>`<div class="acard-wrap rv" style="--d:${(i*.12).toFixed(2)}s"><a class="acard" data-id="${x.id}" href="./?album=${x.id}" aria-label="Open album: ${esc(x.title)}"><div class="acard-img"><div class="protect"><img loading="lazy" decoding="async" src="${esc(x.cover_url||x.cover_thumb)}" alt="${esc(x.title)}"></div><span class="acard-tag">Album</span></div><div class="acard-body"><span class="acard-meta">${[dt(x.event_date),x.photo_count+' photos'].filter(Boolean).join(' &middot; ')}</span><b>${esc(x.title)}</b><span class="acard-cta">View album ${ARROW}</span></div></a></div>`).join('');
 if((count||a.length)>a.length)$('#acards-more').hidden=false;
 sec.hidden=false;
 box.onclick=e=>{const a=e.target.closest('.acard');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.button||!window.AlbumView)return;e.preventDefault();AlbumView.open(a.dataset.id)};
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:0,rootMargin:'0px 0px 14% 0px'});
 box.querySelectorAll('.rv').forEach(x=>io.observe(x));
}).catch(()=>{});
})();
