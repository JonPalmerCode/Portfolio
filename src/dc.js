// A tiny runtime for the Claude Design markup: {{holes}}, <sc-for>, <sc-if>, onClick="{{fn}}".
// It renders the template to HTML and patches the page with morphdom, so CSS transitions,
// SVG animations and focus survive every state change, the same as in the design canvas.
import morphdom from 'morphdom';

export class DCLogic {
  constructor(props = {}) { this.props = props; this.state = {}; this._update = null; }
  setState(patch) {
    Object.assign(this.state, typeof patch === 'function' ? patch(this.state) : patch);
    this._update && this._update();
  }
  forceUpdate() { this._update && this._update(); }
}

const HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;
const WHOLE = /^\{\{\s*([^}]+?)\s*\}\}$/;
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function lookup(scope, path) {
  path = path.trim();
  if (path === 'true') return true;
  if (path === 'false') return false;
  if (/^-?\d+(\.\d+)?$/.test(path)) return Number(path);
  return path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), scope);
}
const fill = (text, scope) => text.replace(HOLE, (_, p) => { const v = lookup(scope, p); return v == null ? '' : String(v); });

export function mount(container, template, component) {
  const tpl = document.createElement('template');
  tpl.innerHTML = template;
  const staticCache = new WeakMap();
  let handlers = [];

  const isStatic = (el) => {
    if (!staticCache.has(el)) staticCache.set(el, !el.outerHTML.includes('{{') && !el.querySelector('sc-for, sc-if') && !/^sc-/.test(el.localName));
    return staticCache.get(el);
  };

  function attrs(el, scope) {
    let out = '';
    for (const a of el.attributes) {
      if (a.name.startsWith('hint-')) continue;
      const whole = a.value.match(WHOLE);
      if (/^on[a-z]/i.test(a.name) && whole) {
        const fn = lookup(scope, whole[1]);
        if (typeof fn === 'function') { handlers.push(fn); out += ` data-on-${a.name.slice(2).toLowerCase()}="${handlers.length - 1}"`; }
        continue;
      }
      out += ` ${a.name}="${esc(fill(a.value, scope))}"`;
    }
    return out;
  }

  function kids(node, scope) { let s = ''; for (const c of node.childNodes) s += walk(c, scope); return s; }

  function walk(node, scope) {
    if (node.nodeType === 3) return esc(fill(node.data, scope)).replace(/&quot;/g, '"');
    if (node.nodeType !== 1) return '';
    const tag = node.localName;
    if (tag === 'sc-for') {
      const list = lookup(scope, (node.getAttribute('list') || '').replace(/[{}]/g, '')) || [];
      const as = node.getAttribute('as') || 'item';
      return list.map((item, i) => kids(node, { ...scope, [as]: item, $index: i })).join('');
    }
    if (tag === 'sc-if') {
      return lookup(scope, (node.getAttribute('value') || '').replace(/[{}]/g, '')) ? kids(node, scope) : '';
    }
    if (isStatic(node)) return node.outerHTML;
    return `<${tag}${attrs(node, scope)}>${VOID.has(tag) ? '' : kids(node, scope) + `</${tag}>`}`;
  }

  let queued = false;
  function update() {
    if (queued) return;
    queued = true;
    queueMicrotask(() => {
      queued = false;
      handlers = [];
      const html = kids(tpl.content, component.renderVals());
      morphdom(container, `<div>${html}</div>`, { childrenOnly: true });
    });
  }
  component._update = update;

  ['click', 'input', 'change'].forEach((type) => container.addEventListener(type, (e) => {
    const el = e.target.closest(`[data-on-${type}]`);
    if (el && container.contains(el)) handlers[+el.getAttribute(`data-on-${type}`)]?.(e);
  }));
  update();
  return update;
}
