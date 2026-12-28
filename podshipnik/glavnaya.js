'use strict';
/* ---------- вопросы: короткий список на главной, полный на своей странице */
$('#spros').innerHTML=[['Коленвал мотоцикла «Ява 638»','6305, 6206, 3205','было в наличии'],['Лодочный мотор «Ветерок»','6201, 6203, 6205, 7203','было в наличии'],['Редуктор КАМАЗ 65115','7516, 7214, 27911','было в наличии'],['Трактор Т-16','7305, 7607','было в наличии'],['Керамический 606','6×17×6','под заказ']].map(([a,b,c])=>`<li><strong>${a}</strong><span>${b}</span><em class="${c==='под заказ'?'z':''}">${c}</em></li>`).join('');

/* ---------- живой 3D-подшипник (podshipnik3d.js): холст сам подбирает чёткость под видеокарту */
/* холст — ровно в пиксель экрана; сам кадр рисуется крупнее (ss) и сглаживается. Не тянет — уменьшается только кадр */
function holst(cv,vys,maks){let ss=1,s3=null,sum=0,n=0,D0=null;const r=()=>{const d=Math.min(3,devicePixelRatio||1),w=Math.max(2,Math.round(Math.min(cv.clientWidth*d,maks)));if(cv.width!==w||cv.height!==Math.round(w*vys)){cv.width=w;cv.height=Math.round(w*vys)}},stav=v=>{ss=v;s3.ss=v};r();
  return{r,
    // прогрев до начала движения: сразу подбирает размер кадра под видеокарту
    podgotov(q,D){s3=q;D0=D;stav(Math.max(1,Math.min(2,2/(devicePixelRatio||1),2160/cv.width)));q.progret(D);const niz=Math.min(ss,devicePixelRatio>1.5?.75:1),raz=()=>{let m=1e3;for(let i=0;i<3&&m>12;i++){const t=performance.now();q.progret(D);m=Math.min(m,performance.now()-t);if(m>40)break}return m};let m;while((m=raz())>13&&ss>niz)stav(Math.max(niz,ss*Math.min(.8,Math.sqrt(12/m))));if(m>250)throw Error('медленно')},
    // редкие кадры бывают и от экономии заряда: уменьшаем, только если сама отрисовка не успевает
    kadr(dt){if(dt>.1)return;sum+=dt;if(++n<40)return;const s=sum/n;sum=n=0;if(s>.021&&ss>.6){const t=performance.now();s3.progret(D0);if(performance.now()-t>s*600)stav(Math.max(.6,ss*.82))}}}}
const zapasnoi=(box,cv,src)=>{cv.hidden=true;const i=new Image;i.className='zapas';i.alt='';i.src=src;box.prepend(i)};
// телефон забрал видеопамять и не вернул: вместо пустоты картинка
const strah=(box,cv,src)=>{let t=0;cv.addEventListener('webglcontextlost',()=>{clearTimeout(t);t=setTimeout(()=>{if(!cv.hidden)zapasnoi(box,cv,src)},3000)});cv.addEventListener('webglcontextrestored',()=>{clearTimeout(t);const z=$('.zapas',box);if(cv.hidden&&z){cv.hidden=false;z.remove()}})};

// браузер впервые рисует блок подбора только на прокрутке и на этом запинается: показываем ему блок заранее, невидимо, на пару кадров
const kadrik=()=>new Promise(r=>{let n=3;const f=()=>--n?requestAnimationFrame(f):r();requestAnimationFrame(f);setTimeout(r,500)});
async function progrev(){const p=$('#podbor');if(TIHO||scrollY>4||!p)return kadrik();const st=p.style.cssText;p.style.cssText=st+`;transform:translateY(${-Math.round(p.getBoundingClientRect().top)}px);opacity:.004;pointer-events:none;z-index:3`;const E=['click','submit','scroll'],snyat=()=>{p.style.cssText=st;E.forEach(e=>removeEventListener(e,snyat,true))};E.forEach(e=>addEventListener(e,snyat,true));await kadrik();snyat();await kadrik()}

