(()=>{const d=document,r=d.documentElement,rm=matchMedia('(prefers-reduced-motion:reduce)').matches,fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
const DEFAULT_ON=true;   /* sound is on for new visitors (it still waits for their first click/tap). Set false to start muted. */

/* =====================================================================
   SOUND: everything is synthesised in the browser, no audio files.
   Browsers only allow sound after a first click/tap/key press, so the
   ambience starts (with a slow fade-in) on the visitor's first interaction.
   ===================================================================== */
let ctx,noise,bus,sfx,rev,amb,ambOn=false,ambTimer,chordTimer,ambNodes=[],on=DEFAULT_ON;
try{const s=localStorage.snd;if(s==='1'||s==='0')on=s==='1'}catch(e){}
const AC=window.AudioContext||window.webkitAudioContext;
const impulse=(c,sec)=>{const n=Math.floor(c.sampleRate*sec),b=c.createBuffer(2,n,c.sampleRate);for(let ch=0;ch<2;ch++){const a=b.getChannelData(ch);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.6)}return b};
const ac=()=>{if(!AC)return null;if(!ctx){ctx=new AC();ctx.onstatechange=()=>{if(ctx.state=='running')startAmb()};
 const n=Math.floor(ctx.sampleRate*.12),b=ctx.createBuffer(1,n,ctx.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=Math.random()*2-1;noise=b;
 bus=ctx.createGain();bus.gain.value=.8;
 const comp=ctx.createDynamicsCompressor();comp.threshold.value=-14;comp.knee.value=12;comp.ratio.value=4;bus.connect(comp);comp.connect(ctx.destination);
 sfx=ctx.createGain();sfx.gain.value=.7;sfx.connect(bus);
 rev=ctx.createConvolver();rev.buffer=impulse(ctx,2.6);const rg=ctx.createGain();rg.gain.value=.6;rev.connect(rg);rg.connect(bus)}
 return ctx};
/* building blocks */
const burst=(c,t,f,q,g,dur)=>{const s=c.createBufferSource(),bp=c.createBiquadFilter(),v=c.createGain();s.buffer=noise;bp.type='bandpass';bp.frequency.value=f;bp.Q.value=q;v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(bp);bp.connect(v);v.connect(sfx);s.start(t);s.stop(t+dur+.02)};
const sweep=(c,t,f0,f1,dur,g,q)=>{const s=c.createBufferSource(),bp=c.createBiquadFilter(),v=c.createGain();s.buffer=noise;s.loop=true;bp.type='bandpass';bp.Q.value=q||.8;bp.frequency.setValueAtTime(f0,t);bp.frequency.exponentialRampToValueAtTime(f1,t+dur);v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(g,t+dur*.4);v.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(bp);bp.connect(v);v.connect(sfx);s.start(t);s.stop(t+dur+.05)};
const chime=(c,f,t,vol,dest)=>{const o=c.createOscillator(),o2=c.createOscillator(),g=c.createGain(),g2=c.createGain(),s=c.createGain();o.type='sine';o2.type='sine';o.frequency.value=f;o2.frequency.value=f*2.01;g2.gain.value=.25;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+3.2);o.connect(g);o2.connect(g2);g2.connect(g);g.connect(dest);s.gain.value=.7;g.connect(s);s.connect(rev);o.start(t);o2.start(t);o.stop(t+3.3);o2.stop(t+3.3)};
/* gesture=true: the call comes from a click, so it may wake the audio engine */
const play=(fn,gesture)=>{if(!on)return;const c=ac();if(!c)return;if(c.state=='running')fn(c);else if(gesture)c.resume().then(()=>fn(c)).catch(()=>{})};
const S={
 shutter:()=>play(c=>{const t=c.currentTime+.01;burst(c,t,2600,1.2,.32,.05);burst(c,t+.06,1300,1,.26,.08);burst(c,t+.065,520,.9,.14,.09)},true),
 flash:()=>play(c=>{const t=c.currentTime+.01;burst(c,t,2600,1.2,.19,.05);burst(c,t+.06,1300,1,.15,.08)}),
 tick:()=>play(c=>{const t=c.currentTime+.01,o=c.createOscillator(),v=c.createGain();o.type='sine';o.frequency.value=1900;v.gain.setValueAtTime(.02,t);v.gain.exponentialRampToValueAtTime(.0001,t+.05);o.connect(v);v.connect(sfx);o.start(t);o.stop(t+.06)}),
 advance:()=>play(c=>{const t=c.currentTime+.01;burst(c,t,3200,2,.09,.03);burst(c,t+.045,1700,1.5,.07,.03)},true),
 like:()=>play(c=>{const t=c.currentTime+.01,o=c.createOscillator(),v=c.createGain();o.type='sine';o.frequency.setValueAtTime(520,t);o.frequency.exponentialRampToValueAtTime(900,t+.09);v.gain.setValueAtTime(.07,t);v.gain.exponentialRampToValueAtTime(.0001,t+.18);o.connect(v);v.connect(sfx);o.start(t);o.stop(t+.2)},true),
 ok:()=>play(c=>{const t=c.currentTime+.02;chime(c,659.25,t,.05,sfx);chime(c,987.77,t+.14,.045,sfx)},true),
 flip:()=>play(c=>{const t=c.currentTime+.01;burst(c,t,1800,1,.09,.05);burst(c,t+.05,2400,1,.07,.04)},true),
 reels:()=>play(c=>{sweep(c,c.currentTime+.02,250,1100,.95,.05,.7)}),
 logo:()=>play(c=>{const t=c.currentTime+.02;let at=t;for(let k=0;k<9;k++){burst(c,at,3000-k*120,2,.05,.02);at+=.035+k*.012}chime(c,587.33,t+.35,.05,sfx);chime(c,880,t+.62,.045,sfx)}),
 open:()=>play(c=>{sweep(c,c.currentTime+.01,1600,300,.55,.06,.6)})
};
window.FX={s:S};

/* background music: soft felt-piano notes over a warm string pad, slow and calm (A minor).
   Want a real recording instead? Put a looping track at  audio/ambient.mp3  and it is used automatically. */
const AMB_VOL=1;        /* overall level of the background music: .7 = quieter, 1.2 = louder */
const FILE_VOL=.3;      /* level used when you supply audio/ambient.mp3 */
const mf=m=>440*Math.pow(2,(m-69)/12);
const piano=(c,m,t,vel,dest)=>{const f=mf(m),o=c.createOscillator(),o2=c.createOscillator(),g=c.createGain(),g2=c.createGain(),lp=c.createBiquadFilter(),s=c.createGain();
 o.type='triangle';o2.type='sine';o.frequency.value=f;o2.frequency.value=f*2;g2.gain.value=.35;
 lp.type='lowpass';lp.frequency.setValueAtTime(Math.min(f*6,5000),t);lp.frequency.exponentialRampToValueAtTime(f*1.6,t+1.3);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vel,t+.008);g.gain.exponentialRampToValueAtTime(vel*.35,t+.4);g.gain.exponentialRampToValueAtTime(.0001,t+3.6);
 o.connect(lp);o2.connect(g2);g2.connect(lp);lp.connect(g);g.connect(dest);s.gain.value=.9;g.connect(s);s.connect(rev);
 o.start(t);o2.start(t);o.stop(t+3.7);o2.stop(t+3.7)};
