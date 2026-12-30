// SEMECHKA — тёплая версия
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
const lite = matchMedia('(max-width: 820px), (hover: none) and (pointer: coarse)').matches;          // телефон: лёгкие версии видео
const saver = !!navigator.connection?.saveData;
const pickSrc = el => lite && el.dataset.srcM || el.dataset.src;
const loaded = fn => document.readyState === 'complete' ? fn() : addEventListener('load', () => setTimeout(fn, 60), { once: true });
// обложки и полоски кадров грузим, только когда до них почти долистали
const near = new IntersectionObserver(es => es.forEach(({ isIntersecting, target: t }) => {
  if (!isIntersecting) return; near.unobserve(t);
  if (t.dataset.bg) t.style.backgroundImage = `url(${t.dataset.bg})`; else t.poster = lite && t.dataset.posterM || t.dataset.poster;
}), { rootMargin: '700px 0px' });
$$('[data-poster],[data-bg]').forEach(el => near.observe(el));

// Появление при прокрутке
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: .15, rootMargin: '0px 0px -8% 0px' });
$$('.split, .reveal-up, .reveal-scale, .reveal-pop').forEach((el, i) => {
  if (el.closest('.hero')) el.style.transitionDelay = (i * .08) + 's';
  io.observe(el);
});
// работы — лёгкая очередь
$$('.work').forEach((w, i) => w.style.transitionDelay = (i % 4) * .1 + 's');

