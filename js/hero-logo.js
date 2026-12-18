/* =========================================================
   TRIBUZZ — Hero logo
   The logo builds itself from outlines and construction lines,
   then lives in the hero: letters and the shapes around them
   push away from the cursor and spring back.
   It sits in the widest empty gap beside the headline, so it
   never covers the hero text.
   ========================================================= */
(() => {
  const hero = document.querySelector('.hero');
  const host = document.getElementById('hlogo');
  const symbol = document.getElementById('logo');
  if (!hero || !host || !symbol) return;

  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  const VB = { x: 350, y: 388, w: 1220, h: 214 };            // logo viewBox
  const COLORS = ['#FFFFFF', '#0069FE', '#C5FB07'];          // word, first Z, second Z
  const mk = (tag, attrs, parent) => {
    const el = document.createElementNS(NS, tag);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  };
  const clamp = v => Math.max(0, Math.min(1, v));
  const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const easeOut = x => 1 - Math.pow(1 - x, 3);
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  /* ---------- Scene ---------- */
  const svg = mk('svg', { 'aria-hidden': 'true', focusable: 'false' }, host);
  const defs = mk('defs', {}, svg);
  const grad = mk('radialGradient', { id: 'hlogoGlow' }, defs);
  mk('stop', { offset: '0', 'stop-color': '#0069FE', 'stop-opacity': '.28' }, grad);
  mk('stop', { offset: '1', 'stop-color': '#0069FE', 'stop-opacity': '0' }, grad);
  const glow = mk('ellipse', { fill: 'url(#hlogoGlow)' }, svg);
  const shapesG = mk('g', {}, svg);
  const guidesG = mk('g', {}, svg);
  const logoG = mk('g', {}, svg);
  const inner = mk('g', { transform: `translate(${-VB.x},${-VB.y})` }, logoG);

  // Letters come from the page's own logo symbol, so the two always match.
  const parts = [];
  [...symbol.querySelectorAll(':scope > g')].forEach((grp, gi) => {
    grp.querySelectorAll('path').forEach(src => parts.push({ d: src.getAttribute('d'), color: COLORS[gi] || COLORS[0] }));
  });
  // Build order: left to right
  parts.forEach(p => {
    p.g = mk('g', {}, inner);
    p.fill = mk('path', { d: p.d, fill: p.color }, p.g);
    p.line = mk('path', { d: p.d, fill: 'none', stroke: p.color, 'stroke-linejoin': 'round' }, p.g);
    const bb = p.fill.getBBox();
    p.cx = bb.x + bb.width / 2; p.cy = bb.y + bb.height / 2;
    p.len = p.line.getTotalLength();
    p.line.setAttribute('stroke-dasharray', p.len);
    const a = rnd() * Math.PI * 2;
    p.sx = Math.cos(a) * (260 + rnd() * 220);                  // scatter, in logo units
    p.sy = Math.sin(a) * (60 + rnd() * 80);
    p.sr = (rnd() - .5) * 70;
    p.ss = .55 + rnd() * .3;
    p.ox = 0; p.oy = 0; p.vx = 0; p.vy = 0;                    // cursor push, in px
  });
  parts.sort((a, b) => a.cx - b.cx).forEach((p, i) => p.delay = i * .11);

  // Construction lines (fade in while the logo builds, then leave)
  const guides = [];
  for (let i = 0; i < 6; i++) guides.push({ el: mk('line', { stroke: i % 3 ? '#FFFFFF' : '#0069FE', 'stroke-width': 1 }, guidesG), h: true, i });
  for (let i = 0; i < 9; i++) guides.push({ el: mk('line', { stroke: '#FFFFFF', 'stroke-width': 1 }, guidesG), h: false, i });

  // Floating geometric shapes around the logo
  const shapes = [];
  const SH_COLORS = ['#0069FE', '#C5FB07', '#FFFFFF'];
  for (let i = 0; i < 24; i++) {
    const sz = 7 + rnd() * 20, kind = Math.floor(rnd() * 4), c = SH_COLORS[Math.floor(rnd() * 3)];
    const s = { kind, sz, op: .16 + rnd() * .3, ph: rnd() * 6.28, sp: .25 + rnd() * .35, ax: 8 + rnd() * 22, ay: 8 + rnd() * 18,
      r0: rnd() * 360, rs: (rnd() < .5 ? -1 : 1) * (6 + rnd() * 14), u: rnd(), v: rnd(), ox: 0, oy: 0, vx: 0, vy: 0, rot: 0, vrot: 0 };
    const at = { fill: 'none', stroke: c, 'stroke-width': 1.5 };
    if (kind === 0) s.el = mk('rect', { ...at, x: -sz / 2, y: -sz / 2, width: sz, height: sz }, shapesG);
    else if (kind === 1) s.el = mk('line', { ...at, x1: -sz, x2: sz, y1: 0, y2: 0 }, shapesG);
    else if (kind === 2) s.el = mk('path', { ...at, d: `M0 ${-sz / 1.6}L${sz / 1.8} ${sz / 2.4}H${-sz / 1.8}Z` }, shapesG);
    else s.el = mk('circle', { r: sz / 4, fill: c }, shapesG);
    shapes.push(s);
  }

  /* ---------- Layout: find the empty gap beside the headline ---------- */
  let W = 0, H = 0, L = { x: 0, y: 0, w: 0, s: 0, on: false }, field = { x: 0, y: 0, w: 0, h: 0 };
  const lineRects = () => {
    const out = [];
    document.querySelectorAll('.hero h1 .l > span').forEach(span => {
      const r = document.createRange();
      r.selectNodeContents(span);
      const lr = span.parentElement.getBoundingClientRect();      // the un-animated line box
      const sr = span.getBoundingClientRect();
      const shift = sr.top - lr.top;                                // undo the slide-up intro
      [...r.getClientRects()].forEach(c => {
        if (c.width < 2) return;
        const top = c.top - shift, bottom = c.bottom - shift;
        const row = out.find(o => Math.abs(o.top - top) < 4);
        if (row) { row.left = Math.min(row.left, c.left); row.right = Math.max(row.right, c.right); }
        else out.push({ top, bottom, left: c.left, right: c.right });
      });
    });
    return out.sort((a, b) => a.top - b.top);
  };
  const layout = () => {
    const hr = hero.getBoundingClientRect();
    W = hr.width; H = hr.height;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const pad = Math.max(24, W * .04), gap = Math.max(28, W * .03);
    const rows = lineRects();
    let best = null;
    rows.forEach(r => {
      const x0 = r.right - hr.left + gap, x1 = W - pad;
      const capH = (r.bottom - r.top) * .62;                      // glyph height inside the line box
      const w = Math.min(x1 - x0, 640, capH * (VB.w / VB.h));
      if (w > 0 && (!best || w > best.w)) best = { w, x0, x1, cy: (r.top + r.bottom) / 2 - hr.top };
    });
    L.on = !!best && best.w >= 220;
    if (L.on) {
      L.w = best.w; L.s = L.w / VB.w;
      L.x = best.x0 + (best.x1 - best.x0 - L.w) / 2;
      L.y = best.cy - VB.h * L.s / 2;
      field = { x: L.x + L.w / 2, y: L.y + VB.h * L.s / 2, w: Math.min(W - pad - (L.x - L.w * .25), L.w * 1.5), h: VB.h * L.s * 3.6 };
    } else {
      // Phones: no room beside the words. Keep only the shapes, up in the top right corner.
      field = { x: W * .7, y: Math.min(H * .2, 200), w: W * .55, h: Math.min(H * .22, 200) };
    }
    logoG.style.display = guidesG.style.display = L.on ? '' : 'none';
    glow.setAttribute('cx', field.x); glow.setAttribute('cy', field.y);
    glow.setAttribute('rx', field.w * .75); glow.setAttribute('ry', field.h * .8);
    logoG.setAttribute('transform', `translate(${L.x},${L.y}) scale(${L.s})`);
    parts.forEach(p => p.line.setAttribute('stroke-width', 1.6 / (L.s || 1)));
    const gl = L.x - 40, gr = L.x + L.w + 40, gh = VB.h * L.s;
    guides.forEach(g => {
      if (g.h) { const y = L.y + gh * (-.15 + g.i * .26); g.el.setAttribute('x1', gl); g.el.setAttribute('x2', gr); g.el.setAttribute('y1', y); g.el.setAttribute('y2', y); }
      else { const x = L.x + g.i * L.w / 8; g.el.setAttribute('x1', x); g.el.setAttribute('x2', x); g.el.setAttribute('y1', L.y - gh * .45); g.el.setAttribute('y2', L.y + gh * 1.45); }
    });
    shapes.forEach(s => {
      s.hx = field.x + (s.u - .5) * field.w * 1.9;
      s.hy = field.y + (s.v - .5) * field.h * 1.9;
    });
  };

  /* ---------- Cursor ---------- */
  const mouse = { x: -1e4, y: -1e4, on: false };
  hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.on = true;
  }, { passive: true });
  hero.addEventListener('pointerleave', () => { mouse.on = false; });

  const push = (o, px, py, radius, strength, dt) => {
    if (!mouse.on) return;
    const dx = px - mouse.x, dy = py - mouse.y, d = Math.hypot(dx, dy);
    if (d >= radius || d < .01) return;
    const f = Math.pow(1 - d / radius, 2) * strength;
    o.vx += dx / d * f * dt; o.vy += dy / d * f * dt;
  };
  const spring = (o, k, damp, dt) => {
    o.vx += (-k * o.ox - damp * o.vx) * dt;
    o.vy += (-k * o.oy - damp * o.vy) * dt;
    o.ox += o.vx * dt; o.oy += o.vy * dt;
  };

  /* ---------- Frame ---------- */
  let t0 = null, last = 0, t = 0;
  const BUILD = 5.4;                                              // seconds until fully built
  const draw = (time, dt) => {
    t = time;
    const R = Math.max(110, L.w * .3);
    // letters
    if (L.on) parts.forEach(p => {
      const k = RM ? 1 : ease(clamp((t - .2 - p.delay) / 3.4));
      const off = 1 - k;
      const sx = L.x + p.cx * L.s - VB.x * L.s, sy = L.y + p.cy * L.s - VB.y * L.s;  // screen centre
      if (!RM && k > .9) push(p, sx + p.ox, sy + p.oy, R, 9000, dt);
      if (!RM) {
        spring(p, 60, 9, dt);
        // keep pushed letters near their row, so they never wander over the headline
        const mx = L.w * .22, my = VB.h * L.s * .7;
        p.ox = Math.max(-mx, Math.min(mx, p.ox)); p.oy = Math.max(-my, Math.min(my, p.oy));
      }
      const tilt = p.ox * .12;
      p.g.setAttribute('transform',
        `translate(${p.cx + p.sx * off + p.ox / L.s},${p.cy + p.sy * off + p.oy / L.s}) rotate(${p.sr * off + tilt}) scale(${p.ss + (1 - p.ss) * k}) translate(${-p.cx},${-p.cy})`);
      const drawn = RM ? 1 : easeOut(clamp((t - .2 - p.delay) / 2.6));
      p.line.setAttribute('stroke-dashoffset', p.len * (1 - drawn));
      p.line.setAttribute('opacity', RM ? 0 : clamp((t - .2 - p.delay) / .6) * (1 - .9 * clamp((t - 3 - p.delay) / 1.2)));
      p.fill.setAttribute('opacity', RM ? 1 : ease(clamp((t - 2.8 - p.delay) / 1.3)));
    });
    // gentle float once built
    const hold = RM ? 0 : clamp((t - BUILD) / 1.2);
    if (L.on) inner.setAttribute('transform', `translate(${-VB.x},${-VB.y + (-6 * Math.sin((t - BUILD) * 1.2) * hold) / (L.s || 1)})`);
    // construction lines
    const gOn = RM ? 0 : clamp(t / 1.2) * (1 - clamp((t - 3.8) / 1.4));
    guides.forEach((g, i) => g.el.setAttribute('opacity', .16 * gOn * clamp((t - i * .05) / .8)));
    glow.setAttribute('opacity', RM ? 1 : .45 + .55 * clamp((t - 2.5) / 2.5));
    // shapes
    const sIn = RM ? 1 : clamp((t - .3) / 1.5);
    shapes.forEach(s => {
      const hx = s.hx + (RM ? 0 : s.ax * Math.sin(t * s.sp + s.ph));
      const hy = s.hy + (RM ? 0 : s.ay * Math.cos(t * s.sp * 1.3 + s.ph));
      if (!RM) {
        push(s, hx + s.ox, hy + s.oy, R * 1.2, 14000, dt);
        spring(s, 14, 4, dt);
        s.vrot += (s.vx * .02 - s.vrot * 3) * dt; s.rot += s.vrot * dt * 60;
      }
      s.el.setAttribute('transform', `translate(${hx + s.ox},${hy + s.oy}) rotate(${s.r0 + (RM ? 0 : t * s.rs) + s.rot})`);
      s.el.setAttribute('opacity', s.op * sIn * (RM ? 1 : .75 + .25 * Math.sin(t * .9 + s.ph)));
    });
  };

  let raf = 0, visible = true;
  const tick = now => {
    raf = 0;
    if (t0 === null) { t0 = now; last = now; }
    const dt = Math.min(.033, (now - last) / 1000); last = now;
    draw((now - t0) / 1000, dt);
    if (visible) raf = requestAnimationFrame(tick);
  };
  const start = () => { if (!raf && !RM) { last = performance.now(); raf = requestAnimationFrame(tick); } };

  const init = () => {
    layout();
    if (RM) { draw(99, 0); return; }
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) {
        // pick up where we left off, without a time jump
        if (t0 !== null) t0 = performance.now() - t * 1000;
        start();
      }
    }).observe(hero);
  };
  let rz;
  addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { layout(); if (RM) draw(99, 0); }, 120); });
  // Measure once the display font is in, so the gap matches the real headline
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(init);
})();
