/* =========================================================
   TRIBUZZ — Buzz button
   Tap the Buzz button in the hero and a burst of ad icons
   (likes, views, megaphones, reels, "AD" tags…) flies out of it.
   ========================================================= */
(() => {
  const btn = document.getElementById('buzzBtn');
  if (!btn) return;

  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const P = 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
  const svg = d => `<svg viewBox="0 0 24 24" ${P} aria-hidden="true">${d}</svg>`;

  const ICONS = [
    // megaphone
    svg('<path d="M3 10v4a1 1 0 0 0 1 1h3l6 4V5L7 9H4a1 1 0 0 0-1 1z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19 6a8.5 8.5 0 0 1 0 12"/>'),
    // heart / like
    svg('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="currentColor"/>'),
    // thumbs up
    svg('<path d="M7 11v9H4v-9z"/><path d="M7 11l4-7a2 2 0 0 1 2 2v4h5.5a2 2 0 0 1 2 2.3l-1.2 6A2 2 0 0 1 17.3 20H7"/>'),
    // play / reel
    svg('<rect x="3" y="5" width="18" height="14" rx="4"/><path d="M10 9l5 3-5 3z" fill="currentColor"/>'),
    // camera (stories)
    svg('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".6" fill="currentColor"/>'),
    // chart going up
    svg('<path d="M3 20h18"/><path d="M5 16l5-5 3 3 6-7"/><path d="M15 7h4v4"/>'),
    // target
    svg('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1" fill="currentColor"/>'),
    // comment bubble
    svg('<path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8"/>'),
    // bell / notification
    svg('<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>'),
    // eye / views
    svg('<path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
    // share
    svg('<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/>'),
    // shopping bag
    svg('<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>'),
    // hashtag
    svg('<path d="M9 3L7 21M17 3l-2 18M4 9h17M3 15h17"/>'),
    // sparkle
    svg('<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="currentColor"/>')
  ];
  const TAGS = ['AD', '+10K', 'Viral', 'Sale', '#Buzz', '♥ 2.4K', 'Sponsored'];
  const TONES = ['bl', 'li', 'wh', 'ch', 'bl', 'li'];
  const pick = a => a[Math.random() * a.length | 0];

  let layer, parts = [], raf = 0, last = 0;

  function spawn(x, y, n) {
    if (!layer) { layer = document.createElement('div'); layer.className = 'bzl'; layer.setAttribute('aria-hidden', 'true'); document.body.appendChild(layer); }
    const scale = Math.min(1, innerWidth / 900) * 0.35 + 0.65;
    for (let i = 0; i < n; i++) {
      const el = document.createElement('span');
      const tag = Math.random() < 0.22;
      el.className = `bzi bzi--${pick(TONES)}${tag ? ' bzi--tag' : ''}`;
      if (tag) el.textContent = pick(TAGS); else el.innerHTML = pick(ICONS);
      layer.appendChild(el);
      // fan out mostly upwards
      const a = (-90 + (Math.random() * 150 - 75)) * Math.PI / 180;
      const v = (0.55 + Math.random() * 0.55) * scale;          // px per ms
      parts.push({
        el, x, y, tag,
        vx: Math.cos(a) * v, vy: Math.sin(a) * v,
        r: Math.random() * 40 - 20, vr: (Math.random() - 0.5) * 0.5,
        t: 0, life: 1400 + Math.random() * 700,
        s: 0.7 + Math.random() * 0.5
      });
    }
    // keep it light: drop the oldest when spammed
    while (parts.length > 90) parts.shift().el.remove();
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }

  function tick(now) {
    const dt = Math.min(40, now - last); last = now;
    const g = RM ? 0 : 0.0016;                                 // gravity, px per ms²
    parts = parts.filter(p => {
      p.t += dt;
      if (p.t >= p.life) { p.el.remove(); return false; }
      if (!RM) {
        p.vy += g * dt; p.vx *= 0.995;
        p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
      }
      const k = p.t / p.life;
      const pop = Math.min(1, p.t / 180);                      // quick pop-in
      const sc = p.s * (0.4 + 0.6 * (1 - Math.pow(1 - pop, 3))) * (pop < 1 ? 1 + 0.25 * Math.sin(pop * Math.PI) : 1);
      const op = k > 0.7 ? 1 - (k - 0.7) / 0.3 : 1;
      p.el.style.transform = `translate(${p.x}px,${p.y}px)${p.tag ? ' translate(-50%,-50%)' : ''} rotate(${RM ? 0 : p.r}deg) scale(${sc})`;
      p.el.style.opacity = op;
      return true;
    });
    raf = parts.length ? requestAnimationFrame(tick) : 0;
  }

  btn.addEventListener('click', e => {
    const b = btn.getBoundingClientRect();
    // burst from where it was tapped (keyboard: from the centre)
    const x = e.clientX || b.left + b.width / 2;
    const y = e.clientY || b.top + b.height / 2;
    if (RM) {
      // no flying: icons appear in a ring and fade
      layer || spawn(x, y, 0);
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * Math.PI * 2, r = 90;
        spawn(x + Math.cos(a) * r, y + Math.sin(a) * r, 1);
      }
    } else {
      spawn(x, y, 22);
    }
    btn.classList.remove('go'); void btn.offsetWidth; btn.classList.add('go');
    navigator.vibrate?.(30);
  });
  btn.addEventListener('animationend', () => btn.classList.remove('go'));
})();
