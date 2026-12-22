/* Hayat motion layer: progressive enhancement over app.js. No dependencies. See docs/MOTION.md */
(() => {
  'use strict';
  const root = document.documentElement, reduce = matchMedia('(prefers-reduced-motion: reduce)'), fine = matchMedia('(hover: hover) and (pointer: fine)');
  const net = navigator.connection || {};
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const lite = () => reduce.matches || net.saveData === true || /2g/.test(net.effectiveType || '');
  const on = () => root.classList.contains('m');
  let started = false, fresh = true, view = null;
  const counted = new Set();
  const safe = fn => (...a) => { try { return fn(...a); } catch (e) { /* decoration must never break the portal */ } };
  const html = s => { const t = document.createElement('template'); t.innerHTML = s.trim(); return t.content.firstElementChild; };

  /* ---------- Opening moment: once per session, max 1.8 s, tap or any key skips ---------- */
  function splash() {
    let seen = true;
    try { seen = sessionStorage.getItem('hm-splash'); sessionStorage.setItem('hm-splash', '1'); } catch { /* private mode: skip */ }
    // Someone who scanned a topic QR, or whose page was slow to arrive, goes straight to the content.
    if (seen || /^#\/?(topic|video)[\/=]/.test(location.hash) || performance.now() > 3500 || document.hidden) return;
    let en = false; try { en = localStorage.getItem('hh-lang') === '"en"'; } catch { /* Arabic */ }
    const el = html(`<div class="m-splash" aria-hidden="true"><div class="m-splash-in"><img class="m-splash-logo" src="assets/brand/logo-white.svg" alt="" width="360" height="68">
      <svg viewBox="0 0 400 70"><path pathLength="1" d="M0 40H128Q138 40 144 32T158 40H172L180 48 194 6 208 64 216 40H240Q250 26 262 40H400"/></svg><p>${en ? 'Welcome' : 'حياك الله'}<small>${en ? 'A life well lived' : 'لحياة طيبة'}</small></p></div><i class="m-qatt"></i><i class="m-qatt low"></i></div>`);
    const end = () => { el.remove(); removeEventListener('keydown', skip, true); };
    const skip = () => { el.classList.add('m-skip'); setTimeout(end, 190); };
    el.addEventListener('pointerdown', skip, { once: true });
    addEventListener('keydown', skip, true);
    document.body.append(el);
    setTimeout(end, 1800);
  }

  /* ---------- Living background ---------- */
  const live = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('m-off', !e.isIntersecting))) : null;
  let bg = null;
  function background(hero) {
    if (hero.classList.contains('m-live-bg')) return;
    hero.classList.add('m-live-bg');
    const motes = root.classList.contains('m-low') ? '' : [[8, 14, 19, -3], [26, 8, 24, -11], [47, 18, 21, -7], [66, 10, 26, -19], [84, 15, 22, -14]].map(([x, s, d, w]) => `<b style="--x:${x}%;--s:${s}px;--d:${d}s;--w:${w}s"></b>`).join('');
    const home = hero.classList.contains('hero');
    hero.prepend(html(`<div class="m-aurora" aria-hidden="true"><i></i><i></i><i></i>${home ? motes : ''}</div>`));
    if (home) hero.append(html('<div class="m-pulse" aria-hidden="true"></div>'));
    live?.observe(hero);
    bg = hero.querySelector('.m-aurora');
  }
  // depth: scroll + pointer/phone tilt, written at most once per frame
  let tx = 0, ty = 0, queued = false;
  const depth = () => {
    if (queued || !bg?.isConnected || !on()) return; queued = true;
    requestAnimationFrame(() => { queued = false; const y = Math.min(scrollY, 700); if (scrollY > 900 || !bg) return; bg.style.setProperty('--px', `${tx.toFixed(1)}px`); bg.style.setProperty('--py', `${(ty + y * .22).toFixed(1)}px`); });
  };
  function parallax() {
    addEventListener('scroll', depth, { passive: true });
    if (fine.matches) addEventListener('pointermove', e => { if (scrollY > 700) return; tx = (e.clientX / innerWidth - .5) * -26; ty = (e.clientY / innerHeight - .5) * -18; depth(); }, { passive: true });
    else if (window.DeviceOrientationEvent && !DeviceOrientationEvent.requestPermission) addEventListener('deviceorientation', e => { if (e.gamma == null || scrollY > 700) return; const x = Math.max(-18, Math.min(18, e.gamma * -.6)); if (Math.abs(x - tx) < .6) return; tx = x; depth(); }, { passive: true });
  }

  /* ---------- Group icons ---------- */
  const heart = '<path d="M12 20S3.5 14.8 3.5 8.9A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 8.5 1.9C20.5 14.8 12 20 12 20z"/>';
  const ICON = {
    maternity: ['', heart], breastfeeding: ['sway', '<path d="M9 2h6M10 2v3h4V2M8 9a4 4 0 0 1 8 0v10a3 3 0 0 1-3 3h-2a3 3 0 0 1-3-3zM8 13h4"/>'], chronic: ['', '<path d="M2 12h5l2.5-7 5 14 2.5-7h5"/>'],
    emergency: ['', '<path d="M12 4v16M4 12h16"/>'], surgery: ['sway', '<path d="M5 3v6a5 5 0 0 0 10 0V3M10 14v2a5 5 0 0 0 10 0v-3"/><circle cx="20" cy="11" r="2"/>'], longstay: ['bob', '<path d="M3 5v14M3 15h18v4M21 15v-2a4 4 0 0 0-4-4h-7v6"/><circle cx="6.5" cy="11" r="1.5"/>'],
    children: ['bob', '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5a4.5 4.5 0 0 0 7 0M9 9.5v.1M15 9.5v.1"/>'], women: ['sway', '<circle cx="12" cy="9" r="2.3"/><path d="M12 6.7a3 3 0 1 1 2.2 4.4 3 3 0 1 1-4.4 0A3 3 0 1 1 12 6.700M12 13v9"/>'], infection: ['', '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM9 12l2 2 4-4"/>'],
    wellbeing: ['sway', '<path d="M5 19C5 10 10 5 20 4c0 10-5 15-13 14M5 21c1-4 4-8 9-10"/>'], seasonal: ['sway', '<path d="M20 14A8.500 8.500 0 1 1 10 4a7 7 0 0 0 10 10z"/>'], partner: ['bob', '<path d="M12 12S7.500 9 7.500 5.700A2.400 2.400 0 0 1 12 4.700a2.400 2.400 0 0 1 4.500 1C16.500 9 12 12 12 12zM3 13l5 5h5M3 20l3 2h8l7-7-2-2-5 4"/>'],
  };
  function groupIcons(app) {
    $$('.bubble', app).forEach((b, n) => {
      const g = (b.getAttribute('href') || '').match(/g=(\w+)/)?.[1];
      if (!ICON[g] || b.querySelector('.m-gi')) return;
      b.append(html(`<span class="m-gi ${ICON[g][0]}" style="--n:${n}" aria-hidden="true"><svg viewBox="0 0 24 24">${ICON[g][1]}</svg></span>`));
    });
    $$('.bubbles', app).forEach(x => live?.observe(x));
  }

  /* ---------- Counters (the real number stays readable for screen readers) ---------- */
  function counters(app) {
    $$('.hero-stats b', app).forEach((b, i) => {
      const n = parseInt(b.textContent, 10), key = `${i}`;
      if (!(n > 9) || counted.has(key) || String(n) !== b.textContent.trim()) return;
      counted.add(key);
      const t0 = performance.now(), wait = document.querySelector('.m-splash') ? 1500 : 250;
      b.innerHTML = `<i class="m-sr">${n}</i><i class="m-n" aria-hidden="true">${n}</i>`;
      const out = b.lastElementChild;
      const step = t => { const k = Math.max(0, Math.min(1, (t - t0 - wait) / 900)); out.textContent = Math.round(n * (1 - (1 - k) ** 3)); if (k < 1 && out.isConnected) requestAnimationFrame(step); };
      requestAnimationFrame(step);
      setTimeout(() => { out.textContent = n; }, wait + 1300);
    });
  }

  /* ---------- Staggered reveal: Web Animations only, nothing is hidden by default ---------- */
  const seen = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; seen.unobserve(e.target);
    [...e.target.children].slice(0, 8).forEach((c, i) => c.animate?.([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: i * 55, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' }));
  }), { rootMargin: '0px 0px -6% 0px' }) : null;
  function reveal(app) {
    if (!fresh) { $$('.reveal:not(.in)', app).forEach(x => x.classList.add('in')); return; } // same page re-drawn: no flicker
    $$('.section-head, .bubbles, .journey-track, .sos-strip, .voice-steps, .hero-grid > :first-child', app).forEach(x => seen?.observe(x));
    $$('.quick, .rail, .grid', app).forEach(box => [...box.children].slice(0, 8).forEach((c, i) => { c.style.transitionDelay = `${i * 50}ms`; setTimeout(() => { c.style.transitionDelay = ''; }, 2600); }));
  }

  /* ---------- Card tilt (mouse only) ---------- */
  function tilt() {
    if (!fine.matches) return;
    let card = null;
    const drop = () => { card?.classList.remove('m-tilt'); card = null; };
    document.addEventListener('pointermove', e => {
      if (!on()) return drop();
      const c = e.target.closest?.('.tcard, .vcard, .dcard, .journey-step');
      if (c !== card) { drop(); card = c; c?.classList.add('m-tilt'); }
      if (!c) return;
      const r = c.getBoundingClientRect();
      c.style.setProperty('--ry', `${(((e.clientX - r.left) / r.width - .5) * 7).toFixed(1)}deg`); c.style.setProperty('--rx', `${((.5 - (e.clientY - r.top) / r.height) * 6).toFixed(1)}deg`);
    }, { passive: true });
    document.addEventListener('pointerleave', drop);
  }

  /* ---------- Gentle celebration ---------- */
  function joy(target, count) {
    const r = target?.getBoundingClientRect?.(); if (!r || !r.width) return;
    const c = ['#00AFE9', '#12A27A', '#F2789F', '#FFC261', '#0078BF'];
    const box = html(`<div class="m-joy" aria-hidden="true" style="left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px"></div>`);
    document.body.append(box);
    for (let i = 0; i < count; i++) {
      const s = html(`<svg viewBox="0 0 24 24" style="fill:${c[i % 5]}">${heart}</svg>`); box.append(s);
      const x = (Math.random() - .5) * Math.min(r.width, 320), y = -70 - Math.random() * 110, z = .55 + Math.random() * .8;
      s.animate([{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: `translate(${x * .6}px,${y * .4}px) scale(${z})`, offset: .3 }, { opacity: 0, transform: `translate(${x}px,${y}px) scale(${z}) rotate(${x / 8}deg)` }], { duration: 1100 + Math.random() * 600, delay: i * 35, easing: 'ease-out', fill: 'both' });
    }
    setTimeout(() => box.remove(), 2600);
  }
  let lastQuiz = null;
  function quiz() {
    const q = document.querySelector('#quizWrap .quiz'); if (!q || q === lastQuiz) return; lastQuiz = q;
    const right = q.querySelector('.quiz-opts .right');
    if (right && !q.querySelector('.wrong')) joy(right, 8);
    const ring = q.querySelector('.score .ring'); if (ring && /:\s*100\b/.test(ring.getAttribute('style') || '')) joy(ring, 16);
  }

  /* ---------- Page change: let app.js render inside a view transition ---------- */
  function pages() {
    let passing = false;
    addEventListener('hashchange', e => {
      const v = location.hash.replace(/^#\/?/, '').split(/[/?]/)[0] || 'home';
      const isView = ['home', 'library', 'videos', 'doctors', 'days', 'voice', 'plan', 'privacy'].includes(v);
      if (passing) return;
      if (isView) { fresh = v !== view; view = v; }
      if (!isView || !on() || !document.startViewTransition || document.hidden || document.body.classList.contains('locked')) return;
      e.stopImmediatePropagation();
      const go = () => { passing = true; try { dispatchEvent(new HashChangeEvent('hashchange', { oldURL: e.oldURL, newURL: e.newURL })); } finally { passing = false; } };
      let vt; try { vt = document.startViewTransition(go); } catch { return go(); }
      vt.ready?.catch(() => {}); vt.finished?.catch(() => {});
    }, true);
  }

  const decorate = safe(() => {
    const app = document.getElementById('app'); if (!app || !on() || !app.firstElementChild || app.querySelector(':scope > .wrap > .skeleton')) return;
    $$('.hero, .page-head', app).forEach(safe(background));
    safe(groupIcons)(app); safe(counters)(app); safe(reveal)(app);
    fresh = false;
  });

  function init() {
    if (started) return; started = true;
    if (!document.body || !('MutationObserver' in window)) return;
    const mode = () => { root.classList.toggle('m', !lite()); if (on()) decorate(); };
    if ((navigator.deviceMemory || 8) <= 2 || (navigator.hardwareConcurrency || 8) <= 2) root.classList.add('m-low');
    view = location.hash.replace(/^#\/?/, '').split(/[/?]/)[0] || 'home';
    safe(pages)();          // registered before app.js's own hashchange listener
    mode();
    reduce.addEventListener?.('change', mode); net.addEventListener?.('change', mode);
    if (on()) safe(splash)();
    const app = document.getElementById('app'), topic = document.getElementById('topicBody');
    if (app) new MutationObserver(decorate).observe(app, { childList: true });
    if (topic) new MutationObserver(safe(() => { if (on()) quiz(); })).observe(topic, { childList: true, subtree: true });
    document.addEventListener('visibilitychange', () => root.classList.toggle('m-paused', document.hidden));
    safe(parallax)(); safe(tilt)(); decorate();
  }
  window.HayatMotion = { init, celebrate: el => on() && joy(el, 14) };
  safe(init)();
})();
