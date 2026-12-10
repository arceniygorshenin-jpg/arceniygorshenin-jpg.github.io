// Шапка при прокрутке
const bar = document.querySelector('.top');
addEventListener('scroll', () => bar.classList.toggle('scrolled', scrollY > 20), { passive: true });

// Появление блоков
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('.reveal').forEach((el, i) => {
  if (el.closest('.hero')) { el.style.animationDelay = i * 90 + 'ms'; return; }
  io.observe(el);
});
// Карточки в сетке появляются по очереди
document.querySelectorAll('.works, .services, .steps').forEach((grid) => {
  [...grid.children].forEach((c, i) => (c.style.transitionDelay = (i % 3) * 110 + 'ms'));
});

// Шоурил на первом экране: таймкод и красная линия идут за видео
const phone = document.querySelector('.phone');
const reel = phone.querySelector('video');
const tc = phone.querySelector('.live-tc');
const head = document.querySelector('.playhead');
const pad = (n) => String(Math.floor(n)).padStart(2, '0');
function tick() {
  const t = reel.currentTime || 0;
  tc.textContent = `00:${pad(t / 60)}:${pad(t % 60)}`;
  if (reel.duration) head.style.left = (t / reel.duration) * 100 + '%';
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

// Нажали на шоурил: включить/выключить звук
phone.addEventListener('click', () => {
  if (reel.muted) { reel.muted = false; reel.currentTime = 0; reel.play(); phone.classList.add('unmuted'); phone.querySelector('.sound span').textContent = 'выключить звук'; }
  else { reel.muted = true; phone.classList.remove('unmuted'); phone.querySelector('.sound span').textContent = 'со звуком'; }
});

// Окно с видео для работ
const modal = document.querySelector('.modal');
const mVideo = modal.querySelector('video');
const mTitle = modal.querySelector('.modal-title');
function openVideo(src, title) {
  reel.muted = true; phone.classList.remove('unmuted');
  mTitle.textContent = title;
  mVideo.src = src;
  modal.hidden = false;
  document.body.style.overflow = 'hidden';
  mVideo.play().catch(() => {});
}
function closeVideo() {
  mVideo.pause(); mVideo.removeAttribute('src'); mVideo.load();
  modal.hidden = true;
  document.body.style.overflow = '';
}
document.querySelectorAll('.work, .review-video').forEach((w) => w.addEventListener('click', () => openVideo(w.dataset.video, w.dataset.title)));
modal.addEventListener('click', (e) => { if (e.target === modal || e.target.closest('.modal-close')) closeVideo(); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.hidden) closeVideo(); });

// Шоурил 2026 (16:9): по нажатию играет прямо на странице со звуком
const cine = document.querySelector('.cine');
if (cine) {
  const cv = cine.querySelector('video');
  cine.querySelector('.cine-play').addEventListener('click', () => {
    reel.muted = true; phone.classList.remove('unmuted');
    cine.classList.add('playing');
    if (!cv.src) cv.src = (innerWidth < 900 || (navigator.connection && navigator.connection.saveData)) ? cv.dataset.srcM : cv.dataset.src;
    cv.controls = true;
    cv.play().catch(() => {});
  });
  // ушли с экрана — пауза
  new IntersectionObserver(([e]) => { if (!e.isIntersecting && !cv.paused) cv.pause(); }, { threshold: 0.2 }).observe(cine);
}

// Кнопка «Написать» внизу экрана на телефоне: после первого экрана, прячется у контактов
const sticky = document.querySelector('.sticky-cta');
const heroEl = document.querySelector('.hero');
const contactEl = document.querySelector('.contact');
let heroOut = false, contactIn = false;
const upd = () => sticky.classList.toggle('show', heroOut && !contactIn);
new IntersectionObserver(([e]) => { heroOut = !e.isIntersecting; upd(); }).observe(heroEl);
new IntersectionObserver(([e]) => { contactIn = e.isIntersecting; upd(); }).observe(contactEl);

