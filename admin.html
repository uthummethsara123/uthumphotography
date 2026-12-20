const A=$('#app'),L=$('#login');
const sw=Swal.mixin({background:'var(--bg)',color:'var(--fg)',buttonsStyling:false,customClass:{popup:'sw-pop',title:'sw-title',htmlContainer:'sw-text',confirmButton:'btn btn-ac mx-1',cancelButton:'btn sw-cancel mx-1'}});
const ask=(title,text,ok='Delete')=>sw.fire({title,text,icon:'warning',showCancelButton:true,confirmButtonText:ok,cancelButtonText:'Cancel',reverseButtons:true,focusCancel:true}).then(r=>r.isConfirmed);
const msg=(icon,title,text)=>sw.fire({icon,title,text});
const toast=(title,icon='success')=>Swal.mixin({toast:true,position:'top-end',showConfirmButton:false,timer:2200,timerProgressBar:true,background:'var(--bg)',color:'var(--fg)',customClass:{popup:'sw-pop'}}).fire({icon,title});
const WHAT={photos:['Delete this photo?','Its likes and comments will be removed too, along with any clean file stored for it.'],orders:['Delete this order?','This removes the order record. It cannot be undone.'],comments:['Delete this comment?','It will disappear from the website.'],bookings:['Delete this booking?','This cannot be undone.']};
const CATS={events:'Events',nature:'Nature & Wildlife',street:'Street & Travel',mono:'Monochrome'};
const boxes=(sel=[])=>Object.entries(CATS).map(([k,v])=>`<label class="me-3"><input type="checkbox" value="${k}" ${sel.includes(k)?'checked':''}> ${v}</label>`).join('');
const fmt=(v,c)=>{try{return new Intl.NumberFormat('en',{style:'currency',currency:c,maximumFractionDigits:v%1?2:0}).format(v)}catch(e){return c+' '+v}};
const mb=n=>(n/1048576).toFixed(1)+' MB',dt=s=>new Date(s).toLocaleString();
const del=(t,id,x='')=>`<button class="btn btn-sm text-danger" data-del="${t}:${id}${x}">Delete</button>`;
$('#cat').innerHTML=boxes(['events']);
const rz=async(bm,max,q)=>{const k=Math.min(1,max/Math.max(bm.width,bm.height)),w=Math.round(bm.width*k),h=Math.round(bm.height*k),cv=document.createElement('canvas');cv.width=w;cv.height=h;cv.getContext('2d').drawImage(bm,0,0,w,h);return new Promise(r=>cv.toBlob(r,'image/webp',q))};
let PH=[],FILES={},eid;const SEL=new Set();const md=new bootstrap.Modal('#em2');
async function init(){const{data:{session}}=await sb.auth.getSession();L.hidden=!!session;A.hidden=!session;if(session)load()}
$('#lf').onsubmit=async e=>{e.preventDefault();const{error}=await sb.auth.signInWithPassword({email:$('#em').value,password:$('#pw').value});if(error)$('#le').textContent=error.message;else init()};
$('#out').onclick=async()=>{await sb.auth.signOut();init()};
async function load(){
 const[b,c,p,l,f,o]=await Promise.all([sb.from('bookings').select('*').order('created_at',{ascending:false}),sb.from('comments').select('*').order('created_at',{ascending:false}),sb.from('photos').select('*').order('created_at',{ascending:false}),sb.from('likes').select('photo_id'),sb.from('photo_files').select('*'),sb.from('orders').select('*').order('created_at',{ascending:false})]);
 const n={};(l.data||[]).forEach(x=>n[x.photo_id]=(n[x.photo_id]||0)+1);
 FILES=Object.fromEntries((f.data||[]).map(x=>[x.photo_id,x]));
 const P=Object.fromEntries((p.data||[]).map(x=>[x.id,x]));
 $('#t1').innerHTML=`<div class="table-responsive"><table class="table"><thead><tr><th>When</th><th>Name</th><th>Contact</th><th>Event</th><th>Message</th><th></th></tr></thead><tbody>${(b.data||[]).map(x=>`<tr><td>${dt(x.created_at)}</td><td>${esc(x.name)}</td><td>${esc(x.email)}<br>${esc(x.phone)}</td><td>${esc(x.event_type)}<br>${esc(x.event_date)}</td><td>${esc(x.message)}</td><td>${del('bookings',x.id)}</td></tr>`).join('')||'<tr><td colspan=6>No bookings yet</td></tr>'}</tbody></table></div>`;
 $('#t2').innerHTML=(c.data||[]).map(x=>`<div class="d-flex gap-3 mb-3 align-items-center">${P[x.photo_id]?`<img src="${P[x.photo_id].url}" height="60">`:''}<div class="flex-grow-1"><b>${esc(x.name)}</b> <small class="opacity-50">${dt(x.created_at)}</small><br>${esc(x.body)}</div>${del('comments',x.id)}</div>`).join('')||'No comments yet';
 $('#ph').innerHTML=(p.data||[]).map(x=>`<div class="col-6 col-md-3 col-lg-2"><div class="pk position-relative"><input type="checkbox" class="form-check-input pick" data-pick="${x.id}" ${SEL.has(x.id)?'checked':''}><img src="${x.thumb||x.url}" class="w-100 mb-1" data-pickimg="${x.id}" style="cursor:pointer"></div><small>&#9829; ${n[x.id]||0} &middot; ${(x.categories||[]).map(k=>CATS[k]).join(', ')}</small><div class="small">${esc(x.title)||'<i class="opacity-50">No title</i>'}</div><div class="small ${x.for_sale?'text-success':'opacity-50'}">${x.for_sale?'For sale '+fmt(x.price,x.currency):FILES[x.id]?'Clean file ready':'Not for sale'}</div><button class="btn btn-sm" data-edit="${x.id}">Edit</button>${del('photos',x.id,':'+x.path)}</div>`).join('');
 PH=p.data||[];[...SEL].forEach(id=>{if(!P[id])SEL.delete(id)});selUI();thUI();
 const ord=o.data||[],pend=ord.filter(x=>x.status=='pending').length;
 $('#ordTab').textContent='Orders'+(pend?` (${pend})`:'');
 $('#t4').innerHTML=`<div class="table-responsive"><table class="table align-middle"><thead><tr><th>When</th><th>Buyer</th><th>Photo</th><th>Price</th><th>Status</th><th></th></tr></thead><tbody>${ord.map(x=>`<tr><td>${dt(x.created_at)}<div class="small opacity-50">#${x.id.slice(0,8).toUpperCase()}</div></td><td>${esc(x.buyer_name)}<br>${esc(x.buyer_email)}<br>${esc(x.buyer_phone)}${x.note?`<div class="small opacity-75">${esc(x.note)}</div>`:''}</td><td>${P[x.photo_id]?`<img src="${P[x.photo_id].url}" height="48"> `:''}${esc(x.photo_title)||'<i class="opacity-50">deleted photo</i>'}</td><td>${fmt(x.price,x.currency)}</td><td><select class="form-select form-select-sm" data-st="${x.id}">${['pending','paid','delivered','cancelled'].map(s=>`<option${x.status==s?' selected':''}>${s}</option>`).join('')}</select></td><td class="text-nowrap">${FILES[x.photo_id]?`<button class="btn btn-sm" data-link="${x.photo_id}">Copy download link</button>`:''}${del('orders',x.id)}</td></tr>`).join('')||'<tr><td colspan=6>No orders yet</td></tr>'}</tbody></table></div>`;
}
document.addEventListener('click',async e=>{const d=e.target.dataset.del;if(!d)return;const[t,id,path]=d.split(':');if(!await ask(...(WHAT[t]||['Delete?','This cannot be undone.'])))return;
 if(path){await sb.storage.from('photos').remove([path,'t/'+path]);const f=FILES[id];if(f)await sb.storage.from('originals').remove([f.path])}
 await sb.from(t).delete().eq('id',id);toast('Deleted');load()});
