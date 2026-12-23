// SEMECHKA — тёплая версия
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;

// Появление при прокрутке
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: .15, rootMargin: '0px 0px -8% 0px' });
$$('.split, .reveal-up, .reveal-scale').forEach((el, i) => {
  if (el.closest('.hero')) el.style.transitionDelay = (i * .08) + 's';
  io.observe(el);
});
// работы — лёгкая очередь
$$('.work').forEach((w, i) => w.style.transitionDelay = (i % 3) * .1 + 's');

// Прокрутка: полоска прогресса, семечко в логотипе, линия процесса
const prog = $('.progress'), wseed = $('.wm-seed'), sline = $('.steps-line span'), steps = $$('.step'), sticky = $('.sticky-cta');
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
  if (sticky) {
    const heroEnd = $('.hero').getBoundingClientRect().bottom < 0;
    const atContact = $('#contact').getBoundingClientRect().top < innerHeight;
    const r = $('#build').getBoundingClientRect(), atBuild = r.top < innerHeight * .7 && r.bottom > innerHeight * .4;   // там своя кнопка
    sticky.classList.toggle('show', heroEnd && !atContact && !atBuild);
  }
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
onScroll();

// Первый экран: звук в телефоне
const hv = $('.hero-visual'), hvid = $('.phone video');
$('.sound').addEventListener('click', () => {
  hvid.muted = !hvid.muted;
  if (!hvid.muted) { hvid.currentTime = 0; hvid.play(); quiet('phone'); }
  hv.classList.toggle('unmuted', !hvid.muted);
  $('.sound span').textContent = hvid.muted ? 'со звуком' : 'без звука';
});
let musicStop = () => {};
// Звук на странице всегда один: включили что-то, остальное замолчало
function quiet(who) {
  if (who !== 'phone' && !hvid.muted) { hvid.muted = true; hv.classList.remove('unmuted'); $('.sound span').textContent = 'со звуком'; }
  if (who !== 'build') musicStop();
}

