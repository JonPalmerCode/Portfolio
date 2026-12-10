import '@fontsource-variable/archivo/wdth.css';
import './style.css';
import { sections } from './projects.js';

const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = (n) => String(n).padStart(2, '0');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isUrl = (s) => /^https?:\/\//.test(s || '');

/* ---------- theme ---------- */
$('.theme').addEventListener('click', () => {
  const root = document.documentElement;
  const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  root.dataset.theme = dark ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
});

/* ---------- hero door: swings open once on load, tap to close/open ---------- */
const door = $('.door');
door.addEventListener('click', () => door.classList.toggle('open'));
door.setAttribute('tabindex', '0');
door.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); door.classList.toggle('open'); } });
setTimeout(() => door.classList.add('open'), reduced ? 0 : 500);

/* ---------- render shelves ---------- */
const arrow = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const index = new Map();

$('#sections').innerHTML = sections.map((s) => `
  <section class="shelf" id="${s.id}" aria-labelledby="${s.id}-h">
    <div class="shelf-head">
      <div>
        <h2 id="${s.id}-h">${esc(s.title)}</h2>
        <p>${esc(s.intro)}</p>
      </div>
      <div class="controls">
        <button class="arrow prev" type="button" aria-label="Previous ${esc(s.title.toLowerCase())} project">${arrow('M15 5l-7 7 7 7')}</button>
        <span class="count" aria-live="polite">1 of ${s.projects.length}</span>
        <button class="arrow next" type="button" aria-label="Next ${esc(s.title.toLowerCase())} project">${arrow('M9 5l7 7-7 7')}</button>
      </div>
    </div>
    <ul class="track" tabindex="0" aria-label="${esc(s.title)} projects">
      ${s.projects.map((p, i) => {
        const ref = s.prefix + pad(i + 1);
        index.set(p.slug, { p, s, ref });
        return `
        <li class="card${i === 0 ? ' is-active' : ''}" data-slug="${p.slug}">
          <button type="button" aria-label="Open ${esc(p.title)}">
            <div class="screen">
              <span class="ref" aria-hidden="true">${ref}</span>
              ${p.status === 'soon' ? '<span class="soon">Coming soon</span>' : ''}
              <div class="blank"><span><b>${esc(p.title)}</b><br>Live preview arrives with the demo</span></div>
            </div>
            <div class="card-body">
              <h3>${esc(p.title)}</h3>
              <p>${esc(p.summary)}</p>
              <div class="tags">${p.tags.map((t) => `<span>${esc(t)}</span>`).join('')}</div>
            </div>
          </button>
        </li>`;
      }).join('')}
    </ul>
  </section>`).join('');

/* ---------- carousels ---------- */
document.querySelectorAll('.shelf').forEach((shelf) => {
  const track = $('.track', shelf);
  const cards = [...track.children];
  const count = $('.count', shelf);
  let active = 0, ticking = false;

  const setActive = (i) => {
    if (i === active) return;
    cards[active].classList.remove('is-active');
    cards[i].classList.add('is-active');
    active = i;
    count.textContent = `${i + 1} of ${cards.length}`;
    wakePreview(cards[i]);
  };
  const nearest = () => {
    const mid = track.scrollLeft + track.clientWidth / 2;
    let best = 0, dist = Infinity;
    cards.forEach((c, i) => { const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid); if (d < dist) { dist = d; best = i; } });
    return best;
  };
  const go = (i) => {
    i = (i + cards.length) % cards.length;
    const c = cards[i];
    track.scrollTo({ left: c.offsetLeft + c.offsetWidth / 2 - track.clientWidth / 2, behavior: reduced ? 'auto' : 'smooth' });
  };
  track.addEventListener('scroll', () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => { setActive(nearest()); ticking = false; });
  }, { passive: true });
  // start one card in so there's something either side of the centre
  const start = cards.length >= 3 ? 1 : 0;
  requestAnimationFrame(() => {
    const c = cards[start];
    track.scrollLeft = c.offsetLeft + c.offsetWidth / 2 - track.clientWidth / 2;
    setActive(start);
  });
  $('.prev', shelf).addEventListener('click', () => go(active - 1));
  $('.next', shelf).addEventListener('click', () => go(active + 1));
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(active + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(active - 1); }
  });
  cards.forEach((c, i) => $('button', c).addEventListener('click', () => {
    if (i !== active) go(i);              // a side card first comes to the centre
    else location.hash = `#/${c.dataset.slug}`;
  }));
});