document.addEventListener('click',e=>{const id=e.target.dataset.edit;if(!id)return;const x=PH.find(p=>p.id==id);eid=id;
 $('#ei').src=x.url;$('#et').value=x.title||'';$('#ec').innerHTML=boxes(x.categories);$('#ep').value=x.price??'';$('#ecur').value=x.currency||'LKR';$('#esale').checked=!!x.for_sale;$('#ef').value='';
 const f=FILES[id];$('#eorig').textContent=f?`Clean file: ${f.name||'uploaded'} (${mb(f.size||0)})`:'No clean (watermark-free) file uploaded yet';md.show()});
$('#es').onclick=async()=>{
 const cats=[...$('#ec').querySelectorAll('input:checked')].map(i=>i.value);if(!cats.length)return msg('warning','Pick a category','Choose at least one category.');
 const price=$('#ep').value===''?null:Number($('#ep').value),sale=$('#esale').checked,file=$('#ef').files[0],old=FILES[eid];
 if(sale&&!(price>0))return msg('warning','Price needed','Enter a price above 0 to put this photo on sale.');
 if(sale&&!file&&!old)return msg('warning','Clean file needed','Upload the clean (watermark-free) file before putting this photo on sale.');
 const btn=$('#es');btn.disabled=true;btn.textContent='Saving...';
 try{
  if(file){const path=`${eid}/${Date.now()}_${file.name.replace(/[^\w.\-]+/g,'_')}`;
   const u=await sb.storage.from('originals').upload(path,file,{contentType:file.type||'application/octet-stream',upsert:false});if(u.error)throw u.error;
   const r=await sb.from('photo_files').upsert({photo_id:eid,path,name:file.name,size:file.size});if(r.error)throw r.error;
   if(old)await sb.storage.from('originals').remove([old.path])}
  const r=await sb.from('photos').update({title:$('#et').value.trim(),categories:cats,price,currency:$('#ecur').value,for_sale:sale}).eq('id',eid);if(r.error)throw r.error;
  md.hide();toast('Photo saved');load()
 }catch(err){msg('error','Could not save',err.message||String(err))}finally{btn.disabled=false;btn.textContent='Save'}};
