// Fiecare tip face o întrebare nouă, cu alte numere. opts[0] e răspunsul corect; restul sunt greșeli tipice.
// „t” spune testelor cum să verifice răspunsul pe altă cale; aplicația nu îl folosește.
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[R(0, a.length - 1)];
const nz = (a, b) => { let n; do n = R(a, b); while (!n); return n; };
const N = n => String(n).replace('-', '−');
const P = n => n < 0 ? `(${N(n)})` : String(n);
// sum([[2,'x'],[-1,'y'],[3,'']]) → „2x − y + 3”
export function sum(ts) {
  const out = ts.filter(t => t[0]).map(([c, v], i) => {
    const a = Math.abs(c), body = v && a === 1 ? v : `${a}${v}`;
    return i ? `${c < 0 ? '−' : '+'} ${body}` : (c < 0 ? '−' : '') + body;
  }).join(' ');
  return out || '0';
}
const nums = (c, ...w) => { // variante numerice, completate cu valori apropiate
  const s = [...new Set([c, ...w])];
  for (const d of [1, -1, 2, -2, 3]) if (s.length < 4 && !s.includes(c + d)) s.push(c + d);
  return s.slice(0, 4).map(N);
};
const set = a => `{${a.map(N).join(', ')}}`;
const det2 = (a, b, c, d) => a * d - b * c;

