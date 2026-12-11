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
    sticky.classList.toggle('show', heroEnd && !atContact);
  }
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
onScroll();

// Первый экран: таймкод, звук, плавающие подписи (параллакс за мышью)
const hv = $('.hero-visual'), hvid = $('.phone video'), tc = $('.live-tc');
setInterval(() => {
  if (!hvid.duration) return;
  const t = Math.floor(hvid.currentTime);
  tc.textContent = String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
}, 250);
$('.sound').addEventListener('click', () => {
  hvid.muted = !hvid.muted;
  if (!hvid.muted) { hvid.currentTime = 0; hvid.play(); }
  hv.classList.toggle('unmuted', !hvid.muted);
  $('.sound span').textContent = hvid.muted ? 'со звуком' : 'без звука';
});
// Плашки на лесках: маятники, раскачиваются от прокрутки и мыши
const tags = $$('.tag').map((el, i) => ({ el, a: 0, w: 0, k: 0.012 + i * 0.002, ph: i * 1.7 }));
if (tags.length && !calm) {
  let lastY = scrollY, kick = 0;
  addEventListener('scroll', () => { kick += (scrollY - lastY); lastY = scrollY; }, { passive: true });
  tags.forEach(t => t.el.addEventListener('pointerenter', e => { t.w += (e.movementX || 1) > 0 ? 1.6 : -1.6; }));
  let prev = performance.now();
  (function swing(now) {
    const dt = Math.min(2, (now - prev) / 16.7); prev = now;
    const push = Math.max(-40, Math.min(40, kick)); kick = 0;
    tags.forEach((t, i) => {
      t.w += (-push * (i % 2 ? .09 : .07)) * dt;
      t.w += -t.a * t.k * 8 * dt;
      t.w *= Math.pow(.955, dt);
      t.a += t.w * dt * .5;
      t.a = Math.max(-22, Math.min(22, t.a));
      const idle = Math.sin(now / 1400 + t.ph) * .9;
      t.el.style.transform = 'rotate(' + (t.a + idle).toFixed(2) + 'deg)';
    });
    requestAnimationFrame(swing);
  })(prev);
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
  hvid.muted = true; hv.classList.remove('unmuted');
}
function closeVideo() { mv.pause(); mv.removeAttribute('src'); mv.load(); modal.hidden = true; }
$$('.work, .review-video').forEach(b => b.addEventListener('click', () => openVideo(b.dataset.video, b.dataset.title)));
$('.modal-close').addEventListener('click', closeVideo);
modal.addEventListener('click', e => { if (e.target === modal) closeVideo(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) closeVideo(); });

// Шоурил 16:9
const cine = $('.cine'), cv = $('.cine video');
$('.cine-play').addEventListener('click', () => {
  if (!cv.src) cv.src = (innerWidth < 900 || navigator.connection?.saveData) ? cv.dataset.srcM : cv.dataset.src;
  cv.controls = true; cv.muted = false; cine.classList.add('playing'); cv.play();
  hvid.muted = true; hv.classList.remove('unmuted');
});
new IntersectionObserver(([e]) => { if (!e.isIntersecting && !cv.paused) cv.pause(); }, { threshold: .2 }).observe(cine);

// Знак внизу: семечко приземляется
const bseed = $('.brand-seed');
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { bseed.classList.add('land'); o.disconnect(); } }, { threshold: .5 }).observe($('.brand-wm'));
