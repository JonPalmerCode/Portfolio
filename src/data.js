import data from './data/projects.json';

export const branches = data.branches;
export const B = Object.fromEntries(branches.map((b) => [b.id, b]));
export const about = data.about.map((a, i) => ({ ...a, branch: 'about', kind: 'about', ref: 'A' + String(i + 1).padStart(2, '0') }));
export const automations = data.automations;

// Projects, with the common slips caught when adding one by hand.
const seen = new Set();
export const projects = [];
data.projects.forEach((p) => {
  if (!p.id || !p.title || !B[p.branch] || seen.has(p.id)) {
    console.warn(`projects.json: skipped "${p.title || p.id}". It needs a unique id, a title and a branch of ${branches.map((b) => b.id).join(', ')}.`);
    return;
  }
  seen.add(p.id);
  projects.push({
    tags: [], writeup: {}, status: 'live', summary: '',
    code: p.title.replace(/[^A-Za-z ]/g, '').split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase(),
    ...p, kind: 'project'
  });
});
const prefix = { work: 'W', games: 'G', misc: 'X' };
branches.forEach((b) => projects.filter((p) => p.branch === b.id).forEach((p, i) => (p.ref = (prefix[b.id] || 'P') + '.' + String(i + 1).padStart(2, '0'))));

export const projectsIn = (branch) => projects.filter((p) => p.branch === branch);
export const find = (branch, id) => (branch === 'about' ? about : projectsIn(branch)).find((k) => k.id === id);
export const label = (branch) => (branch === 'about' ? 'About me' : B[branch]?.label);
export const colour = (branch) => (branch === 'about' ? '#B9A6FF' : B[branch]?.color || '#5FD3E8');