// Ролики плывут волной за телефоном
const fly = $('.fly');
if (fly) {
  const cards = $$('.fc', fly), N = cards.length;
  const saver = navigator.connection?.saveData;
  let W = 0, cw = 0, gap = 0, L = 0, off = 0, v = calm ? 0 : 1500, hold = 0, seen = true, last = 0, sy = scrollY;
  const size = () => { W = fly.clientWidth; cw = cards[0].offsetWidth; gap = Math.max(cw * 1.2, (W + cw * 1.3) / (N - 1)); L = gap * N; draw(); };
  function draw() {
    cards.forEach((c, i) => {
      const x = ((i * gap - off) % L + L) % L - cw * 1.2, k = 2 * Math.PI / Math.max(900, W * 1.05), a = (x + cw / 2) * k + .6;
      const y = Math.sin(a) * 24, r = Math.atan(Math.cos(a) * 24 * k) * 57.3 + (i % 3 - 1) * 1.6;
      c.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) rotate(${r.toFixed(2)}deg)`;
      const on = seen && x > -cw && x < W, vd = c.firstElementChild;
      if (on !== c._on) { c._on = on; if (!vd.src && on && c._ok) vd.src = vd.dataset.src; if (vd.src) on ? vd.play().catch(() => {}) : vd.pause(); }
    });
  }
  function tick(t) {
    if (!seen) return;
    const dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
    const push = Math.min(260, Math.abs(scrollY - sy) * 9); sy = scrollY;   // прокрутка чуть подгоняет ленту
    const aim = hold ? 0 : 36 + push;
    v += (aim - v) * (1 - Math.exp(-dt * (v > 300 ? 2.6 : 4)));
    off += v * dt; draw(); requestAnimationFrame(tick);
  }
  addEventListener('resize', size);
  size();
  const wake = () => { cards.forEach(c => { c._ok = !saver && !calm; c._on = undefined; }); draw(); };
  document.readyState === 'complete' ? wake() : addEventListener('load', wake);
  if (!calm) {
    requestAnimationFrame(t => { last = t; tick(t); });
    new IntersectionObserver(([e]) => { const was = seen; seen = e.isIntersecting; if (seen && !was) requestAnimationFrame(t => { last = t; tick(t); }); if (!seen) draw(); }).observe(fly);
  }
  if (mouse) { fly.addEventListener('pointerover', e => hold = !!e.target.closest('.fc')); fly.addEventListener('pointerleave', () => hold = 0); }
  cards.forEach(c => c.addEventListener('click', () => openVideo(c.dataset.video, c.dataset.title)));
}
// Плашки на нитях: спускаются по одной, потом почти неподвижны
const hang = $('.hang');
if (hang) {
  const hts = $$('.htag', hang);
  hts.forEach((t, i) => {
    t.style.transitionDelay = (i * 0.32) + 's';
    t.addEventListener('transitionend', () => t.classList.add('settled'), { once: true });
  });
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { hang.classList.add('in'); o.disconnect(); } }, { threshold: .35 }).observe(hang);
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
if (mouse) addEventListener('pointermove', e => { cur.style.left = e.clientX + 'px'; cur.style.top = e.clientY + 'px'; }, { passive: true });

// Окно с видео
const modal = $('.modal'), mv = $('.modal video');
function openVideo(src, title) {
  $('.modal-title').textContent = title || '';
  mv.src = src; modal.hidden = false; mv.play().catch(() => {});
  quiet('modal');
}
function closeVideo() { mv.pause(); mv.removeAttribute('src'); mv.load(); modal.hidden = true; }
$$('.work, .rv-vid').forEach(b => b.addEventListener('click', () => openVideo(b.dataset.video, b.dataset.title)));
$('.modal-close').addEventListener('click', closeVideo);
modal.addEventListener('click', e => { if (e.target === modal) closeVideo(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) closeVideo(); });

// Шоурил 16:9
const cine = $('.cine'), cv = $('.cine video');
$('.cine-play').addEventListener('click', () => {
  if (!cv.src) cv.src = (innerWidth < 900 || navigator.connection?.saveData) ? cv.dataset.srcM : cv.dataset.src;
  cv.controls = true; cv.muted = false; cine.classList.add('playing'); cv.play();
  quiet('cine');
});
new IntersectionObserver(([e]) => { if (!e.isIntersecting && !cv.paused) cv.pause(); }, { threshold: .2 }).observe(cine);

// Отзывы: таймлайн из роликов клиентов. Ползунок идёт за видео, его можно тянуть
const rvBox = $('.rv');
if (rvBox) {
  const ones = $$('.rv-one', rvBox), clips = $$('.rv-clip', rvBox), tl = $('.rv-tl', rvBox), head = $('.rv-head', rvBox), lab = $('i', head);
  const vids = ones.map(o => $('video', o)), durs = ones.map(o => +o.dataset.dur);
  const EASE = 'cubic-bezier(.7,0,.15,1)';
  let k = 0, seen = false, drag = false, want = null, anims = [], litT;
  const load = i => { const v = vids[i]; if (v && !v.src) { v.preload = 'auto'; v.src = v.dataset.src; } };
  const play = () => { if (seen && !drag && !calm) vids[k].play().catch(() => {}); };
  const place = () => {
    const c = clips[k], t = want ?? vids[k].currentTime;
    head.style.transform = `translateX(${(c.offsetLeft + Math.min(1, t / durs[k]) * c.offsetWidth).toFixed(1)}px)`;
    lab.textContent = Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  };
  function go(n, t = 0) {
    load(n); load(n + 1);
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
        [...b.querySelectorAll('.rv-vid,blockquote,.rv-own,.rv-say,.rv-who')].forEach((el, i) =>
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
    place();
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
  (function loop() { if (seen && !vids[k].paused) place(); requestAnimationFrame(loop); })();
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { load(0); o.disconnect(); } }, { rootMargin: '700px' }).observe(rvBox);
  let first = true;
  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (seen) { if (first) { first = false; ones[k].classList.add('lit'); } play(); } else vids[k].pause();
  }, { threshold: .35 }).observe($('.rv-stage'));
}

// Соберите ролик: дорожки включаются по одной, ролик меняется на глазах
const bd = $('.bd');
if (bd) {
  const D = 8, B = .5;                                   // 8 секунд, 120 ударов в минуту
  const SH = [[0, 3, 1.02, 1.1, 0, 0], [3, 5, 1.06, 1.12, 0, 0], [5, 8, 1.04, 1.14, 1, 1], [8, 11, 1.12, 1.04, 0, 1], [11, 12, 1.42, 1.46, 0, -4], [12, 13, 1.4, 1.46, 3, 4], [13, 16, 1.03, 1.1, 0, 0]];
  const rows = $$('.bd-row', bd), on = {}, view = $('.bd-view', bd), pic = $('.bd-pic', bd), imgs = $$('.bd-img', bd), subs = $$('.bd-sub', bd), gs = $$('.g', bd);
  const bh = $('.bd-head', bd), lane = $('.bd-lane', bd), msg = $('.bd-msg', bd), send = $('.bd-send', bd), price = $('.bd-price b', bd), state = $('.bd-state b', bd);
  const names = { cut: 'монтаж', color: 'цвет', sub: 'субтитры', gr: 'графика', mus: 'музыка' };
  let fmt = 'Нужен рилс', T = 0, last = 0, seen = false, shot = -1, touched = false, ctx, buf, src, gain, t0 = 0, ct = 0;
  subs.forEach(s => s._w = $$('span', s));

  function text() {
    const l = rows.filter(r => on[r.dataset.k]).map(r => names[r.dataset.k]);
    const list = l.length > 1 ? l.slice(0, -1).join(', ') + ' и ' + l.at(-1) : l[0];
    const m = `Здравствуйте, Арсений! ${fmt}${list ? ': ' + list : ''}. Сколько будет стоить и когда сможете сделать?`;
    msg.textContent = m; send.href = 'https://t.me/semechka1106?text=' + encodeURIComponent(m);
    state.textContent = !l.length ? 'исходник' : l.length === rows.length ? 'готовый ролик' : 'в монтаже';
    bd.classList.toggle('full', l.length === rows.length);
  }
  function set(r, v) {
    const k = r.dataset.k; on[k] = v; r.setAttribute('aria-checked', v); r.classList.remove('hint');
    bd.classList.toggle('has-' + k, v);
    if (k === 'cut') shot = -1;
    if (k === 'mus') v ? musicPlay() : musicStop();
    text(); paint();
  }
  rows.forEach(r => r.addEventListener('click', () => { touched = true; set(r, !on[r.dataset.k]); }));
  const fb = $$('.bd-fmt button', bd);
  const pick = b => { fb.forEach(x => { x.setAttribute('aria-checked', x === b); x.tabIndex = x === b ? 0 : -1; }); fmt = b.dataset.f; price.textContent = b.dataset.p; text(); };
  fb.forEach((b, i) => {
    b.tabIndex = i ? -1 : 0;
    b.addEventListener('click', () => pick(b));
    b.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); const n = fb[(i + d + fb.length) % fb.length]; n.focus(); pick(n); } });
  });

  async function musicPlay() {
    quiet('build');
    try {
      ctx ??= new (window.AudioContext || window.webkitAudioContext)(); ctx.resume();
      buf ??= await ctx.decodeAudioData(await (await fetch('media/sb/bit.mp3')).arrayBuffer());
      if (!on.mus || !seen || src) return;
      src = ctx.createBufferSource(); src.buffer = buf; src.loop = true; src.loopStart = .07; src.loopEnd = .07 + D;
      gain = ctx.createGain(); gain.gain.setValueAtTime(0, ctx.currentTime); gain.gain.linearRampToValueAtTime(.5, ctx.currentTime + .5);
      src.connect(gain).connect(ctx.destination); t0 = ctx.currentTime - T; src.start(0, .07 + T);
    } catch {}
  }
  musicStop = () => { if (!src) return; const s = src; src = null; gain.gain.cancelScheduledValues(ctx.currentTime); gain.gain.setTargetAtTime(0, ctx.currentTime, .08); s.stop(ctx.currentTime + .4); };

  function paint() {
    const b = T / B;
    let i = on.cut ? SH.findIndex(s => b < s[1]) : 0; if (i < 0) i = SH.length - 1;
    if (i !== shot) { shot = i; imgs.forEach((im, n) => im.style.visibility = n === i ? 'visible' : 'hidden'); }
    const [a, z, s0, s1, x, y] = SH[i], p = on.cut ? (b - a) / (z - a) : 0;
    const hit = on.mus && on.cut && !calm ? .018 * Math.exp(-(b % 1) * 5) : 0;
    const sc = on.cut ? s0 + (s1 - s0) * (1 - (1 - p) ** 1.6) + hit : 1.03;
    const dx = on.cut ? x * p : Math.sin(T * Math.PI / 4) * .5, dy = on.cut ? y * p : Math.cos(T * Math.PI / 2) * .35;   // без монтажа камера чуть дрожит в руке
    pic.style.transform = `translate(${dx}%,${dy}%) scale(${sc})`;
    subs.forEach(s => { const o = b >= +s.dataset.a && b < +s.dataset.b; if (o !== s._o) { s._o = o; s.classList.toggle('on', o); }
      if (o) { const n = s._w.length, span = (s.dataset.b - s.dataset.a) * .6; s._w.forEach((w, q) => w.classList.toggle('on', b - s.dataset.a >= span * q / n)); } });
    gs.forEach(g => { const o = b >= +g.dataset.a && b < +g.dataset.b; if (o !== g._o) { g._o = o; g.classList.toggle('on', o); } });
    bh.style.transform = `translateX(${(T / D * lane.offsetWidth).toFixed(1)}px)`;
  }
  function run(t) {
    if (!seen) return;
    const dt = Math.min(.1, (t - last) / 1000 || 0); last = t;
    if (src && ctx.currentTime !== ct) T = (((ct = ctx.currentTime) - t0) % D + D) % D;      // ведёт музыка
    else { T = (T + dt) % D; if (src) t0 -= dt; }                                        // звук ещё не пошёл: ведут часы
    paint(); requestAnimationFrame(run);
  }
  text(); T = calm ? 4.5 : 0; paint();
  let first = true;
  new IntersectionObserver(([e]) => {
    const was = seen; seen = e.isIntersecting;
    if (!seen) { musicStop(); return; }
    if (on.mus) musicPlay();
    if (!calm && !was) requestAnimationFrame(t => { last = t; run(t); });
    if (first) { first = false; setTimeout(() => { if (!touched) { set(rows[0], true); rows[1].classList.add('hint'); } }, calm ? 0 : 1700); }  // первую дорожку включаю сам, дальше человек
  }, { threshold: .3 }).observe(bd);
  document.addEventListener('visibilitychange', () => { if (document.hidden) musicStop(); else if (on.mus && seen) musicPlay(); });
}