document.addEventListener('change',async e=>{const id=e.target.dataset.st;if(!id)return;const{error}=await sb.from('orders').update({status:e.target.value}).eq('id',id);if(error)msg('error','Could not update',error.message);else{toast('Status updated');load()}});
document.addEventListener('click',async e=>{const id=e.target.dataset.link;if(!id)return;const f=FILES[id];
 const{data,error}=await sb.storage.from('originals').createSignedUrl(f.path,172800,{download:f.name||true});if(error)return msg('error','Could not create link',error.message);
 try{await navigator.clipboard.writeText(data.signedUrl);toast('Download link copied (valid 48 hours)')}catch(_){sw.fire({title:'Copy this link',text:'Valid for 48 hours.',input:'text',inputValue:data.signedUrl,confirmButtonText:'Done'})}});
$('#up').onsubmit=async e=>{e.preventDefault();const fs=[...$('#files').files];let i=0;
 const cats=[...$('#cat').querySelectorAll('input:checked')].map(x=>x.value);if(!cats.length)return msg('warning','Pick a category','Choose at least one category.');
 for(const f of fs){$('#us').textContent=`Uploading ${++i}/${fs.length}`;
  const bm=await createImageBitmap(f),k=Math.min(1,1800/Math.max(bm.width,bm.height)),w=Math.round(bm.width*k),h=Math.round(bm.height*k),cv=document.createElement('canvas');
  cv.width=w;cv.height=h;cv.getContext('2d').drawImage(bm,0,0,w,h);
  const blob=await new Promise(r=>cv.toBlob(r,'image/webp',.82)),path=crypto.randomUUID()+'.webp';
  const u=await sb.storage.from('photos').upload(path,blob,{contentType:'image/webp',cacheControl:'31536000'});
  if(u.error){msg('error','Upload failed',u.error.message);break}
  let thumb=null;try{const tb=await rz(bm,900,.78),tp='t/'+path,tu=await sb.storage.from('photos').upload(tp,tb,{contentType:'image/webp',cacheControl:'31536000'});if(!tu.error)thumb=sb.storage.from('photos').getPublicUrl(tp).data.publicUrl}catch(_){}
  const r=await sb.from('photos').insert({url:sb.storage.from('photos').getPublicUrl(path).data.publicUrl,path,categories:cats,title:'',width:w,height:h,thumb});
  if(r.error){msg('error','Database error',r.error.message);break}}
 $('#us').textContent='';$('#files').value='';toast(fs.length>1?fs.length+' photos uploaded':'Photo uploaded');load()};
