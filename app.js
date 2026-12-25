import { TYPES } from './intrebari.js';
import { answer, choose, dayKey, streak, DONE } from './plan.js';
import { newTypes, applyMistakes } from './noi.js';

const $ = s => document.querySelector(s), view = $('#view');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
let by, groups, ORDER;
function index() { // ordinea tipurilor noi: câte unul din fiecare capitol, începând cu sistemele
  by = Object.fromEntries(TYPES.map(t => [t.id, t]));
  groups = [...new Set(TYPES.map(t => t.cat))].map(c => TYPES.filter(t => t.cat === c).map(t => t.id));
  ORDER = []; for (let i = 0; ORDER.length < TYPES.length; i++) for (const g of groups) if (g[i]) ORDER.push(g[i]);
}
index();

const KEY = 'mate-minte';
let D; try { D = JSON.parse(localStorage.getItem(KEY)); } catch { /* se ia de la zero */ }
D = { t: {}, days: {}, ...(D || {}) };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch { $('#warn').hidden = false; } };
let run = null; // { list, i, q, picked, right, wrong, again }

const plural = (n, one, more) => n === 1 ? one : `${n} ${more}`;
function home() {
  const today = dayKey(), n = streak(D.days, today), did = D.days[today] || 0, due = ORDER.filter(i => D.t[i]?.due && D.t[i].due <= today).length;
  view.innerHTML = `<div class="stack home"><h1>Mate în minte</h1>
    <p class="big">${did ? 'Ai lucrat azi.' : '5 întrebări, fără foaie.'}</p>
    ${n > 1 ? `<p class="dim">${n} zile la rând</p>` : ''}${due ? `<p class="dim">${plural(due, 'Un tip de greșeală', 'tipuri de greșeli')} de repetat azi</p>` : ''}
    <button class="btn" data-act="start">${did ? 'Încă 5' : 'Începe'}</button></div>
    ${groups.map(g => { const ok = g.filter(i => D.t[i]?.s >= DONE).length; return `<section><h2>${esc(by[g[0]].cat)}</h2>${ok ? `<p class="dim small">${ok} din ${g.length} stăpânite</p>` : ''}<ul>${g.map(i => `<li><span>${esc(by[i].name)}</span>${status(i, today)}</li>`).join('')}</ul></section>`; }).join('')}`;
  scrollTo(0, 0);
}
function status(id, today) {
  const s = D.t[id]; if (!s) return '<span class="dim small">nou</span>';
  const l = s.s >= DONE ? 'stăpânit' : s.s === 0 ? (s.foaie ? 'greșit pe foaie' : 'de reluat') : `corect de ${s.s === 1 ? 'o dată' : s.s + ' ori'}`;
  return `<span class="small ${s.s === 0 ? 'bad' : s.s >= DONE ? 'ok' : 'dim'}">${l}</span>`;
}
function start() { run = { list: choose(ORDER, D.t, dayKey()), i: 0, right: 0, wrong: [], again: new Set() }; ask(); }
function ask() {
  const q = by[run.list[run.i]].make(), order = q.opts.map((_, i) => i).sort(() => Math.random() - .5);
  run.q = { ...q, order }; run.picked = null; draw(); scrollTo(0, 0);
}
function draw() {
  const { q, picked, list, i } = run, cell = c => `<span>${esc(c)}</span>`;
  view.innerHTML = `<div class="top"><button class="link" data-act="home">Ieși</button><div class="dots" role="img" aria-label="Întrebarea ${i + 1} din ${list.length}">${list.map((_, k) => `<i class="${k < i ? 'past' : k === i ? 'now' : ''}"></i>`).join('')}</div></div>
    <div class="stack"><p class="dim small">${esc(by[list[i]].cat)}${run.again.has(i) ? ' · încă o dată' : ''}</p><h1 class="ask">${esc(q.ask)}</h1>
    ${q.math ? `<p class="math">${esc(q.math)}</p>` : ''}${q.sys ? `<div class="sys math">${q.sys.map(l => `<div>${esc(l)}</div>`).join('')}</div>` : ''}
    ${q.mat ? `<div class="mat math" style="grid-template-columns:repeat(${q.mat[0].length},auto)">${q.mat.flat().map(cell).join('')}</div>` : ''}
    <div class="opts">${q.order.map(k => `<button data-act="pick" data-k="${k}" ${picked === null ? '' : 'disabled'} class="${picked === null ? '' : k === 0 ? 'right' : k === picked ? 'wrong' : 'off'}">${picked !== null && (k === 0 || k === picked) ? `<b aria-hidden="true">${k === 0 ? '✓' : '✗'}</b>` : ''}<span>${esc(q.opts[k])}</span></button>`).join('')}</div>
    <div id="fb" aria-live="polite">${picked === null ? '' : `<div class="why"><p class="${picked === 0 ? 'ok' : 'bad'}"><b>${picked === 0 ? 'Corect.' : 'Nu chiar.'}</b></p><p>${esc(q.why)}</p></div><button class="btn" data-act="next">Mai departe</button>`}</div></div>`;
}
function choosePick(k) {
  if (run.picked !== null) return;
  const id = run.list[run.i], ok = k === 0, today = dayKey(); run.picked = k;
  if (!run.again.has(run.i)) { // a doua încercare din aceeași zi e doar antrenament
    D.t[id] = answer(D.t[id], ok, today);
    if (ok) run.right++; else { run.wrong.push([id, run.q.why]); run.list.push(id); run.again.add(run.list.length - 1); }
  }
  D.days[today] = (D.days[today] || 0) + 1; save(); draw(); $('[data-act=next]').focus({ preventScroll: true }); $('#fb').scrollIntoView({ block: 'nearest' });
}
function finish() {
  const total = run.list.length - run.again.size;
  view.innerHTML = `<div class="stack home"><h1>${run.right} din ${total} din prima</h1>
    ${run.wrong.length ? `<p class="dim">Pe astea le reiei mâine:</p><ul>${run.wrong.map(([id, why]) => `<li class="col"><b>${esc(by[id].name)}</b><span class="dim">${esc(why)}</span></li>`).join('')}</ul>` : '<p class="big">Fără nicio greșeală.</p>'}
    <button class="btn" data-act="home">Gata pe azi</button><button class="btn alt" data-act="start">Încă 5</button></div>`;
  run = null; scrollTo(0, 0);
}
const acts = { start, home: () => { run = null; home(); }, pick: b => choosePick(Number(b.dataset.k)), next: () => { run.i++; run.i < run.list.length ? ask() : finish(); } };
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b) acts[b.dataset.act](b); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && !run && $('.home')) { home(); sync(); } });
async function sync() { // fără internet merge copia salvată
  let d; try { d = await (await fetch('noi.json')).json(); } catch { return; }
  const add = newTypes(d, new Set(Object.keys(by))); if (add.length) { TYPES.push(...add); index(); }
  const n = applyMistakes(d, D, new Set(Object.keys(by))); if (n) save();
  if ((n || add.length) && !run && $('[data-act=start]')) home();
}
home(); sync();
navigator.storage?.persist?.();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(e => console.warn('Fără mod offline:', e.message));
