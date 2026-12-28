// собрано sborka.py из shablon/vyezd.js
'use strict';
const OKNO={"pered":[[0.7899,0.4814],[0.7863,0.4577],[0.7809,0.4342],[0.7738,0.4111],[0.765,0.3886],[0.7546,0.3667],[0.7427,0.3456],[0.7292,0.3255],[0.7144,0.3064],[0.6982,0.2886],[0.6809,0.2721],[0.6624,0.257],[0.643,0.2435],[0.6227,0.2317],[0.6016,0.2215],[0.5799,0.2133],[0.5578,0.2069],[0.5354,0.2025],[0.5128,0.2001],[0.4901,0.1998],[0.4677,0.2016],[0.4455,0.2055],[0.4238,0.2116],[0.4028,0.2197],[0.3827,0.23],[0.3635,0.2422],[0.3455,0.2564],[0.3288,0.2726],[0.3136,0.2904],[0.3,0.31],[0.2882,0.331],[0.2783,0.3535],[0.2703,0.3771],[0.2644,0.4017],[0.2607,0.4271],[0.2592,0.453],[0.26,0.4794],[0.2629,0.5058],[0.2682,0.5322],[0.2756,0.5581],[0.2851,0.5835],[0.2967,0.6081],[0.3103,0.6317],[0.3257,0.654],[0.3428,0.6749],[0.3614,0.6941],[0.3813,0.7116],[0.4025,0.7271],[0.4246,0.7405],[0.4474,0.7519],[0.4709,0.7609],[0.4947,0.7678],[0.5187,0.7722],[0.5426,0.7744],[0.5662,0.7743],[0.5895,0.7718],[0.6121,0.7672],[0.6339,0.7604],[0.6548,0.7515],[0.6746,0.7407],[0.6932,0.728],[0.7104,0.7135],[0.7262,0.6975],[0.7405,0.68],[0.7531,0.6611],[0.764,0.6411],[0.7731,0.6201],[0.7805,0.5982],[0.7861,0.5756],[0.7898,0.5525],[0.7917,0.529],[0.7917,0.5052]]},GAB={"legkovaya": [0.81, 0.055, 0.05], "gruzovik": [0.81, 0.065, 0.01], "traktor": [0.76, 0.075, 0.01]};
// слабый интернет или экономия трафика: шарики не катятся, остаётся один кадр подшипника
const LEGKO=(c=>!!c&&(c.saveData||/2g|3g/.test(c.effectiveType||'')))(navigator.connection);
/* ---------- техника выезжает из отверстия подшипника: общий рисунок для главной, карточек и разделов */
const VYEZD=(()=>{const naScroll=[];let faza=0;const baza=document.documentElement.dataset.r||'',N=24,SHAG=52,K=[],ZL=.06,ZR=.40,KW=1+ZL+ZR,KH=1+2*ZL;   // запас канваса в долях сцены
  const mod=(a,n)=>((a%n)+n)%n,zazh=(a,b,c)=>Math.max(b,Math.min(c,a)),gl=k=>k*k*(3-2*k);
  const okno=OKNO.pered,verh=okno.reduce((a,b)=>b[1]<a[1]?b:a),niz=okno.reduce((a,b)=>b[1]>a[1]?b:a);
  const levo=okno.filter(p=>p[0]<=Math.max(verh[0],niz[0])&&(p[0]-verh[0])*(niz[1]-verh[1])-(p[1]-verh[1])*(niz[0]-verh[0])<=1e-9).sort((a,b)=>a[1]-b[1]);
  const cx=(Math.min(...okno.map(p=>p[0]))+Math.max(...okno.map(p=>p[0])))/2,cy=(verh[1]+niz[1])/2;
  const poza=t=>{                              // t: 0 на месте, >0 ещё в глубине отверстия, <0 уезжает вперёд за край
    if(t>0){const k=zazh((.62-t)/.62,0,1),e=1-Math.pow(1-k,2.2);return{s:.30+.70*e,x:-.09*(1-e),y:.02*(1-e),a:zazh(k/.16,0,1)}}
    const k=zazh(-t/.72,0,1),e=k*k*(1.6-.6*k);return{s:1+.30*e,x:1.05*e,y:.07*e,a:1-gl(zazh((k-.72)/.28,0,1))}};
  const razmer=(cv,scena,maks=1100)=>{const d=Math.min(devicePixelRatio||1,2.5),w=Math.round(Math.min(scena.clientWidth*d,maks));cv.width=Math.round(w*KW);cv.height=Math.round(w*KH);return w};
  const ris=(cv,x,w,pos,mashiny)=>{if(!w||!K[0])return;x.clearRect(0,0,cv.width,cv.height);x.imageSmoothingQuality='high';x.drawImage(K[Math.floor(mod(pos*SHAG+faza,N))]||K[0],ZL*w,ZL*w,w,w);
    for(const{im,ten,g:[gw,gx,gy],t}of mashiny){if(!im)continue;const p=poza(t),W=gw*p.s*w,H=W*im.height/im.width,X=(ZL+cx+gx+p.x)*w-W/2,Y=(ZL+cy+gy+p.y)*w-H/2;if(p.a<=0)continue;x.save();
      if(ten){x.globalCompositeOperation='source-atop';x.globalAlpha=.55*p.a;x.drawImage(ten,X-W*.16,Y-H*.10,W*1.28,H*1.28);x.globalCompositeOperation='source-over'}
      const f=p=>[(ZL+p[0])*w,(ZL+p[1])*w];x.beginPath();x.moveTo(f(verh)[0],0);levo.forEach(p=>x.lineTo(...f(p)));x.lineTo(f(niz)[0],cv.height);x.lineTo(cv.width,cv.height);x.lineTo(cv.width,0);x.closePath();
      x.clip();x.globalAlpha=p.a;x.drawImage(im,X,Y,W,H);x.restore()}};
  const foto=id=>Promise.all([zagr(`${baza}img/${id}.webp`),zagr(`${baza}img/ten/${id}.webp`)]);
  let p0,vse;const pervyi=()=>p0=p0||zagr(baza+'img/krug/00.webp').then(i=>K[0]=i);
  const kadry=()=>vse=vse||(async()=>{await pervyi();if(!LEGKO&&!TIHO)for(let s=0;s<N;s+=6)await Promise.all([...Array(6)].map((_,k)=>s+k?zagr(`${baza}img/krug/${kadr(s+k)}.webp`).then(i=>K[s+k]=i):0))})();
  // листаешь страницу: шарики катятся вместе с ней
  let zhd=0;const list=()=>{zhd=0;faza=scrollY*.06;naScroll.forEach(f=>f())};if(!TIHO){faza=scrollY*.06;addEventListener('scroll',()=>{zhd=zhd||requestAnimationFrame(list)},{passive:true})}
  return{mod,zazh,razmer,ris,foto,pervyi,kadry,naScroll}})();

