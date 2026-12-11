import './design.css';
import './style.css';
import page from './page.html?raw';
import { mount } from './dc.js';
import { Component } from './component.js';
import { about, find, label, colour, projectsIn } from './data.js';

const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// anything in [square brackets] is a placeholder still to fill in: show it in red
const fill = (s) => esc(s).replace(/\[[^\]]+\]/g, (m) => `<span class="todo">${m}</span>`);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const NAME = 'Jonathan Palmer';
const TITLE = document.title;

/* ---------- the design page ---------- */
mount($('#app'), page, new Component());

/* ---------- About me blocks ---------- */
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

/* ---------- project / About panel, opened by #/<branch>/<id> ---------- */
const panel = $('.panel');
const body = $('.panel-body');
const full = $('.panel-full');
let openKey = null, returnTo = null, scrollY = 0;

function open(branch, id) {
  const k = find(branch, id);
  if (!k) return close();
  const key = `${branch}/${id}`;
  if (key === openKey) return;
  const first = !openKey;
  if (first) { returnTo = document.activeElement; scrollY = window.scrollY; }
  openKey = key;
  panel.style.setProperty('--c', colour(branch));
  $('.panel-back span').textContent = branch === 'about' ? 'Back to the system' : `Back to ${label(branch).toLowerCase()}`;
  $('.panel-ref').textContent = `${k.ref} · ${label(branch)}`;
  $('#panel-title').textContent = k.title;
  document.title = `${k.title} · ${NAME}`;
  if (k.kind === 'project') {
    const w = k.writeup || {};
    const para = (t) => `<p>${fill(t || '[Add this]')}</p>`;
    full.hidden = !k.demo;
    if (k.demo) full.href = k.demo;
    body.innerHTML = `
      <div class="demo">${k.demo
        ? `<iframe src="${esc(k.demo)}" title="${esc(k.title)} live demo" allow="fullscreen; autoplay; gamepad"></iframe>`
        : k.process
          ? `<ol class="steps">${k.process.map((s, i) => `<li><span class="n">${String(i + 1).padStart(2, '0')}</span><div><h3>${esc(s.title)}</h3><p>${fill(s.detail)}</p></div></li>`).join('')}</ol>`
          : `<div class="demo-blank"><span class="k-ref">${k.code}</span><p>${k.status === 'soon' ? 'Still being built. The demo lands here when it is ready.' : 'The live demo goes here once its files are added.'}</p></div>`}</div>
      <article class="notes">
        <p class="lead">${esc(k.summary)}</p>
        <h3>The problem</h3>${para(w.problem)}
        <h3>What it does</h3>${para(w.what)}
        <h3>How I built it</h3>${para(w.how)}
        <h3>Built with</h3><p class="tags">${(k.tags || []).map((t) => `<span>${esc(t)}</span>`).join('')}</p>
      </article>`;
  } else {
    full.hidden = true;
    body.innerHTML = `
      <nav class="about-nav" aria-label="About me sections">${about.map((a) => `
        <a href="#/about/${a.id}"${a.id === k.id ? ' aria-current="true"' : ''}><span class="k-ref">${a.ref}</span>${esc(a.title)}</a>`).join('')}
      </nav>
      <article class="notes about"><p class="lead">${esc(k.summary)}</p>${(k.blocks || []).map(block).join('')}</article>`;
  }
  panel.hidden = false;
  document.body.classList.add('panel-open');
  if (first && !reduced.matches) panel.animate([{ opacity: 0, transform: 'scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.7,.2,1)' });
  $('.panel-back').focus({ preventScroll: true });
}
function close() {
  if (!openKey) return;
  openKey = null;
  document.title = TITLE;
  document.body.classList.remove('panel-open');
  const done = () => { panel.hidden = true; body.innerHTML = ''; };
  if (reduced.matches) done();
  else panel.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180 }).onfinish = done;
  window.scrollTo(0, scrollY);
  returnTo?.focus?.({ preventScroll: true });
}
function back() {
  // leave the panel without adding a history step, so the page stays where it was
  history.pushState(null, '', location.pathname + location.search);
  close();
}
$('.panel-back').addEventListener('click', back);
addEventListener('keydown', (e) => { if (e.key === 'Escape' && openKey) back(); });

function route() {
  const m = location.hash.match(/^#\/([\w-]+)\/([\w-]+)/);
  if (m) open(m[1], m[2]); else close();
}
addEventListener('hashchange', route);
route();

// dev check: every project shows on a wheel
if (import.meta.env.DEV) console.info('projects:', ['work', 'games', 'misc'].map((b) => `${b} ${projectsIn(b).length}`).join(', '));