/* ---------- первый экран: собрался за полторы секунды и крутится; листаешь — разлетается ровно за пальцем */
(()=>{const scena=$('#scena'),cv=$('#krug'),okno=$('#svyaz'),zazh=(a,b,c)=>Math.max(b,Math.min(c,a));let u=0,kr=0,rezh='start',raf=0,pr=0,s3=null,h=null,vr=0,kadrov=0;
  const cel=()=>1-zazh((scrollY-24)/(innerHeight*.8),0,1),vidno=()=>s3&&scrollY<innerHeight*1.15&&!okno.open&&!document.hidden;
  const ris=()=>{kadrov++;s3.ris(Podshipnik3D.sborka(u,-kr,Math.sin(vr*.6)*.03,Math.sin(vr*.43)*.05))};
  function shag(t){const dt=Math.min(.05,(t-pr)/1000||.016),c=cel();h.kadr((t-pr)/1000);pr=t;vr+=dt;kr=(kr+dt*.85)%Podshipnik3D.TAU;
    if(rezh==='start'){u=Math.min(c,u+dt/1.5);if(u>=c)rezh='zhiv'}else if(rezh==='vzryv'){u-=dt/.8;if(u<=0){u=0;rezh='start'}}else u+=(c-u)*(1-Math.exp(-dt*16));
    ris();raf=vidno()?requestAnimationFrame(shag):0}
  const pusk=()=>{if(!raf&&vidno()&&!TIHO){pr=performance.now();raf=requestAnimationFrame(shag)}};
  window.__krug={get u(){return u},get kr(){return kr},get rezh(){return rezh},get gotov(){return!!s3},get kadrov(){return kadrov},get shir(){return cv.width+'×'+(s3?s3.ss.toFixed(2):'-')}};
  (async()=>{h=holst(cv,1,1800);strah(scena,cv,'img/podshipnik.webp');const q=await Podshipnik3D.sozdat(cv,{pole:.36});h.podgotov(q,Podshipnik3D.sborka(0,0));if(window.__razbor)await __razbor.zag().catch(()=>{});await progrev();s3=q;if(TIHO){u=1;rezh='zhiv'}ris();scena.classList.add('zhiv');pusk()})().catch(()=>cv.hidden||zapasnoi(scena,cv,'img/podshipnik.webp'));
  addEventListener('resize',()=>{if(s3){h.r();ris()}});if(TIHO)return;
  addEventListener('scroll',pusk,{passive:true});okno.addEventListener('close',pusk);document.addEventListener('visibilitychange',pusk);
  // нажал на подшипник: разобрался и собрался снова
  scena.addEventListener('click',()=>{if(rezh==='zhiv'&&u>.9){rezh='vzryv';pusk()}})})();

