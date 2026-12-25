// Greșelile noi din sesiunile de mate vin din noi.json, citit la fiecare deschidere.
const text = (s, max) => typeof s === 'string' && s.trim() && s.length <= max;
const okQ = q => q && text(q.ask, 200) && text(q.why, 400) && Array.isArray(q.opts) && q.opts.length >= 3 && q.opts.length <= 4 && q.opts.every(o => text(o, 80)) && new Set(q.opts).size === q.opts.length
  && (q.math === undefined || text(q.math, 80)) && (q.sys === undefined || (Array.isArray(q.sys) && q.sys.every(l => text(l, 60))))
  && (q.mat === undefined || (Array.isArray(q.mat) && q.mat.length && q.mat.every(r => Array.isArray(r) && r.length === q.mat[0].length && r.every(c => text(c, 12)))));
export function newTypes(d, have) { // tipuri care nu există încă în aplicație, cu întrebări scrise de mână
  return (Array.isArray(d?.tipuri) ? d.tipuri : []).filter(t => t && text(t.id, 40) && !have.has(t.id) && text(t.name, 60) && Array.isArray(t.q)).map(t => {
    const q = t.q.filter(okQ); let i = Math.floor(Math.random() * q.length);
    return { id: t.id, cat: text(t.cat, 30) ? t.cat : 'Greșeli noi', name: t.name, make: () => q[i++ % q.length], n: q.length };
  }).filter(t => t.n);
}
export function applyMistakes(d, D, have) { // o greșeală nouă aduce tipul primul la rând, o singură dată
  D.g = D.g || {}; let n = 0;
  for (const g of Array.isArray(d?.greseli) ? d.greseli : []) {
    if (!have.has(g?.tip) || !/^\d{4}-\d\d-\d\d$/.test(g.data) || (D.g[g.tip] || '') >= g.data) continue;
    D.g[g.tip] = g.data; const s = D.t[g.tip];
    if (s && s.last > g.data) continue; // l-ai exersat deja după greșeală
    D.t[g.tip] = { n: 0, ok: 0, last: g.data, ...s, s: 0, due: g.data, foaie: true }; n++;
  }
  return n;
}
