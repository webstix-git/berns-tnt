/* Ported from original berns-tnt.html .  behavior preserved */
export function runSite() {

'use strict';
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const C = window.SITE_CONFIG;
const store = (type) => ({ get(k) { try { return window[type].getItem(k); } catch (e) { return null; } }, set(k, v) { try { window[type].setItem(k, v); } catch (e) {} } });

$$('img[data-img]').forEach(el => {
  const data = window.IMG[el.dataset.img];
  if (!data) return;
  el.removeAttribute('loading');
  el.loading = 'eager';
  el.src = data.src;
  if (typeof el.decode === 'function') el.decode().catch(() => {});
});
$$('[data-hero-img]').forEach(el => {
  const data = window.IMG[el.dataset.heroImg];
  if (!data) return;
  el.style.backgroundImage = 'linear-gradient(180deg,rgba(16,16,20,.42) 0%,rgba(16,16,20,.82) 100%), url("' + data.src + '")';
  el.style.backgroundSize = 'cover';
  el.style.backgroundPosition = 'center';
});

/* ---------- Mobile navigation (side drawer) ---------- */
const nav = $('nav.main'), menuBtn = $('.menu-btn'), navBackdrop = $('#nav-backdrop');
const setNav = open => {
  nav.classList.toggle('open', open);
  if (navBackdrop) {
    navBackdrop.hidden = !open;
    navBackdrop.classList.toggle('open', open);
  }
  menuBtn.setAttribute('aria-expanded', open);
  menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  document.documentElement.classList.toggle('nav-open', open);
};
menuBtn.addEventListener('click', () => setNav(!nav.classList.contains('open')));
if (navBackdrop) navBackdrop.addEventListener('click', () => setNav(false));
nav.addEventListener('click', e => { if (e.target.closest('a')) setNav(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setNav(false); menuBtn.focus(); } });

/* ---------- Header scroll state ---------- */
const siteHeader = $('header.site');

/* ---------- Menu search, sticky sidebar scroll-spy & instant download ---------- */
const menuSearch = $('#menu-search'), menuCats = $$('.menu-cat'), menuLinks = $$('.menu-sidebar a'), menuEmpty = $('#menu-empty');
const layoutMenuColumns = () => {
  $$('.list-split ul').forEach(ul => {
    const visible = $$('li', ul).filter(li => !li.hidden).length;
    ul.style.setProperty('--menu-rows', String(Math.max(1, Math.ceil(visible / 2))));
  });
};
layoutMenuColumns();
window.addEventListener('resize', layoutMenuColumns);
if (menuSearch) {
  menuSearch.addEventListener('input', () => {
    const q = menuSearch.value.trim().toLowerCase();
    let anyVisible = false;
    menuCats.forEach(cat => {
      const catTitle = ($('.menu-cat-title', cat)?.textContent || '').toLowerCase();
      const lists = $$('.list', cat);
      if (!lists.length) {
        const match = !q || catTitle.includes(q) || cat.textContent.toLowerCase().includes(q);
        cat.hidden = !match;
        if (match) anyVisible = true;
        return;
      }
      let catHasMatch = false;
      lists.forEach(list => {
        const listTitle = ($('h3', list)?.textContent || '').toLowerCase();
        let listHasMatch = false;
        $$('li', list).forEach(li => {
          const match = !q || li.textContent.toLowerCase().includes(q) || listTitle.includes(q) || catTitle.includes(q);
          li.hidden = !match;
          if (match) listHasMatch = true;
        });
        list.hidden = !listHasMatch;
        if (listHasMatch) catHasMatch = true;
      });
      cat.hidden = !catHasMatch;
      if (catHasMatch) anyVisible = true;
    });
    if (menuEmpty) menuEmpty.hidden = anyVisible;
    layoutMenuColumns();
  });
}
const bindCatArrows = (scrollEl, prevBtn, nextBtn) => {
  if (!scrollEl || !prevBtn || !nextBtn) return () => {};
  const update = () => {
    const max = scrollEl.scrollWidth - scrollEl.clientWidth;
    const left = scrollEl.scrollLeft;
    prevBtn.disabled = left <= 2;
    nextBtn.disabled = left >= max - 2;
  };
  const scrollByDir = dir => {
    scrollEl.scrollBy({ left: dir * Math.max(160, scrollEl.clientWidth * 0.7), behavior: 'smooth' });
  };
  prevBtn.addEventListener('click', () => scrollByDir(-1));
  nextBtn.addEventListener('click', () => scrollByDir(1));
  scrollEl.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
  return update;
};
const menuCatScroll = $('.menu-cat-scroll');
const updateMenuCatArrows = bindCatArrows(menuCatScroll, $('.menu-cat-bar .menu-cat-arrow.prev'), $('.menu-cat-bar .menu-cat-arrow.next'));
bindCatArrows($('.gallery-cat-scroll'), $('.gallery-cat-bar .gallery-cat-arrow.prev'), $('.gallery-cat-bar .gallery-cat-arrow.next'));
let menuSpyActive = '';
const spyMenu = () => {
  if ($('#home-view').hidden || !menuCats.length) return;
  const headerH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hh')) || 80;
  const threshold = headerH + 100;
  const visible = menuCats.filter(c => !c.hidden).sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top);
  let activeId = visible[0]?.id || menuCats[0].id;
  visible.forEach(c => { if (c.getBoundingClientRect().top <= threshold) activeId = c.id; });
  menuLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + activeId));
  if (activeId !== menuSpyActive) {
    menuSpyActive = activeId;
    const activeLink = menuLinks.find(a => a.getAttribute('href') === '#' + activeId);
    const scroller = activeLink && activeLink.closest('.menu-cat-scroll');
    if (activeLink && scroller && window.matchMedia('(max-width:860px)').matches) {
      const linkRect = activeLink.getBoundingClientRect();
      const scrollerRect = scroller.getBoundingClientRect();
      const offset = linkRect.left - scrollerRect.left - (scrollerRect.width / 2) + (linkRect.width / 2);
      scroller.scrollBy({ left: offset, behavior: 'smooth' });
      updateMenuCatArrows();
    }
  }
};
const dlBtn = $('#download-menu');
if (dlBtn) {
  dlBtn.addEventListener('click', () => {
    const sections = [];
    menuCats.forEach(cat => {
      if (cat.id === 'cat-signature') return;
      const catTitle = $('.menu-cat-title', cat).textContent.trim();
      const groups = [];
      $$('.list', cat).forEach(list => {
        const sub = ($('h3', list)?.textContent || catTitle).trim();
        const items = $$('li', list).map(li => {
          const s = $$('span', li);
          return [s[0].textContent.trim(), s[1] ? s[1].textContent.trim() : ''];
        });
        groups.push({ sub, items });
      });
      sections.push({ catTitle, groups });
    });
    const W = 1200, pad = 64, colGap = 48, colW = (W - pad * 2 - colGap) / 2;
    let totalH = 220;
    sections.forEach(sec => {
      totalH += 62;
      let colH = [0, 0];
      sec.groups.forEach((g, idx) => {
        const c = idx % 2;
        colH[c] += 42 + g.items.length * 30 + 20;
      });
      totalH += Math.max(colH[0], colH[1]) + 28;
    });
    totalH += 80;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = totalH;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#f7f5f0';
    ctx.fillRect(0, 0, W, totalH);
    ctx.fillStyle = '#101014';
    ctx.fillRect(0, 0, W, 175);
    ctx.fillStyle = '#c4121f';
    ctx.fillRect(0, 175, W, 10);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 54px Oswald, Arial, sans-serif';
    ctx.fillText("BERN'S TNT BAR & GRILL .  MENU", pad, 82);
    ctx.fillStyle = '#e7e8ec';
    ctx.font = '600 20px Inter, Arial, sans-serif';
    ctx.fillText('2327 Kishwaukee St. Rockford, IL 61104  •  779-423-1808  •  tntsrockford@gmail.com', pad, 122);
    ctx.font = '400 18px Inter, Arial, sans-serif';
    ctx.fillText('Mon-Sat: 7:00AM-2:00AM  |  Sun: 9:00 AM-2:00AM  |  Online ordering: 10:30AM-7:30PM', pad, 152);
    let y = 230;
    sections.forEach(sec => {
      ctx.fillStyle = '#101014';
      ctx.font = '700 34px Oswald, Arial, sans-serif';
      ctx.fillText(sec.catTitle.toUpperCase(), pad, y);
      ctx.fillStyle = '#c4121f';
      ctx.fillRect(pad, y + 10, W - pad * 2, 4);
      y += 42;
      let colY = [y, y];
      sec.groups.forEach((g, idx) => {
        const c = idx % 2;
        const x = pad + c * (colW + colGap);
        let cy = colY[c];
        ctx.fillStyle = '#14387f';
        ctx.font = '700 22px Oswald, Arial, sans-serif';
        ctx.fillText(g.sub.toUpperCase(), x, cy + 20);
        cy += 36;
        ctx.font = '500 18px Inter, Arial, sans-serif';
        g.items.forEach(([name, price]) => {
          ctx.fillStyle = '#101014';
          ctx.fillText(name, x, cy + 16);
          if (price) {
            ctx.font = '700 18px Inter, Arial, sans-serif';
            ctx.fillStyle = '#c4121f';
            const pw = ctx.measureText(price).width;
            ctx.fillText(price, x + colW - pw, cy + 16);
            ctx.font = '500 18px Inter, Arial, sans-serif';
          }
          ctx.strokeStyle = '#d4d0c8';
          ctx.setLineDash([3, 4]);
          ctx.beginPath();
          ctx.moveTo(x, cy + 24);
          ctx.lineTo(x + colW, cy + 24);
          ctx.stroke();
          ctx.setLineDash([]);
          cy += 30;
        });
        colY[c] = cy + 20;
      });
      y = Math.max(colY[0], colY[1]) + 28;
    });
    canvas.toBlob(blob => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Berns-TNT-Menu.png';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, 'image/png');
  });
}

/* ---------- Gallery and lightbox ---------- */
const light = $('#lightbox'), shots = $$('.gallery button');
let cur = 0;
const visible = () => shots.filter(b => !b.hidden);
const showShot = i => {
  const v = visible(); cur = (i + v.length) % v.length;
  const img = $('img', v[cur]), big = $('img', light);
  big.src = img.src; big.alt = img.alt;
};
shots.forEach(b => b.addEventListener('click', () => { showShot(visible().indexOf(b)); light.showModal(); document.documentElement.classList.add('locked'); }));
$('.prev', light).addEventListener('click', () => showShot(cur - 1));
$('.next', light).addEventListener('click', () => showShot(cur + 1));
$('.x', light).addEventListener('click', () => light.close());
light.addEventListener('click', e => { if (e.target === light) light.close(); });
light.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') showShot(cur - 1); if (e.key === 'ArrowRight') showShot(cur + 1); });
light.addEventListener('close', () => {
  document.documentElement.classList.remove('locked');
  const big = $('img', light);
  big.removeAttribute('src');
  big.alt = '';
});
$$('.filters button').forEach(f => f.addEventListener('click', () => {
  $$('.filters button').forEach(o => { o.setAttribute('aria-pressed', o === f); });
  shots.forEach(b => { b.hidden = f.dataset.filter !== 'all' && b.dataset.cat !== f.dataset.filter; });
}));

/* ---------- Promo pop-up ---------- */
const promo = $('#promo'), P = C.promo, KEY = 'tnt-promo-' + P.id;
let promoTimer;
const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const promoAllowed = () => {
  if (!P.enabled || (P.startDate && today() < P.startDate) || (P.endDate && today() > P.endDate)) return false;
  if (P.frequency === 'always') return true;
  if (P.frequency === 'once' && store('localStorage').get(KEY)) return false;
  if (store('sessionStorage').get(KEY)) return false;
  return !(P.frequency === 'daily' && store('localStorage').get(KEY) === today());
};
let promoSeen = false;
function schedulePromo(delay = P.delayMs) {
  clearTimeout(promoTimer);
  if (promoSeen || !promoAllowed()) return;
  promoTimer = setTimeout(() => {
    const a = document.activeElement;
    if ($('#home-view').hidden) return;
    if ((a && a.closest('form,[role="tablist"]')) || light.open || nav.classList.contains('open') || document.hidden) return schedulePromo(4000);
    // Don't interrupt if the visitor is actively scrolling through the page
    if (window.scrollY > 120) return;
    promoSeen = true;
    // Mark as seen when shown so refresh won't reopen it
    store('localStorage').set(KEY, P.frequency === 'daily' ? today() : '1');
    store('sessionStorage').set(KEY, '1');
    promo.showModal();
    document.documentElement.classList.add('locked');
  }, delay);
}
function closePromo() {
  if (!promo.open || promo.classList.contains('closing')) return;
  store('sessionStorage').set(KEY, '1');
  store('localStorage').set(KEY, P.frequency === 'daily' ? today() : '1');
  const done = () => { promo.close(); promo.classList.remove('closing'); document.documentElement.classList.remove('locked'); };
  promo.classList.add('closing');
  setTimeout(done, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 240);
}
(function fillPromo() {
  const img = $('.pimg', promo); img.src = window.window.IMG[P.image] ? window.window.IMG[P.image].src : P.image; img.alt = P.imageAlt;
  $('.tag', promo).textContent = P.eyebrow; $('h2', promo).textContent = P.heading; $('.desc', promo).textContent = P.description;
  [['.cta1', P.primary], ['.cta2', P.secondary]].forEach(([sel, c]) => {
    const a = $(sel, promo); if (!c) { a.hidden = true; return; }
    a.textContent = c.label; a.href = c.href;
    if (/^https?:/.test(c.href)) { a.target = '_blank'; a.rel = 'noopener'; }
    a.addEventListener('click', () => { closePromo(); if (c.tab) { const targetCat = $('#cat-' + c.tab); if (targetCat) setTimeout(() => targetCat.scrollIntoView({ behavior: 'smooth' }), 50); } });
  });
  $('.x', promo).addEventListener('click', closePromo);
  promo.addEventListener('cancel', e => { e.preventDefault(); closePromo(); });
  promo.addEventListener('click', e => { if (e.target === promo) closePromo(); });
})();

/* ---------- Hash router: sections on the home view, "#/name" for standalone pages ---------- */
const TITLES = { home: "Bern's TNT Bar & Grill | Food, Drinks & Fun in Rockford, IL", privacy: 'Privacy Policy', 'ai-policy': 'AI Policy', 'ai-readiness': 'AI Readiness Service Index', 'thank-you': 'Thank You', 404: 'Page Not Found' };
function route(initial) {
  const hash = location.hash;
  let view = 'home', target = null;
  if (hash.startsWith('#/')) { const name = hash.slice(2); view = !name ? 'home' : (name in TITLES && name !== 'home') ? name : '404'; }
  else if (hash.length > 1) { target = document.getElementById(hash.slice(1)); if (!target || !target.closest('#home-view')) { view = '404'; target = null; } }
  const changed = document.getElementById(view + '-view').hidden;
  $$('.view').forEach(v => { v.hidden = v.id !== view + '-view'; });
  document.body.classList.toggle('subview', view !== 'home');
  document.title = view === 'home' ? TITLES.home : TITLES[view] + " | Bern's TNT";
  setNav(false);
  if (promo.open) closePromo();
  if (view === 'home') {
    if (initial) {
      // Refresh / first visit: always land on the hero, not a leftover #food/#drinks hash
      if (hash && !hash.startsWith('#/') && hash !== '#' && hash !== '#home') {
        history.replaceState(null, '', location.pathname + location.search + (location.hash.startsWith('#/') ? location.hash : ''));
        // If we stripped a section hash, ensure URL is clean
        if (!location.hash.startsWith('#/')) history.replaceState(null, '', location.pathname + location.search);
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
      updateChrome();
    } else if (target && target.id !== 'home') {
      requestAnimationFrame(() => {
        const hh = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hh')) || 80;
        const top = target.getBoundingClientRect().top + window.pageYOffset - hh;
        window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
        updateChrome();
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
      updateChrome();
    }
    if (changed || initial) schedulePromo();
  } else {
    clearTimeout(promoTimer);
    window.scrollTo({ top: 0, behavior: 'auto' });
    updateChrome();
    if (!initial) $('h1', document.getElementById(view + '-view')).focus({ preventScroll: true });
  }
}
window.addEventListener('hashchange', () => route(false));
$('.skip').addEventListener('click', e => { e.preventDefault(); $('#main').focus(); });

/* Highlight the current section in the navigation */
const links = $$('nav.main a[href^="#"]');
let scrollTicking = false;
const updateChrome = () => {
  siteHeader.classList.toggle('scrolled', window.scrollY > 24);
  spyMenu();
  let id = '';
  if (!$('#home-view').hidden) {
    // Include #drinks (menu block inside Food) so the Drinks nav item highlights correctly
    const spyEls = ['home', 'food', 'drinks', 'entertainment', 'story', 'gallery', 'contact']
      .map(sid => document.getElementById(sid))
      .filter(Boolean);
    spyEls.forEach(s => { if (s.getBoundingClientRect().top <= 180) id = s.id; });
  }
  links.forEach(a => a.getAttribute('href') === '#' + id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  scrollTicking = false;
};
window.addEventListener('scroll', () => {
  if (scrollTicking) return;
  scrollTicking = true;
  requestAnimationFrame(updateChrome);
}, { passive: true });
updateChrome();

/* "Ask about booking" pre-selects the inquiry type */
$$('[data-inquiry]').forEach(a => a.addEventListener('click', () => { $('#f-topic').value = a.dataset.inquiry; }));

/* ---------- Contact form ---------- */
const form = $('form.cform'), status = $('.status', form), submit = $('[type="submit"]', form);
const labels = { name: 'Name', email: 'Email', phone: 'Phone Number', date: 'Event or Visit Date' };
const rules = {
  name: v => v.length >= 2 ? '' : 'Please enter your name.',
  email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Please enter a valid email address, like name@example.com.',
  phone: v => (/^[\d\s().+-]+$/.test(v) && v.replace(/\D/g, '').length >= 10 && v.replace(/\D/g, '').length <= 15) ? '' : 'Please enter a valid 10-digit phone number.',
  date: v => (v && v >= today()) ? '' : 'Please choose today or a later date.',
  message: () => ''
};
const summaryErr = $('#form-summary-err');
const setSummary = show => { if (summaryErr) summaryErr.hidden = !show; };
const check = name => {
  const el = form.elements[name], msg = el.validity.badInput ? 'bad' : rules[name](el.value.trim());
  const invalid = !!msg;
  el.setAttribute('aria-invalid', invalid);
  const err = $('#e-' + name);
  if (err) err.textContent = '';
  return !invalid;
};
Object.keys(rules).forEach(n => {
  form.elements[n].addEventListener('blur', () => { if (form.elements[n].value) check(n); });
  form.elements[n].addEventListener('input', () => {
    if (form.elements[n].getAttribute('aria-invalid') === 'true') check(n);
  });
});
form.elements.date.min = today();
const say = (cls, text) => { status.hidden = false; status.className = 'status ' + cls; status.textContent = text; };
let sending = false;
form.addEventListener('submit', async e => {
  e.preventDefault();
  if (sending) return;
  const bad = Object.keys(rules).filter(n => !check(n));
  if (bad.length) {
    setSummary(true);
    status.hidden = true;
    form.elements[bad[0]].focus();
    return;
  }
  setSummary(false);
  if (form.elements._honey.value) return;
  sending = true; submit.disabled = true; say('busy', 'Sending your message…');
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), C.form.timeoutMs);
  try {
    const data = Object.fromEntries(new FormData(form));
    data._subject = "Website inquiry: " + data.topic;
    data._template = 'table';
    const res = await fetch(C.form.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data), signal: ctl.signal });
    const json = await res.json();
    if (!res.ok || String(json.success) !== 'true') throw new Error(json.message || 'Rejected');
    form.reset(); status.hidden = true; setSummary(false);
    Object.keys(rules).forEach(n => form.elements[n].removeAttribute('aria-invalid'));
    window.location.href = '/thank-you';
  } catch (err) {
    // Keep everything the visitor typed, and never redirect on failure.
    say('bad', "Sorry, your message was not sent. Please try again, call 779-423-1808, or email tntsrockford@gmail.com.");
  } finally { clearTimeout(timer); sending = false; submit.disabled = false; }
});

$('#year').textContent = new Date().getFullYear();
window.scrollTo(0, 0);
route(true);
window.addEventListener('load', () => {
  // Always re-assert hero on refresh (ignore leftover section hashes)
  if (!$('#home-view').hidden) {
    if (location.hash && !location.hash.startsWith('#/') && location.hash !== '#home') {
      history.replaceState(null, '', location.pathname + location.search);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
  updateChrome();
});


}
