'use strict';
/* ---------- вопросы: короткий список на главной, полный на своей странице */
$('#spros').innerHTML=[['Коленвал мотоцикла «Ява 638»','6305, 6206, 3205','было в наличии'],['Лодочный мотор «Ветерок»','6201, 6203, 6205, 7203','было в наличии'],['Редуктор КАМАЗ 65115','7516, 7214, 27911','было в наличии'],['Трактор Т-16','7305, 7607','было в наличии'],['Керамический 606','6×17×6','под заказ']].map(([a,b,c])=>`<li><strong>${a}</strong><span>${b}</span><em class="${c==='под заказ'?'z':''}">${c}</em></li>`).join('');

/* ---------- главный подшипник: шарики катятся, из отверстия выезжает техника */
(()=>{const scena=$('#scena'),cv=$('#krug'),x=cv.getContext('2d'),T=KARUSEL,M=[],{mod,zazh}=VYEZD;let pos=0,cel=0,w=0,raf=0,tyan=null,vhod=false,myagko=true;   // vhod: сайт только открылся, выезжает одна первая машина, соседнюю не рисуем
  const razmer=()=>{w=VYEZD.razmer(cv,scena);ris()};
  const ris=()=>{if(vhod&&pos>-.28)vhod=false;VYEZD.ris(cv,x,w,pos,[Math.ceil(pos),Math.floor(pos)].filter((v,i,a)=>a.indexOf(v)===i&&!(vhod&&v<0)).map(n=>{const i=mod(n,T.length),[im,ten]=M[i]||[];return{im,ten,g:T[i].g,t:n-pos}}))};   // сначала та, что глубже
  let v=0,pr=0;
  function krug(t){const dt=Math.min(.034,(t-pr)/1000||.016);pr=t;
    if(!tyan){const a=(cel-pos)*(myagko?15:52)-v*(myagko?7.7:14.2);v+=a*dt;pos+=v*dt;if(Math.abs(cel-pos)<.0006&&Math.abs(v)<.004){pos=cel;v=0;vhod=myagko=false;ris();raf=0;return}}
    ris();raf=requestAnimationFrame(krug)}
  const pusk=()=>{if(!raf){pr=performance.now();raf=requestAnimationFrame(krug)}};
  const put=z=>z.url+(location.protocol==='file:'?'index.html':'');
  let podp=null;const podpis=()=>{const z=T[mod(Math.round(cel),T.length)];if(z===podp)return;podp=z;$('#imya').textContent=z.imya;$('#cena').textContent=z.ot?'Цены '+rub(z.ot):'Виды и подбор';$('#chto').href=put(z)};
  // листание страницы: первый экран ненадолго стоит на месте, машины сменяются по ходу, потом страница едет дальше
  const trassa=$('#trassa'),ekran=$('.pervyi');let sdvig=0,pokoi=0;
  const poListu=()=>{if(TIHO)return 0;const h=ekran.offsetHeight,zap=trassa.offsetHeight-h,u=zap>40?zazh(scrollY/zap,0,1)*2:zazh(scrollY/(h*.6),0,1),k=Math.min(Math.floor(u),1),q=zazh((u-k-.08)/.74,0,1);return k+q*q*(3-2*q)};
  if(!TIHO)VYEZD.naScroll.push(()=>{if(!w)return;const c=sdvig+poListu();clearTimeout(pokoi);pokoi=setTimeout(()=>{if(tyan)return;cel=Math.round(cel);podpis();pusk()},170);
    if(!tyan&&Math.abs(c-cel)>.0005){if(scrollY>8){myagko=false;vhod=false}cel=c;podpis();pusk()}else if(!raf&&scrollY<innerHeight*3)ris()});
  // потянули подшипник вниз с самого верха: крутим его, а не обновляем страницу
  scena.addEventListener('touchstart',e=>{const q=e.touches[0];scena._t=e.touches.length===1&&scrollY<=0?[q.clientX,q.clientY]:null},{passive:true});
  scena.addEventListener('touchmove',e=>{if(!scena._t||!e.cancelable)return;const q=e.touches[0],dy=q.clientY-scena._t[1];if(tyan&&tyan.vniz||dy>0&&dy>=Math.abs(q.clientX-scena._t[0])){e.preventDefault();if(tyan)tyan.vniz=true}},{passive:false});
  const idti=n=>{myagko=false;if(n<0&&vhod){vhod=false;pos=Math.max(pos,-.28)}sdvig=n-Math.round(poListu());cel=n;podpis();if(TIHO){pos=cel;ris()}else pusk()};
  $('#nazad').onclick=()=>idti(Math.round(cel)-1);$('#vpered').onclick=()=>idti(Math.round(cel)+1);
  scena.addEventListener('pointerdown',e=>{if(e.button)return;myagko=false;tyan={x:e.clientX,y:e.clientY,p:pos,t:e.timeStamp,px:e.clientX,v:0,d:0};scena.setPointerCapture(e.pointerId);pusk()});
  scena.addEventListener('pointermove',e=>{if(!tyan)return;const dx=e.clientX-tyan.x+(tyan.vniz?e.clientY-tyan.y:0),X=tyan.x+dx;tyan.d=Math.max(tyan.d,Math.abs(dx));const dt=Math.max(1,e.timeStamp-tyan.t);tyan.v=.7*tyan.v+.3*(-(X-tyan.px)/dt);tyan.px=X;tyan.t=e.timeStamp;pos=tyan.p-dx/(scena.clientWidth*.75)});
  const pustit=e=>{if(!tyan)return;const q=tyan;tyan=null;if(q.d<6&&e.type==='pointerup'){idti(Math.round(q.p));location.href=put(T[mod(cel,T.length)]);return}
    v=q.v*1000/(scena.clientWidth*.75);v=zazh(v,-6,6);let n=Math.round(pos+v*.12);n=zazh(n,Math.round(q.p)-1,Math.round(q.p)+1);idti(n)};
  scena.addEventListener('pointerup',pustit);scena.addEventListener('pointercancel',pustit);
  scena.tabIndex=0;scena.addEventListener('keydown',e=>{if(e.key==='ArrowRight')idti(Math.round(cel)+1);else if(e.key==='ArrowLeft')idti(Math.round(cel)-1);else if(e.key==='Enter')location.href=put(T[mod(Math.round(cel),T.length)])});
  addEventListener('resize',razmer);
  (async()=>{[,M[0]]=await Promise.all([VYEZD.pervyi(),VYEZD.foto(T[0].id)]);
    cel=Math.round(sdvig+poListu());podpis();if(!TIHO&&!cel&&!tyan){pos=-.85;vhod=true}else if(!tyan)pos=cel;scena.classList.add('zhiv');razmer();pusk();
    await Promise.all(T.map((z,i)=>i?VYEZD.foto(z.id).then(m=>{M[i]=m}):0));await VYEZD.kadry();ris()})().catch(()=>{});
  podpis();window.__krug={idti,get pos(){return pos},set(p){pos=cel=p;ris()}}})();