/* ---------- подбор */
(()=>{const itog=$('#itog'),ch=$('#chertezh');let cur=RAZMERY.find(r=>r.n==='6205'),rezhim=1;
  const uniq=a=>[...new Set(a)].sort((p,q)=>p-q), B={d:$('#bd'),D:$('#bD'),B:$('#bB')};
  const tek={...cur};
  // чертёж: слева вид спереди, справа разрез со штриховкой; переход между размерами плавный
  let vid={d:25,D:52,B:15,c:0},anim=0;const INK='#15181B',STAL='#E3E7EA';
  function chert(r){const S=172/Math.max(30,r.D),R=r.D/2*S,q=r.d/2*S,cx=112,cy=112,h=R-q,nb=Math.max(7,Math.min(16,Math.round(Math.PI*(R+q)/(h*.62)/1.22))),br=h*.29,rp=(R+q)/2,W=Math.max(8,r.B*S),x0=252-W/2,rol=r.c>.5;
    const ln=(d,w=1.25,o='')=>`<path d="${d}" stroke="${INK}" stroke-width="${w}" fill="none" ${o}/>`,kr=(r,f)=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${f}" stroke="${INK}" stroke-width="1.5"/>`;
    let s=`<defs><pattern id="shtrih" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" fill="${STAL}"/><path d="M0 0V5" stroke="${INK}" stroke-width="1"/></pattern></defs>`+kr(R,STAL)+kr(R-h*.27,'#fff')+kr(q+h*.27,STAL)+kr(q,'#fff');
    for(let i=0;i<nb;i++){const a=i/nb*6.2832+.3,X=cx+rp*Math.cos(a),Y=cy+rp*Math.sin(a);s+=rol?`<rect x="${-br*.62}" y="${-h*.25}" width="${br*1.24}" height="${h*.5}" rx="1.5" fill="#fff" stroke="${INK}" stroke-width="1.25" transform="translate(${X} ${Y}) rotate(${a*57.2958+90})"/>`:`<circle cx="${X}" cy="${Y}" r="${br*.88}" fill="#fff" stroke="${INK}" stroke-width="1.25"/>`}
    for(const z of[-1,1]){const v=z<0?cy-R:cy+q,k=h*.27;s+=`<rect x="${x0}" y="${v}" width="${W}" height="${h}" fill="#fff" stroke="${INK}" stroke-width="1.5"/><rect x="${x0}" y="${v}" width="${W}" height="${k}" fill="url(#shtrih)" stroke="${INK}" stroke-width="1.5"/><rect x="${x0}" y="${v+h-k}" width="${W}" height="${k}" fill="url(#shtrih)" stroke="${INK}" stroke-width="1.5"/>`;
      s+=rol?`<rect x="${x0+W*.2}" y="${v+k}" width="${W*.6}" height="${h-2*k}" fill="#fff" stroke="${INK}" stroke-width="1.25"/>`:`<circle cx="${x0+W/2}" cy="${v+h/2}" r="${Math.min(br*1.02,W*.42)}" fill="#fff" stroke="${INK}" stroke-width="1.25"/>`}
    s+=ln(`M${x0} ${cy-q}V${cy+q}M${x0+W} ${cy-q}V${cy+q}`,1.5)+ln(`M${cx} ${cy-R-8}V${cy+R+8}M${cx-R-8} ${cy}H${cx-q}M${cx+q} ${cy}H${cx+R+8}M${x0-10} ${cy}H${x0+W+10}`,.75,'stroke-dasharray="9 3 2 3" opacity=".55"');
    const st=(x,y,dx,dy)=>`<path d="M${x} ${y}l${dx*8-dy*2.6} ${dy*8+dx*2.6}l${dy*5.2} ${-dx*5.2}z" fill="${INK}"/>`,X=x0+W+24,Y=cy+R+20;
    s+=ln(`M${cx-q} ${cy}H${cx+q}`)+st(cx-q,cy,1,0)+st(cx+q,cy,-1,0)+`<text x="${cx}" y="${cy-9}" text-anchor="middle">${mm(Math.round(r.d))}</text>`;
    s+=ln(`M${x0+W+4} ${cy-R}H${X+5}M${x0+W+4} ${cy+R}H${X+5}`,.75)+ln(`M${X} ${cy-R}V${cy+R}`)+st(X,cy-R,0,1)+st(X,cy+R,0,-1)+`<text x="${X+9}" y="${cy+6}">${mm(Math.round(r.D))}</text>`;
    s+=ln(`M${x0} ${cy+R+4}V${Y+5}M${x0+W} ${cy+R+4}V${Y+5}`,.75)+ln(`M${x0-14} ${Y}H${x0+W+14}`)+st(x0,Y,-1,0)+st(x0+W,Y,1,0)+`<text x="${x0+W/2}" y="${Y+19}" text-anchor="middle">${mm(cur?cur.B:Math.round(r.B))}</text>`;ch.innerHTML=s}
  function kChert(r){const a={...vid},b={d:r.d,D:r.D,B:r.B,c:r.v===КОН?1:0},t0=performance.now();cancelAnimationFrame(anim);if(TIHO){vid=b;chert(vid);return}
    (function f(t){const k=Math.min(1,Math.max(0,(t-t0)/450)),e=1-Math.pow(1-k,3);for(const i in b)vid[i]=a[i]+(b[i]-a[i])*e;chert(vid);if(k<1)anim=requestAnimationFrame(f)})(t0)}
  const vvod=()=>bezop($('#nomer').value.trim()),vopros=r=>`Здравствуйте! Нужен подшипник ${rezhim===2&&vvod()||r.n} (${mm(r.d)}×${mm(r.D)}×${mm(r.B)} мм). Есть в наличии? Сколько стоит?`;
  function pokaz(){ch.classList.toggle('bled',rezhim===3||!cur);if(rezhim===3){itog.innerHTML=`<button class="knopka krasn" data-napisat="Здравствуйте! Помогите подобрать подшипник, фото прикрепляю.">${ikon('cam')}Отправить фото в чат</button>`;return}
    if(!cur){const t=vvod(),k=norm($('#nomer').value),c=CENY[k]||CENY[k+'А'];if(c){itog.innerHTML=`<div class="n"><strong>${CENY[k]?k:k+'А'}</strong><span>${rub(c)}</span></div><p>Размеры уточним по телефону или в чате.</p><button class="knopka krasn" data-napisat="Здравствуйте! Нужен подшипник ${t}. Есть в наличии? Сколько стоит?">${ikon('msg')}Узнать наличие</button>`;return}
      itog.innerHTML=t?`<p>Номера «${t}» нет в этой таблице. Это не значит, что его нет в магазине, спросите.</p><button class="knopka krasn" data-napisat="Здравствуйте! Нужен подшипник ${t}. Есть в наличии? Сколько стоит?">${ikon('msg')}Спросить про этот номер</button>`:`<p>Введите номер, покажем размеры и аналог.</p>`;return}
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
    const z=q.replace(/(ZZ|RS[RHL1]?|RZ|Z|DDU?|LLU|VV|TN\d?|NR?|[PР]\d|[CС]\d)+$/,'');if(z!==q){r=f(z)||f(z.replace(/2$/,''));if(r)return r;q=z}
    const g=q.match(/^(?:180|80|60|160)(\d{3})$/);return g&&/^[123]/.test(g[1])?f(g[1])||null:null}
  // приставка класса точности с кольца: 6-180205, 76-180205
  const poiskP=s=>poisk(s)||(/^\s*\d{1,2}\s*[-–]\s*\S/.test(s)?poisk(s.replace(/^\s*\d{1,2}\s*[-–]\s*/,'')):null);
  $('#nomer').addEventListener('input',e=>vybrat(poiskP(e.target.value)||null));
  $('#bystro').innerHTML=['6204','6205','6305','7610А','7516А'].map(n=>`<button data-n="${n}">${n}</button>`).join('');
  $('#bystro').addEventListener('click',e=>{const n=e.target.dataset.n;if(n){$('#nomer').value=n;vybrat(poisk(n))}});
  const V=$$('.vkladki button');V.forEach((b,i)=>{b.onclick=()=>{rezhim=i+1;V.forEach((q,j)=>{q.setAttribute('aria-selected',i===j);q.tabIndex=i===j?0:-1;$('#p'+(j+1)).hidden=i!==j});if(rezhim===1&&!cur)vybrat(RAZMERY.find(r=>r.n===tek.n));if(rezhim===2){cur=poiskP($('#nomer').value)||null;if(cur)kChert(cur)}if(rezhim===1){cur=RAZMERY.find(r=>r.n===tek.n);requestAnimationFrame(barabany)}pokaz()};
    b.onkeydown=e=>{const s={ArrowRight:1,ArrowLeft:-1}[e.key];if(s){const n=V[(i+s+3)%3];n.focus();n.click()}}});
  // поле на первом экране: сразу показываем ответ в подборе
  $('#ishi').addEventListener('submit',e=>{e.preventDefault();const n=$('#srazu').value.trim();V[1].click();if(n){$('#nomer').value=n;vybrat(poiskP(n)||null)}$('#srazu').blur();
    // встаём так, чтобы ответ с кнопкой был целиком виден над нижней панелью
    const p=$('.pult').getBoundingClientRect(),i=itog.getBoundingClientRect(),niz=$('.niz'),h=innerHeight-(niz?niz.offsetHeight:0)-12;scrollTo({top:scrollY+Math.min(i.top-80,Math.max(p.top-80,i.bottom-h)),behavior:TIHO?'instant':'smooth'});if(!n)$('#nomer').focus({preventScroll:true})});
  $('.bez-nomera').addEventListener('click',()=>V[0].click());
  chert(vid);barabany();pokaz();window.__podbor={poisk:poiskP,RAZMERY}})();

