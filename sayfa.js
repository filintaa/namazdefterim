const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

// Hilale basılı tutunca sticker'lar toplanır, ayet belirir (uygulamadaki gibi 1,1 sn dolar, 0,4 sn boşalır).
{
  const hero = $('hero'), moon = $('moon');
  let p = 0, held = false, done = false, last = 0, taps = 0, running = false;
  const show = () => hero.style.setProperty('--p', calm ? 0 : 1 - (1 - p) ** 2);
  const finish = () => {
    done = true; p = 1; show();
    $('moonHint').hidden = true; $('ayah').hidden = false;
    moon.removeAttribute('aria-describedby');
    navigator.vibrate?.(20);
  };
  const step = t => {
    const dt = (t - last) / 1000; last = t;
    p = Math.max(0, Math.min(1, p + (held ? dt / 1.1 : -dt / 0.4)));
    if (p === 1) finish(); else show();
    running = !done && (held || p > 0);
    if (running) requestAnimationFrame(step);
  };
  const start = () => { if (!running) { running = true; last = performance.now(); requestAnimationFrame(step); } };
  moon.addEventListener('pointerdown', e => { if (!done && e.button === 0) { held = true; moon.setPointerCapture(e.pointerId); start(); } });
  for (const n of ['pointerup', 'pointercancel']) moon.addEventListener(n, () => { held = false; });
  moon.addEventListener('contextmenu', e => e.preventDefault());
  // Klavye ve ekran okuyucu tek dokunuşla, kısa dokunan üçüncüde tamamlar.
  moon.addEventListener('click', e => { if (!done && (e.detail === 0 || ++taps >= 3)) finish(); });
}

// 28 günlük halka: 6 özel gün, 1 dönüş günü, kalanı namaz günleri.
{
  const ring = $('ring');
  ring.innerHTML = Array.from({ length: 28 }, (_, i) => {
    const c = i >= 20 && i <= 25 ? '#ff8fc0' : i === 26 ? '#ffd43a' : '#0b8398';
    return `<rect x="-10" y="-142" width="20" height="42" rx="10" fill="${c}" style="--i:${i}" transform="rotate(${i * 360 / 28})"/>`;
  }).join('');
  new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { ring.classList.add('full'); o.disconnect(); } }, { threshold: .4 }).observe(ring);
}

// Defter: sticker'a dokun, yuvasına yapışsın.
{
  const times = [['sabah', 'Sabah', 19, 24, -5], ['ogle', 'Öğle', 50, 25, 3], ['ikindi', 'İkindi', 81, 27, 6], ['aksam', 'Akşam', 33, 72, 4], ['yatsi', 'Yatsı', 67, 72, -4]];
  let left = times.length;
  // Görseller baştan yüklenir, dokununca aynı görsel taşınır; bağlantı sonradan kopsa da boş kalmaz.
  const gift = Object.assign(new Image(), { src: 'sticker/nar.svg', alt: "Nar sticker'ı", className: 'gift' });
  for (const [id, name, x, y, r] of times) {
    const slot = document.createElement('div');
    slot.className = 'slot'; slot.style.cssText = `left:${x}%;top:${y}%;--r:${r}deg`; slot.textContent = name;
    $('board').append(slot);
    const b = document.createElement('button');
    b.type = 'button'; b.innerHTML = `<img src="sticker/${id}.svg" alt=""><span class="name">${name}</span>`;
    b.onclick = () => {
      slot.classList.add('on');
      const img = b.querySelector('img');
      slot.innerHTML = `<span class="name">${name}</span><i class="tick"><svg viewBox="0 0 14 12" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 6.5 5.4 10 12 2"/></svg></i>`;
      slot.prepend(img);
      b.classList.add('used'); navigator.vibrate?.(12);
      $('say').textContent = 'Çok yakıştı';
      if (--left === 0) { $('say').textContent = 'Bu senin!'; $('tray').replaceChildren(gift); }
    };
    $('tray').append(b);
  }
}
