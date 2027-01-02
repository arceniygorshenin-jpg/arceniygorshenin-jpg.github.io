// сцена из ролика: «вырежи всё лишнее» → силуэт → пустое кресло → «меня верни!»
(() => {
  const k = document.getElementById('kadr'), b = document.getElementById('knopka'), o = document.getElementById('ona');
  const zhdi = ms => new Promise(r => setTimeout(r, ms));
  const skazhi = s => { o.classList.remove('est'); o.textContent = s; void o.offsetWidth; if (s) o.classList.add('est'); };
  let tut = true, idet = false;
  b.hidden = false;
  b.addEventListener('click', async () => {
    if (idet) return; idet = true; b.setAttribute('aria-disabled', 'true');
    if (tut) {
      b.textContent = '…'; skazhi('С удовольствием!'); await zhdi(650);
      k.dataset.s = 'shah'; await zhdi(520);
      k.dataset.s = 'net'; await zhdi(900);
      skazhi('Стало гораздо лучше.'); b.textContent = 'Меня верни!';
    } else {
      b.textContent = '…'; skazhi('Ну ладно.'); await zhdi(450);
      k.dataset.s = 'idet'; await zhdi(760);
      k.dataset.s = 'tut'; b.textContent = 'Вырежи всё лишнее'; await zhdi(900); skazhi('');
    }
    tut = !tut; idet = false; b.removeAttribute('aria-disabled');
  });

  // «Скопировать» под каждым запросом
  const kopiya = async s => {
    try { await navigator.clipboard.writeText(s); return true; } catch {}
    const t = document.createElement('textarea'); t.value = s; t.readOnly = true; t.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px';
    document.body.append(t); t.select(); t.setSelectionRange(0, s.length); let da = false; try { da = document.execCommand('copy'); } catch {} t.remove(); return da;
  };
  for (const z of document.querySelectorAll('.zapros')) {
    const q = document.createElement('button'); q.type = 'button'; q.className = 'kop'; q.textContent = 'Скопировать запрос'; q.setAttribute('aria-live', 'polite'); z.append(q); let x;
    q.addEventListener('click', async () => {
      const p = z.querySelector('p'), da = await kopiya(p.textContent.trim());
      if (!da) getSelection().selectAllChildren(p);
      q.textContent = da ? 'Скопировано' : 'Текст выделен, скопируй его'; q.classList.add('da');
      clearTimeout(x); x = setTimeout(() => { q.textContent = 'Скопировать запрос'; q.classList.remove('da'); }, 2200);
    });
  }
})();