// Прокрутка: полоска прогресса, семечко в логотипе, линия процесса
const prog = $('.progress'), wseed = $('.wm-seed'), sline = $('.steps-line span'), steps = $$('.step');
let ticking = false;
function onScroll() {
  ticking = false;
  const max = document.documentElement.scrollHeight - innerHeight;
  const p = max > 0 ? scrollY / max : 0;
  prog.style.transform = `scaleX(${p})`;
  if (!calm) wseed.style.transform = `skewX(9deg) translateY(.05em) rotate(${p * 540}deg)`;
  const box = $('.steps').getBoundingClientRect();
  const sp = Math.min(1, Math.max(0, (innerHeight * .75 - box.top) / box.height));
  sline.style.transform = `scaleX(${sp})`;
  steps.forEach((s, i) => s.classList.toggle('on', sp >= i / steps.length - .02 && sp > 0));
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
onScroll();

// Первый экран: звук в телефоне
const hv = $('.hero-visual'), hvid = $('.phone video');
const hvLoad = () => { if (!hvid.src) hvid.src = pickSrc(hvid); };
loaded(() => { if (calm || saver) return; hvLoad(); hvid.play().catch(() => {}); });   // сначала страница, потом видео
new IntersectionObserver(([e]) => { if (!hvid.src) return; if (e.isIntersecting) { if (!calm) hvid.play().catch(() => {}); } else if (hvid.muted) hvid.pause(); }).observe(hv);
$('.sound').addEventListener('click', () => {
  hvLoad(); hvid.muted = !hvid.muted;
  if (!hvid.muted) { hvid.currentTime = 0; hvid.play(); quiet('phone'); }
  hv.classList.toggle('unmuted', !hvid.muted);
  $('.sound span').textContent = hvid.muted ? 'со звуком' : 'без звука';
});
// Звук на странице всегда один: включили что-то, остальное замолчало
function quiet(who) {
  if (who !== 'phone' && !hvid.muted) { hvid.muted = true; hv.classList.remove('unmuted'); $('.sound span').textContent = 'со звуком'; }
}

// Ролики плывут волной за телефоном. Видео одно на всех (сетка 5×2), карточки берут из него свои окошки
const fly = $('.fly');
if (fly) {
  const cards = $$('.fc', fly), N = cards.length, CW = lite ? 270 : 324, CH = lite ? 480 : 576, AMP = lite ? 15 : 24;
  let W = 0, cw = 0, gap = 0, L = 0, off = 0, v = calm ? 0 : lite ? 1000 : 1500, hold = 0, seen = true, last = 0, sy = scrollY, film, run = false;
  cards.forEach((c, i) => {
    c.style.setProperty('--p', `${i % 5 * 25}% ${(i / 5 | 0) * 100}%`);
    const cv = document.createElement('canvas'); cv.width = CW; cv.height = CH; c.append(cv); c._g = cv.getContext('2d');
  });
  const size = () => { if (W === fly.clientWidth && cw === cards[0].offsetWidth) return; W = fly.clientWidth; cw = cards[0].offsetWidth; gap = Math.max(cw * 1.2, (W + cw * 1.3) / (N - 1)); L = gap * N; draw(); if (lite && !calm) ride(); };
  const place = x => {
    const k = 2 * Math.PI / Math.max(900, W * 1.05), a = (x + cw / 2) * k + .6;
    return [x, Math.sin(a) * AMP, Math.atan(Math.cos(a) * AMP * k) * 57.3];
  };
  const css = ([x, y, r], i) => `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) rotate(${(r + (i % 3 - 1) * 1.6).toFixed(2)}deg)`;
  const xAt = i => ((i * gap - off) % L + L) % L - cw * 1.2;
  function draw() {
    if (anims) return sync();
    for (let i = 0; i < N; i++) {
      const c = cards[i], x = xAt(i), on = x > -cw * 1.1 && x < W + 4;
      if (!on) { if (c._on !== false) { c._on = false; c.style.visibility = 'hidden'; } continue; }
      if (!c._on) { c._on = true; c.style.visibility = ''; }
      c.style.transform = css(place(x), i);
    }
  }
  // Телефон: ленту везёт видеочип (WAAPI), скрипт вмешивается, только пока её тянут или листают страницу
  let anims = null, D = 1;
  const sync = () => anims.forEach((a, i) => a.currentTime = D * (1001 - i / N + off / L));
  const from = () => { off = (anims[0].currentTime / D - 1001) * L; };
  function ride() {
    if (anims) { from(); anims.forEach(a => a.cancel()); }
    D = L / 36 * 1000; const S = 26, reach = Math.min(L * .98, W + cw * 1.4);
    anims = cards.map((c, i) => {
      c.style.visibility = ''; const kf = [{ offset: 0, transform: css(place(L - cw * 1.2), i) }];
      for (let s = S; s >= 0; s--) kf.push({ offset: 1 - reach * s / S / L, transform: css(place(reach * s / S - cw * 1.2), i) });
      return c.animate(kf, { duration: D, iterations: Infinity });
    });
    sync();
  }
  const paint = () => { if (anims && !run) from(); for (let i = 0, x; i < N; i++) if ((x = xAt(i)) > -cw * 1.1 && x < W + 4) cards[i]._g.drawImage(film, i % 5 * CW, (i / 5 | 0) * CH, CW, CH, 0, 0, CW, CH); };
  let lastPaint = 0;
  function tick(t) {
    if (!seen) { run = false; return; }
    const dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
    const push = Math.min(260, Math.abs(scrollY - sy) * 9); sy = scrollY;   // прокрутка чуть подгоняет ленту
    if (!grab) { const aim = hold ? 0 : 36 + push; v += (aim - v) * (1 - Math.exp(-dt * (Math.abs(v) > 300 ? 2.6 : 4))); off += v * dt; }
    draw();
    if (!anims && film && film.readyState > 1 && t - lastPaint > 38) { lastPaint = t; paint(); }
    if (anims && !grab && !push && Math.abs(v - 36) < 1.5) { run = false; anims.forEach(a => a.play()); return; }   // разогналась — дальше едет сама
    requestAnimationFrame(tick);
  }
  const go = () => { if (calm || run) return; run = true; sy = scrollY; if (anims) { from(); anims.forEach(a => a.pause()); } requestAnimationFrame(t => { last = t; tick(t); }); };
  // кадры роликов: только когда в видео пришёл новый кадр
  let feeding = false;
  const feed = () => {
    if (feeding || !anims || !film) return; feeding = true;
    const next = film.requestVideoFrameCallback ? f => film.requestVideoFrameCallback(f) : f => setTimeout(f, 42);
    next(function f() { if (!seen || film.paused) { feeding = false; return; } paint(); next(f); });
  };
  if (lite) addEventListener('scroll', () => { if (seen) go(); }, { passive: true });
  // палец двигает ленту, отпустил — она докатывается сама
  let grab = false, gx = 0, gt = 0, moved = 0;
  [fly, hv].forEach(el => el.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; go(); grab = true; gx = e.clientX; gt = e.timeStamp; moved = 0; v = 0; }));
  addEventListener('pointermove', e => { if (!grab) return; const d = gx - e.clientX, dt = Math.max(8, e.timeStamp - gt) / 1000; gx = e.clientX; gt = e.timeStamp; moved += Math.abs(d); off += d; v = v * .6 + d / dt * .4; if (!run) draw(); }, { passive: true });
  const drop = () => { grab = false; v = Math.max(-1800, Math.min(1800, v)); };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  cards.forEach(c => c.addEventListener('click', () => { if (moved < 8) openVideo(c.dataset.video, c.dataset.title); }));
  addEventListener('resize', size); size(); fly.classList.add('on'); go();
  loaded(() => {
    if (calm || saver) return;
    film = document.createElement('video'); film.muted = film.loop = film.playsInline = true; film.setAttribute('playsinline', ''); film.src = lite ? 'media/m/fly.mp4?v=33' : 'media/fly/all.mp4?v=33';
    film.addEventListener('playing', feed);
    fly.prepend(film); if (seen) film.play().catch(() => {});
    // видео ленты замерло (вкладка была в фоне, сеть моргнула) — запускаем снова
    let was = -1; const wake = () => { if (!seen || document.hidden) return; if (film.error) { was = -1; film.load(); } if (film.paused || film.currentTime === was) film.play().then(feed).catch(() => {}); was = film.currentTime; };
    setInterval(wake, 1500); document.addEventListener('visibilitychange', () => { was = -1; wake(); });
    // телефон в режиме экономии не даёт видео стартовать самому: пробуем ещё раз на первом касании
    addEventListener('touchend', () => { if (seen) { film.play().catch(() => {}); if (hvid.paused) hvid.play().catch(() => {}); } }, { once: true, passive: true });
  });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) go(); else anims?.forEach(a => a.pause()); if (film) seen ? film.play().catch(() => {}) : film.pause(); }).observe(fly);
  if (mouse) { fly.addEventListener('pointerover', e => hold = !!e.target.closest('.fc')); fly.addEventListener('pointerleave', () => hold = 0); }
}
// Плашки на нитях: спускаются по одной, потом почти неподвижны
const hang = $('.hang');
if (hang) {
  const hts = $$('.htag', hang);
  hts.forEach((t, i) => {
    t.style.transitionDelay = (i * (lite ? .13 : .32)) + 's';
    t.addEventListener('transitionend', () => t.classList.add('settled'), { once: true });
    $('b', t).addEventListener('click', () => { if (calm) return; t.classList.remove('sway'); void t.offsetWidth; t.classList.add('sway'); });   // тронул — качнулась
    t.addEventListener('animationend', e => { if (e.animationName === 'sway') t.classList.remove('sway'); });
  });
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { hang.classList.add('in'); o.disconnect(); } }, { threshold: lite ? .2 : .35 }).observe(hang);
}

