const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.add('js');

// Появление блоков
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
$$('.up').forEach(e=>io.observe(e));

const top_=$('.top'),hero=$('.hero'),house=$('.house'),lis=$$('.house li'),lit=[$('.f1'),$('.f2'),$('.f3')];
const pics=$$('.pic'),leaf=$('.leaf'),fin=$('.final'),spot=$('.spot');
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,smooth=t=>t*t*(3-2*t);
let cur=null,run=false,pad=0;
const measure=()=>{pad=parseFloat(getComputedStyle($('.wrap')).paddingRight)};measure();

// Листок: 112 кадров из Blender на одном листе. 0–71 кружение по кругу, 72–111 посадка на воду
const g2=leaf.getContext('2d'),SP=280,COLS=12,atlas=new Image();let shown=-1,ready=false;
const loadLeaf=()=>{atlas.onload=()=>{ready=true;leaf.classList.add('ready');kick()};atlas.src='img/listok-polet.webp'};
if(!calm)document.readyState==='complete'?loadLeaf():addEventListener('load',loadLeaf,{once:true});
function draw(n){if(n===shown||!ready)return;shown=n;g2.clearRect(0,0,SP,SP);g2.drawImage(atlas,n%COLS*SP,(n/COLS|0)*SP,SP,SP,0,0,SP,SP)}
function goal(now){
  const W=document.documentElement.clientWidth,H=innerHeight,y=scrollY,phone=W<=900;
  const s=spot.getBoundingClientRect(),f=fin.getBoundingClientRect(),yS=f.top+y-H;      // yS: тут начинается посадка
  const raw=clamp(1-f.top/H),t=smooth(raw),h=smooth(clamp(y/(H*.8))),k=y/H,air=1-t,T=now/1000;
  const turns=Math.max(1,Math.round(yS/(H*2.6)));
  const gx=phone?W*.8+Math.sin(k*2.1)*W*.06:mix(W*.9,W-pad/2,h)+Math.sin(k*1.7)*pad*.1;
  const gy=H*(phone?.2:.33)+Math.sin(k*1.15)*H*.15;
  const big=phone?100:clamp(W*.105,100,170),land=phone?124:clamp(W*.12,130,200);
  return{x:mix(gx+Math.sin(T*.8)*7*air,s.left,t),y:mix(gy+Math.sin(T*1.25)*9*air,s.top+Math.sin(T*1.1)*1.6*t,t),
    p:turns*clamp(y/yS)+Math.sin(T*.95)*.03*air*clamp(y/H+.6),l:raw,
    s:mix(phone?big:mix(big,pad*1.12,h),land,t),r:Math.sin(T*.6)*1.6*t,
    o:Math.max(phone?clamp(1-y/(H*.7)):1,smooth(clamp((t-.35)*2.2))),t};
}
let last=0;
function frame(now){
  const dt=Math.min(100,Math.max(8,now-last));last=now;const step=1-Math.exp(-dt/210);
  const H=innerHeight;
  top_.classList.toggle('solid',scrollY>hero.offsetHeight-90);
  if(!calm)pics.forEach(p=>{const r=p.getBoundingClientRect();if(r.bottom>0&&r.top<H)p.style.setProperty('--y',clamp((H-r.top)/(H+r.height)).toFixed(3))});
  const h=house.getBoundingClientRect(),p=calm?1:clamp(-h.top/(h.height-H)),n=calm?3:h.top>H*.4?0:p<.3?1:p<.62?2:3;
  lit.forEach((e,i)=>e.classList.toggle('on',i<n));
  lis.forEach(e=>{const f=+e.dataset.f;e.classList.toggle('on',f<=n);e.classList.toggle('now',f===Math.max(1,n))});
  if(calm){fin.classList.add('landed');run=false;return}
  const g=goal(now);cur=cur||{...g};
  for(const q of['x','y','p','l','s','r','o'])cur[q]+=(g[q]-cur[q])*(q==='o'?1:step);
  if(Math.abs(cur.l-1)<.004)cur.l=1;
  draw(cur.l>.004?72+Math.round(cur.l*39):Math.round((cur.p%1+1)%1*72)%72);
  leaf.style.transform=`translate3d(${(cur.x-SP/2).toFixed(2)}px,${(cur.y-SP/2).toFixed(2)}px,0) scale(${(cur.s/SP).toFixed(4)}) rotate(${cur.r.toFixed(2)}deg)`;
  leaf.style.opacity=ready?cur.o:0;
  const on=g.t>.97&&cur.l>.93;fin.classList.toggle('landed',on);leaf.classList.toggle('wet',on);
  if(cur.o>.01&&ready||Math.abs(g.y-cur.y)>1)requestAnimationFrame(frame);else run=false;
}
const kick=()=>{if(!run){run=true;requestAnimationFrame(frame)}};
addEventListener('scroll',kick,{passive:true});addEventListener('resize',()=>{measure();kick()});kick();

// Пар движется, только пока он на экране
const so=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('off',!e.isIntersecting)));$$('.steam').forEach(e=>so.observe(e));
