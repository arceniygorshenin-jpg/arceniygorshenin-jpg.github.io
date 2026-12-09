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
document.querySelectorAll('.work').forEach((w) => w.addEventListener('click', () => openVideo(w.dataset.video, w.dataset.title)));
modal.addEventListener('click', (e) => { if (e.target === modal || e.target.closest('.modal-close')) closeVideo(); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.hidden) closeVideo(); });
