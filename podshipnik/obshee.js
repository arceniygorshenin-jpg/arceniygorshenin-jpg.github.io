'use strict';
const SHOP={tel:'+79871351525',mail:'bearing-102@yandex.ru',chasy:{1:[9,18],2:[9,18],3:[9,18],4:[9,18],5:[9,18],6:[10,15]}}; // часы Уфы, воскресенье выходной
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const TIHO=matchMedia('(prefers-reduced-motion:reduce)').matches;
// слабый интернет или экономия трафика: без покадрового движения
const LEGKO=(c=>!!c&&(c.saveData||/2g|3g/.test(c.effectiveType||'')))(navigator.connection);
const rub=n=>'от '+String(n).replace(/\B(?=(\d{3})+$)/g,'\u00a0')+'\u00a0₽', mm=n=>String(n).replace('.',',');
const ikon=i=>`<svg aria-hidden="true"><use href="#i-${i}"/></svg>`, bezop=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const zagr=src=>new Promise((ok,no)=>{const i=new Image;i.decoding='async';i.onload=()=>(i.decode?i.decode().catch(()=>{}):Promise.resolve()).then(()=>ok(i));i.onerror=no;i.src=src});
const kadr=n=>String(n).padStart(2,'0');

/* ---------- часы: открыто ли сейчас по графику, время Уфы */
(()=>{const el=$('[data-status]');const prazdnik=t=>{const m=(t.getUTCMonth()+1)*100+t.getUTCDate();return m<=108||[223,308,501,509,612,1104].includes(m)};
  const upd=()=>{const t=new Date(Date.now()+5*36e5),d=t.getUTCDay(),h=t.getUTCHours()+t.getUTCMinutes()/60,c=SHOP.chasy[d];
  if(prazdnik(t)&&!(c&&h>=c[1])){el.className='status';el.innerHTML='Праздник<i>, звоните</i>';return}
  if(c&&h>=c[0]&&h<c[1]){el.className='status da';el.innerHTML='Открыто<i>&nbsp;до '+c[1]+':00</i>';return}
  let k=d,n=0;if(!(c&&h<c[0]))do{k=(k+1)%7;n++}while(!SHOP.chasy[k]);
  el.className='status';el.innerHTML='Закрыто<i>'+(prazdnik(new Date(+t+n*864e5))?', звоните':n===0?'&nbsp;до '+SHOP.chasy[k][0]+':00':n===1?'&nbsp;до завтра':'&nbsp;до пн')+'</i>'};upd();setInterval(upd,6e4)})();

/* ---------- окно «Написать»: сайт ничего не отправляет сам, только открывает чат с готовым текстом */
const svyaz=$('#svyaz'),pole=$('#s-tekst');
$$('dialog').forEach(d=>d.addEventListener('click',e=>{const r=d.getBoundingClientRect(),mimo=e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom);if(mimo||e.target.closest('[data-zakryt]'))d.close()}));
function napisat(t){pole.value=t;ssylki();if(!svyaz.open)svyaz.showModal();svyaz.scrollTop=0}
function ssylki(){const t=encodeURIComponent(pole.value.trim()),n=SHOP.tel.slice(1);
  $('#kanaly').innerHTML=[['Telegram',`https://t.me/+${n}?text=${t}`,'temn',1],['СМС',`sms:${SHOP.tel}?&body=${t}`,'svetl2',0],['WhatsApp',`https://wa.me/${n}?text=${t}`,'svetl2',1],['Почта',`mailto:${SHOP.mail}?subject=${encodeURIComponent('Вопрос с сайта')}&body=${t}`,'svetl2',0]].map(([i,u,k,b])=>`<a class="knopka ${k}" href="${bezop(u)}" ${b?'target="_blank" rel="noopener"':''}>${i}</a>`).join('')+`<button class="knopka svetl2 shir" id="kopir" type="button">Скопировать текст</button>`}
pole.addEventListener('input',ssylki);
$('#kanaly').addEventListener('click',async e=>{const b=e.target.closest('#kopir');if(!b)return;try{await navigator.clipboard.writeText(pole.value)}catch{pole.select();document.execCommand('copy')}b.textContent='Скопировано';setTimeout(()=>{if(b.isConnected)b.textContent='Скопировать текст'},1800)});
document.addEventListener('click',e=>{const b=e.target.closest('[data-napisat]');if(b)napisat(b.dataset.napisat)});

