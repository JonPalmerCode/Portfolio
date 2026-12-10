// Ported from the Claude Design canvas (JP/OS, page 1). Data now comes from projects.json.
import { DCLogic } from './dc.js';
import { automations, projectsIn } from './data.js';

export class Component extends DCLogic {
  constructor(p) { super(p); this.state = { auto: 0, work: 0, games: 0, misc: 0, mod: 2, item: 0, flip: 0, dflip: 0 }; }
  wheel(id, kicker, title, prefix, items) {
    const n = items.length;
    const cur = ((this.state[id] % n) + n) % n;
    const go = (i) => this.setState({ [id]: ((i % n) + n) % n });
    const offs = n >= 5 ? [-2, -1, 0, 1, 2] : n >= 3 ? [-1, 0, 1] : n === 2 ? [0, 1] : [0];
    const look = {
      0: 'width: 440px; opacity: 1; border: 1px solid #2A5A7E; background: #0A1A2C; padding: 28px;',
      1: 'width: 300px; opacity: 0.5; border: 1px solid #17324D; background: #081525; padding: 22px;',
      2: 'width: 240px; opacity: 0.22; border: 1px solid #17324D; background: #081525; padding: 20px;'
    };
    const pad = (x) => (x < 10 ? '0' : '') + x;
    const cards = offs.map((o) => {
      const i = (cur + o + n) % n;
      const a = Math.abs(o);
      return {
        ...items[i],
        ref: prefix + '.' + pad(i + 1),
        href: items[i].href,
        active: o === 0,
        style: 'position: relative; flex: 0 0 auto; box-sizing: border-box; ' + look[a],
        livePreview: o === 0 ? items[i].preview : '',
        thumbStyle: 'position: relative; overflow: hidden; height: ' + (a === 0 ? 150 : a === 1 ? 110 : 90) + 'px; border: 1px solid #17324D; background-color: #071222; background-image: linear-gradient(rgba(95,211,232,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(95,211,232,0.07) 1px, transparent 1px); background-size: 16px 16px; display: flex; align-items: center; justify-content: center; font-family: Space Grotesk, sans-serif; font-weight: 500; font-size: ' + (a === 0 ? 44 : 30) + 'px; color: #5FD3E8',
        pick: () => go(i)
      };
    });
    const dots = items.map((p, i) => ({
      label: p.title,
      style: 'width: ' + (i === cur ? 28 : 10) + 'px; height: 4px; padding: 0; border: 0; cursor: pointer; background: ' + (i === cur ? '#5FD3E8' : '#1F4766'),
      pick: () => go(i)
    }));
    return { id, kicker, title, cards, dots, counter: '[' + pad(cur + 1) + '/' + pad(n) + '] ' + prefix + '.' + pad(cur + 1), prev: () => go(cur - 1), next: () => go(cur + 1) };
  }
  renderVals() {
    const A = automations;
    const ai = this.state.auto;
    const cur = A[ai];
    const autos = A.map((a, i) => ({
      ...a,
      pick: () => this.setState({ auto: i }),
      style: 'all: unset; cursor: pointer; display: block; box-sizing: border-box; padding: 16px 18px; ' + (i === ai ? 'border: 1px solid #5FD3E8; background: #0A1A2C;' : 'border: 1px solid #17324D; background: rgba(8,21,37,0.6);')
    }));
    const flow = [];
    cur.stages.forEach((s, i) => {
      const human = s[0] === 'CHECK';
      flow.push({
        isStage: true, isLink: false, id: 'N' + (i + 1), type: s[0], title: s[1], detail: s[2],
        style: 'flex: 1 1 150px; max-width: 200px; box-sizing: border-box; padding: 14px 14px 16px; background: #0A1A2C; border: 1px solid ' + (human ? '#F2B544' : '#2A5A7E') + ';',
        typeStyle: 'color: ' + (human ? '#F2B544' : '#5FD3E8')
      });
      if (i < cur.stages.length - 1) flow.push({ isStage: false, isLink: true });
    });
    const P = (branch) => projectsIn(branch).map((p) => ({
      code: p.code, title: p.title, desc: p.summary, skills: (p.tags || []).join(' · '),
      href: `#/${branch}/${p.id}`, status: p.status === 'soon' ? 'COMING SOON' : 'LIVE',
      preview: p.demo && p.demo.startsWith('/') ? p.demo : ''
    }));
    const work = P('work'), games = P('games'), misc = P('misc');

    const p2 = (x) => (x < 10 ? '0' : '') + x;
    const live = { cta: 'Run demo', more: 'Open project page →' };
    const MODS = [
      { num: '01', label: 'AUTOMATION', prefix: 'A', amber: true, items: A.map((a, i) => ({ code: 'A' + (i + 1), title: a.name, desc: a.desc, skills: a.io, href: '#automation', cta: 'View blueprint', more: 'Open in Automation Lab ↓', status: 'IN DESIGN' })) },
      { num: '02', label: 'WORK', prefix: 'W', items: work.map((w) => ({ ...live, ...w })) },
      { num: '03', label: 'GAMES', prefix: 'G', items: games.map((w) => ({ ...live, ...w })) },
      { num: '04', label: 'MISC', prefix: 'X', items: misc.map((w) => ({ ...live, ...w })) }
    ];
    const mi = this.state.mod, M = MODS[mi];
    const ii = Math.min(this.state.item, M.items.length - 1);
    const fl = this.state.flip % 2, dfl = this.state.dflip % 2;
    const accent = M.amber ? '#F2B544' : '#5FD3E8';
    const H = (x, y, l, c, lv, cls) => ({ cls: cls || '', live: !!lv, style: 'position: absolute; left: ' + x + 'px; top: ' + y + 'px; width: ' + l + 'px; height: 1px; background: ' + c });
    const V = (x, y, l, c, cls) => ({ cls: cls || '', live: false, style: 'position: absolute; left: ' + x + 'px; top: ' + y + 'px; width: 1px; height: ' + l + 'px; background: ' + c });
    const mc = [120, 240, 360, 480];
    const my = mc[mi];
    const n = M.items.length;
    const kc = M.items.map((_, i) => Math.round(300 + (i - (n - 1) / 2) * 96));
    const lines = [];
    lines.push(H(164, 300, 36, accent, true));
    lines.push(V(200, 120, 360, '#1F4766'));
    lines.push(V(200, Math.min(300, my), Math.abs(300 - my) + 1, accent));
    mc.forEach((c, i) => lines.push(H(200, c, 36, i === mi ? accent : '#1F4766', i === mi)));
    const g = 'g' + fl;
    lines.push(H(436, my, 44, accent, true, g));
    const top = Math.min(my, kc[0]), bot = Math.max(my, kc[n - 1]);
    lines.push(V(480, top, bot - top + 1, '#2A5A7E', g));
    lines.push(V(480, Math.min(my, kc[ii]), Math.abs(my - kc[ii]) + 1, accent, g));
    kc.forEach((c, i) => lines.push(H(480, c, 40, i === ii ? accent : '#2A5A7E', i === ii, g)));
    lines.push(H(760, kc[ii], 20, accent, false, 'd' + dfl));
    const mods = MODS.map((m, i) => {
      const on = i === mi, ac = m.amber ? '#F2B544' : '#5FD3E8';
      return {
        num: m.num, label: m.label, count: p2(m.items.length) + (m.amber ? ' · drafting' : ' · live'),
        pick: () => this.setState({ mod: i, item: 0, flip: this.state.flip + 1, dflip: this.state.dflip + 1 }),
        style: 'all: unset; cursor: pointer; position: absolute; left: 236px; top: ' + (mc[i] - 36) + 'px; width: 200px; height: 72px; box-sizing: border-box; padding: 10px 14px; display: flex; flex-direction: column; justify-content: center; gap: 2px; font-family: JetBrains Mono, monospace; border: 1px solid ' + (on ? ac : '#1F4766') + '; background: ' + (on ? '#0A1A2C' : '#081525'),
        labelStyle: 'font-family: Space Grotesk, sans-serif; font-size: 18px; font-weight: 500; color: ' + (on ? ac : '#9FB3C8')
      };
    });
    const kids = M.items.map((it, i) => {
      const on = i === ii;
      return {
        code: it.code, title: it.title, ref: M.prefix + '.' + p2(i + 1), cls: g,
        pick: () => this.setState({ item: i, dflip: this.state.dflip + 1 }),
        style: 'all: unset; cursor: pointer; position: absolute; left: 520px; top: ' + (kc[i] - 28) + 'px; width: 240px; height: 56px; box-sizing: border-box; padding: 0 12px; display: flex; align-items: center; gap: 12px; animation-delay: ' + (i * 70) + 'ms; border: 1px solid ' + (on ? accent : '#1F4766') + '; background: ' + (on ? '#0A1A2C' : '#081525'),
        codeStyle: 'flex: none; width: 36px; height: 36px; display: flex; align-items: center; justify-content: center; border: 1px solid #2A5A7E; font-family: JetBrains Mono, monospace; font-size: 12px; color: ' + accent
      };
    });
    const si = M.items[ii];
    const sel = { ...si, ref: M.prefix + '.' + p2(ii + 1), statusStyle: 'color: ' + (si.status === 'LIVE' ? '#5FD3E8' : '#F2B544') };
    return {
      lines, mods, kids, sel, selCls: 'd' + dfl, path: M.label + ' / ' + sel.ref, levelTwo: M.label,
      autos, flow,
      cur: { ...cur, count: (cur.stages.length < 10 ? '0' : '') + cur.stages.length },
      wheels: [
        ...[['work', '// 02 — WORK TOOLS', 'Built for the day job.', 'W', work], ['games', '// 03 — GAMES', 'Built for fun.', 'G', games], ['misc', '// 04 — MISC', 'Everything else.', 'X', misc]]
          .filter((w) => w[4].length).map((w) => this.wheel(...w))
      ]
    };
  }
}