/* ---------- live previews: only the centred card, only when on screen ---------- */
const MAX_LIVE = 3;
const live = [];
const seen = new IntersectionObserver((entries) => {
  entries.forEach((e) => { e.target.dataset.visible = e.isIntersecting ? '1' : ''; if (e.isIntersecting) wakePreview(e.target); });
}, { rootMargin: '200px 0px' });
document.querySelectorAll('.card').forEach((c) => seen.observe(c));

function wakePreview(card) {
  if (!card.classList.contains('is-active') || !card.dataset.visible || card.dataset.loaded) return;
  const { p } = index.get(card.dataset.slug);
  const screen = $('.screen', card);
  if (p.demo) {
    const f = document.createElement('iframe');
    f.src = p.demo; f.loading = 'lazy'; f.tabIndex = -1; f.title = `${p.title} preview`;
    f.setAttribute('aria-hidden', 'true');
    f.setAttribute('sandbox', 'allow-scripts allow-same-origin');
    f.addEventListener('load', () => $('.blank', screen)?.remove(), { once: true });
    screen.appendChild(f);
    card.dataset.loaded = '1';
    live.push(card);
    if (live.length > MAX_LIVE) unload(live.shift());
  } else if (p.preview) {
    screen.insertAdjacentHTML('beforeend', `<img src="${p.preview}" alt="" loading="lazy">`);
    $('.blank', screen)?.remove();
    card.dataset.loaded = '1';
  }
}
function unload(card) {
  const f = $('iframe', card); if (!f) return;
  f.remove(); delete card.dataset.loaded;
  const { p } = index.get(card.dataset.slug);
  $('.screen', card).insertAdjacentHTML('beforeend', `<div class="blank"><span><b>${esc(p.title)}</b></span></div>`);
}

/* ---------- project viewer, linked by #/<slug> ---------- */
const viewer = $('.viewer');
const openBtn = $('.viewer-open');
let lastFocus = null;

function openProject(slug) {
  const hit = index.get(slug); if (!hit) return;
  const { p, s, ref } = hit;
  lastFocus = document.activeElement;
  $('.viewer-ref').textContent = `${ref} · ${s.title}`;
  $('#viewer-title').textContent = p.title;
  document.title = `${p.title} · Jonathan Palmer`;
  const stage = $('.viewer-stage');
  stage.innerHTML = p.demo
    ? `<iframe src="${esc(p.demo)}" title="${esc(p.title)} live demo" allow="fullscreen; autoplay"></iframe>`
    : `<div class="blank"><p>${p.status === 'soon' ? 'This one is still being built.' : 'The live demo goes here once it is added.'}</p></div>`;
  openBtn.hidden = !p.demo;
  if (p.demo) openBtn.href = p.demo;
  const w = p.writeup || {};
  const para = (t) => `<p${/^\[/.test(t || '') ? ' class="todo"' : ''}>${esc(t || '')}</p>`;
  $('.viewer-notes').innerHTML = `
    <p>${esc(p.summary)}</p>
    <h3>The problem</h3>${para(w.problem)}
    <h3>What it does</h3>${para(w.what)}
    <h3>How I built it</h3>${para(w.how)}
    <h3>Built with</h3><p>${p.tags.map(esc).join(', ')}</p>`;
  if (!viewer.open) viewer.showModal();
}
function closeProject() {
  viewer.close();
}
viewer.addEventListener('close', () => {
  $('.viewer-stage').innerHTML = '';
  document.title = 'Jonathan Palmer · Fire door projects, tools and games';
  if (location.hash.startsWith('#/')) history.replaceState(null, '', location.pathname + location.search);
  lastFocus?.focus?.();
});
$('.viewer-close').addEventListener('click', closeProject);
viewer.addEventListener('click', (e) => { if (e.target === viewer) closeProject(); });

const route = () => {
  const m = location.hash.match(/^#\/([\w-]+)/);
  if (m) openProject(m[1]); else if (viewer.open) closeProject();
};
addEventListener('hashchange', route);
route();