// ===== Семечко: прокрутка, вылет к разделам, приземление внизу =====
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const logoSeed = document.querySelector('.wm-seed');
  const bar = document.querySelector('.progress');
  // 1. Семечко в шапке крутится, полоска показывает, сколько пролистано
  let ticking = false;
  const onScroll = () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - innerHeight;
      const p = max > 0 ? scrollY / max : 0;
      bar.style.transform = `scaleX(${p})`;
      if (!reduce) logoSeed.style.transform = `skewX(9deg) translateY(.04em) rotate(${p * 720}deg)`;
      ticking = false;
    });
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  if (reduce) { document.querySelector('.brand-seed').classList.add('land'); return; }

  // 2. Вылет семечек: из точки A к точке B по дуге
  function fly(from, to, n = 6, spread = 1) {
    const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
    const ax = a.left + a.width / 2, ay = a.top + a.height / 2;
    const bx = b.left + Math.min(b.width, 60) / 2, by = b.top + b.height / 2;
    for (let i = 0; i < n; i++) {
      const el = document.createElement('div');
      el.className = 'flyseed';
      el.innerHTML = '<svg><use href="#seed"/></svg>';
      const s = 10 + Math.random() * 10; el.style.width = el.style.height = s + 'px';
      document.body.appendChild(el);
      const dx = bx - ax + (Math.random() - .5) * 120 * spread, dy = by - ay + (Math.random() - .5) * 40 * spread;
      const mx = dx * (.35 + Math.random() * .3) + (Math.random() - .5) * 140 * spread;
      const my = Math.min(dy, 0) * .4 - 60 - Math.random() * 90;
      const r = (Math.random() < .5 ? -1 : 1) * (240 + Math.random() * 360);
      el.animate([
        { transform: `translate(${ax - s / 2}px,${ay - s / 2}px) rotate(0) scale(.3)`, opacity: 0 },
        { transform: `translate(${ax - s / 2}px,${ay - s / 2}px) rotate(0) scale(1)`, opacity: 1, offset: .08 },
        { transform: `translate(${ax + mx - s / 2}px,${ay + my - s / 2}px) rotate(${r * .5}deg) scale(1)`, opacity: 1, offset: .5 },
        { transform: `translate(${ax + dx - s / 2}px,${ay + dy - s / 2}px) rotate(${r}deg) scale(.5)`, opacity: 0 }
      ], { duration: 1000 + Math.random() * 500, delay: i * 55, easing: 'cubic-bezier(.25,.6,.3,1)', fill: 'both' })
        .onfinish = () => el.remove();
    }
  }

  // при прокрутке вниз к новому разделу из семечка в шапке вылетают семечки к его подписи
  let lastY = scrollY, ready = false;
  setTimeout(() => (ready = true), 1200);
  const seen = new WeakSet();
  const io2 = new IntersectionObserver((es) => {
    es.forEach((e) => {
      if (!e.isIntersecting || seen.has(e.target)) return;
      seen.add(e.target);
      if (ready && scrollY > lastY - 5) fly(logoSeed, e.target, 6);
    });
    lastY = scrollY;
  }, { threshold: 1, rootMargin: '0px 0px -25% 0px' });
  document.querySelectorAll('.block-head .tc, .mama .tc, .contact .tc').forEach((t) => io2.observe(t));
  addEventListener('scroll', () => { if (Math.abs(scrollY - lastY) > 400) lastY = scrollY; }, { passive: true });

  // 3. Большой знак внизу: семечко падает и приземляется, по нажатию — салют из семечек
  const bigSeed = document.querySelector('.brand-seed');
  new IntersectionObserver(([e], o) => {
    if (e.isIntersecting) { bigSeed.classList.add('land'); o.disconnect(); }
  }, { threshold: .6 }).observe(document.querySelector('.brand-wm'));
  bigSeed.addEventListener('click', () => {
    const r = bigSeed.getBoundingClientRect();
    for (let i = 0; i < 10; i++) {
      const t = document.createElement('span');
      const ang = -Math.PI / 2 + (Math.random() - .5) * 2.4, dist = 120 + Math.random() * 160;
      t.style.cssText = `position:fixed;left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;width:1px;height:1px`;
      document.body.appendChild(t);
      t.getBoundingClientRect = () => ({ left: r.left + r.width / 2 + Math.cos(ang) * dist, top: r.top + r.height / 2 + Math.sin(ang) * dist, width: 1, height: 1 });
      fly(bigSeed, t, 1, .3);
      setTimeout(() => t.remove(), 1800);
    }
  });
})();