const padNote=(c,m,t,dur,vol,dest,type)=>{const f=mf(m),o=c.createOscillator(),o2=c.createOscillator(),g=c.createGain(),lp=c.createBiquadFilter();
 o.type=o2.type=type||'sawtooth';o.frequency.value=f;o2.frequency.value=f;o.detune.value=-7;o2.detune.value=7;
 lp.type='lowpass';lp.frequency.value=type?900:520;lp.Q.value=.2;
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+dur*.4);g.gain.setValueAtTime(vol,t+dur*.8);g.gain.linearRampToValueAtTime(.0001,t+dur+1.6);
 o.connect(lp);o2.connect(lp);lp.connect(g);g.connect(dest);o.start(t);o2.start(t);o.stop(t+dur+1.7);o2.stop(t+dur+1.7)};
/* chord: bass note, pad notes, notes to arpeggiate */
const PROG=[{b:45,p:[57,64,69],t:[57,60,64,71]},{b:41,p:[53,60,65],t:[53,57,60,64]},{b:48,p:[55,60,64],t:[55,60,62,64]},{b:43,p:[55,62,67],t:[55,59,62,64]}];
const ARP=[0,2,1,3,2,1,3,2],MEL=[72,74,76,79,81],STEP=.85;
let hasFile,au;
const probe=fetch('audio/ambient.mp3',{method:'HEAD'}).then(r=>{hasFile=r.ok&&/audio|octet/.test(r.headers.get('content-type')||'')}).catch(()=>{hasFile=false});
const fade=(a,to,ms)=>{clearInterval(a._f);const from=a.volume,t0=performance.now();a._f=setInterval(()=>{const p=Math.min(1,(performance.now()-t0)/ms);a.volume=Math.max(0,Math.min(1,from+(to-from)*p));if(p>=1){clearInterval(a._f);if(to===0)a.pause()}},50)};
const startAmb=()=>{if(!on||ambOn||d.hidden)return;
 if(hasFile===undefined){probe.then(startAmb);return}
 if(hasFile){ambOn=true;calm();if(!au){au=new Audio('audio/ambient.mp3');au.loop=true;au.volume=0}
  au.play().then(()=>fade(au,FILE_VOL*AMB_VOL,3500)).catch(()=>{ambOn=false;wait()});return}
 const c=ctx;if(!c||c.state!='running')return;ambOn=true;calm();
 const t=c.currentTime;amb=c.createGain();amb.gain.setValueAtTime(0,t);amb.gain.linearRampToValueAtTime(AMB_VOL,t+4);amb.connect(bus);
 const wet=c.createGain();wet.gain.value=.55;amb.connect(wet);wet.connect(rev);
 let nextT=t+.4,stepN=0;
 const sched=()=>{if(!ambOn||c.state!='running')return;if(nextT<c.currentTime)nextT=c.currentTime+.1;
  while(nextT<c.currentTime+1.6){const k=stepN%8,ch=PROG[Math.floor(stepN/8)%PROG.length],at=nextT+(Math.random()-.5)*.03;
   if(k==0){padNote(c,ch.b,nextT,STEP*8,.05,amb,'sine');ch.p.forEach(m=>padNote(c,m,nextT,STEP*8,.014,amb))}
   if(k==0||Math.random()>.18){
    const mel=k%2==1&&Math.random()<.22,note=mel?MEL[Math.floor(Math.random()*MEL.length)]:ch.t[ARP[k]];
    piano(c,note,at,.05*(mel?.8:.6+Math.random()*.4),amb)}
   stepN++;nextT+=STEP}};
 sched();ambTimer=setInterval(sched,300)};
