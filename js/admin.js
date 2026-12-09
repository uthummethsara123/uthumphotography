const A=$('#app'),L=$('#login');
const CATS={events:'Events',nature:'Nature & Wildlife',street:'Street & Travel',mono:'Monochrome'};
const boxes=(sel=[])=>Object.entries(CATS).map(([k,v])=>`<label class="me-3"><input type="checkbox" value="${k}" ${sel.includes(k)?'checked':''}> ${v}</label>`).join('');
$('#cat').innerHTML=boxes(['events']);
let PH=[],eid;const md=new bootstrap.Modal('#em2');
document.addEventListener('click',e=>{const id=e.target.dataset.edit;if(!id)return;const x=PH.find(p=>p.id==id);eid=id;$('#ei').src=x.url;$('#et').value=x.title||'';$('#ec').innerHTML=boxes(x.categories);md.show()});
$('#es').onclick=async()=>{const cats=[...$('#ec').querySelectorAll('input:checked')].map(i=>i.value);if(!cats.length)return alert('Pick at least one category');const r=await sb.from('photos').update({title:$('#et').value.trim(),categories:cats}).eq('id',eid);if(r.error)return alert(r.error.message);md.hide();load()};
async function init(){const{data:{session}}=await sb.auth.getSession();L.hidden=!!session;A.hidden=!session;if(session)load()}
$('#lf').onsubmit=async e=>{e.preventDefault();const{error}=await sb.auth.signInWithPassword({email:$('#em').value,password:$('#pw').value});if(error)$('#le').textContent=error.message;else init()};
$('#out').onclick=async()=>{await sb.auth.signOut();init()};
const dt=s=>new Date(s).toLocaleString(),del=(t,id,x='')=>`<button class="btn btn-sm text-danger" data-del="${t}:${id}${x}">Delete</button>`;
async function load(){
 const[b,c,p,l]=await Promise.all([sb.from('bookings').select('*').order('created_at',{ascending:false}),sb.from('comments').select('*').order('created_at',{ascending:false}),sb.from('photos').select('*').order('created_at',{ascending:false}),sb.from('likes').select('photo_id')]);
 const n={};(l.data||[]).forEach(x=>n[x.photo_id]=(n[x.photo_id]||0)+1);
 const P=Object.fromEntries((p.data||[]).map(x=>[x.id,x]));
 $('#t1').innerHTML=`<div class="table-responsive"><table class="table"><thead><tr><th>When</th><th>Name</th><th>Contact</th><th>Event</th><th>Message</th><th></th></tr></thead><tbody>${(b.data||[]).map(x=>`<tr><td>${dt(x.created_at)}</td><td>${esc(x.name)}</td><td>${esc(x.email)}<br>${esc(x.phone)}</td><td>${esc(x.event_type)}<br>${esc(x.event_date)}</td><td>${esc(x.message)}</td><td>${del('bookings',x.id)}</td></tr>`).join('')||'<tr><td colspan=6>No bookings yet</td></tr>'}</tbody></table></div>`;
 $('#t2').innerHTML=(c.data||[]).map(x=>`<div class="d-flex gap-3 mb-3 align-items-center">${P[x.photo_id]?`<img src="${P[x.photo_id].url}" height="60">`:''}<div class="flex-grow-1"><b>${esc(x.name)}</b> <small class="opacity-50">${dt(x.created_at)}</small><br>${esc(x.body)}</div>${del('comments',x.id)}</div>`).join('')||'No comments yet';
 $('#ph').innerHTML=(p.data||[]).map(x=>`<div class="col-6 col-md-3 col-lg-2"><img src="${x.url}" class="w-100 mb-1"><small>&#9829; ${n[x.id]||0} &middot; ${(x.categories||[]).map(c=>CATS[c]).join(', ')}</small><div class="small">${esc(x.title)||'<i class="opacity-50">No title</i>'}</div><button class="btn btn-sm" data-edit="${x.id}">Edit</button>${del('photos',x.id,':'+x.path)}</div>`).join('');PH=p.data||[];
}
document.addEventListener('click',async e=>{const d=e.target.dataset.del;if(!d||!confirm('Delete?'))return;const[t,id,path]=d.split(':');if(path)await sb.storage.from('photos').remove([path]);await sb.from(t).delete().eq('id',id);load()});
$('#up').onsubmit=async e=>{e.preventDefault();const fs=[...$('#files').files];let i=0;  const cats=[...$('#cat').querySelectorAll('input:checked')].map(i=>i.value);if(!cats.length)return alert('Pick at least one category');
 for(const f of fs){$('#us').textContent=`Uploading ${++i}/${fs.length}`;
  const bm=await createImageBitmap(f),k=Math.min(1,1800/Math.max(bm.width,bm.height)),w=Math.round(bm.width*k),h=Math.round(bm.height*k),cv=document.createElement('canvas');
  cv.width=w;cv.height=h;cv.getContext('2d').drawImage(bm,0,0,w,h);
  const blob=await new Promise(r=>cv.toBlob(r,'image/webp',.82)),path=crypto.randomUUID()+'.webp';
  const u=await sb.storage.from('photos').upload(path,blob,{contentType:'image/webp',cacheControl:'31536000'});
  if(u.error){alert(u.error.message);break}
    const r=await sb.from('photos').insert({url:sb.storage.from('photos').getPublicUrl(path).data.publicUrl,path,categories:cats,title:'',width:w,height:h});
  if(r.error){alert('Database error: '+r.error.message);break}}
 $('#us').textContent='Done';$('#files').value='';load()};
init();
