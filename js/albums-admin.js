/* Admin: Albums tab. Uses helpers from admin.js (sb, $, esc, sw, ask, msg, toast, rz). */
(()=>{const P=$('#t5');if(!P||typeof sb==='undefined')return;
P.innerHTML='<div id="alList"></div><div id="alMan" hidden></div>';
const L=$('#alList'),M=$('#alMan');
const aUrl=id=>new URL('album.html?id='+id,location.href).href,dUrl=t=>new URL('download.html?t='+t,location.href).href;
const DT=s=>s?new Date(s+'T00:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):'No date';
const sec=a=>(Array.isArray(a.album_secrets)?a.album_secrets[0]:a.album_secrets)||{};
const copy=async(t,label)=>{try{await navigator.clipboard.writeText(t);toast(label+' copied')}catch(_){sw.fire({title:'Copy this link',input:'text',inputValue:t,confirmButtonText:'Done'})}};
const selAll=async(t,cols,id,order)=>{let out=[];for(let from=0;;from+=1000){let q=sb.from(t).select(cols).eq('album_id',id);if(order)q=q.order(order);const r=await q.range(from,from+999);if(r.error)throw r.error;out=out.concat(r.data);if(r.data.length<1000)break}return out};
const chunks=(a,n)=>{const o=[];for(let i=0;i<a.length;i+=n)o.push(a.slice(i,i+n));return o};
const mbs=n=>(n/1048576).toFixed(1)+' MB';
let AL=[],cur=null,PHS=[],FIL={},ALB=null,busy=false;

/* ---------- list of albums ---------- */
async function loadAlbums(){
 const r=await sb.from('albums').select('*,album_secrets(token,download_enabled,external_url)').order('created_at',{ascending:false});
 if(r.error){L.innerHTML=`<div class="text-danger small">Could not load albums: ${esc(r.error.message)}<br>Have you run <b>albums.sql</b> in Supabase?</div>`;return}
 AL=r.data||[];
 L.innerHTML=`<form id="alNew" class="row g-2 mb-4"><div class="col-md-5"><input id="anT" class="form-control" placeholder="Event name (e.g. Nimali &amp; Ravi Wedding)" required maxlength="120"></div><div class="col-md-3"><input id="anD" type="date" class="form-control"></div><div class="col-md-4"><button class="btn btn-ac">Create album</button></div></form>`+
 (AL.length?`<div class="row g-3">${AL.map(a=>{const s=sec(a);return `<div class="col-12 col-lg-6"><div class="al-card d-flex gap-3 p-2">${a.cover_thumb?`<img src="${esc(a.cover_thumb)}" class="al-cov" alt="">`:'<div class="al-cov"></div>'}<div class="flex-grow-1"><b>${esc(a.title)}</b><div class="small opacity-75">${DT(a.event_date)} &middot; ${a.photo_count} photos</div><div class="small mt-1">${a.listed?'<span class="text-success">In portfolio</span>':'<span class="opacity-50">Hidden from portfolio</span>'} &middot; ${s.download_enabled?'<span class="text-success">Client download on</span>':'<span class="opacity-50">Client download off</span>'}</div><div class="mt-2 d-flex flex-wrap gap-1"><button class="btn btn-sm" data-al="man:${a.id}">Manage</button><button class="btn btn-sm" data-al="lnk:${a.id}">Copy album link</button><button class="btn btn-sm" data-al="dl:${a.id}">Copy client link</button></div></div></div></div>`}).join('')}</div>`:'<p class="opacity-75">No albums yet. Create one above, then upload the photos.</p>');
}

/* ---------- one album ---------- */
async function loadMan(){
 try{
  const[a,p,f]=await Promise.all([sb.from('albums').select('*,album_secrets(token,download_enabled,external_url)').eq('id',cur).single(),selAll('album_photos','*',cur,'position'),selAll('album_files','photo_id,orig_path,orig_name,orig_size',cur)]);
  if(a.error)throw a.error;ALB=a.data;PHS=p;FIL=Object.fromEntries(f.map(x=>[x.photo_id,x]));
 }catch(err){msg('error','Could not load album',err.message||String(err));return}
 const s=sec(ALB),bytes=Object.values(FIL).reduce((t,x)=>t+(+x.orig_size||0),0);
 M.innerHTML=`<button class="btn btn-sm mb-3" data-al="back">&larr; All albums</button>
<div class="row g-4 mb-4"><div class="col-lg-6"><label class="small opacity-75">Event name</label><input id="mT" class="form-control mb-2" maxlength="120" value="${esc(ALB.title)}">
<label class="small opacity-75">Date</label><input id="mD" type="date" class="form-control mb-2" value="${ALB.event_date||''}">
<label class="small opacity-75">Description (optional)</label><textarea id="mX" class="form-control mb-2" rows="2" maxlength="1000">${esc(ALB.description||'')}</textarea>
<label class="small d-block mb-1"><input type="checkbox" id="mL" ${ALB.listed?'checked':''}> Show in the portfolio (Events section)</label>
<label class="small d-block mb-2"><input type="checkbox" id="mE" ${s.download_enabled?'checked':''}> Allow the client to download the original photos</label>
<label class="small opacity-75">Full album link (public). Shown as the "View full album" button on the album page. Google Drive, Mega, etc.</label><input id="mF" class="form-control mb-2" placeholder="https://..." value="${esc(ALB.full_album_url||'')}">
<label class="small opacity-75">Client download link (private, optional). Only used on the client's download page.</label><input id="mU" class="form-control mb-3" placeholder="https://..." value="${esc(s.external_url||'')}">
<button class="btn btn-ac btn-sm" data-al="save">Save details</button></div>
<div class="col-lg-6"><div class="al-box mb-3"><b>Album page</b> (anyone can view)<code>${esc(aUrl(cur))}</code><button class="btn btn-sm" data-al="cpa">Copy</button> <a class="btn btn-sm" href="${esc(aUrl(cur))}" target="_blank" rel="noopener">Open</a></div>
<div class="al-box"><b>Client download link</b> (send this only to the client)<code>${esc(dUrl(s.token||''))}</code><button class="btn btn-sm" data-al="cpd">Copy</button> <a class="btn btn-sm" href="${esc(dUrl(s.token||''))}" target="_blank" rel="noopener">Open</a> <button class="btn btn-sm" data-al="regen">Make a new link</button><div class="small opacity-50 mt-2">Originals stored: ${Object.keys(FIL).length} files, ${mbs(bytes)}</div></div></div></div>
<form id="alUp" class="mb-3"><label class="small opacity-75">Add photos (choose the full-size edited files)</label><div class="d-flex flex-wrap gap-2"><input id="alFiles" type="file" accept="image/jpeg,image/png,image/webp" multiple required class="form-control" style="max-width:420px"><button class="btn btn-ac btn-sm">Upload photos</button></div>
<div class="small opacity-50 mt-1">Each photo is kept untouched for the client to download, and a smaller copy is made for viewing. Keep this tab open until it finishes. Photos already uploaded are skipped, so you can safely run it again.</div>
<div id="alBar" class="progress my-2" hidden><div class="progress-bar"></div></div><div id="alUs" class="small"></div></form>
<div class="small opacity-75 mb-2">${PHS.length} photos in this album</div>
<div class="row g-2" id="alPh">${PHS.map((p,i)=>`<div class="col-4 col-md-3 col-lg-2"><div class="al-ph position-relative"><img src="${esc(p.thumb)}" class="w-100" loading="lazy" alt="">${p.url===ALB.cover_url?'<span class="al-badge">Cover</span>':''}<div class="al-ph-b"><button type="button" data-al="cov:${p.id}">Set cover</button><button type="button" class="text-danger" data-al="rm:${p.id}">Delete</button></div></div></div>`).join('')}</div>
<hr class="my-4"><button class="btn btn-sm text-danger" data-al-delete>Delete this album</button>`;
}
const show=(man)=>{L.hidden=man;M.hidden=!man};
async function open(id){cur=id;show(true);M.innerHTML='<p class="opacity-75">Loading...</p>';await loadMan()}

/* ---------- actions ---------- */
P.addEventListener('click',async e=>{const b=e.target.closest('[data-al]');if(!b)return;const[act,arg]=b.dataset.al.split(':');
 const find=id=>AL.find(a=>a.id==id);
 if(act=='man')return open(arg);
 if(act=='back'){show(false);return loadAlbums()}
 if(act=='lnk')return copy(aUrl(arg),'Album link');
 if(act=='dl'){const a=find(arg),s=a&&sec(a);if(!s||!s.token)return msg('warning','No link yet','Open the album once to create its link.');if(!s.download_enabled&&!await ask('Downloads are switched off','This link will not work until you turn "Allow the client to download" on. Copy it anyway?','Copy'))return;return copy(dUrl(s.token),'Client link')}
 if(act=='cpa')return copy(aUrl(cur),'Album link');
 if(act=='cpd')return copy(dUrl(sec(ALB).token),'Client link');
 if(act=='regen'){if(!await ask('Make a new client link?','The old link will stop working straight away. Anyone using it will need the new one.','Make new link'))return;
  const r=await sb.from('album_secrets').update({token:crypto.randomUUID().replace(/-/g,'')}).eq('album_id',cur);if(r.error)return msg('error','Could not change the link',r.error.message);toast('New link created');return loadMan()}
 if(act=='save'){const title=$('#mT').value.trim(),ext=$('#mU').value.trim(),full=$('#mF').value.trim();
  if(!title)return msg('warning','Name needed','Give the album an event name.');
  if(ext&&!/^https:\/\//i.test(ext))return msg('warning','Check the link','The client download link must start with https://');
  if(full&&!/^https:\/\//i.test(full))return msg('warning','Check the link','The full album link must start with https://');
  const r1=await sb.from('albums').update({title,event_date:$('#mD').value||null,description:$('#mX').value.trim()||null,listed:$('#mL').checked,full_album_url:full||null}).eq('id',cur);
  const r2=await sb.from('album_secrets').update({download_enabled:$('#mE').checked,external_url:ext||null}).eq('album_id',cur);
  if(r1.error||r2.error)return msg('error','Could not save',(r1.error||r2.error).message);toast('Album saved');return loadMan()}
 if(act=='cov'){const p=PHS.find(x=>x.id==arg);if(!p)return;const r=await sb.from('albums').update({cover_url:p.url,cover_thumb:p.thumb,cover_w:p.width,cover_h:p.height}).eq('id',cur);if(r.error)return msg('error','Could not set cover',r.error.message);toast('Cover updated');return loadMan()}
 if(act=='rm'){const p=PHS.find(x=>x.id==arg);if(!p)return;if(!await ask('Delete this photo?','It will be removed from the album, and the original file will be deleted too.'))return;
  const f=FIL[arg];await sb.storage.from('photos').remove([p.path,p.thumb_path]);if(f)await sb.storage.from('originals').remove([f.orig_path]);
  const r=await sb.from('album_photos').delete().eq('id',arg);if(r.error)return msg('error','Could not delete',r.error.message);toast('Photo deleted');return loadMan()}
});
/* delete a whole album (button lives in the manage view footer) */
M.addEventListener('click',async e=>{if(!e.target.closest('[data-al-delete]'))return;
 if(!await ask('Delete the whole album?',`"${ALB.title}" and all ${PHS.length} photos, including the original files, will be removed. This cannot be undone.`,'Delete album'))return;
 const btn=e.target.closest('button');btn.disabled=true;btn.textContent='Deleting...';
 try{
  const f=await selAll('album_files','orig_path',cur),p=await selAll('album_photos','path,thumb_path',cur);
  for(const c of chunks(f.map(x=>x.orig_path),100))await sb.storage.from('originals').remove(c);
  for(const c of chunks(p.flatMap(x=>[x.path,x.thumb_path]),100))await sb.storage.from('photos').remove(c);
  const r=await sb.from('albums').delete().eq('id',cur);if(r.error)throw r.error;
  toast('Album deleted');show(false);loadAlbums()
 }catch(err){msg('error','Could not delete',err.message||String(err));btn.disabled=false;btn.textContent='Delete this album'}});

/* create */
L.addEventListener('submit',async e=>{if(e.target.id!='alNew')return;e.preventDefault();
 const r=await sb.from('albums').insert({title:$('#anT').value.trim(),event_date:$('#anD').value||null}).select('id').single();
 if(r.error)return msg('error','Could not create the album',r.error.message);
 const s=await sb.from('album_secrets').insert({album_id:r.data.id});if(s.error)return msg('error','Could not create the album link',s.error.message);
 toast('Album created');open(r.data.id)});

/* ---------- upload ---------- */
const retry=async(fn,n=2)=>{for(let i=0;;i++){try{return await fn()}catch(e){if(i>=n)throw e;await new Promise(r=>setTimeout(r,900*(i+1)))}}};
const up=async(bucket,path,blob,type)=>{const r=await sb.storage.from(bucket).upload(path,blob,{contentType:type,cacheControl:'31536000',upsert:true});if(r.error)throw r.error};
const safe=n=>n.replace(/[^\w.\-]+/g,'_');
async function uploadOne(f,pos){
 const id=crypto.randomUUID(),base=`albums/${cur}/${id}`,op=`${base}_${safe(f.name)}`,wp=`${base}.webp`,tp=`${base}_t.webp`,pub=x=>sb.storage.from('photos').getPublicUrl(x).data.publicUrl;
 let bm;const done=[];
 try{
  bm=await createImageBitmap(f,{imageOrientation:'from-image'});
  const k=Math.min(1,1600/Math.max(bm.width,bm.height)),w=Math.round(bm.width*k),h=Math.round(bm.height*k);
  const web=await rz(bm,1600,.82),thumb=await rz(bm,640,.78);
  await retry(()=>up('originals',op,f,f.type||'application/octet-stream'));done.push(['originals',op]);
  await retry(()=>up('photos',wp,web,'image/webp'));done.push(['photos',wp]);
  await retry(()=>up('photos',tp,thumb,'image/webp'));done.push(['photos',tp]);
  const r=await sb.from('album_photos').insert({id,album_id:cur,url:pub(wp),thumb:pub(tp),path:wp,thumb_path:tp,width:w,height:h,position:pos});if(r.error)throw r.error;
  const r2=await sb.from('album_files').insert({photo_id:id,album_id:cur,orig_path:op,orig_name:f.name,orig_size:f.size});
  if(r2.error){await sb.from('album_photos').delete().eq('id',id);throw r2.error}
 }catch(err){for(const[b,p]of done)try{await sb.storage.from(b).remove([p])}catch(_){}throw err}
 finally{if(bm&&bm.close)bm.close()}
}
M.addEventListener('submit',async e=>{if(e.target.id!='alUp')return;e.preventDefault();if(busy)return;
 const have=new Set(Object.values(FIL).map(x=>x.orig_name+'|'+x.orig_size));
 const all=[...$('#alFiles').files].filter(f=>/^image\/(jpeg|png|webp)$/.test(f.type)).sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true}));
 const todo=all.filter(f=>!have.has(f.name+'|'+f.size)),skipped=all.length-todo.length;
 if(!all.length)return msg('warning','No photos','Choose JPG, PNG or WebP photos.');
 if(!todo.length)return msg('info','Nothing new','All of these photos are already in the album.');
 busy=true;const bar=$('#alBar'),fill=bar.firstElementChild,us=$('#alUs'),btn=e.target.querySelector('button');btn.disabled=true;bar.hidden=false;
 let i=0,n=0;const fails=[],start=PHS.reduce((m,p)=>Math.max(m,p.position),-1)+1;
 const tick=()=>{fill.style.width=Math.round(n/todo.length*100)+'%';us.textContent=`Uploading ${n} of ${todo.length}${fails.length?` (${fails.length} failed)`:''}...`};
 const worker=async()=>{while(i<todo.length){const k=i++,f=todo[k];try{await uploadOne(f,start+k)}catch(err){fails.push(f.name+': '+(err.message||err))}n++;tick()}};
 tick();await Promise.all([worker(),worker()]);
 busy=false;btn.disabled=false;bar.hidden=true;us.textContent='';
 const ok=todo.length-fails.length;toast(`${ok} photo${ok==1?'':'s'} uploaded`,fails.length?'warning':'success');
 if(fails.length||skipped)msg(fails.length?'warning':'info',fails.length?`${fails.length} photo${fails.length>1?'s':''} failed`:'Done',(fails.length?fails.slice(0,6).join('\n')+(fails.length>6?'\n...':'')+'\n\nChoose the same photos again and upload to retry only the missing ones. ':'')+(skipped?`${skipped} already uploaded, skipped.`:''));
 loadMan()});
$('#albTab').addEventListener('shown.bs.tab',()=>{show(false);loadAlbums()});
})();