const stopAmb=(sec=1)=>{if(!ambOn)return;ambOn=false;clearInterval(ambTimer);
 if(au&&hasFile){fade(au,0,sec*1000);return}
 const c=ctx,t=c.currentTime,g=amb;try{g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+sec)}catch(e){}
 setTimeout(()=>{try{g.disconnect()}catch(e){}},sec*1000+200)};

/* sound button: bottom-right corner */
const sb=d.createElement('button');sb.type='button';sb.className='snd';
sb.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5z"/><path class="w" d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/><path class="x" d="m16 9 5 6M21 9l-5 6"/></svg>';
const paint=()=>{sb.classList.toggle('on',on);sb.setAttribute('aria-pressed',on);const l=on?'Turn sound off':'Turn sound on';sb.setAttribute('aria-label',l);sb.title=l};
sb.onclick=()=>{on=!on;try{localStorage.snd=on?'1':'0'}catch(e){}paint();
 if(on){const c=ac();if(c)c.resume().then(()=>{startAmb();S.shutter()}).catch(()=>{})}else{calm();stopAmb(1)}};
paint();d.body.appendChild(sb);
const hint=d.createElement('div');hint.className='snd-hint';hint.setAttribute('aria-hidden','true');hint.textContent='Tap anywhere to start the music';d.body.appendChild(hint);
let hintT;function wait(){sb.classList.add('wait');hint.classList.add('show');clearTimeout(hintT);hintT=setTimeout(()=>hint.classList.remove('show'),9000)}
function calm(){sb.classList.remove('wait');hint.classList.remove('show');clearTimeout(hintT)}
const unlock=()=>{if(!on)return;const c=ac();if(!c)return;if(c.state=='running')startAmb();else c.resume().then(startAmb).catch(()=>{})};
['pointerdown','mousedown','click','keydown','touchend'].forEach(ev=>addEventListener(ev,unlock,{passive:true}));

/* "Tap to enter": shown on every fresh visit to the home page unless the browser is already letting the music play.
   One tap unlocks audio and starts the intro (with music and sounds) from the beginning. */
const gate=cb=>{
 if(!AC){cb();return}
 const c=ac();
 setTimeout(()=>{
  if(on&&c.state=='running'){startAmb();cb();return}
  const g=d.createElement('div');g.id='gate';
  g.innerHTML='<div class="gin"><img class="ap" src="img/aperture.png" alt=""><button type="button" class="btn btn-ac enter">Tap to enter</button><div class="sub">with sound</div><button type="button" class="nos">Enter without sound</button></div>';
  d.body.appendChild(g);let done=false,fin=false;
  const finish=()=>{if(fin)return;fin=true;d.removeEventListener('keydown',kd);g.classList.add('out');setTimeout(()=>g.remove(),800);cb()};
  const enter=snd=>{if(done)return;done=true;
   if(snd){on=true;try{localStorage.snd='1'}catch(e){}paint();setTimeout(finish,1500);c.resume().then(()=>{startAmb();S.shutter();finish()}).catch(finish)}
   else{on=false;try{localStorage.snd='0'}catch(e){}paint();stopAmb(.3);finish()}};
  const kd=e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();enter(true)}};
  d.addEventListener('keydown',kd);
  g.querySelector('.nos').onclick=e=>{e.stopPropagation();enter(false)};
  g.onclick=()=>enter(true);
 },120)};