export const TYPES = [
  /* ---------- Sisteme și rang ---------- */
  { id: 'scd', cat: 'Sisteme', name: 'Soluție unică: ce valori excluzi', make() {
    const a = nz(-5, 5); let b; do b = nz(-5, 5); while (b === a);
    const [x, y] = [a, b].sort((p, q) => p - q);
    return { ask: 'Un sistem 3×3 are determinantul de mai jos. Când are soluție unică?', math: `det A = (${sum([[1, 'm'], [-a, '']])})(${sum([[1, 'm'], [-b, '']])})`,
      opts: [`m ∈ ℝ \\ ${set([x, y])}`, `m ∈ ${set([x, y])}`, `m ∈ ℝ \\ ${set([-x, -y].sort((p, q) => p - q))}`, 'm ∈ ℝ'].filter((o, i, l) => l.indexOf(o) === i),
      why: 'Soluție unică ⇔ det A ≠ 0. Rezolvi det A = 0 și excluzi valorile găsite.', t: { roots: [a, b] } };
  } },
  { id: 'rang-minor', cat: 'Sisteme', name: 'Rangul nu e valoarea minorului', make() {
    const v = pick([3, 4, 5, -3, 1, 7]);
    return pick([
      { ask: `A este 3×3, det A = 0 și un minor de ordin 2 are valoarea ${N(v)}. Cât e r(A)?`, opts: ['2', ...['3', '1', N(Math.abs(v) > 3 ? v : 0)]], why: `Contează ordinul minorului nenul, nu valoarea lui. Minorul e de ordin 2 și nu e 0, deci r(A) = 2.` },
      { ask: `A este 3×3 și det A = ${N(v)}. Cât e r(A)?`, opts: ['3', '2', '1', '0'], why: 'det A ≠ 0 ⇒ r(A) = 3, adică ordinul matricei.' },
      { ask: `A este 3×3, det A = 0, toți minorii de ordin 2 sunt 0, iar un element este ${N(v)}. Cât e r(A)?`, opts: ['1', '2', '0', '3'], why: 'Rang 1 ⇔ det A = 0 și toți minorii de ordin 2 sunt 0, dar matricea nu e nulă.' }]);
  } },
  { id: 'nr-dc', cat: 'Sisteme', name: 'Câți Δc calculezi', make() {
    const e = R(2, 4), n = R(3, 4), r = R(Math.max(1, e - 2), Math.min(e, n));
    return { ask: `Sistem cu ${e} ecuații și ${n} necunoscute, r(A) = ${r}. Câți Δc calculezi?`, opts: nums(e - r, n - r, e, r).filter(x => !x.startsWith('−')),
      why: `Numărul de Δc = ecuații − r(A) = ${e} − ${r} = ${e - r}.${e === r ? ' Nu există Δc, deci sistemul e compatibil.' : ''}`, t: { num: `${e}-${r}` } };
  } },
  { id: 'tip', cat: 'Sisteme', name: 'Simplu sau dublu nedeterminat', make() {
    const n = pick([3, 3, 4]), r = R(n - 2, n), T = ['compatibil determinat', 'compatibil simplu nedeterminat', 'compatibil dublu nedeterminat', 'incompatibil'];
    return { ask: `Un sistem compatibil are ${n} necunoscute și r(A) = ${r}. Ce fel de sistem e?`, opts: [T[n - r], ...T.filter((_, i) => i !== n - r)],
      why: `Necunoscute secundare = ${n} − ${r} = ${n - r}. ${['Niciuna ⇒ determinat.', 'Una ⇒ simplu nedeterminat.', 'Două ⇒ dublu nedeterminat.'][n - r]}` };
  } },
  { id: 'rouche', cat: 'Sisteme', name: 'Întâi Δc, apoi tipul', make() {
    const v = nz(-6, 6);
    return pick([
      { ask: `Sistem 3×3: det A = 0, Δp ≠ 0 de ordin 2 și Δc = ${N(v)}. Ce fel de sistem e?`, opts: ['incompatibil', 'compatibil simplu nedeterminat', 'compatibil determinat', 'compatibil dublu nedeterminat'], why: 'Un singur Δc nenul e de ajuns: sistemul e incompatibil (Rouché).' },
      { ask: 'Sistem 3×3: det A = 0, Δp ≠ 0 de ordin 2 și Δc = 0. Ce fel de sistem e?', opts: ['compatibil simplu nedeterminat', 'incompatibil', 'compatibil determinat', 'compatibil dublu nedeterminat'], why: 'Δc = 0 ⇒ compatibil. Apoi 3 − 2 = 1 necunoscută secundară ⇒ simplu nedeterminat.' },
      { ask: 'Sistem 3×3 cu r(A) = 2. Ce verifici înainte să spui ce fel de sistem e?', opts: ['Δc', 'det A', 'necunoscuta secundară', 'nimic, e sigur nedeterminat'], why: 'r(A) = 2 nu înseamnă direct nedeterminat. Întâi Δc: dacă nu e 0, sistemul e incompatibil.' },
      { ask: 'Sistem 3×3 compatibil simplu nedeterminat. Ce condiții trebuie?', opts: ['det A = 0, un minor de ordin 2 ≠ 0, Δc = 0', 'det A ≠ 0, Δc = 0', 'det A = 0, Δc ≠ 0', 'det A ≠ 0'], why: 'det A ≠ 0 e condiția pentru soluție unică. La simplu nedeterminat: det A = 0, rang 2 și Δc = 0.' },
      { ask: `Sistem 3×3 cu det A = ${N(v)}. Câți Δc calculezi?`, opts: ['niciunul', 'unul', 'doi', 'trei'], why: 'det A ≠ 0 ⇒ r(A) = 3 = numărul de ecuații. Nu există Δc: soluția e unică.' }]);
  } },
  { id: 'tripet', cat: 'Sisteme', name: 'Verifici soluția în toate ecuațiile', make() {
    const s = [R(-3, 4), R(-3, 4), R(-3, 4)], rows = [[1, 1, 1], [1, -1, pick([1, -1])], pick([[2, 0, 1], [0, 1, 2], [1, 2, 0]])];
    const val = (r, v) => r.reduce((a, c, i) => a + c * v[i], 0), bad = [], seen = new Set([String(s)]);
    // variantele greșite respectă prima ecuație, dar nu pe toate
    for (const d of [[1, -1, 0], [0, 1, -1], [1, 0, -1], [-1, 1, 0], [-1, 0, 1]]) { const v = s.map((x, i) => x + d[i]); if (bad.length < 3 && !seen.has(String(v)) && rows.some(r => val(r, v) !== val(r, s))) { bad.push(v); seen.add(String(v)); } }
    return { ask: 'Care e soluția (x, y, z)? Verifică în toate ecuațiile.', sys: rows.map(r => `${sum(r.map((c, i) => [c, 'xyz'[i]]))} = ${N(val(r, s))}`), opts: [s, ...bad].map(v => `(${v.map(N).join(', ')})`),
      why: 'Toate variantele merg în prima ecuație. Doar una merge în toate trei, de aceea verifici până la capăt.', t: { sys: true } };
  } },
  { id: 'alfa', cat: 'Sisteme', name: 'z = α rămâne literă', make() {
    const c = nz(-4, 4), k = nz(-6, 6), l = sum([[1, 'x'], [1, 'y'], [c, 'z']]);
    return { ask: `Pui z = α. Cât e x + y?`, math: `${l} = ${N(k)}`, opts: [sum([[k, ''], [-c, 'α']]), sum([[k, ''], [c, 'α']]), N(k), sum([[k - c, '']])], why: 'α rămâne literă până la final, iar când trece dincolo de egal își schimbă semnul.', t: { same: sum([[k, ''], [-c, 'α']]), at: [c, k] } };
  } },
  { id: 'nepatratic', cat: 'Sisteme', name: 'Matrice nepătratică și sistem neliniar', make: () => pick([
    { ask: 'Ā este 3×4. Cum arăți că r(Ā) = 3?', opts: ['găsești un minor de ordin 3 nenul', 'arăți că det Ā ≠ 0', 'arăți că det Ā = 3', 'mai adaugi o ecuație'], why: 'Doar matricele pătratice au determinant. La 3×4 lucrezi cu minori de ordin 3.' },
    { ask: 'A este 2×3. Care e cel mai mare rang posibil?', opts: ['2', '3', '6', '1'], why: 'Rangul nu poate depăși nici numărul de linii, nici pe cel de coloane.' },
    { ask: 'Cum rezolvi sistemul?', sys: ['x + y = 5', 'x² + y² = 13'], opts: ['prin substituție', 'cu regula lui Cramer', 'cu rangul matricei', 'cu Δp și Δc'], why: 'Are x² și y², deci nu e liniar. Matricea, rangul și Δc merg doar la sisteme liniare.' },
    { ask: 'Ce intră în Δc?', opts: ['Δp, linia unei ecuații secundare și termenii liberi', 'Δp și coloana necunoscutei secundare', 'toate necunoscutele și termenii liberi', 'doar termenii liberi'], why: 'Δc = Δp + linia ecuației secundare + coloana termenilor liberi. Necunoscutele secundare nu intră.' }]) },
  { id: 'coef', cat: 'Sisteme', name: 'Ultimul pas: împarți la coeficient', make() {
    if (R(0, 1)) { const k = pick([2, 3, 4, -2, -3]), v = nz(-17, 17); return { ask: 'Cât e β?', math: `${sum([[k, 'β']])} = ${N(k * v)}`, opts: nums(v, -v, k * v - k), why: `Împarți la ${N(k)}, cu tot cu semn.`, t: { num: `${k * v}/(${k})` } }; }
    const k = R(2, 4), b = nz(-4, 4), a = R(1, 3);
    return { ask: 'Cât e y?', math: `${sum([[k, 'y'], [-k * a, 'α']])} = ${N(k * b)}`, opts: [sum([[b, ''], [a, 'α']]), sum([[a, 'α']]), sum([[b, ''], [-a, 'α']]), sum([[k * b, ''], [a, 'α']])], why: `Muți termenul cu α (își schimbă semnul), apoi împarți fiecare termen la ${k}.`, t: { same: `(${k * b}+${k * a}α)/${k}` } };
  } },

  /* ---------- Determinanți ---------- */
  { id: 'triplu', cat: 'Determinanți', name: 'Un produs la Sarrus, cu semn', make() {
    const a = nz(-4, 4), b = nz(-3, 3), c = pick([-1, -2, -3, 2]), v = a * b * c, neg = R(0, 1), m = neg + [a, b, c].filter(n => n < 0).length;
    return { ask: 'Cât face?', math: `${neg ? '−' : ''}${neg ? P(a) : N(a) === String(a) ? a : P(a)} · ${P(b)} · ${P(c)}`, opts: nums(neg ? -v : v, neg ? v : -v, a + b + c, a * b + c), why: `Numeri minusurile: ${m} ⇒ rezultatul e cu ${m % 2 ? 'minus' : 'plus'}. Apoi înmulțești: ${Math.abs(a)}·${Math.abs(b)}·${Math.abs(c)} = ${Math.abs(v)}.`, t: { num: `${neg ? '-' : ''}(${a})*(${b})*(${c})` } };
  } },
  { id: 'det2', cat: 'Determinanți', name: 'Determinant 2×2', make() {
    const a = nz(-5, 5), b = nz(-5, 5), c = nz(-4, 4), d = nz(-5, 5);
    return { ask: 'Cât e determinantul?', mat: [[a, b], [c, d]].map(r => r.map(N)), opts: nums(det2(a, b, c, d), a * d + b * c, b * c - a * d), why: `Principala minus secundara: ${P(a)}·${P(d)} − ${P(b)}·${P(c)} = ${N(a * d)} − ${P(b * c)}.`, t: { det: [[a, b], [c, d]] } };
  } },
  { id: 'det-zero', cat: 'Determinanți', name: 'Determinant 3×3 cu zerouri', make() {
    const m = [0, 1, 2].map(() => [0, 1, 2].map(() => R(-3, 3))), i = R(0, 2), j = R(0, 2), k = pick([-3, -2, 2, 3]);
    for (let q = 0; q < 3; q++) if (q !== j) m[i][q] = 0; m[i][j] = k;
    const mm = m.filter((_, p) => p !== i).map(r => r.filter((_, q) => q !== j)); if (!det2(...mm.flat())) { mm[0] = [1, 2]; mm[1] = [1, 3]; let p = 0; m.forEach((r, x) => { if (x !== i) { let q = 0; r.forEach((_, y) => { if (y !== j) r[y] = mm[p][q++]; }); p++; } }); }
    const M = det2(...mm.flat()), s = (i + j) % 2 ? -1 : 1;
    return { ask: 'Cât e determinantul? Dezvoltă după linia cu zerouri.', mat: m.map(r => r.map(N)), opts: nums(s * k * M, -s * k * M, M, s * M), why: `Tai linia și coloana lui ${N(k)}. Rămâne minorul ${N(M)}, iar semnul poziției e ${s > 0 ? 'plus' : 'minus'}: ${s < 0 ? '−' : ''}${P(k)}·${P(M)}.`, t: { det: m } };
  } },
  { id: 'complement', cat: 'Determinanți', name: 'Semnul complementului', make() {
    const i = R(1, 3), j = R(1, 3), M = nz(-7, 7), s = (i + j) % 2 ? -1 : 1;
    return { ask: `Minorul elementului de pe linia ${i}, coloana ${j} este ${N(M)}. Cât e complementul algebric?`, opts: nums(s * M, -s * M, i + j, 0), why: `Semnul e (−1)^(${i} + ${j}) = ${s > 0 ? '+1' : '−1'}. ${s < 0 ? `Minus ori ${P(M)} dă ${N(-M)}.` : 'Rămâne la fel.'}`, t: { num: `${(-1) ** (i + j)}*(${M})` } };
  } },
  { id: 'diag-minus', cat: 'Determinanți', name: 'Diagonalele cu minus la Sarrus', make() {
    const o = pick([['c·e·g', 'a·e·i', 'b·f·g', 'c·d·h'], ['a·f·h', 'a·e·i', 'c·d·h', 'b·f·g'], ['b·d·i', 'b·f·g', 'a·e·i', 'c·d·h']]);
    return { ask: 'La Sarrus, care produs se scade?', mat: [['a', 'b', 'c'], ['d', 'e', 'f'], ['g', 'h', 'i']], opts: o, why: 'Se scad diagonalele care pornesc din dreapta sus: c·e·g, a·f·h și b·d·i.', t: { sarrus: true } };
  } },
  { id: 'suma-linie', cat: 'Determinanți', name: 'Suma pe linie, înainte de C₁ + C₂ + C₃', make() {
    const a = R(1, 5), b = R(1, 5), c = nz(-2, 4), s = a + b + c, e = sum([[1, 'x'], [c, '']]);
    return { ask: 'Faci C₁ → C₁ + C₂ + C₃. Ce factor comun scoți?', mat: [[e, a, b], [b, e, a], [a, b, e]], opts: [[1, s], [1, s + 1], [1, s - 1], [3, s]].map(([k, n]) => sum([[k, 'x'], [n, '']])), why: `Pe fiecare linie: x + ${P(c)} + ${a} + ${b} = ${sum([[1, 'x'], [s, '']])}.`, t: { same: `x+(${c})+${a}+${b}` } };
  } },

  /* ---------- Semne și paranteze ---------- */
  { id: 'minus-par', cat: 'Calcul', name: 'Minus în fața parantezei', make() {
    const a = nz(-8, 9), b = nz(-9, 9), c = nz(-9, 9);
    return { ask: 'Cât face?', math: `${N(a)} − (${sum([[b, ''], [c, '']])})`, opts: nums(a - b - c, a - b + c, a + b + c, -a * (b + c)), why: 'Minusul schimbă toate semnele din paranteză, nu doar pe primul.', t: { num: `${a}-(${b}+(${c}))` } };
  } },
  { id: 'dist-minus', cat: 'Calcul', name: 'Înmulțire cu minus în paranteză', make() {
    const k = R(2, 6), a = nz(-7, 7), v = pick(['x', 'm', 'a']);
    return { ask: 'Desfă paranteza:', math: `−${k}(${sum([[1, v], [a, '']])})`, opts: [[-k, -k * a], [-k, k * a], [-k, a], [k, -k * a]].map(([p, q]) => sum([[p, v], [q, '']])), why: 'Înmulțești fiecare termen, cu tot cu semn. Minus ori minus dă plus.', t: { same: `-${k}*(${v}+(${a}))` } };
  } },
  { id: 'patrat', cat: 'Calcul', name: 'Pătratul unei paranteze', make() {
    const a = R(1, 6), s = pick([-1, 1]), v = pick(['m', 'x']), u = pick([-1, 1]);
    return { ask: 'Cât e pătratul?', math: `(${sum([[u, v], [s * a, '']])})²`, opts: [[1, 2 * u * s * a, a * a], [1, -2 * u * s * a, a * a], [1, 2 * u * s * a, -a * a], [1, 0, a * a]].map(([p, q, r]) => sum([[p, v + '²'], [q, v], [r, '']])), why: 'Primul la pătrat, plus dublul produsului cu semnul lui, plus al doilea la pătrat. Pătratele sunt mereu cu plus.', t: { same: `(${u}*${v}+(${s * a}))**2` } };
  } },
  { id: 'produs', cat: 'Calcul', name: 'Produs de paranteze cu minus', make() {
    const a = R(1, 5), b = R(1, 5);
    return { ask: 'Desfă parantezele:', math: `(${a} − x)(${b} − x)`, opts: [[a * b, -(a + b), 1], [a * b, -(a + b), -1], [a * b, a + b, 1], [a * b, a + b, -1]].map(([p, q, r]) => sum([[p, ''], [q, 'x'], [r, 'x²']])), why: '(−x)(−x) = +x², iar termenii cu x rămân cu minus.', t: { same: `(${a}-x)*(${b}-x)` } };
  } },
  { id: 'dif-patrate', cat: 'Calcul', name: 'Diferență de pătrate', make() {
    const a = R(2, 9), q = a * a;
    if (R(0, 1)) return { ask: 'Descompune:', math: `${q} − m²`, opts: [`(${a} − m)(${a} + m)`, `(${q} − m)(${q} + m)`, `(${a} − m)²`, `(m − ${a})(m + ${a})`], why: 'a² − b² = (a − b)(a + b), cu bazele, nu cu pătratele lor.', t: { same: `${q}-m**2` } };
    return { ask: 'Simplifică:', math: `(x² − ${q}) : (x − ${a})`, opts: [`x + ${a}`, `x − ${a}`, `x + ${q}`, `x² − ${a}`], why: `x² − ${q} = (x − ${a})(x + ${a}). Se simplifică x − ${a} și rămâne x + ${a}.`, t: { same: `(x**2-${q})/(x-${a})` } };
  } },
  { id: 'dif-cuburi', cat: 'Calcul', name: 'Diferență de cuburi', make() {
    const a = R(1, 4), l = a === 1 ? '' : a;
    if (R(0, 1)) return { ask: 'Descompune:', math: 'b³ − c³', opts: ['(b − c)(b² + bc + c²)', '(b − c)(b² + 2bc + c²)', '(b − c)(b² − bc + c²)', '(b − c)³'], why: 'La cuburi e bc, nu 2bc. Dublul produsului e doar la pătratul sumei.', t: { same: 'b**3-c**3' } };
    return { ask: 'Descompune:', math: `x³ − ${a ** 3}`, opts: [`(x − ${a})(x² + ${l}x + ${a * a})`, `(x − ${a})(x² + ${2 * a}x + ${a * a})`, `(x − ${a})(x² − ${l}x + ${a * a})`, `(x − ${a})³`], why: `a³ − b³ = (a − b)(a² + ab + b²), aici cu b = ${a}. Termenul din mijloc nu se dublează.`, t: { same: `x**3-${a ** 3}` } };
  } },
  { id: 'factor', cat: 'Calcul', name: 'Factor comun, verificat înapoi', make: () => pick([
    { ask: 'Dă factor comun:', math: 'za − zc', opts: ['z(a − c)', 'z(a + c)', 'a(z − c)', 'z(c − a)'], why: 'Semnul din expresie rămâne în paranteză. Verifici desfăcând înapoi.', t: { same: 'z*a-z*c' } },
    { ask: 'Dă factor comun:', math: 'c²a − a²c', opts: ['ac(c − a)', 'a(c² − a)', 'ac(a − c)', 'c(ca − a)'], why: 'Factorul comun e ac, prezent în ambii termeni. ac·c = ac², ac·a = a²c.', t: { same: 'c**2*a-a**2*c' } },
    { ask: 'Dă factor comun:', math: 'b(c² − a²) + ab(c − a)', opts: ['b(c − a)(c + 2a)', 'b(c − a)(c + a)', 'b(c − a)(2c + a)', 'ab(c − a)(c + a)'], why: 'Scoți b(c − a). Rămâne (c + a) + a = c + 2a.', t: { same: 'b*(c**2-a**2)+a*b*(c-a)' } },
    (() => { const k = R(2, 9); return { ask: 'Dă factor comun:', math: `−${k}x + ${k}`, opts: [`−${k}(x − 1)`, `−${k}(x + 1)`, `${k}(x − 1)`, `−${k}x(x − 1)`], why: `Când scoți −${k}, semnul lui +${k} se schimbă în paranteză.`, t: { same: `-${k}*x+${k}` } }; })(),
    { ask: 'Dă factor comun:', math: '(x − 1)x(x + 1) − 2(x − 1)', opts: ['(x − 1)(x² + x − 2)', '(x − 1)(x² + x) − 2', '(x − 1)(x² − x − 2)', '(x − 1)(x² + x + 2)'], why: 'Și −2 are factorul (x − 1), deci intră în paranteză: x(x + 1) − 2.', t: { same: '(x-1)*x*(x+1)-2*(x-1)' } }]) },
  { id: 'adunare', cat: 'Calcul', name: 'Adunări pe rând', make() {
    const n = [R(-9, 28), nz(-9, 9), nz(-9, 9), nz(-9, 9)], s = n.reduce((a, b) => a + b, 0);
    if (!R(0, 2)) { const a = R(11, 28), b = R(2, 6), c = R(3, 7); return { ask: 'Cât face?', math: `${a} + ${b} · ${c}`, opts: nums(a + b * c, a + b * c + 1, (a + b) * c, a + b + c), why: 'Întâi înmulțirea, apoi adunarea.', t: { num: `${a}+${b}*${c}` } }; }
    return { ask: 'Cât face?', math: sum(n.map(x => [x, ''])), opts: nums(s, s + 1, s - 2, s - 2 * n[3]), why: `Pe rând, nu dintr-o privire: ${N(n[0] + n[1])}, apoi ${N(n[0] + n[1] + n[2])}, apoi ${N(s)}.`, t: { num: n.map(x => `(${x})`).join('+') } };
  } },
  { id: 'fractii', cat: 'Calcul', name: 'Fracție plus întreg', make() {
    const d = R(2, 5), n = R(1, 2 * d), k = nz(-4, 4), f = (a, b) => `${N(a)}/${b}`; const u = n % d ? n : n + 1, c = -u + k * d;
    return { ask: 'Cât face?', math: `−${u}/${d} ${k < 0 ? '−' : '+'} ${Math.abs(k)}`, opts: [...new Set([f(c, d), f(-u + k, d), f(u + k * d, d), f(-c, d), f(c + 1, d)])].slice(0, 4), why: `${N(k)} = ${f(k * d, d)}, deci ${N(-u)} ${k < 0 ? '−' : '+'} ${Math.abs(k * d)} = ${N(c)}, totul supra ${d}.`, t: { num: `-${u}/${d}+(${k})` } };
  } },
  { id: 'alfa-suma', cat: 'Calcul', name: 'Termeni cu α', make() {
    const a = nz(-4, 4); let b; do b = nz(-5, 5); while (a + b === 0);
    return { ask: 'Cât face?', math: sum([[a, 'α'], [b, 'α']]), opts: [...new Set([[a + b], [-(a + b)], [a - b], [b - a], [a * b], [a + b + 1], [a + b - 1]].map(([k]) => sum([[k, 'α']])))].slice(0, 4), why: 'Aduni coeficienții, cu semnele lor. α singur are coeficientul 1.', t: { same: `(${a})*α+(${b})*α` } };
  } },

  /* ---------- Ecuații și funcții ---------- */
  { id: 'doua-sol', cat: 'Ecuații', name: 'Nu pierde o soluție', make() {
    const a = R(2, 9), p = pick([2, 3, 5, 6, 7]);
    return pick([
      { ask: 'Rezolvă în ℝ:', math: `m² = ${p}`, opts: [`m = ±√${p}`, `m = √${p}`, `m = ±${p}`, 'nu are soluții'], why: 'x² = a, cu a > 0, are mereu două soluții: +√a și −√a.', t: { eq: `x**2-${p}`, sols: 2 } },
      { ask: 'Rezolvă:', math: `x² + ${a}x = 0`, opts: [`x ∈ ${set([-a, 0])}`, `x = −${a}`, 'x = 0', `x ∈ ${set([0, a])}`], why: `x(x + ${a}) = 0: fiecare factor poate fi 0. Nu împarți la x, pentru că pierzi x = 0.`, t: { eq: `x**2+${a}*x`, sols: 2 } },
      { ask: 'Rezolvă:', math: `x³ − ${a * a}x = 0`, opts: [`x ∈ ${set([-a, 0, a])}`, `x ∈ ${set([-a, a])}`, `x ∈ ${set([0, a])}`, `x = ${a}`], why: `x(x² − ${a * a}) = 0 ⇒ x = 0 sau x = ±${a}.`, t: { eq: `x**3-${a * a}*x`, sols: 3 } },
      { ask: 'Rezolvă:', math: `x(x − ${a})(x + 1) = 0`, opts: [`x ∈ ${set([-1, 0, a])}`, `x ∈ ${set([-1, a])}`, `x ∈ ${set([-a, 0, 1])}`, `x = ${a}`], why: 'Nu desfaci produsul: pui fiecare factor egal cu 0, inclusiv x din față.', t: { eq: `x*(x-${a})*(x+1)`, sols: 3 } }]);
  } },
  { id: 'patrat-zero', cat: 'Ecuații', name: '(m − a)² = 0 sau m² − a² = 0', make() {
    const a = R(1, 7), A = [`m = ${a}`, `m = ±${a}`, `m = −${a}`, 'nu are soluții'];
    return pick([
      { ask: 'Rezolvă:', math: `(m − ${a})² = 0`, opts: A, why: `Pătratul e 0 doar când m − ${a} = 0. E o singură soluție, rădăcină dublă.`, t: { eq: `(x-${a})**2`, sols: 1 } },
      { ask: 'Rezolvă:', math: `(m + ${a})² = 0`, opts: [A[2], A[1], A[0], A[3]], why: `m + ${a} = 0 ⇒ m = −${a}, o singură soluție.`, t: { eq: `(x+${a})**2`, sols: 1 } },
      { ask: 'Rezolvă:', math: `m² − ${a * a} = 0`, opts: [A[1], A[0], A[2], A[3]], why: `m² = ${a * a} ⇒ m = ±${a}. Două soluții.`, t: { eq: `x**2-${a * a}`, sols: 2 } }]);
  } },
  { id: 'gr3-factori', cat: 'Ecuații', name: 'Descompui x³ − a²x', make() {
    const a = R(2, 6), q = a * a;
    return { ask: 'Descompune:', math: `x³ − ${q}x`, opts: [`x(x − ${a})(x + ${a})`, `x(x² − ${a})`, `x²(x − ${q})`, `x(x − ${a})²`], why: `Scoți x, rămâne x² − ${q}, adică diferență de pătrate.`, t: { same: `x**3-${q}*x` } };
  } },
  { id: 'gr3-radacina', cat: 'Ecuații', name: 'Rădăcina ecuației de gradul 3', make() {
    let a, b, c; do { a = nz(-3, 3); b = nz(-3, 3); c = -a - b; } while (!c || Math.abs(c) > 5);
    const p = a * b + a * c + b * c, q = -a * b * c, f = x => x ** 3 + p * x + q, w = [-4, -3, -2, -1, 1, 2, 3, 4, 5, 6].filter(f);
    w.sort(() => Math.random() - .5);
    return { ask: 'Care dintre numere e rădăcină?', math: `${sum([[1, 'x³'], [p, 'x'], [q, '']])} = 0`, opts: [a, ...w.slice(0, 3)].map(N), why: 'La gradul 3 nu merge Δ. Cauți printre divizorii termenului liber și înlocuiești, apoi descompui.', t: { root: `x**3+(${p})*x+(${q})` } };
  } },
  { id: 'delta', cat: 'Ecuații', name: 'Δ complet', make() {
    const b = nz(-6, 6), c = nz(-6, 6), a = pick([1, 1, 2]);
    return { ask: 'Cât e Δ?', math: `${sum([[a, 'x²'], [b, 'x'], [c, '']])} = 0`, opts: nums(b * b - 4 * a * c, b * b + 4 * a * c, b * b - c, b - 4 * a * c), why: `Δ = b² − 4ac = ${b * b} − 4·${a}·${P(c)} = ${N(b * b - 4 * a * c)}. ${c < 0 ? 'Cu c negativ, −4ac iese cu plus.' : ''}`, t: { num: `(${b})**2-4*${a}*(${c})` } };
  } },
  { id: 'radacini', cat: 'Ecuații', name: 'Semnul rădăcinilor', make() {
    const a = nz(-6, 6); let b; do b = nz(-6, 6); while (b === a || b === -a);
    const s = v => `x ∈ ${set([...v].sort((p, q) => p - q))}`;
    return { ask: 'Care sunt rădăcinile?', math: `${sum([[1, 'x²'], [-a - b, 'x'], [a * b, '']])} = 0`, opts: [s([a, b]), s([-a, -b]), s([-a, b]), s([a, -b])], why: `Suma rădăcinilor e −b/a = ${N(a + b)}, iar produsul e c/a = ${N(a * b)}. Atenție la −b.`, t: { eq: `x**2+(${-a - b})*x+(${a * b})`, sols: 2 } };
  } },
  { id: 'varf', cat: 'Ecuații', name: 'Vârful parabolei', make() {
    const a = pick([1, 1, 2, -1]), v = nz(-4, 4), b = -2 * a * v, k = R(-5, 6), c = a * v * v + k, f = sum([[a, 'x²'], [b, 'x'], [c, '']]), w = a > 0 ? 'minimă' : 'maximă', p = a > 0 ? 'minim' : 'maxim';
    if (R(0, 1)) return { ask: `În ce punct x are funcția valoarea ${w}?`, math: `f(x) = ${f}`, opts: nums(v, -v, k, b), why: `x_V = −b/(2a) = ${N(-b)}/${P(2 * a)} = ${N(v)}. Valoarea ${w} ar fi f(${N(v)}) = ${N(k)}.`, t: { num: `-(${b})/(2*(${a}))` } };
    return { ask: `Care e valoarea ${w} a funcției?`, math: `f(x) = ${f}`, opts: nums(k, v, c, -k), why: `Punctul de ${p} e x_V = ${N(v)}, dar se cere valoarea: f(${N(v)}) = ${N(k)}.`, t: { num: `(${a})*(${v})**2+(${b})*(${v})+(${c})` } };
  } },
  { id: 'conditie', cat: 'Ecuații', name: 'Ce condiție pui pe Δ', make: () => { const O = ['Δ < 0', 'Δ = 0', 'Δ > 0', 'Δ ≥ 0'], o = i => [O[i], ...O.filter((_, j) => j !== i)]; return pick([
    { ask: 'ax² + bx + c > 0 pentru orice x real, cu a > 0. Ce condiție pui?', opts: o(0), why: 'Parabola stă toată deasupra axei, deci nu are rădăcini reale: Δ < 0.' },
    { ask: 'Ecuația de gradul 2 are rădăcini reale. Ce condiție pui?', opts: o(3), why: 'Rădăcinile pot fi și egale, deci Δ ≥ 0.' },
    { ask: 'Parabola e tangentă la Ox. Ce condiție pui?', opts: o(1), why: 'Tangentă = un singur punct comun = rădăcină dublă: Δ = 0.' },
    { ask: 'Ecuația are două rădăcini reale diferite. Ce condiție pui?', opts: o(2), why: 'Diferite, deci Δ > 0. La Δ = 0 sunt egale.' },
    { ask: '(1 − a)x² + 2x + 3 > 0 pentru orice x real. Ce tratezi separat?', opts: ['cazul a = 1', 'cazul a = 0', 'cazul x = 0', 'nimic'], why: 'La a = 1 dispare x² și nu mai e funcție de gradul 2, deci nu mai merge Δ.' }]); } },
  { id: 'inecuatie', cat: 'Ecuații', name: 'Inecuații: interval, nu ±', make() {
    const a = R(2, 7), q = a * a;
    return pick([
      { ask: 'Rezolvă:', math: `x² < ${q}`, opts: [`x ∈ (−${a}, ${a})`, `x < ±${a}`, `x < ${a}`, `x ∈ (−∞, −${a}) ∪ (${a}, ∞)`], why: `Rădăcinile sunt ±${a}, iar între ele x² − ${q} e negativ.`, t: { ineq: [x => x * x < q, x => x > -a && x < a] } },
      { ask: 'Rezolvă:', math: `x² > ${q}`, opts: [`x ∈ (−∞, −${a}) ∪ (${a}, ∞)`, `x > ±${a}`, `x > ${a}`, `x ∈ (−${a}, ${a})`], why: `În afara rădăcinilor, x² − ${q} are semnul lui a, adică plus.`, t: { ineq: [x => x * x > q, x => x < -a || x > a] } },
      { ask: 'Rezolvă:', math: `−x > ${a}`, opts: [`x < −${a}`, `x > −${a}`, `x < ${a}`, `x > ${a}`], why: 'La înmulțirea cu −1 se schimbă și semnele, și sensul inegalității.', t: { ineq: [x => -x > a, x => x < -a] } },
      { ask: 'Rezolvă:', math: `(x − 1)(x − ${a + 1}) ≤ 0`, opts: [`x ∈ [1, ${a + 1}]`, `x ∈ (1, ${a + 1})`, `x ∈ (−∞, 1]`, `x ≤ ${a + 1}`], why: 'Între rădăcini semnul e contrar lui a. La ≤ capetele intră în interval.', t: { ineq: [x => (x - 1) * (x - a - 1) <= 0, x => x >= 1 && x <= a + 1] } }]);
  } },
  { id: 'log', cat: 'Ecuații', name: 'Logaritmi: condiții și notație', make() {
    const a = R(1, 6);
    return pick([
      { ask: 'Ce condiție de existență pui?', math: `log₂(x − ${a}) + log₂(x + ${a})`, opts: [`x > ${a}`, `x > −${a}`, `x ≠ ±${a}`, `x ≥ ${a}`], why: `Fiecare argument trebuie să fie > 0: x > ${a} și x > −${a}. Rămâne x > ${a}.`, t: { ineq: [x => x - a > 0 && x + a > 0, x => x > a] } },
      { ask: `O ecuație care conține log₂ x te duce la x = ±${a + 1}. Ce soluții păstrezi?`, opts: [`x = ${a + 1}`, `x = ±${a + 1}`, `x = −${a + 1}`, 'nimic'], why: 'log₂ x există doar pentru x > 0, deci soluția negativă pică.' },
      { ask: 'Notezi t = log₂ x. Cum scrii log₂²x?', opts: ['t²', '2t', 'log₂ t', 't + 2'], why: 'log₂²x = (log₂ x)² = t². Doar log₂(x²) e 2t.' },
      { ask: 'Notezi t = log₂ x. Cum scrii 3 · log₂ x?', opts: ['3t', 't³', 't + 3', '3 + 2t'], why: '3 · log₂ x e pur și simplu de trei ori t.' }]);
  } },
  { id: 'expo', cat: 'Ecuații', name: 'Substituția t = 2ˣ', make() {
    const b = pick([2, 3, 5]), k = R(1, 3);
    return pick([
      { ask: `Notezi t = ${b}ˣ. Cum scrii ${b * b}ˣ?`, opts: ['t²', '2t', b === 2 ? 't + 2' : `${b}t`, `${b * b}t`], why: `${b * b}ˣ = (${b}²)ˣ = (${b}ˣ)² = t².` },
      { ask: `Cu t = 2ˣ ai găsit t = ${2 ** k} și t = −1. Ce soluții are ecuația în x?`, opts: [`x = ${k}`, `x = ${2 ** k}`, `x ∈ ${set([0, k])}`, `x ∈ ${set([-1, 2 ** k])}`], why: `t = 2ˣ > 0, deci t = −1 pică. 2ˣ = ${2 ** k} ⇒ x = ${k}.`, t: { num: `Math.log2(${2 ** k})` } }]);
  } },
  { id: 'comb', cat: 'Ecuații', name: 'Combinări de n luate câte 2', make() {
    const n = R(4, 10), c = n * (n - 1) / 2;
    if (R(0, 1)) return { ask: `Cât e C²ₙ pentru n = ${n}?`, opts: nums(c, 2 * c, n * 2, c + n), why: `C²ₙ = n(n − 1)/2 = ${n}·${n - 1}/2. Fără împărțirea la 2 ai aranjamente.`, t: { num: `${n}*${n - 1}/2` } };
    return { ask: `C²ₙ = ${c}. Cât e n?`, opts: nums(n, 2 * c, -(n - 1), n - 1), why: `n(n − 1) = ${2 * c} = ${n}·${n - 1}. Răspunsul e n, nu produsul, iar n e natural.`, t: { num: `(1+Math.sqrt(1+8*${c}))/2` } };
  } },
  { id: 'progresie', cat: 'Ecuații', name: 'Progresie aritmetică: poziția termenului', make() {
    const a = R(-4, 6), r = nz(-3, 5), n = R(4, 10), v = a + (n - 1) * r, z = 'a' + String(n).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);
    if (R(0, 1)) return { ask: `Progresie aritmetică: a₁ = ${N(a)}, r = ${N(r)}. Cât e ${z}?`, opts: nums(v, v + r, v - r, a + n), why: `aₙ = a₁ + (n − 1)r, deci ${n - 1} pași de ${N(r)}, nu ${n}.`, t: { num: `${a}+${n - 1}*(${r})` } };
    return { ask: `Progresie aritmetică: ${z} = ${N(v)}, r = ${N(r)}. Cât e a₁?`, opts: nums(a, a - r, a + r, v - n), why: `${z} = a₁ + ${n - 1}r, deci a₁ = ${N(v)} − ${P((n - 1) * r)}.`, t: { num: `${v}-${n - 1}*(${r})` } };
  } },
  { id: 'cos2a', cat: 'Ecuații', name: 'cos 2a', make() {
    const d = R(3, 5), n = R(1, d - 1), c = d * d - 2 * n * n, q = d * d;
    if (R(0, 1)) return { ask: 'Cu ce e egal cos 2a?', opts: ['1 − 2sin²a', '1 + 2sin²a', '2sin²a − 1', '1 − sin²a'], why: 'cos 2a = cos²a − sin²a = 1 − 2sin²a = 2cos²a − 1.' };
    return { ask: `sin a = ${n}/${d}. Cât e cos 2a?`, opts: [...new Set([[c, q], [-c, q], [q - n * n, q], [q + 2 * n * n, q], [c + 1, q]].map(([x, y]) => `${N(x)}/${y}`))].slice(0, 4), why: `cos 2a = 1 − 2sin²a = 1 − 2·${n * n}/${q}.`, t: { num: `1-2*(${n}/${d})**2` } };
  } },
];