/* ---- thumbnails ---- */
const noThumb=()=>PH.filter(p=>!p.thumb);
function thUI(){const n=noThumb().length;$('#thbar').hidden=!n;$('#thn').textContent=n+' photo'+(n>1?'s':'')+' without a fast thumbnail'}
$('#mkThumbs').onclick=async e=>{const b=e.target,list=noThumb();if(!list.length)return;b.disabled=true;let i=0,fail=0;
 for(const p of list){$('#thn').textContent=`Making thumbnails ${++i}/${list.length}`;
  try{const bl=await(await fetch(p.url)).blob(),bm=await createImageBitmap(bl),tb=await rz(bm,900,.78),tp='t/'+p.path;
   const u=await sb.storage.from('photos').upload(tp,tb,{contentType:'image/webp',cacheControl:'31536000',upsert:true});if(u.error)throw u.error;
   const r=await sb.from('photos').update({thumb:sb.storage.from('photos').getPublicUrl(tp).data.publicUrl}).eq('id',p.id);if(r.error)throw r.error}catch(err){fail++}}
 b.disabled=false;toast(fail?`Done, ${fail} failed`:'Thumbnails ready',fail?'warning':'success');load()};
/* ---- bulk select + price ---- */
const selUI=()=>{$('#selN').textContent=SEL.size+' selected'};
document.addEventListener('change',e=>{const id=e.target.dataset.pick;if(!id)return;e.target.checked?SEL.add(id):SEL.delete(id);selUI()});
document.addEventListener('click',e=>{const id=e.target.dataset.pickimg;if(!id)return;const c=document.querySelector(`[data-pick="${id}"]`);if(!c)return;c.checked=!c.checked;c.dispatchEvent(new Event('change',{bubbles:true}))});
$('#selAll').onclick=()=>{PH.forEach(p=>SEL.add(p.id));document.querySelectorAll('.pick').forEach(c=>c.checked=true);selUI()};
$('#selNone').onclick=()=>{SEL.clear();document.querySelectorAll('.pick').forEach(c=>c.checked=false);selUI()};
const bulkSave=async(ids,upd)=>{for(let i=0;i<ids.length;i+=50){const r=await sb.from('photos').update(upd).in('id',ids.slice(i,i+50));if(r.error)throw r.error}};
const bulkRun=async(btn,fn)=>{const t=btn.textContent;btn.disabled=true;btn.textContent='Saving...';
 try{await fn()}catch(err){msg('error','Could not save',err.message||String(err))}finally{btn.disabled=false;btn.textContent=t}};
$('#bOn').onclick=e=>bulkRun(e.target,async()=>{
 const ids=[...SEL];if(!ids.length)return msg('warning','Nothing selected','Tick the photos you want to change first.');
 const price=Number($('#bkp').value),cur=$('#bkc').value;
 if(!(price>0))return msg('warning','Price needed','Enter a price above 0.');
 const ok=ids.filter(id=>FILES[id]),skip=ids.length-ok.length;
 if(!ok.length)return msg('warning','Clean file needed','None of the selected photos has a clean (watermark-free) file yet. Upload one for each using Edit first.');
 if(!await ask(`Put ${ok.length} photo${ok.length>1?'s':''} on sale?`,`Price: ${fmt(price,cur)} each.`+(skip?` ${skip} selected photo${skip>1?'s have':' has'} no clean file and will be skipped.`:''),'Apply'))return;
 await bulkSave(ok,{price,currency:cur,for_sale:true});
 SEL.clear();toast(`${ok.length} photo${ok.length>1?'s':''} updated`);load()});
$('#bOff').onclick=e=>bulkRun(e.target,async()=>{
 const ids=[...SEL];if(!ids.length)return msg('warning','Nothing selected','Tick the photos you want to change first.');
 if(!await ask(`Take ${ids.length} photo${ids.length>1?'s':''} off sale?`,'Their prices are kept, but visitors will no longer see Buy.','Take off sale'))return;
 await bulkSave(ids,{for_sale:false});
 SEL.clear();toast('Taken off sale');load()});
init();