window.FX.gate=gate;window.FX.playing=()=>ambOn;
d.addEventListener('visibilitychange',()=>{if(d.hidden)stopAmb(.4);else if(on&&ctx&&ctx.state=='running')startAmb()});
if(on&&AC){ac();if(ctx.state=='running')startAmb();else wait()}
d.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('.g'))S.shutter()},true);

/* ---------- viewfinder cursor (mouse only) ---------- */
if(fine){
 const vf=d.createElement('div');vf.className='vf';vf.setAttribute('aria-hidden','true');vf.innerHTML='<b class="vf-box"><i></i><i></i><i></i><i></i></b><s class="vf-dot"></s>';d.body.appendChild(vf);
 let x=-100,y=-100,tx=-100,ty=-100,raf=0,seen=false,mode='',lastTick=0;
 const FIELD='input:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=button]):not([type=submit]):not([type=range]),textarea',
  PHOTO='.g,.protect,.about-photo,.alb',LINK='a,button,.chip,label,summary,select,[role=button]';
 const loop=()=>{x+=(tx-x)*(rm?1:.32);y+=(ty-y)*(rm?1:.32);vf.style.transform=`translate3d(${x}px,${y}px,0)`;raf=(Math.abs(tx-x)>.1||Math.abs(ty-y)>.1)?requestAnimationFrame(loop):0};
 const setMode=m=>{if(m===mode)return;mode=m;r.classList.toggle('vf-field',m=='field');vf.classList.toggle('photo',m=='photo');vf.classList.toggle('link',m=='link');vf.classList.toggle('hide',m=='field');
  if(m=='photo'){vf.classList.remove('lock');void vf.offsetWidth;vf.classList.add('lock');const n=performance.now();if(n-lastTick>180){lastTick=n;S.tick()}}else vf.classList.remove('lock')};
 d.addEventListener('pointermove',e=>{if(e.pointerType&&e.pointerType!='mouse')return;tx=e.clientX;ty=e.clientY;
  if(!seen){seen=true;x=tx;y=ty;r.classList.add('vf-on')}
  vf.classList.add('on');const t=e.target;
  setMode(!t.closest?'':t.closest(FIELD)?'field':t.closest(PHOTO)?'photo':t.closest(LINK)?'link':'');
  if(!raf)raf=requestAnimationFrame(loop)},{passive:true});
 d.addEventListener('mouseout',e=>{if(!e.relatedTarget)vf.classList.remove('on')});
 d.addEventListener('pointerdown',e=>{if(e.pointerType=='mouse')vf.classList.add('down')});
 ['pointerup','dragend','blur'].forEach(v=>addEventListener(v,()=>vf.classList.remove('down')));
}

/* ---------- shutter transition between pages ---------- */
const KEY='shut';let busy=false;
const mk=cls=>{const o=d.createElement('div');o.id='shutter';o.className=cls||'';o.setAttribute('aria-hidden','true');o.innerHTML='<div class="sh t"></div><div class="sh b"></div><img class="ap" src="img/aperture.png" alt="">';d.body.appendChild(o);return o};
const clear=()=>{try{sessionStorage.removeItem(KEY)}catch(e){}};
let arrived=false;try{arrived=sessionStorage.getItem(KEY)=='1'}catch(e){}clear();
if(arrived&&!rm){const o=mk('shut');r.classList.remove('shut-in');
 requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(()=>{o.classList.remove('shut');S.open();setTimeout(()=>o.remove(),800)},80)))}
else r.classList.remove('shut-in');
const go=href=>{if(busy)return;busy=true;S.shutter();stopAmb(.45);const o=mk();void o.offsetWidth;o.classList.add('shut');
 setTimeout(()=>{try{sessionStorage.setItem(KEY,'1')}catch(e){}location.href=href},500);
 setTimeout(()=>{o.classList.remove('shut');setTimeout(()=>o.remove(),800);clear();busy=false;startAmb()},4500)};
d.addEventListener('click',e=>{
 if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||rm)return;
 const a=e.target.closest&&e.target.closest('a[href]');if(!a||(a.target&&a.target!='_self')||a.hasAttribute('download'))return;
 let u;try{u=new URL(a.href,location.href)}catch(_){return}
 if(u.origin!==location.origin||!/^https?:$/.test(u.protocol))return;
 if(u.pathname===location.pathname&&u.search===location.search)return;
 e.preventDefault();go(u.href)});
addEventListener('pageshow',e=>{if(e.persisted){d.querySelectorAll('#shutter').forEach(o=>o.remove());clear();busy=false;r.classList.remove('shut-in');startAmb()}});
})();
