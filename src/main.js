import '@fontsource-variable/space-grotesk';
import '@fontsource-variable/inter';
import '@fontsource-variable/jetbrains-mono';
import './style.css';
import data from './data/projects.json';

const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// escape, then mark any [placeholder] so it shows up red until it's filled in
const fill = (s) => esc(s).replace(/\[[^\]]+\]/g, (m) => `<span class="todo">${m}</span>`);
const block = (b) => {
  if (b.type === 'text') return `<p>${fill(b.text)}</p>`;
  if (b.type === 'list') return `<ul class="b-list">${b.items.map((i) => `<li>${fill(i)}</li>`).join('')}</ul>`;
  if (b.type === 'timeline') return `<ol class="b-time">${b.items.map((r) => `
    <li><p class="when">${fill(r.dates)}</p><h3>${fill(r.role)}</h3><p class="org">${fill(r.org)}</p>
    <ul>${(r.points || []).map((p) => `<li>${fill(p)}</li>`).join('')}</ul></li>`).join('')}</ol>`;
  if (b.type === 'groups') return `<div class="b-groups">${b.groups.map((g) => `
    <section><h3>${fill(g.name)}</h3><p class="tags">${g.items.map((i) => `<span>${fill(i)}</span>`).join('')}</p></section>`).join('')}</div>`;
  if (b.type === 'links') return `<dl class="b-links">${b.items.map((l) => `
    <div><dt>${esc(l.label)}</dt><dd>${l.href ? `<a href="${esc(l.href)}" target="_blank" rel="noopener">${fill(l.value)}</a>` : fill(l.value)}</dd></div>`).join('')}</dl>`;
  return '';
};
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const SVGNS = 'http://www.w3.org/2000/svg';
const NAME = 'Jonathan Palmer';
const TITLE = 'Jonathan Palmer · Trainee project manager, fire doors';

/* ---------- data ---------- */
const branches = data.branches;
const B = Object.fromEntries(branches.map((b) => [b.id, b]));
const kids = {};
branches.forEach((b) => (kids[b.id] = []));
data.about.forEach((a) => kids.about.push({ ...a, branch: 'about', kind: 'about' }));
const seen = new Set();
data.projects.forEach((p) => {
  // catch the common slips when adding a project by hand
  const bad = !p.id || !p.title || !B[p.branch] || seen.has(p.id);
  if (bad) { console.warn(`projects.json: skipped "${p.title || p.id}" (needs a unique id, a title and a branch of ${branches.map((b) => b.id).filter((b) => b !== 'about').join(', ')})`); return; }
  seen.add(p.id);
  kids[p.branch].push({ tags: [], writeup: {}, status: 'live', summary: '', ...p, kind: 'project' });
});
const prefix = { about: 'A', work: 'W', games: 'G', misc: 'X' };
Object.entries(kids).forEach(([bid, list]) => list.forEach((k, i) => (k.ref = (prefix[bid] || 'P') + String(i + 1).padStart(2, '0'))));
const findKid = (bid, id) => (kids[bid] || []).find((k) => k.id === id);
const total = seen.size;