// Магнитные кнопки
if (mouse && !calm) $$('.magnet').forEach(b => {
  b.addEventListener('pointermove', e => {
    const r = b.getBoundingClientRect();
    b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px,${(e.clientY - r.top - r.height / 2) * .28}px)`;
  });
  b.addEventListener('pointerleave', () => b.style.transform = '');
});

// Работы: превью без звука при наведении + курсор «Смотреть»
const cur = $('.cursor');
$$('.work').forEach(w => {
  if (!mouse) return;
  let v;
  w.addEventListener('pointerenter', () => {
    if (!v) { v = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'none'; v.src = w.dataset.video; $('.work-media', w).appendChild(v); }
    v.play().then(() => w.classList.add('previewing')).catch(() => {});
    cur.classList.add('on');
  });
  w.addEventListener('pointerleave', () => { if (v) v.pause(); w.classList.remove('previewing'); cur.classList.remove('on'); });
});
// на телефоне сам играет тот ролик, что по центру
if (!mouse) {
  const works = $$('.work');
  works[0].classList.add('mid');
  const wio = new IntersectionObserver(es => es.forEach(({ target, intersectionRatio: q, isIntersecting }) => {
    const w = target.closest('.work'), on = isIntersecting && q >= .62; let v = $('video', w);
    if (on) {
      works.forEach(x => x.classList.toggle('mid', x === w));
      if (calm || saver) return;
      if (!v) { v = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.setAttribute('playsinline', ''); v.src = w.dataset.video.replace('media/', 'media/m/'); $('.work-media', w).appendChild(v); }
      v.play().then(() => w.classList.add('previewing')).catch(() => {});
    } else if (v) v.pause();
  }), { threshold: [0, .3, .62, .9] });
  works.forEach(w => wio.observe($('.work-media', w)));
}
if (mouse) addEventListener('pointermove', e => { cur.style.left = e.clientX + 'px'; cur.style.top = e.clientY + 'px'; }, { passive: true });

// Окно с видео
const modal = $('.modal'), mv = $('.modal video');
const COVER = { showreel: 1, 'evgeniya-sergey': 1, 'anna-pto': 1, vypusknoy: 1, 'mnogo-obshchego': 1, 'arina-alexx': 1, 'anna-kurs': 1, simfoniya: 1, 'dima-buulash': 1, 'ufa1574-otryvki': 'ufa1574-poster' };
function openVideo(src, title) {
  $('.modal-title').textContent = title || '';
  const n = src.split('/').pop().replace('.mp4', ''), c = COVER[n];
  mv.poster = c ? `media/m/${c === 1 ? n : c}.webp` : '';
  mv.src = src; modal.hidden = false; mv.play().catch(() => {});
  document.documentElement.classList.add('locked'); history.pushState({ video: 1 }, '');
  quiet('modal');
}
function hideVideo() { mv.pause(); mv.removeAttribute('src'); mv.load(); modal.hidden = true; document.documentElement.classList.remove('locked'); }
function closeVideo() { history.state?.video ? history.back() : hideVideo(); }
addEventListener('popstate', () => { if (!modal.hidden) hideVideo(); });
$$('.work, .rv-vid').forEach(b => b.addEventListener('click', () => openVideo(b.dataset.video, b.dataset.title)));
$('.modal-close').addEventListener('click', closeVideo);
modal.addEventListener('click', e => { if (e.target === modal) closeVideo(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) closeVideo(); });

// Шоурил 16:9. На телефоне в блоке идёт немой тизер, по нажатию ролик на весь экран
const cine = $('.cine'), cv = $('.cine video');
let teaser;
$('.cine-play').addEventListener('click', () => {
  if (!cv.src) cv.src = lite || saver ? cv.dataset.srcM : cv.dataset.src;
  cv.controls = true; cv.muted = false; cine.classList.add('playing'); teaser?.pause(); cv.play();
  if (!mouse && cv.requestFullscreen) cv.requestFullscreen().then(() => screen.orientation?.lock?.('landscape').catch(() => {})).catch(() => {});
  quiet('cine');
});
new IntersectionObserver(([e]) => {
  if (!e.isIntersecting && !cv.paused && !document.fullscreenElement) cv.pause();
  if (!lite || calm || saver || cine.classList.contains('playing')) return;
  if (!e.isIntersecting) { teaser?.pause(); return; }
  if (!teaser) { teaser = document.createElement('video'); teaser.className = 'teaser'; teaser.muted = teaser.loop = teaser.playsInline = true; teaser.setAttribute('playsinline', ''); teaser.src = cv.dataset.teaser; cv.after(teaser); }
  teaser.play().then(() => cine.classList.add('live')).catch(() => {});
}, { threshold: .2 }).observe(cine);

// Отзывы: таймлайн из роликов клиентов. Ползунок идёт за видео, его можно тянуть
const rvBox = $('.rv');
if (rvBox) {
  const ones = $$('.rv-one', rvBox), clips = $$('.rv-clip', rvBox), tl = $('.rv-tl', rvBox), head = $('.rv-head', rvBox), lab = $('i', head);
  const vids = ones.map(o => $('video', o)), durs = ones.map(o => +o.dataset.dur);
  const EASE = 'cubic-bezier(.7,0,.15,1)';
  let k = 0, seen = false, drag = false, want = null, anims = [], litT;
  const load = (i, soft) => { const v = vids[i]; if (!v) return; v.preload = soft && lite ? 'metadata' : 'auto'; if (!v.src) v.src = pickSrc(v); };
  const play = () => { if (seen && !drag && !calm) { load(k); vids[k].play().catch(() => {}); } };
  vids.forEach((v, i) => v.addEventListener('canplay', () => { if (i === k && v.paused && !v.ended && want == null) play(); }));
  const place = () => {
    const c = clips[k], t = want ?? vids[k].currentTime;
    head.style.transform = `translateX(${(c.offsetLeft + Math.min(1, t / durs[k]) * c.offsetWidth).toFixed(1)}px)`;
    const s = Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0'); if (s !== lab.textContent) lab.textContent = s;
  };
  function go(n, t = 0) {
    load(n); load(n + 1, true);
    if (n !== k) {
      const a = ones[k], b = ones[n], dir = n > k ? 1 : -1;
      vids[k].pause(); anims.forEach(x => x.finish()); anims = [];
      ones.forEach(o => { o.classList.remove('on', 'out'); if (o !== a) o.classList.remove('lit'); });
      clips[k].classList.remove('on');
      a.classList.add('out'); b.classList.add('on'); a.inert = true; b.inert = false; k = n;
      const done = () => { if (ones[k] !== a) a.classList.remove('out', 'lit'); };
      if (calm) done();
      else {
        const o = { duration: 760, easing: EASE };
        const w = b.animate([{ clipPath: dir > 0 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], o);
        anims = [w, a.animate([{ transform: 'none' }, { transform: `translateX(${-dir * 9}%)` }], o)];
        [...b.querySelectorAll('.rv-vid,blockquote,.rv-who')].forEach((el, i) =>
          anims.push(el.animate([{ transform: `translateX(${dir * 90}px)` }, { transform: 'none' }], { duration: 900, delay: i * 50, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' })));
        w.finished.then(done).catch(() => {});
      }
    }
    clips[k].classList.add('on');
    clearTimeout(litT); litT = setTimeout(() => ones[k].classList.add('lit'), calm ? 0 : 520);
    seek(t); play();
  }
  function seek(t) {
    const v = vids[k]; want = Math.max(0, Math.min(durs[k] - .1, t));
    const put = () => { if (want == null || v !== vids[k]) return; if (!v.seeking) { v.currentTime = want; if (!drag) want = null; } else v.addEventListener('seeked', put, { once: true }); };
    v.readyState ? put() : v.addEventListener('loadedmetadata', put, { once: true });
    head.classList.remove('glide'); place();
  }
  const at = e => {
    const x = e.clientX - tl.getBoundingClientRect().left;
    let n = clips.findIndex(c => x < c.offsetLeft + c.offsetWidth + 2.5); if (n < 0) n = clips.length - 1;
    const t = Math.max(0, Math.min(1, (x - clips[n].offsetLeft) / clips[n].offsetWidth)) * durs[n];
    n !== k ? go(n, t) : seek(t);
  };
  tl.addEventListener('pointerdown', e => { if (e.button) return; drag = true; tl.setPointerCapture(e.pointerId); tl.classList.add('drag'); vids[k].pause(); at(e); });
  tl.addEventListener('pointermove', e => { if (drag) at(e); });
  const up = () => { if (!drag) return; drag = false; tl.classList.remove('drag'); if (want != null) seek(want); play(); };
  tl.addEventListener('pointerup', up); tl.addEventListener('pointercancel', up);
  clips.forEach((c, i) => c.addEventListener('click', e => { if (!e.detail) go(i); }));
  vids.forEach((v, i) => v.addEventListener('ended', () => { if (i === k) go((k + 1) % ones.length); }));
  ones.forEach((o, i) => o.inert = !!i);
  ones[0].classList.add('on'); clips[0].classList.add('on'); place();
  addEventListener('resize', place);
  // ползунок: на компьютере каждый кадр, на телефоне 4 раза в секунду, а плавно его ведёт видеочип
  let on = false;
  const loop = () => { if (!seen) { on = false; return; } if (!vids[k].paused) place(); requestAnimationFrame(loop); };
  if (lite) vids.forEach((v, i) => v.addEventListener('timeupdate', () => { if (i !== k || drag || !seen) return; head.classList.add('glide'); place(); }));
  // листать отзывы пальцем
  const st = $('.rv-stage', rvBox); let px = null, py = 0, swiped = false;
  st.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; px = e.clientX; py = e.clientY; swiped = false; });
  st.addEventListener('pointermove', e => {
    if (px == null) return; const dx = e.clientX - px;
    if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(e.clientY - py) * 1.4) { px = null; swiped = true; const n = k + (dx < 0 ? 1 : -1); if (ones[n]) go(n); }
  });
  ['pointerup', 'pointercancel'].forEach(x => st.addEventListener(x, () => px = null));
  st.addEventListener('click', e => { if (swiped) { e.stopPropagation(); e.preventDefault(); swiped = false; } }, true);
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { load(0); o.disconnect(); } }, { rootMargin: lite ? '350px' : '700px' }).observe(rvBox);
  let first = true;
  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (seen && !on && !lite) { on = true; requestAnimationFrame(loop); }
    if (seen) { if (first) { first = false; ones[k].classList.add('lit'); } play(); } else vids[k].pause();
  }, { threshold: .35 }).observe($('.rv-stage'));
}
