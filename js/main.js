/* =========================================================
   TRIBUZZ — Website behaviour
   ========================================================= */

/* Content lives in content/site.json and is edited from the admin
   dashboard (Pages CMS). Fixed lists below are part of the design. */

const DISCIPLINES = ['Photography', 'Videography', 'Fashion Campaigns', 'Commercial Production', 'Product Photography', 'Reel Production', 'Behind the Scenes'];
const FORM_SERVICES = ['Strategy', 'Branding', 'Content', 'Production', 'Social Media', 'Performance Ads', 'Not sure yet'];

/* =========================================================
   App
   ========================================================= */
(async () => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(pointer: fine)').matches;
  const pad = i => String(i + 1).padStart(2, '0');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const url = u => (u = String(u || '').trim(), /^(https?:|mailto:|tel:|\/|assets\/)/i.test(u) ? u : '');
  const img = (src, alt = '') => url(src) ? `<img src="${esc(url(src))}" alt="${esc(alt)}" loading="lazy">` : '';

  let DATA = {};
  try { DATA = await (window.__site || fetch('content/site.json')).then(r => r.json()); } catch { console.warn('content/site.json could not be loaded'); }
  const C = DATA.contact || {};
  const PROJECTS = DATA.projects || [], SERVICES = DATA.services || [], WHY = DATA.why || [];
  const METRICS = DATA.metrics || [], CLIENT_LOGOS = DATA.clients || [], TESTIMONIALS = DATA.testimonials || [];

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .15 });
  const observe = root => $$('.rv', root).forEach(el => io.observe(el));

  /* ---------- Nav ---------- */
  const nav = $('#nav'), mb = $('#menuBtn');
  const onNav = () => nav.classList.toggle('solid', scrollY > 40);
  onNav();
  const setMenu = o => {
    nav.classList.toggle('open', o); mb.setAttribute('aria-expanded', o); mb.textContent = o ? 'Close' : 'Menu';
    document.body.style.overflow = o ? 'hidden' : '';
  };
  mb.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  $$('#menuList a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  // active link highlight
  const links = $$('#menuList a[href^="#"]:not(.btn)');
  const sio = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle('act', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  links.forEach(a => { const t = $(a.getAttribute('href')); if (t) sio.observe(t); });

  /* ---------- Statement: words light up as you scroll ---------- */
  const words = $('#words');
  const split = n => [...n.childNodes].forEach(c => {
    if (c.nodeType === 3) {
      const f = document.createDocumentFragment();
      c.textContent.split(/(\s+)/).forEach(t => {
        if (!t) return;
        if (/^\s+$/.test(t)) f.append(t);
        else { const s = document.createElement('span'); s.className = 'w'; s.textContent = t; f.append(s); }
      });
      c.replaceWith(f);
    } else split(c);
  });
  split(words);
  const ws = $$('.w', words);
  const onWords = () => {
    const r = words.getBoundingClientRect(), h = innerHeight;
    const p = Math.min(1, Math.max(0, (h * .85 - r.top) / (r.height + h * .35)));
    const n = Math.round(p * ws.length);
    ws.forEach((w, i) => w.classList.toggle('on', RM || i < n));
  };
  onWords();
  // one rAF-throttled scroll handler for everything scroll-driven
  let ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => { onNav(); onWords(); ticking = false; });
  }, { passive: true });

  /* ---------- Video helpers ---------- */
  // Accepts YouTube (watch, youtu.be, shorts, embed) and Vimeo links.
  const embed = link => {
    const u = String(link || '').trim();
    let m = u.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/);
    if (m) return { src: `https://www.youtube-nocookie.com/embed/${m[1]}?autoplay=1&rel=0&playsinline=1`, thumb: `https://i.ytimg.com/vi/${m[1]}/hqdefault.jpg` };
    m = u.match(/vimeo\.com\/(?:video\/)?(\d+)/);
    if (m) return { src: `https://player.vimeo.com/video/${m[1]}?autoplay=1`, thumb: '' };
    return null;
  };
  const isVideoFile = v => /\.(mp4|webm|m4v|mov)(\?|$)/i.test(String(v || '')) && url(v);
  const dlg = $('#reelDlg'), player = $('#player');
  const openVideo = (file, link, title) => {
    const e = embed(link);
    if (isVideoFile(file)) player.innerHTML = `<video src="${esc(url(file))}" controls autoplay playsinline></video>`;
    else if (e) player.innerHTML = `<iframe src="${esc(e.src)}" title="${esc(title || 'Video')}" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen></iframe>`;
    else player.textContent = 'The video plays here once it is added in the dashboard.';
    dlg.showModal();
  };
  const closeVideo = () => { dlg.close(); };
  dlg.addEventListener('close', () => { player.innerHTML = ''; });

  /* ---------- Work ---------- */
  const grid = $('#grid');
  grid.innerHTML = PROJECTS.map((p, i) => {
    const vid = isVideoFile(p.video), emb = embed(p.videoUrl), hasVid = !!(vid || emb);
    const cover = url(p.image) || emb?.thumb || '';
    const media = vid
      ? `<video data-src="${esc(vid)}" muted loop playsinline preload="none"${cover ? ` poster="${esc(cover)}"` : ''}></video>`
      : (cover ? `<img src="${esc(cover)}" alt="${esc(p.name)}" loading="lazy">` : '');
    return `
    <a class="card rv" data-i="${i}"${hasVid ? ' data-video' : ''} href="${esc(url(p.link) || '#work')}"${!hasVid && url(p.link).startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>
      <div class="ph">${media}${esc(p.label)}<em aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg></em></div>
      <div class="meta"><h3 class="x">${esc(p.name)}</h3><small>${esc(p.category)}</small></div>
    </a>`; }).join('') + `
    <a class="more rv" href="#work"><span class="x">All<br>work →</span><p>Campaigns, content, branding and production from every discipline.</p></a>`;

  // card videos load only when they get close to the screen
  const vio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; vio.unobserve(e.target);
    e.target.preload = 'metadata'; e.target.src = e.target.dataset.src;
  }), { rootMargin: '400px 0px' });
  $$('video[data-src]', grid).forEach(v => vio.observe(v));

  // video cards: open player on click, preview loop on hover (desktop) or when visible (touch)
  $$('.card[data-video]', grid).forEach(card => {
    const p = PROJECTS[card.dataset.i], v = $('video', card);
    card.addEventListener('click', e => { e.preventDefault(); openVideo(p.video, p.videoUrl, p.name); });
    if (!v || RM) return;
    if (FINE) { card.addEventListener('pointerenter', () => v.play().catch(() => {})); card.addEventListener('pointerleave', () => v.pause()); }
    else new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? v.play().catch(() => {}) : v.pause()), { threshold: .6 }).observe(v);
  });

  const cur = $('#cur');
  if (FINE && !RM) {
    let cx = 0, cy = 0, cq = false;
    addEventListener('pointermove', e => {
      cx = e.clientX; cy = e.clientY; if (cq) return; cq = true;
      requestAnimationFrame(() => { cur.style.setProperty('--x', cx + 'px'); cur.style.setProperty('--y', cy + 'px'); cq = false; });
    }, { passive: true });
    grid.addEventListener('pointerover', e => cur.classList.toggle('on', !!e.target.closest('.card')));
    grid.addEventListener('pointerleave', () => cur.classList.remove('on'));
  }

  /* ---------- Services ---------- */
  const list = $('#svcList');
  list.innerHTML = SERVICES.map((s, i) =>
    `<li><button data-i="${i}" aria-current="${i === 0}"><b>${pad(i)}</b><span class="x">${esc(s.name)}</span></button></li>`).join('');
  const pick = i => {
    const { name, description: desc, color, image } = SERVICES[i];
    const col = /^#[0-9a-f]{3,8}$/i.test(color || '') ? color : '#0069FE';
    $$('button', list).forEach(b => b.setAttribute('aria-current', b.dataset.i == i));
    $('#svcName').textContent = name; $('#svcDesc').textContent = desc; $('#svcNum').textContent = pad(i);
    const ph = $('#svcPh'); ph.style.background = col; ph.style.color = col === '#C5D82D' ? '#2B2C33' : '#E6E8EE';
    $('#svcTag').textContent = name + ' work preview';
    $('#svcPh img')?.remove(); if (url(image)) ph.insertAdjacentHTML('afterbegin', img(image, name));
  };
  $$('button', list).forEach(b => {
    b.addEventListener('click', () => pick(+b.dataset.i));
    if (FINE) b.addEventListener('pointerenter', () => pick(+b.dataset.i));
  });
  if (SERVICES.length) pick(0);

  /* ---------- Why choose us ---------- */
  $('#whyGrid').innerHTML = WHY.map((w, i) =>
    `<div class="why__item rv" style="transition-delay:${i * .08}s"><i aria-hidden="true"></i><b>${pad(i)}</b><h3 class="x">${esc(w.title)}</h3><p>${esc(w.text)}</p></div>`).join('');

  /* ---------- Metrics ---------- */
  const met = $('#metrics');
  const has = m => m.value !== null && m.value !== '' && !isNaN(+m.value);
  met.innerHTML = METRICS.map((m, i) =>
    `<div><strong data-i="${i}" class="${has(m) ? '' : 'tbd'}">${has(m) ? '0' + esc(m.suffix) : '—'}</strong><span>${esc(m.label)}</span></div>`).join('');
  const mio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; mio.unobserve(e.target);
    const m = METRICS[e.target.dataset.i]; if (!has(m)) return;
    const t0 = performance.now(), D = RM ? 0 : 1600;
    const tick = t => {
      const p = D ? Math.min(1, (t - t0) / D) : 1, v = +m.value * (1 - (1 - p) ** 3);
      e.target.textContent = v.toFixed(+m.decimals || 0) + (m.suffix || ''); if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }), { threshold: .5 });
  $$('strong', met).forEach(el => mio.observe(el));

  /* ---------- Before / after ---------- */
  const cmp = $('#cmp');
  $('#cmpR').addEventListener('input', e => cmp.style.setProperty('--p', e.target.value + '%'));

  /* ---------- Production disciplines ---------- */
  $('#disc').innerHTML = DISCIPLINES.map((d, i) => `<span>${esc(d)}</span>${i < DISCIPLINES.length - 1 ? '<i aria-hidden="true">/</i>' : ''}`).join('');

  /* ---------- Client marquee ---------- */
  const logo = (c, hidden) => `<div${hidden ? ' aria-hidden="true"' : ''}>${url(c.logo) ? `<img src="${esc(url(c.logo))}" alt="${hidden ? '' : esc(c.name)}" style="max-width:70%;max-height:48px;object-fit:contain">` : esc(c.name)}</div>`;
  $('#mq').innerHTML = CLIENT_LOGOS.map(c => logo(c)).join('') + CLIENT_LOGOS.map(c => logo(c, true)).join('');

  /* ---------- Testimonials slider ---------- */
  const track = $('#tTrack'), dots = $('#tDots');
  track.innerHTML = TESTIMONIALS.map((t, i) => `
    <figure class="tst__item${t.placeholder ? ' ph-q' : ''}" data-i="${i}">
      <blockquote>${esc(t.quote)}</blockquote>
      <figcaption class="tst__who"><span aria-hidden="true">${url(t.photo) ? img(t.photo) : esc(String(t.name || '').trim()[0] || '•')}</span><div><b>${esc(t.name)}</b><small>${esc(t.role)}</small></div></figcaption>
    </figure>`).join('');
  dots.innerHTML = TESTIMONIALS.map((_, i) => `<button aria-label="Testimonial ${i + 1}" data-i="${i}"></button>`).join('');
  let ti = 0, timer;
  const show = i => {
    ti = (i + TESTIMONIALS.length) % TESTIMONIALS.length;
    $$('.tst__item', track).forEach(el => el.classList.toggle('on', +el.dataset.i === ti));
    $$('button', dots).forEach(b => b.setAttribute('aria-current', +b.dataset.i === ti));
  };
  const auto = () => { clearInterval(timer); if (!RM) timer = setInterval(() => show(ti + 1), 6500); };
  $('#tPrev').addEventListener('click', () => { show(ti - 1); auto(); });
  $('#tNext').addEventListener('click', () => { show(ti + 1); auto(); });
  $$('button', dots).forEach(b => b.addEventListener('click', () => { show(+b.dataset.i); auto(); }));
  if (TESTIMONIALS.length) { show(0); auto(); }

  /* ---------- Contact details ---------- */
  const wa = String(C.whatsapp || '').replace(/\D/g, '');
  const blank = t => `<span class="blank">${t}</span>`;
  const socials = [['Instagram', C.instagram], ['TikTok', C.tiktok], ['LinkedIn', C.linkedin], ['Behance', C.behance]];
  $('#ci').innerHTML = `
    <div><b>Say hello</b>
      ${C.email ? `<a href="mailto:${esc(C.email)}">${esc(C.email)}</a>` : blank('Email address to add')}
      ${C.phone ? `<a href="tel:${esc(String(C.phone).replace(/[^\d+]/g, ''))}">${esc(C.phone)}</a>` : blank('Phone number to add')}
      <a class="wa" href="${wa ? 'https://wa.me/' + wa : '#contact'}"${wa ? ' target="_blank" rel="noopener"' : ''}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M20 12a8 8 0 0 1-11.8 7L4 20l1.1-4A8 8 0 1 1 20 12Z"/></svg>WhatsApp</a></div>
    <div><b>Follow</b>${socials.map(([n, u]) => `<a href="${esc(url(u) || '#contact')}"${url(u) ? ' target="_blank" rel="noopener"' : ''}>${n}</a>`).join('')}</div>`;

  /* ---------- Contact form ---------- */
  const form = $('#contactForm'), status = $('#fStatus'), send = $('#fSend');
  $('#fSvc').insertAdjacentHTML('beforeend', FORM_SERVICES.map(s =>
    `<label><input type="checkbox" name="services" value="${esc(s)}"><span>${esc(s)}</span></label>`).join(''));

  const rules = {
    name: v => v.trim().length >= 2 || 'Please enter your name.',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Please enter a valid email.',
    phone: v => !v.trim() || /^[+\d][\d\s()-]{6,}$/.test(v.trim()) || 'Please check the phone number.',
    message: v => v.trim().length >= 10 || 'Tell us a little more (10+ characters).',
  };
  const check = el => {
    const r = rules[el.name]; if (!r) return true;
    const res = r(el.value), fld = el.closest('.fld');
    fld.classList.toggle('bad', res !== true); $('small', fld).textContent = res === true ? '' : res;
    return res === true;
  };
  $$('input,textarea', form).forEach(el => el.addEventListener('blur', () => check(el)));
  $$('input,textarea', form).forEach(el => el.addEventListener('input', () => el.closest('.fld')?.classList.contains('bad') && check(el)));

  const say = (msg, cls) => { status.textContent = msg; status.className = 'form__status ' + (cls || ''); };

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const fields = $$('input[name]:not([type=checkbox]):not(.hp),textarea', form);
    const ok = fields.map(check).every(Boolean);
    if (!ok) { say('Please fix the highlighted fields.', 'err'); fields.find(f => f.closest('.fld').classList.contains('bad'))?.focus(); return; }
    if (form._gotcha.value) return; // bot

    const fd = new FormData(form); fd.delete('_gotcha');
    const data = Object.fromEntries(fd);
    data.services = fd.getAll('services').join(', ');

    if (C.formEndpoint) {
      send.disabled = true; say('Sending…');
      try {
        const res = await fetch(C.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) });
        if (!res.ok) throw new Error(res.status);
        form.reset(); form.classList.add('sent');
        say('Thanks! Your message is in. We\'ll get back to you within one business day.', 'ok');
        setTimeout(() => form.classList.remove('sent'), 4000);
      } catch {
        say('Something went wrong sending your message. Please try again or reach us on WhatsApp.', 'err');
      } finally { send.disabled = false; }
      return;
    }

    if (C.email) {
      const body = `Name: ${data.name}\nEmail: ${data.email}\nPhone: ${data.phone || '-'}\nCompany: ${data.company || '-'}\nServices: ${data.services || '-'}\n\n${data.message}`;
      location.href = `mailto:${C.email}?subject=${encodeURIComponent('New project enquiry — ' + data.name)}&body=${encodeURIComponent(body)}`;
      say('Your email app is opening with the message ready to send.', 'ok');
      return;
    }

    // Preview mode: nothing configured yet.
    form.reset();
    say('Preview: the form works and validated your message. Add a form endpoint in the dashboard (Contact settings) to receive enquiries.', 'ok');
  });

  /* ---------- Magnetic buttons ---------- */
  if (FINE && !RM) $$('.mag').forEach(b => {
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px,${(e.clientY - r.top - r.height / 2) * .35}px)`;
    });
    b.addEventListener('pointerleave', () => b.style.transform = '');
  });

  /* ---------- Showreel ---------- */
  const SR = DATA.showreel || {}, srVid = isVideoFile(SR.video), srEmb = embed(SR.videoUrl);
  const srCover = url(SR.poster) || srEmb?.thumb || '';
  if (srVid) $('#reel').insertAdjacentHTML('afterbegin', `<video src="${esc(srVid)}" muted loop playsinline ${RM ? '' : 'autoplay'} preload="metadata"${srCover ? ` poster="${esc(srCover)}"` : ''}></video>`);
  else if (srCover) $('#reel').insertAdjacentHTML('afterbegin', img(srCover, 'Showreel'));
  $('#playBtn').addEventListener('click', () => openVideo(SR.video, SR.videoUrl, 'Tribuzz showreel'));
  $('#closeDlg').addEventListener('click', closeVideo);
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

  /* ---------- Pause looping animations while off screen ---------- */
  const pio = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('off', !e.isIntersecting)));
  pio.observe($('#mq'));
  // hero video: pause when scrolled away to save battery
  const hv = $('#reel video');
  if (hv && !RM) new IntersectionObserver(([e]) => e.isIntersecting ? hv.play().catch(() => {}) : hv.pause()).observe($('#reel'));

  /* ---------- Footer year + init ---------- */
  $('#yr').textContent = '© ' + new Date().getFullYear() + ' Tribuzz';
  observe(document);
})();