/* ---------- state + routing (#/work/pm-board) ---------- */
let state = { branch: null, item: null };
const hashFor = (s) => (s.branch ? `#/${s.branch}${s.item ? '/' + s.item : ''}` : '#/');
function go(next, { push = true } = {}) {
  if (next.branch && !B[next.branch]) next = { branch: null, item: null };
  if (next.item && !findKid(next.branch, next.item)) next.item = null;
  const prev = state;
  state = next;
  if (push && location.hash !== hashFor(state)) history.pushState(null, '', hashFor(state));
  render(prev);
}
function fromHash() {
  const [, b, i] = (location.hash.match(/^#\/?([\w-]*)\/?([\w-]*)/) || []);
  return { branch: b || null, item: i || null };
}
addEventListener('popstate', () => go(fromHash(), { push: false }));
const up = () => go(state.item ? { branch: state.branch, item: null } : { branch: null, item: null });

/* ---------- desktop map: nodes ---------- */
const stage = $('.stage');
const wires = $('.wires');
const layer = $('.nodes');
const nodes = new Map(); // key -> { el, x, y, s, o, tx, ty, ts, to }

function addNode(key, html, cls, onClick, color) {
  const el = document.createElement('button');
  el.type = 'button';
  el.className = `node ${cls}`;
  el.innerHTML = html;
  if (color) el.style.setProperty('--c', color);
  el.addEventListener('click', onClick);
  layer.appendChild(el);
  nodes.set(key, { el, x: 0, y: 0, s: 1, o: 0, tx: 0, ty: 0, ts: 1, to: 0 });
  return el;
}

addNode('hub', `
  <span class="hub-ring" aria-hidden="true"></span>
  <span class="hub-core"><span class="hub-jp">JP</span><span class="hub-name">${NAME}</span></span>`,
  'hub', () => go({ branch: null, item: null }));
$('.node.hub').setAttribute('aria-label', `${NAME}, back to the hub`);

branches.forEach((b) => {
  const n = kids[b.id].length;
  addNode(`b:${b.id}`, `<span class="b-dot" aria-hidden="true"></span><span class="b-label">${esc(b.label)}</span><span class="b-count">${n} ${b.id === 'about' ? 'sections' : n === 1 ? 'project' : 'projects'}</span>`,
    'branch', () => go({ branch: state.branch === b.id && !state.item ? null : b.id, item: null }), b.color);
  kids[b.id].forEach((k) => {
    const el = addNode(`k:${b.id}:${k.id}`, `<span class="k-ref">${k.ref}</span><span class="k-text"><span class="k-title">${esc(k.title)}</span>${k.status === 'soon' ? '<span class="k-soon">Coming soon</span>' : ''}</span>`,
      'kid', () => go({ branch: b.id, item: k.id }), b.color);
    el.dataset.branch = b.id; el.dataset.id = k.id;
    el.addEventListener('mouseenter', () => peekOpen(b.id, k, el));
    el.addEventListener('focus', () => peekOpen(b.id, k, el));
    el.addEventListener('mouseleave', peekClose);
    el.addEventListener('blur', peekClose);
  });
});

/* edges: hub->branch, branch->kid */
const edges = [];
function addEdge(a, b, color, kind) {
  const path = document.createElementNS(SVGNS, 'path');
  path.setAttribute('class', `wire ${kind}`);
  path.style.setProperty('--c', color);
  wires.appendChild(path);
  const dots = [0, 1].map(() => {
    const c = document.createElementNS(SVGNS, 'circle');
    c.setAttribute('r', kind === 'trunk' ? 3 : 2.4);
    c.setAttribute('class', 'signal');
    c.style.setProperty('--c', color);
    wires.appendChild(c);
    return c;
  });
  edges.push({ a, b, path, dots, kind, phase: Math.random(), speed: kind === 'trunk' ? 0.16 : 0.24, on: 0 });
}
branches.forEach((b) => {
  addEdge('hub', `b:${b.id}`, b.color, 'trunk');
  kids[b.id].forEach((k) => addEdge(`b:${b.id}`, `k:${b.id}:${k.id}`, b.color, 'twig'));
});

/* ---------- layout ---------- */
function layout() {
  const W = stage.clientWidth, H = stage.clientHeight;
  const T = {};
  const set = (k, x, y, s = 1, o = 1) => (T[k] = { x, y, s, o });
  const cy = H / 2 + 10;
  if (!state.branch) {
    const cx = W / 2;
    set('hub', cx, cy, 1, 1);
    const rx = Math.min(W * 0.32, 440), ry = Math.min(H * 0.33, 260);
    const ang = { about: -148, work: -32, games: 32, misc: 148 };
    branches.forEach((b, i) => {
      const a = ((ang[b.id] ?? (i * 90 - 135)) * Math.PI) / 180;
      const bx = cx + Math.cos(a) * rx, by = cy + Math.sin(a) * ry;
      set(`b:${b.id}`, bx, by, 1, 1);
      kids[b.id].forEach((k) => set(`k:${b.id}:${k.id}`, bx, by, 0.4, 0));
    });
  } else {
    const hx = Math.max(150, W * 0.13);
    set('hub', hx, cy, 0.72, 1);
    const sel = state.branch;
    const bx = Math.max(hx + 210, W * 0.3);
    set(`b:${sel}`, bx, cy, 1.08, 1);
    const others = branches.filter((b) => b.id !== sel);
    const spots = [[hx + 40, cy - 150], [hx + 40, cy + 150], [hx + 40, cy + 225]];
    others.forEach((b, i) => {
      const [x, y] = spots[i] || spots[0];
      set(`b:${b.id}`, x, y, 0.78, 0.75);
      kids[b.id].forEach((k) => set(`k:${b.id}:${k.id}`, x, y, 0.3, 0));
    });
    const list = kids[sel];
    const n = list.length;
    const gap = Math.min(76, (H - 200) / Math.max(1, n - 1));
    const kx = Math.max(bx + 340, W * 0.6);
    list.forEach((k, i) => {
      const t = n > 1 ? (i - (n - 1) / 2) / ((n - 1) / 2) : 0;
      set(`k:${sel}:${k.id}`, kx - 46 * t * t, cy + (i - (n - 1) / 2) * gap, 1, 1);
    });
  }
  return T;
}

/* ---------- animation: tween nodes, redraw wires, move signals ---------- */
let tween = null;
function applyLayout(animate) {
  const T = layout();
  const from = new Map([...nodes].map(([k, n]) => [k, { x: n.x, y: n.y, s: n.s, o: n.o }]));
  const dur = animate && !reduced.matches ? 720 : 0;
  const start = performance.now();
  tween = { T, from, start, dur };
  nodes.forEach((n, k) => {
    const t = T[k];
    n.el.tabIndex = t.o > 0.5 ? 0 : -1;
    n.el.setAttribute('aria-hidden', t.o > 0.5 ? 'false' : 'true');
    n.el.classList.toggle('is-on', k === `b:${state.branch}`);
    n.el.classList.toggle('is-dim', state.branch && k.startsWith('b:') && k !== `b:${state.branch}`);
  });
}
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function curve(a, b) {
  const dx = b.x - a.x;
  const k = Math.abs(dx) > 40 ? 0.5 : 0;
  return `M${a.x.toFixed(1)} ${a.y.toFixed(1)}C${(a.x + dx * k).toFixed(1)} ${a.y.toFixed(1)} ${(b.x - dx * k).toFixed(1)} ${b.y.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
}

function frame(now) {
  if (tween) {
    const p = tween.dur ? Math.min(1, (now - tween.start) / tween.dur) : 1;
    const e = ease(p);
    nodes.forEach((n, k) => {
      const f = tween.from.get(k), t = tween.T[k];
      n.x = f.x + (t.x - f.x) * e; n.y = f.y + (t.y - f.y) * e;
      n.s = f.s + (t.s - f.s) * e; n.o = f.o + (t.o - f.o) * e;
      n.el.style.transform = `translate(${n.x.toFixed(1)}px, ${n.y.toFixed(1)}px) translate(-50%, -50%) scale(${n.s.toFixed(3)})`;
      n.el.style.opacity = n.o.toFixed(3);
      n.el.style.visibility = n.o < 0.02 ? 'hidden' : 'visible';
    });
    edges.forEach((ed) => {
      const a = nodes.get(ed.a), b = nodes.get(ed.b);
      ed.path.setAttribute('d', curve(a, b));
      const vis = Math.min(a.o, b.o);
      ed.path.style.opacity = vis;
      ed.on = vis;
      ed.len = ed.path.getTotalLength();
    });
    if (p >= 1) tween = null;
  }
  // travelling signals
  const still = reduced.matches || document.hidden;
  edges.forEach((ed) => {
    const live = ed.on > 0.6 && !still && (ed.kind === 'trunk' ? true : !!state.branch);
    ed.dots.forEach((d, j) => {
      if (!live || !ed.len) { d.style.opacity = 0; return; }
      const outward = ed.kind === 'trunk' && state.branch && !ed.b.endsWith(state.branch) ? 0 : 1;
      const t = ((now / 1000) * ed.speed + ed.phase + j * 0.5) % 1;
      const pt = ed.path.getPointAtLength(t * ed.len);
      d.setAttribute('cx', pt.x.toFixed(1)); d.setAttribute('cy', pt.y.toFixed(1));
      d.style.opacity = (outward ? 1 : 0.25) * Math.sin(t * Math.PI) * ed.on;
    });
  });
  requestAnimationFrame(frame);
}

/* ---------- hover preview ---------- */
const peek = $('.peek');
let peekTimer = null;
const liveFrames = new Map(); // id -> iframe (keep a few warm)
function peekOpen(bid, k, el) {
  if (state.item) return;
  clearTimeout(peekTimer);
  peekTimer = setTimeout(() => {
    const n = nodes.get(`k:${bid}:${k.id}`);
    const W = stage.clientWidth, H = stage.clientHeight;
    const w = 320, h = 236;
    let x = n.x + el.offsetWidth / 2 + 28;
    if (x + w > W - 16) x = n.x - el.offsetWidth / 2 - 28 - w;
    const y = Math.max(16, Math.min(H - h - 16, n.y - h / 2));
    peek.style.setProperty('--c', B[bid].color);
    peek.style.transform = `translate(${x}px, ${y}px)`;
    let screen;
    if (k.kind === 'project' && k.demo) {
      let f = liveFrames.get(k.id);
      if (!f) {
        f = document.createElement('iframe');
        f.src = k.demo; f.tabIndex = -1; f.title = `${k.title} preview`; f.loading = 'eager';
        f.setAttribute('sandbox', 'allow-scripts allow-same-origin');
        liveFrames.set(k.id, f);
        if (liveFrames.size > 3) { const [old] = liveFrames.keys(); liveFrames.delete(old); }
      }
      screen = f;
    }
    peek.innerHTML = `
      <div class="peek-screen">${screen ? '' : k.thumbnail ? `<img src="${esc(k.thumbnail)}" alt="">` : `<div class="peek-blank"><span>${k.ref}</span>${k.kind === 'about' ? 'Opens this section' : 'Live preview arrives with the demo'}</div>`}</div>
      <div class="peek-text"><b>${esc(k.title)}</b><span>${esc(k.summary)}</span></div>`;
    if (screen) $('.peek-screen', peek).appendChild(screen);
    peek.classList.add('is-on');
  }, 120);
}
function peekClose() { clearTimeout(peekTimer); peek.classList.remove('is-on'); }

/* ---------- project / section panel ---------- */
const panel = $('.panel');
const panelBody = $('.panel-body');
const fullBtn = $('.panel-full');
$('.panel-back').addEventListener('click', up);

function openPanel(prev) {
  const b = B[state.branch], k = findKid(state.branch, state.item);
  panel.style.setProperty('--c', b.color);
  $('.panel-back span').textContent = `Back to ${b.label.toLowerCase()}`;
  $('.panel-ref').textContent = `${k.ref} · ${b.label}`;
  $('#panel-title').textContent = k.title;
  document.title = `${k.title} · ${NAME}`;
  const w = k.writeup || {};
  const para = (t) => `<p>${fill(t || '[Add this]')}</p>`;
  if (k.kind === 'project') {
    fullBtn.hidden = !k.demo;
    if (k.demo) fullBtn.href = k.demo;
    panelBody.innerHTML = `
      <div class="demo">${k.demo
        ? `<iframe src="${esc(k.demo)}" title="${esc(k.title)} live demo" allow="fullscreen; autoplay; gamepad"></iframe>`
        : `<div class="demo-blank"><span class="k-ref">${k.ref}</span><p>${k.status === 'soon' ? 'Still being built. The demo lands here when it is ready.' : 'The live demo goes here once its files are added.'}</p></div>`}</div>
      <article class="notes">
        <p class="lead">${esc(k.summary)}</p>
        <h3>The problem</h3>${para(w.problem)}
        <h3>What it does</h3>${para(w.what)}
        <h3>How I built it</h3>${para(w.how)}
        <h3>Built with</h3><p class="tags">${(k.tags || []).map((t) => `<span>${esc(t)}</span>`).join('')}</p>
      </article>`;
  } else {
    fullBtn.hidden = true;
    panelBody.innerHTML = `
      <nav class="about-nav" aria-label="About me sections">${kids.about.map((a) => `
        <button type="button" data-id="${a.id}"${a.id === k.id ? ' aria-current="true"' : ''}><span class="k-ref">${a.ref}</span>${esc(a.title)}</button>`).join('')}
      </nav>
      <article class="notes about">
        <p class="lead">${esc(k.summary)}</p>
        ${(k.blocks || []).map(block).join('')}
      </article>`;
    panelBody.querySelectorAll('.about-nav button').forEach((btn) => btn.addEventListener('click', () => go({ branch: 'about', item: btn.dataset.id })));
  }
  // zoom out of the node that was clicked
  const el = nodes.get(`k:${state.branch}:${state.item}`)?.el;
  const r = el && el.getClientRects().length ? el.getBoundingClientRect() : null;
  panel.hidden = false;
  const first = !prev.item;
  if (r && first && !reduced.matches && !isNarrow()) {
    const vw = innerWidth, vh = innerHeight;
    panel.animate([
      { clipPath: `inset(${r.top}px ${vw - r.right}px ${vh - r.bottom}px ${r.left}px round 10px)`, opacity: 0.6 },
      { clipPath: 'inset(0px 0px 0px 0px round 0px)', opacity: 1 }
    ], { duration: 560, easing: 'cubic-bezier(.7,0,.2,1)' });
  }
  stage.classList.add('is-zoomed');
  $('.panel-back').focus({ preventScroll: true });
}
function closePanel() {
  if (panel.hidden) return;
  stage.classList.remove('is-zoomed');
  const done = () => { panel.hidden = true; panelBody.innerHTML = ''; };
  if (reduced.matches) return done();
  panel.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(.97)' }], { duration: 220, easing: 'ease-in' }).onfinish = done;
}

/* ---------- chrome: breadcrumb, back, status, hint ---------- */
const crumbs = $('.crumbs');
const back = $('.back');
back.addEventListener('click', up);
document.querySelectorAll('[data-go="hub"]').forEach((el) => el.addEventListener('click', () => go({ branch: null, item: null })));
function chrome() {
  const parts = [{ label: 'Hub', to: { branch: null, item: null } }];
  if (state.branch) parts.push({ label: B[state.branch].label, to: { branch: state.branch, item: null }, c: B[state.branch].color });
  if (state.item) parts.push({ label: findKid(state.branch, state.item).title, to: null });
  crumbs.innerHTML = parts.map((p, i) => i === parts.length - 1
    ? `<span aria-current="page"${p.c ? ` style="--c:${p.c}"` : ''}>${esc(p.label)}</span>`
    : `<button type="button" data-i="${i}"${p.c ? ` style="--c:${p.c}"` : ''}>${esc(p.label)}</button><span class="sep" aria-hidden="true">/</span>`).join('');
  crumbs.querySelectorAll('button').forEach((btn) => btn.addEventListener('click', () => go(parts[+btn.dataset.i].to)));
  back.hidden = !state.branch;
  $('.status-text').textContent = `${branches.length} branches · ${total} projects`;
  $('.hint').innerHTML = state.branch ? '' : `<p>Trainee project manager in fire door manufacturing for UK hospital projects. I build tools and games with AI.</p><span>Pick a branch to explore</span>`;
  if (!state.item) document.title = state.branch ? `${B[state.branch].label} · ${NAME}` : TITLE;
}

/* ---------- mobile: tap-to-expand tree ---------- */
const tree = $('.tree');
const isNarrow = () => matchMedia('(max-width: 760px)').matches;
tree.innerHTML = `
  <div class="t-hub"><span class="hub-jp">JP</span><div><h1>${NAME}</h1><p>Trainee project manager in fire door manufacturing for UK hospital projects. I build tools and games with AI.</p></div></div>
  <ul class="t-branches">${branches.map((b) => `
    <li class="t-branch" style="--c:${b.color}" data-b="${b.id}">
      <button type="button" class="t-head" aria-expanded="false" aria-controls="t-${b.id}">
        <span class="b-dot" aria-hidden="true"></span><span class="t-label">${esc(b.label)}</span><span class="b-count">${kids[b.id].length}</span>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
      </button>
      <ul class="t-kids" id="t-${b.id}">${kids[b.id].map((k) => `
        <li><button type="button" class="t-kid" data-b="${b.id}" data-k="${k.id}">
          <span class="k-ref">${k.ref}</span><span class="t-text"><b>${esc(k.title)}</b><span>${esc(k.summary)}</span></span>
        </button></li>`).join('')}
      </ul>
    </li>`).join('')}
  </ul>`;
tree.querySelectorAll('.t-head').forEach((h) => h.addEventListener('click', () => {
  const id = h.parentElement.dataset.b;
  go({ branch: state.branch === id ? null : id, item: null });
}));
tree.querySelectorAll('.t-kid').forEach((k) => k.addEventListener('click', () => go({ branch: k.dataset.b, item: k.dataset.k })));
function syncTree() {
  tree.querySelectorAll('.t-branch').forEach((li) => {
    const open = li.dataset.b === state.branch;
    li.classList.toggle('is-open', open);
    $('.t-head', li).setAttribute('aria-expanded', open);
  });
}

/* ---------- render ---------- */
function render(prev = { branch: null, item: null }) {
  chrome();
  syncTree();
  peekClose();
  if (prev.branch !== state.branch || !tween) applyLayout(true);
  if (state.item) openPanel(prev); else closePanel();
  if (!state.item && prev.item) nodes.get(`k:${prev.branch}:${prev.item}`)?.el.focus({ preventScroll: true });
}

/* ---------- keyboard ---------- */
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && (state.branch || state.item)) { e.preventDefault(); up(); return; }
  if (state.item || isNarrow()) return;
  if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return;
  const a = document.activeElement;
  if (!a || !a.classList.contains('node')) return;
  const ring = state.branch
    ? [...layer.querySelectorAll(`.kid[data-branch="${state.branch}"]`)]
    : [...layer.querySelectorAll('.branch')];
  if (a.classList.contains('kid') && e.key === 'ArrowLeft') { e.preventDefault(); nodes.get(`b:${state.branch}`).el.focus(); return; }
  if (a.classList.contains('branch') && state.branch && e.key === 'ArrowRight') { e.preventDefault(); ring[0]?.focus(); return; }
  const i = ring.indexOf(a);
  if (i < 0) return;
  e.preventDefault();
  const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1;
  ring[(i + d + ring.length) % ring.length].focus();
});

/* ---------- boot ---------- */
let sized = false;
new ResizeObserver(() => { if (!sized) { sized = true; return; } applyLayout(false); }).observe(stage);
// first paint: everything grows out of the hub
nodes.forEach((n) => { n.x = stage.clientWidth / 2; n.y = stage.clientHeight / 2 + 10; n.s = 0.4; n.o = 0; });
nodes.get('hub').s = 0.8;
state = fromHash();
if (state.branch && !B[state.branch]) state = { branch: null, item: null };
if (state.item && !findKid(state.branch, state.item)) state.item = null;
history.replaceState(null, '', hashFor(state));
render({ branch: null, item: null });
requestAnimationFrame(frame);