/* ---------- подбор */
(()=>{const itog=$('#itog'),ch=$('#chertezh');let cur=RAZMERY.find(r=>r.n==='6205'),rezhim=1;
  const uniq=a=>[...new Set(a)].sort((p,q)=>p-q), B={d:$('#bd'),D:$('#bD'),B:$('#bB')};
  const tek={...cur};
  // чертёж: слева вид спереди, справа ширина; переход между размерами плавный
  let vid={d:25,D:52,B:15,c:0},anim=0;
  function chert(r){const S=168/Math.max(52,r.D),R=r.D/2*S,q=r.d/2*S,cx=118,cy=116,h=R-q,nb=Math.max(7,Math.min(16,Math.round(Math.PI*(R+q)/(h*.62)/1.25))),br=h*.27,rp=(R+q)/2,W=Math.max(8,r.B*S),x0=248-W/2+20;let s='';
    s+=`<circle cx="${cx}" cy="${cy}" r="${(R+q+h*.0)/2}" fill="none" stroke="#C8D0D6" stroke-width="${h}"/><circle cx="${cx}" cy="${cy}" r="${R-h*.13}" fill="none" stroke="#15181B" stroke-width="${h*.26}"/><circle cx="${cx}" cy="${cy}" r="${q+h*.13}" fill="none" stroke="#15181B" stroke-width="${h*.26}"/>`;
    for(let i=0;i<nb;i++){const a=i/nb*6.2832+.3;s+=r.c>.5?`<rect x="${-br*.62}" y="${-h*.24}" width="${br*1.24}" height="${h*.48}" rx="2" fill="#C8141C" transform="translate(${cx+rp*Math.cos(a)} ${cy+rp*Math.sin(a)}) rotate(${a*57.2958+90})"/>`:`<circle cx="${cx+rp*Math.cos(a)}" cy="${cy+rp*Math.sin(a)}" r="${br*.86}" fill="#C8141C"/>`}
    s+=`<rect x="${x0}" y="${cy-R}" width="${W}" height="${2*R}" rx="${Math.min(4,W/4)}" fill="#15181B"/><rect x="${x0}" y="${cy-q}" width="${W}" height="${2*q}" fill="#C8D0D6"/>`;
    const L=(x1,y1,x2,y2)=>`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#525A61" stroke-width="1.5" fill="none"/>`;
    s+=L(cx-q,cy,cx+q,cy)+L(cx-q,cy-5,cx-q,cy+5)+L(cx+q,cy-5,cx+q,cy+5)+`<text x="${cx}" y="${cy-8}" text-anchor="middle">${mm(Math.round(r.d))}</text>`;
    s+=L(x0+W+12,cy-R,x0+W+12,cy+R)+L(x0+W+7,cy-R,x0+W+17,cy-R)+L(x0+W+7,cy+R,x0+W+17,cy+R)+`<text x="${x0+W+22}" y="${cy+5}">${mm(Math.round(r.D))}</text>`;
    s+=L(x0,cy+R+12,x0+W,cy+R+12)+L(x0,cy+R+7,x0,cy+R+17)+L(x0+W,cy+R+7,x0+W,cy+R+17)+`<text x="${x0+W/2}" y="${cy+R+32}" text-anchor="middle">${mm(cur?cur.B:Math.round(r.B))}</text>`;ch.innerHTML=s}
  function kChert(r){const a={...vid},b={d:r.d,D:r.D,B:r.B,c:r.v===КОН?1:0},t0=performance.now();cancelAnimationFrame(anim);if(TIHO){vid=b;chert(vid);return}
    (function f(t){const k=Math.min(1,Math.max(0,(t-t0)/450)),e=1-Math.pow(1-k,3);for(const i in b)vid[i]=a[i]+(b[i]-a[i])*e;chert(vid);if(k<1)anim=requestAnimationFrame(f)})(t0)}
  const vvod=()=>bezop($('#nomer').value.trim()),vopros=r=>`Здравствуйте! Нужен подшипник ${rezhim===2&&vvod()||r.n} (${mm(r.d)}×${mm(r.D)}×${mm(r.B)} мм). Есть в наличии? Сколько стоит?`;
  function pokaz(){ch.toggleAttribute('hidden',rezhim===3||!cur);if(rezhim===3){itog.innerHTML=`<button class="knopka krasn" data-napisat="Здравствуйте! Помогите подобрать подшипник, фото прикрепляю.">${ikon('cam')}Отправить фото в чат</button>`;return}
    if(!cur){const t=vvod(),k=norm($('#nomer').value),c=CENY[k]||CENY[k+'А'];if(c){itog.innerHTML=`<div class="n"><strong>${CENY[k]?k:k+'А'}</strong><span>${rub(c)}</span></div><p>Размеры уточним по телефону или в чате.</p><button class="knopka krasn" data-napisat="Здравствуйте! Нужен подшипник ${t}. Есть в наличии? Сколько стоит?">${ikon('msg')}Узнать наличие</button>`;return}
      itog.innerHTML=t?`<p>Номера «${t}» нет в этой таблице. Это не значит, что его нет в магазине, спросите.</p><button class="knopka krasn" data-napisat="Здравствуйте! Нужен подшипник ${t}. Есть в наличии? Сколько стоит?">${ikon('msg')}Спросить про ${t}</button>`:`<p>Введите номер, покажем размеры и аналог.</p>`;return}
    itog.innerHTML=`<div class="n"><strong>${cur.n}</strong><span>${cur.p?rub(cur.p):'цена по запросу'}</span></div><p>${cur.v}, ${mm(cur.d)}×${mm(cur.D)}×${mm(cur.B)} мм${cur.g?`. Аналог ${cur.g}`:''}${cur.p&&cur.v===ШАР?'. Цена за закрытый, ZZ или 2RS':''}</p><button class="knopka krasn" data-napisat="${vopros(cur)}">${ikon('msg')}Узнать наличие</button>`}
  function vybrat(r,krut){cur=r;if(r){Object.assign(tek,r);kChert(r);if(krut!==false)barabany(true)}pokaz()}
  function zapoln(k,vals,sel){const b=B[k];const key=vals.join();if(b.dataset.key!==key){b.dataset.key=key;b.innerHTML=vals.map(v=>`<button role="option" tabindex="-1" data-v="${v}">${mm(v)}</button>`).join('')}
    $$('button',b).forEach(o=>o.setAttribute('aria-selected',+o.dataset.v===sel));const i=vals.indexOf(sel);if(Math.abs(b.scrollTop-i*48)>2){b._sam=performance.now();b.scrollTo({top:i*48,behavior:b._smooth&&!TIHO?'smooth':'instant'})}}
  function barabany(){const d=uniq(RAZMERY.map(r=>r.d)),D=uniq(RAZMERY.filter(r=>r.d===tek.d).map(r=>r.D)),W=uniq(RAZMERY.filter(r=>r.d===tek.d&&r.D===tek.D).map(r=>r.B));zapoln('d',d,tek.d);zapoln('D',D,tek.D);zapoln('B',W,tek.B)}
  const blizh=(a,v)=>a.reduce((p,q)=>Math.abs(q-v)<Math.abs(p-v)?q:p);
  function smena(k,v){if(tek[k]===v)return;let r=RAZMERY.filter(r=>r[k]===v&&(k==='d'||r.d===tek.d)&&(k!=='B'||r.D===tek.D));const D=blizh(r.map(q=>q.D),k==='d'?v*52/25:tek.D);r=r.filter(q=>q.D===(k==='D'?v:D));const w=blizh(r.map(q=>q.B),tek.B);vybrat(r.find(q=>q.B===(k==='B'?v:w)))}
  for(const k in B){const b=B[k];let t;b.addEventListener('scroll',()=>{clearTimeout(t);t=setTimeout(()=>{if(rezhim!==1||!b.clientHeight)return;const o=b.children[Math.round(b.scrollTop/48)];if(o)smena(k,+o.dataset.v)},110)},{passive:true});
    b.addEventListener('click',e=>{const o=e.target.closest('[data-v]');if(o){b._smooth=true;b.scrollTo({top:[...b.children].indexOf(o)*48,behavior:TIHO?'instant':'smooth'});b._smooth=false}});
    b.addEventListener('keydown',e=>{const s={ArrowDown:1,ArrowUp:-1}[e.key];if(!s)return;e.preventDefault();const o=[...b.children],i=o.findIndex(q=>q.getAttribute('aria-selected')==='true')+s;if(o[i])smena(k,+o[i].dataset.v)})}
  const norm=s=>s.toUpperCase().replace(/[АA]/g,'А').replace(/[^0-9А-ЯA-Z]/g,'');
  function poisk(s){let q=norm(s);if(!q)return null;const f=z=>RAZMERY.find(r=>norm(r.n)===z||norm(r.g)===z);let r=f(q)||f(q+'А');if(r)return r;
    const z=q.replace(/(ZZ|RS[RH1]?|RZ|Z|DDU?|LLU|VV|[CС]\d)+$/,'');if(z!==q){r=f(z)||f(z.replace(/2$/,''));if(r)return r;q=z}
    const g=q.match(/^(?:180|80|60|160)(\d{3})$/);return g&&/^[123]/.test(g[1])?f(g[1])||null:null}
  $('#nomer').addEventListener('input',e=>vybrat(poisk(e.target.value)||null));
  $('#bystro').innerHTML=['6204','6205','6305','7610А','7516А'].map(n=>`<button data-n="${n}">${n}</button>`).join('');
  $('#bystro').addEventListener('click',e=>{const n=e.target.dataset.n;if(n){$('#nomer').value=n;vybrat(poisk(n))}});
  const V=$$('.vkladki button');V.forEach((b,i)=>{b.onclick=()=>{rezhim=i+1;V.forEach((q,j)=>{q.setAttribute('aria-selected',i===j);q.tabIndex=i===j?0:-1;$('#p'+(j+1)).hidden=i!==j});if(rezhim===1&&!cur)vybrat(RAZMERY.find(r=>r.n===tek.n));if(rezhim===2){cur=poisk($('#nomer').value)||null;if(cur)kChert(cur)}if(rezhim===1){cur=RAZMERY.find(r=>r.n===tek.n);requestAnimationFrame(barabany)}pokaz()};
    b.onkeydown=e=>{const s={ArrowRight:1,ArrowLeft:-1}[e.key];if(s){const n=V[(i+s+3)%3];n.focus();n.click()}}});
  chert(vid);barabany();pokaz();window.__podbor={poisk,RAZMERY}})();

