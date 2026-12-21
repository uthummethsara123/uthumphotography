(()=>{const d=document,b=d.body,rm=matchMedia('(prefers-reduced-motion:reduce)').matches,i=d.getElementById('intro');
const ready=()=>b.classList.add('ready');
const open=()=>{window.FX&&FX.s.open();i.classList.add('out');setTimeout(()=>i.remove(),1100)};
const yr=d.getElementById('yr');if(yr)yr.textContent=new Date().getFullYear();
if(rm||d.documentElement.classList.contains('seen')||!i){i&&i.remove();ready()}
else{const runIntro=()=>{
 let skipped=false;
 const KEY='uthPh2',cached=()=>{try{return JSON.parse(localStorage.getItem(KEY))}catch(e){return null}};
 const get=()=>{try{return Promise.resolve(sb.from('photos').select('url,thumb,width,height').limit(60)).then(r=>{const x=(r.data||[]).filter(p=>p.width&&p.height);if(x.length){try{localStorage.setItem(KEY,JSON.stringify(x))}catch(e){}}return x.length?x:null}).catch(()=>null)}catch(e){return Promise.resolve(null)}};
 const c=cached(),fresh=get();
 Promise.race([c&&c.length?Promise.resolve(c):fresh,new Promise(r=>setTimeout(()=>r(null),1400))]).then(data=>{
  if(skipped||!i.isConnected)return;
  const ph=(data||[]).sort(()=>Math.random()-.5).slice(0,12);
  if(!ph.length){const t=[setTimeout(()=>{i.classList.add('l');window.FX&&FX.s.logo()},100),setTimeout(open,2300),setTimeout(ready,2600)];return}
  ph.forEach(p=>{new Image().src=p.thumb||p.url});
  const reels=i.querySelector('.reels'),W=innerWidth,H=innerHeight,cw=Math.max(140,Math.min(260,W*.17)),cols=Math.ceil(W/cw),iw=cw-48;
  reels.style.setProperty('--cw',cw+'px');window.FX&&FX.s.reels();
  reels.innerHTML=Array.from({length:cols},(_,c)=>{let h=0,k=c*5,s='';while(h<H+160){const p=ph[k++%ph.length];s+=`<i data-u="${p.thumb||p.url}" style="aspect-ratio:${p.width}/${p.height}"></i>`;h+=iw*p.height/p.width+8}return `<div class="reel" style="--i:${c};--dir:${c%2?1:-1}">${s}</div>`}).join('');
  const fr=[...reels.querySelectorAll('i')],fl=i.querySelector('.fl'),wv=fr.map(()=>Math.floor(Math.random()*4));
  const show=f=>{f.style.backgroundImage=`url("${f.dataset.u}")`;f.classList.add('on')};
  [0,1,2,3].forEach(w=>setTimeout(()=>{fl.classList.remove('go');void fl.offsetWidth;fl.classList.add('go');window.FX&&FX.s.flash();fr.forEach((f,k)=>{if(wv[k]==w)setTimeout(()=>show(f),Math.random()*140)})},450+w*340));
  const t=[setTimeout(()=>{i.classList.add('l');window.FX&&FX.s.logo()},1950),setTimeout(open,3100),setTimeout(ready,3400)];
 });
};window.FX&&FX.gate?FX.gate(runIntro):runIntro()}
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting||e.boundingClientRect.bottom<0){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:0,rootMargin:'0px 0px 14% 0px'});
d.querySelectorAll('.rv').forEach(x=>io.observe(x));
/* fast scrolling: reveal at once, and catch anything the observer skipped over */
let ly=scrollY,lt=performance.now(),ft,st;
addEventListener('scroll',()=>{const n=performance.now(),v=Math.abs(scrollY-ly)/Math.max(1,n-lt);ly=scrollY;lt=n;
 if(v>1.4){d.documentElement.classList.add('fast');clearTimeout(ft);ft=setTimeout(()=>d.documentElement.classList.remove('fast'),300)}
 clearTimeout(st);st=setTimeout(()=>{d.querySelectorAll('.rv:not(.in)').forEach(x=>{if(x.getBoundingClientRect().top<innerHeight*1.05){x.classList.add('in');io.unobserve(x)}})},120)},{passive:true});
const plx=d.querySelector('.plx'),pbg=plx&&plx.querySelector('.plx-bg'),plxc=plx&&plx.querySelector(':scope>.container');
const pu=()=>{if(!plx||rm)return;const r=plx.getBoundingClientRect(),c=r.top+r.height/2-innerHeight/2;pbg.style.setProperty('--pp',(c*-.14)+'px');plxc.style.transform=`translate3d(0,${c*.06}px,0)`};
pu();addEventListener('resize',pu);
if(plx){Promise.resolve(sb.from('photos').select('url,width,height').limit(200)).then(({data})=>{
 const all=(data||[]).filter(x=>x.width&&x.height).map(x=>({u:x.url,r:x.width/x.height}));
 if(!all.length)return;
 const near=(r,t,e)=>Math.abs(r-t)<e,mq=matchMedia('(max-width:575px)');
 const pick=()=>{
  let p=mq.matches?all.filter(x=>near(x.r,1,.08)||near(x.r,3/4,.06)||near(x.r,9/16,.05)):all.filter(x=>near(x.r,16/9,.12)||near(x.r,4/3,.1));
  if(!p.length)p=mq.matches?all.filter(x=>x.r<=1.02):all.filter(x=>x.r>=1.02);
  return p.sort(()=>Math.random()-.5).slice(0,15)};
 let p=pick();
 const A=d.createElement('div'),B=d.createElement('div');A.className=B.className='s';pbg.append(A,B);
 let cur=-1,on=A,off=B,timer;
 const next=()=>{if(!p.length)return;let n;do{n=Math.floor(Math.random()*p.length)}while(p.length>1&&n===cur);cur=n;const u=p[n].u,im=new Image();im.onload=()=>{off.style.backgroundImage=`url("${u}")`;off.classList.add('on');on.classList.remove('on');[on,off]=[off,on]};im.src=u};
 next();
 mq.addEventListener('change',()=>{p=pick();cur=-1;next()});
 if(rm)return;
 new IntersectionObserver(es=>es.forEach(e=>{clearInterval(timer);if(e.isIntersecting)timer=setInterval(next,2000)})).observe(plx);
}).catch(()=>{})}
const img=d.querySelector('.about-photo img');let tk=0;
addEventListener('scroll',()=>{if(tk)return;tk=requestAnimationFrame(()=>{tk=0;pu();if(img&&!rm){const r=img.getBoundingClientRect();img.style.setProperty('--py',((r.top+r.height/2-innerHeight/2)*-.06)+'px')}})},{passive:true});
})();