/* одиночные сцены: карточки каталога и картинка вверху раздела. Наведение: техника отъезжает внутрь и выезжает снова */
(()=>{const S=[];let raf=0,pr=0;
  const krug=t=>{const dt=Math.min(.034,(t-pr)/1000||.016);pr=t;let est=false;
    for(const s of S){if(!s.edet)continue;s.v+=((s.cel-s.pos)*(s.byl?46:16)-s.v*(s.byl?13.4:8))*dt;s.pos+=s.v*dt;if(s.cel<0&&s.pos<s.cel+.05)s.cel=0;
      if(!s.cel&&Math.abs(s.pos)<.0008&&Math.abs(s.v)<.005){s.pos=s.v=0;s.edet=false;s.byl=true}else est=true;s.ris()}
    raf=est?requestAnimationFrame(krug):0};
  const pusk=s=>{s.edet=true;if(!raf){pr=performance.now();raf=requestAnimationFrame(krug)}};
  const nuzhen=new IntersectionObserver(es=>es.forEach(async e=>{const s=e.target.sc;if(!e.isIntersecting||s.gruz)return;s.gruz=true;
    try{[[s.im,s.ten]]=await Promise.all([VYEZD.foto(s.id),VYEZD.pervyi()])}catch{return}
    s.razmer();s.el.classList.add('zhiv');vidno.observe(s.el);VYEZD.kadry().catch(()=>{})}),{rootMargin:'300px 0px'});
  const vidno=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;vidno.unobserve(e.target);const s=e.target.sc;s.gotov=true;if(!TIHO)pusk(s)}),{threshold:.6});
  for(const el of $$('[data-vyezd]')){const cv=document.createElement('canvas'),x=cv.getContext('2d'),s={el,id:el.dataset.vyezd,pos:TIHO?0:-.85,v:0,cel:0,w:0};el.sc=s;cv.setAttribute('aria-hidden','true');el.append(cv);S.push(s);
    const g=GAB[s.id],mini=el.classList.contains("mini");s.g=mini?[g[0]*1.12,g[1],g[2]]:g;s.ris=()=>VYEZD.ris(cv,x,s.w,s.pos,[{im:s.im,ten:s.ten,g:s.g,t:-s.pos}]);s.razmer=()=>{s.w=VYEZD.razmer(cv,el,900);s.ris()};
    if(!TIHO)(el.closest('a')||el).addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&s.gotov&&!s.edet){s.cel=-.52;pusk(s)}});
    if(!TIHO&&!el.closest('a'))el.addEventListener('click',()=>{if(s.gotov&&!s.edet){s.cel=-.52;pusk(s)}});
    nuzhen.observe(el)}
  VYEZD.naScroll.push(()=>{for(const s of S){if(!s.im||s.edet)continue;const r=s.el.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight)s.ris()}});
  let r;addEventListener('resize',()=>{clearTimeout(r);r=setTimeout(()=>S.forEach(s=>s.im&&s.razmer()),120)});window.__sceny=S})();
