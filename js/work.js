/* =========================================================
   TRIBUZZ — Work page (work.html)
   Content comes from content/site.json → work, edited in the dashboard
   under "Work (portfolio)". Each category has its own address:
   work.html#media-production, #photography, #content-creation
   ========================================================= */

(async () => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(pointer: fine)').matches;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const url = u => (u = String(u || '').trim(), /^(https?:|\/|assets\/)/i.test(u) ? u : '');
  const isVid = v => /\.(mp4|webm|m4v|mov)(\?|$)/i.test(String(v || '')) && url(v);
  const list = v => (Array.isArray(v) ? v : v ? [v] : []).map(url).filter(Boolean);

  let DATA = {};
  try { DATA = await (window.__site || fetch('content/site.json', { cache: 'no-cache' })).then(r => r.json()); } catch { console.warn('content/site.json could not be loaded'); }
  const W = DATA.work || {};

  /* ---------- Categories ---------- */
  const CATS = [
    { key: 'media', slug: 'media-production', title: 'Media Production', intro: 'Commercials, brand films and campaign shoots, produced from pre-production to final grade.', unit: 'videos',
      sample: [['Brand film', '16/9'], ['Commercial', '16/9'], ['Behind the scenes', '9/16'], ['Campaign film', '16/9'], ['Event recap', '4/5'], ['Product video', '1/1']] },
    { key: 'photo', slug: 'photography', title: 'Photography', intro: 'Product, fashion and campaign photography that tells the story in a single frame.', unit: 'photos',
      sample: [['Product shoot', '4/5'], ['Fashion campaign', '3/4'], ['Lifestyle', '1/1'], ['Food', '4/5'], ['Portrait', '3/4'], ['Campaign', '16/11']] },
    { key: 'content', slug: 'content-creation', title: 'Content Creation', intro: 'Platform-native reels, carousels and posts made for how people actually scroll.', unit: 'posts',
      subs: [['all', 'All'], ['reel', 'Reels'], ['carousel', 'Carousels'], ['static', 'Static posts']],
      sample: [['Reel', '9/16', 'reel'], ['Carousel', '4/5', 'carousel'], ['Static post', '1/1', 'static'], ['Reel', '9/16', 'reel'], ['Static post', '4/5', 'static'], ['Carousel', '1/1', 'carousel']] },
  ];
  const TYPE_LABEL = { reel: 'Reel', carousel: 'Carousel', static: 'Post', video: 'Video', photo: 'Photo' };

  // Turn each dashboard entry into one gallery item: { kind: video|images, src[], poster, type, title, client }
  const items = c => (W[c.key]?.items || []).map(it => {
    if (c.key === 'media') return isVid(it.video) ? { kind: 'video', src: [isVid(it.video)], poster: url(it.poster), type: 'video', title: it.title, client: it.client } : null;
    if (c.key === 'photo') { const s = list(it.image); return s.length ? { kind: 'images', src: s, type: 'photo', title: it.title, client: it.client } : null; }
    const imgs = list(it.images), t = it.type || (isVid(it.video) ? 'reel' : imgs.length > 1 ? 'carousel' : 'static');
    if (t === 'reel' && isVid(it.video)) return { kind: 'video', src: [isVid(it.video)], poster: imgs[0] || '', type: 'reel', title: it.title, client: it.client };
    return imgs.length ? { kind: 'images', src: imgs, type: t === 'reel' ? 'static' : t, title: it.title, client: it.client } : null;
  }).filter(Boolean);

  const tabs = $('#tabs'), subs = $('#subs'), gal = $('#gal'), note = $('#galNote');
  tabs.innerHTML = CATS.map(c => {
    const n = items(c).length;
    return `<a class="tab" role="tab" href="#${c.slug}" data-slug="${c.slug}">${esc(W[c.key]?.title || c.title)}${n ? ` <small>${n}</small>` : ''}</a>`;
  }).join('');

  let cur = CATS[0], filter = 'all', shown = [];

  const tile = (it, i) => {
    const cover = it.kind === 'video' ? it.poster : it.src[0];
    const media = it.kind === 'video'
      ? `<video data-src="${esc(it.src[0])}" muted loop playsinline preload="none"${cover ? ` poster="${esc(cover)}"` : ''}></video><span class="it__play" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg></span>`
      : `<img src="${esc(cover)}" alt="${esc(it.title || '')}" loading="lazy" decoding="async">${it.src.length > 1 ? `<span class="count">1/${it.src.length}</span>` : ''}`;
    return `<button class="it" data-i="${i}" aria-label="Open ${esc(it.title || TYPE_LABEL[it.type])}">
      <div class="ph" style="--r:${it.kind === 'video' ? (cur.key === 'media' ? '16/9' : '9/16') : '4/5'}">${media}${cur.key === 'content' ? `<span class="badge">${TYPE_LABEL[it.type]}</span>` : ''}</div>
      ${it.title || it.client ? `<div class="meta"><h3>${esc(it.title)}</h3><small>${esc(it.client)}</small></div>` : ''}
    </button>`;
  };

  const sample = s => `<div class="it is-ph" aria-hidden="true"><div class="ph" style="--r:${s[1]}">${cur.key === 'content' ? `<span class="badge">${s[0]}</span>` : esc(s[0])}</div></div>`;

  const render = () => {
    const all = items(cur);
    shown = filter === 'all' ? all : all.filter(it => it.type === filter);
    gal.classList.remove('swap'); void gal.offsetWidth; if (!RM) gal.classList.add('swap');
    if (shown.length) {
      gal.innerHTML = shown.map(tile).join('');
      note.textContent = '';
    } else {
      const smp = cur.sample.filter(s => filter === 'all' || s[2] === filter);
      gal.innerHTML = (smp.length ? smp : cur.sample).map(sample).join('');
      note.textContent = all.length
        ? 'Nothing in this filter yet.'
        : `Placeholder layout. ${cur.unit[0].toUpperCase() + cur.unit.slice(1)} added in the dashboard appear here.`;
    }
    wire();
  };

  const select = slug => {
    cur = CATS.find(c => c.slug === slug) || CATS[0];
    const w = W[cur.key] || {};
    $('#wTitle').textContent = w.title || cur.title;
    $('#wIntro').textContent = w.intro || cur.intro;
    document.title = (w.title || cur.title) + ' — Tribuzz work';
    $$('.tab', tabs).forEach(t => t.setAttribute('aria-selected', t.dataset.slug === cur.slug));
    filter = 'all';
    subs.innerHTML = (cur.subs || []).map(([v, l]) => {
      const n = v === 'all' ? items(cur).length : items(cur).filter(it => it.type === v).length;
      return `<button class="sub" data-f="${v}" aria-pressed="${v === 'all'}">${l}${n ? ` · ${n}` : ''}</button>`;
    }).join('');
    $$('.sub', subs).forEach(b => b.addEventListener('click', () => {
      filter = b.dataset.f; $$('.sub', subs).forEach(x => x.setAttribute('aria-pressed', x === b)); render();
    }));
    render();
  };

  /* ---------- Video previews: load near screen, play on hover / when visible ---------- */
  const vio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; vio.unobserve(e.target);
    e.target.preload = 'metadata'; e.target.src = e.target.dataset.src;
  }), { rootMargin: '400px 0px' });
  const pio = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause()), { threshold: .6 });

  // let each tile take its media's real shape once it is known
  const fit = (el, w, h) => { if (w && h) el.closest('.ph').style.setProperty('--r', `${w}/${h}`); };

  const wire = () => {
    $$('img', gal).forEach(im => im.complete ? fit(im, im.naturalWidth, im.naturalHeight) : im.addEventListener('load', () => fit(im, im.naturalWidth, im.naturalHeight), { once: true }));
    $$('video', gal).forEach(v => v.addEventListener('loadedmetadata', () => fit(v, v.videoWidth, v.videoHeight), { once: true }));
    $$('video[data-src]', gal).forEach(v => {
      vio.observe(v);
      if (RM) return;
      const b = v.closest('.it');
      if (FINE) { b.addEventListener('pointerenter', () => v.play().catch(() => {})); b.addEventListener('pointerleave', () => v.pause()); }
      else pio.observe(v);
    });
    $$('.it[data-i]', gal).forEach(b => b.addEventListener('click', () => open(+b.dataset.i)));
  };

  /* ---------- Lightbox ---------- */
  const lb = $('#lb'), stage = $('#lbStage'), cap = $('#lbCap'), prev = $('#lbPrev'), next = $('#lbNext');
  let li = 0, si = 0; // item index, slide index inside a carousel
  const draw = () => {
    const it = shown[li]; if (!it) return;
    if (it.kind === 'video') stage.innerHTML = `<video src="${esc(it.src[0])}" controls autoplay playsinline${it.poster ? ` poster="${esc(it.poster)}"` : ''}></video>`;
    else stage.innerHTML = `<img src="${esc(it.src[si])}" alt="${esc(it.title || '')}">`;
    const multi = it.kind === 'images' && it.src.length > 1;
    cap.innerHTML = `<b>${esc(it.title || TYPE_LABEL[it.type])}</b>${it.client ? ' · ' + esc(it.client) : ''}${multi ? ` · ${si + 1}/${it.src.length}` : ''}`
      + (multi ? `<span class="lb__dots">${it.src.map((_, k) => `<i class="${k === si ? 'on' : ''}"></i>`).join('')}</span>` : '');
    prev.hidden = next.hidden = shown.length < 2 && !multi;
  };
  // Arrows step through a carousel's slides first, then move to the next item.
  const step = d => {
    const it = shown[li];
    if (it.kind === 'images' && it.src.length > 1 && si + d >= 0 && si + d < it.src.length) si += d;
    else { li = (li + d + shown.length) % shown.length; const n = shown[li]; si = d < 0 && n.kind === 'images' ? n.src.length - 1 : 0; }
    draw();
  };
  const open = i => { li = i; si = 0; draw(); lb.showModal(); };
  prev.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  $('#lbClose').addEventListener('click', () => lb.close());
  lb.addEventListener('close', () => { stage.innerHTML = ''; });
  lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
  lb.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); });
  let tx = 0;
  stage.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1); });

  /* ---------- Nav (mobile menu) ---------- */
  const nav = $('#nav'), mb = $('#menuBtn');
  const setMenu = o => { nav.classList.toggle('open', o); mb.setAttribute('aria-expanded', o); mb.textContent = o ? 'Close' : 'Menu'; document.body.style.overflow = o ? 'hidden' : ''; };
  mb.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  $$('#menuList a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  $('#toTop').addEventListener('click', e => { e.preventDefault(); scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }); });

  /* ---------- Routing on #hash ---------- */
  const route = () => select(location.hash.slice(1));
  addEventListener('hashchange', () => { route(); scrollTo({ top: 0, behavior: 'auto' }); });
  route();
  $('#yr').textContent = '© ' + new Date().getFullYear() + ' Tribuzz';
})();
