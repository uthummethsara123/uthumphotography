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
const card=p=>{const r=p.width/p.height;return `<figure class="g" data-id="${p.id}" style="flex:${r*100} 1 calc(var(--h)*${r})"><div class="protect"><img loading="lazy" decoding="async" src="${p.url}" width="${p.width}" height="${p.height}" alt="${esc(p.title)}"></div><figcaption>${p.categories.map(c=>CAT[c]).join(' · ')}</figcaption></figure>`};
const bf=$('#bf');
if(bf)bf.onsubmit=async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(bf));if(!d.event_date)delete d.event_date;const{error}=await sb.from('bookings').insert(d);$('#bm').textContent=error?'Something went wrong, please try again.':'Thank you! I will get back to you soon.';if(!error)bf.reset()};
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
 document.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-c]').forEach(x=>x.classList.remove('active'));b.classList.add('active');cat=b.dataset.c;show(true)});
 const m=new bootstrap.Modal('#lb');let cur;
 async function social(id){
  $('#cm').innerHTML='';
  const[c,l]=await Promise.all([sb.from('comments').select('name,body').eq('photo_id',id).order('created_at'),sb.from('likes').select('*',{count:'exact',head:true}).eq('photo_id',id)]);
  $('#cm').innerHTML=(c.data||[]).map(x=>`<p class="mb-2"><b>${esc(x.name)}</b><br>${esc(x.body)}</p>`).join('')||'<p class="opacity-50">No comments yet.</p>';
  $('#lc').textContent=l.count||0;$('#lk').classList.toggle('on',liked.has(id));
 }
  gr.onclick=e=>{const f=e.target.closest('.g');if(!f)return;cur=photos.find(p=>p.id==f.dataset.id);$('#lbImg').src=cur.url;$('#lt').textContent=cur.title||'';m.show();social(cur.id)};
 $('#lk').onclick=async()=>{if(liked.has(cur.id))return;await sb.from('likes').insert({photo_id:cur.id,visitor:vid});liked.add(cur.id);localStorage.liked=JSON.stringify([...liked]);social(cur.id)};
 $('#cf').onsubmit=async e=>{e.preventDefault();await sb.from('comments').insert({photo_id:cur.id,name:$('#cn').value,body:$('#cb').value});$('#cb').value='';social(cur.id)};
})();