/* ---------- разборка: играет сама, когда видна; кнопка собирает обратно */
(()=>{const box=$('#razbor'),cv=$('canvas',box),x=cv.getContext('2d'),m=$('#metki'),kn=$('#razobrat'),N=48,F=[];let i=0,cel=0,raf=0,t0=0,i0=0,grz=false;
  // места подписей: доли ширины и высоты последнего кадра
  const P=[[.80,.115,'p'],[.79,.285,'p'],[.17,.54,'l'],[.81,.45,'p'],[.13,.755,'l']];
  $$('li',m).forEach((l,k)=>{const[a,b,s]=P[k];l.className=s;l.style.setProperty('--k',k);l.style.top=`calc(${b*100}% - 10px)`;if(s==='p')l.style.left=a*100+'%';else l.style.right=(1-a)*100+'%'});
  const ris=()=>{const f=F[Math.round(i)];if(f){x.clearRect(0,0,cv.width,cv.height);x.drawImage(f,0,0,cv.width,cv.height)}};
  const razmer=()=>{const r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2.5);cv.width=Math.min(r.width*d,900);cv.height=cv.width*1278/900;ris()};
  const igrat=n=>{cel=n;i0=i;t0=0;kn.textContent=n?'Собрать':'Разобрать';m.classList.toggle('da',false);if(TIHO){i=cel;ris();m.classList.toggle('da',!!n);return}cancelAnimationFrame(raf);
    (function f(t){t0=t0||t;const k=Math.min(1,(t-t0)/(1900*Math.abs(cel-i0)/(N-1)||1));i=i0+(cel-i0)*k;ris();if(k<1)raf=requestAnimationFrame(f);else if(cel)m.classList.add('da')})(performance.now())};
  kn.onclick=()=>igrat(cel?0:N-1);addEventListener('resize',razmer);
  const zag=async()=>{if(grz)return;grz=true;if(LEGKO||TIHO){F[N-1]=await zagr(`img/razbor/${N-1}.webp`);i=cel=N-1;razmer();m.classList.add('da');kn.parentElement.hidden=true;return}
    F[0]=await zagr('img/razbor/00.webp');razmer();for(let s=0;s<N;s+=8)await Promise.all([...Array(8)].map((_,k)=>s+k?zagr(`img/razbor/${kadr(s+k)}.webp`).then(q=>F[s+k]=q):0));
    new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();igrat(N-1)}},{threshold:.45}).observe(box)};
  new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();zag().catch(()=>{})}},{rootMargin:'1200px'}).observe(box);window.__razbor={igrat}})();

