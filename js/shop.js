(()=>{if(typeof sb==='undefined'||!$('#grid'))return;
const fmt=(v,c)=>{try{return new Intl.NumberFormat('en',{style:'currency',currency:c,maximumFractionDigits:v%1?2:0}).format(v)}catch(e){return c+' '+v}};
const sale={};let cur=null;const grid=$('#grid'),buy=$('#buy'),lb=$('#lb'),pm=new bootstrap.Modal('#pm');
const tag=()=>grid.querySelectorAll('.g').forEach(f=>{const s=sale[f.dataset.id];if(s&&!f.querySelector('.sale-tag')){const t=document.createElement('span');t.className='sale-tag';t.textContent=fmt(s.price,s.currency);f.appendChild(t)}});
Promise.resolve(sb.from('photos').select('id,title,url,price,currency').eq('for_sale',true)).then(({data})=>{
 (data||[]).forEach(x=>sale[x.id]=x);tag()}).catch(()=>{});
new MutationObserver(tag).observe(grid,{childList:true});
grid.addEventListener('click',e=>{const f=e.target.closest('.g');if(!f)return;cur=sale[f.dataset.id]||null;buy.hidden=!cur;if(cur)$('#bp').textContent=fmt(cur.price,cur.currency)});
$('#bb').onclick=()=>{if(!cur)return;$('#pi').src=cur.url;$('#pt').textContent=cur.title||'Photograph';$('#pp').textContent=fmt(cur.price,cur.currency);$('#pf').hidden=false;$('#pmsg').textContent='';
 const l=bootstrap.Modal.getInstance(lb);if(l){lb.addEventListener('hidden.bs.modal',()=>pm.show(),{once:true});l.hide()}else pm.show()};
$('#pf').onsubmit=async e=>{e.preventDefault();if(!cur)return;const btn=$('#pf button'),id=crypto.randomUUID(),mail=$('#be').value.trim();btn.disabled=true;
 const{error}=await sb.from('orders').insert({id,photo_id:cur.id,buyer_name:$('#bn').value.trim(),buyer_email:mail,buyer_phone:$('#bph').value.trim()||null,note:$('#bnote').value.trim()||null});
 btn.disabled=false;
 if(error){$('#pmsg').textContent='Sorry, something went wrong. Please try again, or message me directly.';return}
 $('#pf').hidden=true;$('#pf').reset();
 $('#pmsg').innerHTML=`Thank you! Your request <b>#${id.slice(0,8).toUpperCase()}</b> is received. I will contact you at ${esc(mail)} with payment details, and send the full-resolution, watermark-free file once payment is confirmed.`};
})();
