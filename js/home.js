(()=>{const d=document,b=d.body,rm=matchMedia('(prefers-reduced-motion:reduce)').matches,i=d.getElementById('intro');
const ready=()=>b.classList.add('ready');
const open=()=>{i.classList.add('out');setTimeout(()=>i.remove(),1100)};
if(rm||d.documentElement.classList.contains('seen')||!i){i&&i.remove();ready()}
else{
 const reels=i.querySelector('.reels'),W=innerWidth,H=innerHeight,cw=Math.max(140,Math.min(260,W*.17)),cols=Math.ceil(W/cw),rows=Math.ceil(H/((cw-48)*2/3+8))+3;
 reels.style.setProperty('--cw',cw+'px');
 reels.innerHTML=Array.from({length:cols},(_,c)=>`<div class="reel" style="--i:${c};--dir:${c%2?1:-1}">${'<i></i>'.repeat(rows)}</div>`).join('');
 const fr=[...reels.querySelectorAll('i')],fl=i.querySelector('.fl'),wv=fr.map(()=>Math.floor(Math.random()*4));let urls=[];
 const paint=()=>fr.forEach((f,k)=>{if(f.classList.contains('on')&&!f.style.backgroundImage&&urls.length)f.style.backgroundImage=`url("${urls[(k*7+3)%urls.length]}")`});
 try{Promise.resolve(sb.from('photos').select('url').limit(40)).then(({data})=>{urls=(data||[]).map(x=>x.url).sort(()=>Math.random()-.5).slice(0,12);if(!urls.length)urls=['img/me.webp'];urls.forEach(u=>{new Image().src=u});paint()}).catch(()=>{urls=['img/me.webp'];paint()})}catch(e){urls=['img/me.webp']}
 [0,1,2,3].forEach(w=>setTimeout(()=>{fl.classList.remove('go');void fl.offsetWidth;fl.classList.add('go');fr.forEach((f,k)=>{if(wv[k]==w)setTimeout(()=>f.classList.add('on'),Math.random()*140)});setTimeout(paint,170)},450+w*340));
 const t=[setTimeout(()=>i.classList.add('l'),1950),setTimeout(open,3100),setTimeout(ready,3400)];
 i.onclick=()=>{t.forEach(clearTimeout);fr.forEach(f=>f.classList.add('on'));paint();open();ready()};
}
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.15});
d.querySelectorAll('.rv').forEach(x=>io.observe(x));
const img=d.querySelector('.about-photo img');let tk=0;
addEventListener('scroll',()=>{if(tk)return;tk=requestAnimationFrame(()=>{tk=0;if(img&&!rm){const r=img.getBoundingClientRect();img.style.setProperty('--py',((r.top+r.height/2-innerHeight/2)*-.06)+'px')}})},{passive:true});
})();