/* ---------- меню на телефоне */
(()=>{const b=$('.burger'),h=$('.shapka');if(!b)return;const f=o=>{h.classList.toggle('otkr',o);b.setAttribute('aria-expanded',o);b.setAttribute('aria-label',o?'Закрыть меню':'Меню');document.documentElement.classList.toggle('stop',o)};
  document.addEventListener('click',e=>{if(h.classList.contains('otkr')&&!e.target.closest('.shapka')){e.preventDefault();e.stopPropagation();f(false)}},true);
  b.onclick=()=>f(!h.classList.contains('otkr'));$('#menu').addEventListener('click',e=>{if(e.target.closest('a'))f(false)});addEventListener('keydown',e=>{if(e.key==='Escape')f(false)});matchMedia('(min-width:1000px)').addEventListener('change',()=>f(false))})();

/* ---------- заявка → готовое сообщение */
$$('[data-zayavka]').forEach(f=>f.elements.chto.addEventListener('input',e=>{if(e.target.value.trim().length>1){e.target.setAttribute('aria-invalid',false);e.target.closest('.pole').querySelector('em').hidden=true}}));
$$('[data-zayavka]').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();const d=Object.fromEntries(new FormData(f)),c=f.elements.chto,m=c.closest('.pole').querySelector('em'),plokho=d.chto.trim().length<2;m.hidden=!plokho;c.setAttribute('aria-invalid',plokho);if(plokho){c.focus();return}
  napisat(['Здравствуйте! Нужно: '+d.chto.trim(),d.mashina.trim()&&f.elements.mashina.dataset.kak+': '+d.mashina.trim(),d.vin.trim()&&'VIN или кузов: '+d.vin.trim().toUpperCase(),'Есть в наличии? Сколько стоит?',d.imya.trim()&&'Меня зовут '+d.imya.trim()].filter(Boolean).join('\n'))}));

/* ---------- поиск по вопросам */
(()=>{const i=$('#ishu');if(!i)return;const nz=s=>s.toLowerCase().replace(/[×x*]/g,'х').replace(/ё/g,'е').replace(/[\s-]/g,'');const L=$$('#vopr li'),s=$('#skolko'),vse=s.textContent;i.addEventListener('input',()=>{const q=nz(i.value);$('.vsya').dataset.napisat='Здравствуйте! Подскажите, есть ли в наличии '+(q?i.value.trim()+'?':'');let n=0;L.forEach(l=>{const d=!q||nz(l.dataset.t).includes(q);l.hidden=!d;n+=d});s.textContent=!q?vse:n?'Нашлось: '+n:'Ничего не нашлось. Напишите нам, проверим наличие'})})();

/* ---------- страница открыта с диска двойным щелчком: папке нужен index.html */
if(location.protocol==='file:')$$('a[href]').forEach(a=>{const h=a.getAttribute('href');if(!/^(#|\w+:|\/)/.test(h)){const[p,x]=h.split('#');if(p.endsWith('/')||p==='')a.setAttribute('href',p+'index.html'+(x?'#'+x:''))}});

/* ---------- появление блоков и слова */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('da');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
$$('section:not(.podbor)>.zag,.ocenka,.hvalyat,.kak,.tekst,.beda').forEach(e=>e.classList.add('vsplyv'));$$('.vsplyv').forEach(e=>io.observe(e));
(()=>{const s=$('#slovami');if(!s)return;s.innerHTML=s.textContent.trim().split(/ +/).map(w=>`<i>${w}</i>`).join(' ');const w=$$('i',s);if(TIHO){w.forEach(i=>i.classList.add('da'));return}
  const o=new IntersectionObserver(es=>{if(es[0].isIntersecting){o.disconnect();w.forEach((i,k)=>setTimeout(()=>i.classList.add('da'),k*90))}},{threshold:.8});o.observe(s)})();
// нижняя панель на телефоне: тёмная на тёмном первом экране, дальше светлая
(()=>{const n=$('.niz'),p=$('.podbor');if(!n||!p||!$('.pervyi'))return;n.classList.add('noch');new IntersectionObserver(e=>{const r=e[0];n.classList.toggle('noch',!r.isIntersecting&&r.boundingClientRect.top>0)},{rootMargin:'0px 0px -84px 0px'}).observe(p)})();
