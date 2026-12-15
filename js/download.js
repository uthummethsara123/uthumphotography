(()=>{if(typeof sb==='undefined'||!$('#dlGrid'))return;
const tok=new URLSearchParams(location.search).get('t')||'',
 fmtB=n=>n>=1073741824?(n/1073741824).toFixed(2)+' GB':n>=1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB',
 dtf=s=>s?new Date(s+'T00:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}):'',
 sleep=ms=>new Promise(r=>setTimeout(r,ms)),B=()=>sb.storage.from('originals');
const bad=()=>{$('#dh').innerHTML='<h1>Link not available</h1><p class="alb-desc">This download link is not valid, or downloads have been switched off. Please contact the photographer.</p>'};
(async()=>{
 if(!/^[0-9a-f]{32}$/i.test(tok))return bad();
 const r=await sb.rpc('album_download',{p_token:tok});
 if(r.error||!r.data)return bad();
 const A=r.data,files=A.files||[],total=files.reduce((s,f)=>s+(+f.size||0),0),seen={};
 files.forEach((f,i)=>{let n=f.name||('photo-'+(i+1)+'.jpg');if(seen[n]){const k=++seen[n];n=n.replace(/(\.[^.]*)?$/,` (${k})$1`)}else seen[n]=1;f.dl=n});
 document.title=A.title+' | Download | UTHUM Photography';
 $('#dh').innerHTML=`<h1>${esc(A.title)}</h1><p class="alb-meta">${[dtf(A.event_date),files.length?files.length+' photos':'',files.length?fmtB(total):''].filter(Boolean).join(' &middot; ')}</p><p class="alb-desc">Your photos are ready. They download in their original, full quality.</p>`;
 $('#dlBar').hidden=false;
 if(A.external_url){const e=$('#dlExt');e.hidden=false;e.href=A.external_url}
 if(!files.length){$('#dlAll').hidden=true;$('#dlNote').hidden=true;return}
 $('#dlGrid').innerHTML=files.map((f,i)=>`<div class="dl-item"><img loading="lazy" decoding="async" src="${esc(f.thumb)}" alt=""><div class="dl-nm" title="${esc(f.dl)}">${esc(f.dl)}</div><div class="dl-sz">${fmtB(+f.size||0)}</div><button type="button" class="btn btn-sm dl-b" data-i="${i}">Download</button></div>`).join('');
 const status=t=>{$('#dlSt').textContent=t},prog=p=>{const b=$('#dlProg');b.hidden=p==null;if(p!=null)b.firstElementChild.style.width=Math.round(p*100)+'%'};
 const one=async f=>{const{data,error}=await B().createSignedUrl(f.path,900,{download:f.dl});if(error||!data)throw error||new Error('no link');
  const a=document.createElement('a');a.href=data.signedUrl;a.rel='noopener';document.body.appendChild(a);a.click();a.remove()};
 $('#dlGrid').onclick=async e=>{const b=e.target.closest('.dl-b');if(!b)return;b.disabled=true;const t=b.textContent;b.textContent='...';
  try{await one(files[+b.dataset.i])}catch(err){status('Could not start that download. Please try again.')}
  setTimeout(()=>{b.disabled=false;b.textContent=t},1500)};
 let busy=false;
 $('#dlAll').onclick=async()=>{if(busy)return;busy=true;const btn=$('#dlAll');btn.disabled=true;status('');
  try{
   if(window.showSaveFilePicker){
    let handle;try{handle=await showSaveFilePicker({suggestedName:(A.title.replace(/[^\w\-]+/g,'_')||'photos')+'.zip',types:[{description:'ZIP archive',accept:{'application/zip':['.zip']}}]})}catch(err){if(err.name=='AbortError'){busy=false;btn.disabled=false;return}throw err}
    status('Preparing your download...');
    const {downloadZip}=await import('https://cdn.jsdelivr.net/npm/client-zip@2.4.5/index.js');
    const s=await B().createSignedUrls(files.map(f=>f.path),14400);if(s.error)throw s.error;
    const urls=s.data.map(x=>x.signedUrl);let done=0;
    async function* gen(){for(let i=0;i<files.length;i++){const resp=await fetch(urls[i]);if(!resp.ok)throw new Error('download failed');yield{name:files[i].dl,input:resp,lastModified:new Date()};done=i+1;status(`Packing photo ${done} of ${files.length}...`);prog(done/files.length)}}
    const w=await handle.createWritable();await downloadZip(gen()).body.pipeTo(w);
    status('Done! Your ZIP file has been saved.');prog(1);setTimeout(()=>prog(null),2500);window.FX&&FX.s.ok&&FX.s.ok();
   }else{
    status('Your browser will ask to allow multiple downloads. Please choose Allow.');
    for(let i=0;i<files.length;i++){status(`Downloading photo ${i+1} of ${files.length}...`);prog((i+1)/files.length);await one(files[i]);await sleep(900)}
    status('All downloads started. Check your Downloads folder.');setTimeout(()=>prog(null),2500)}
  }catch(err){status('Something went wrong. You can still download photos one by one below.');prog(null)}
  busy=false;btn.disabled=false};
})();
})();