/* ---------- разборка: играет сама, когда видна; кнопка собирает обратно */
(()=>{const box=$('#razbor'),cv=$('canvas',box),m=$('#metki'),kn=$('#razobrat');let s3=null,h=null,t=0,cel=0,kr=0,raf=0,pr=0,vid=false;
  // места подписей: доли ширины и высоты в разобранном виде
  const P=[[.80,.115,'p'],[.79,.285,'p'],[.17,.54,'l'],[.81,.45,'p'],[.13,.755,'l']];
  $$('li',m).forEach((l,k)=>{const[a,b,s]=P[k];l.className=s;l.style.setProperty('--k',k);l.style.top=`calc(${b*100}% - 10px)`;if(s==='p')l.style.left=a*100+'%';else l.style.right=(1-a)*100+'%'});
  const ris=()=>s3.ris(Podshipnik3D.razbor(t,-kr)),pusk=()=>{if(!raf&&s3&&vid&&!TIHO){pr=performance.now();raf=requestAnimationFrame(shag)}};
  function shag(n){const dt=Math.min(.05,(n-pr)/1000||.016);h.kadr((n-pr)/1000);pr=n;kr=(kr+dt*.35)%Podshipnik3D.TAU;if(t!==cel){t=cel?Math.min(1,t+dt/1.3):Math.max(0,t-dt/1.1);if(t===1)m.classList.add('da')}ris();raf=vid&&!document.hidden?requestAnimationFrame(shag):0}
  const igrat=n=>{if(cv.hidden)return;cel=n?1:0;kn.textContent=n?'Собрать':'Разобрать';m.classList.remove('da');if(TIHO&&s3){t=cel;ris();m.classList.toggle('da',!!n)}pusk()};
  kn.onclick=()=>igrat(!cel);addEventListener('resize',()=>{if(s3){h.r();ris()}});document.addEventListener('visibilitychange',pusk);
  // готовится сразу при открытии сайта, до сборки на первом экране, чтобы не дёргать прокрутку
  let zh=null;const zag=()=>zh||(zh=(async()=>{h=holst(cv,1.42,1400);strah(box,cv,'img/razobran.webp');const q=await Podshipnik3D.sozdat(cv,{pole:18/85});h.podgotov(q,Podshipnik3D.razbor(0,0));s3=q;if(TIHO){igrat(1);return}ris();pusk()})());
  new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();zag().catch(()=>{zapasnoi(box,cv,'img/razobran.webp');m.classList.add('da');kn.parentElement.hidden=true})}},{rootMargin:'900px'}).observe(box);
  new IntersectionObserver(e=>{vid=e[0].isIntersecting;pusk()}).observe(box);new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();if(!TIHO)igrat(1)}},{threshold:.45}).observe(box);window.__razbor={igrat,zag,get t(){return t}}})();


