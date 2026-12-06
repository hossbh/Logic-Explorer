/* =====================================================================
   Family: set theory, arithmetic and incompleteness. The cumulative
   hierarchy; countable sets (pairing, the Calkin–Wilf tree); ordinals
   and Goodstein sequences; Gödel numbering
   ===================================================================== */
/* hereditarily finite sets by Ackermann's coding: the members of n are the positions of the 1-bits of n */
const hfMem = (n) => { const o = []; for (let i = 0; n > 0; i++, n = Math.floor(n / 2)) if (n % 2) o.push(i); return o; };
const hfRank = (n) => (n === 0 ? 0 : 1 + Math.max(...hfMem(n).map(hfRank)));
const hfShow = (n) => (n === 0 ? '∅' : '{' + hfMem(n).map(hfShow).join(', ') + '}');
const HF_ORD = { 0: '0', 1: '1', 3: '2', 11: '3', 2059: '4' }, HF_ZER = { 0: '0', 1: '1', 2: '2', 4: '3', 16: '4' };
function hfName(n) { const a = []; if (HF_ORD[n] !== undefined) a.push(`the ordinal ${HF_ORD[n]}`); if (HF_ZER[n] !== undefined && n > 1) a.push(`Zermelo’s ${HF_ZER[n]}`); if (n === 2) a.push('{0}'); if (n === 6) a.push('{1, 2} in Zermelo numerals'); return a.join(' · '); }
const HF_R = [0, 0.55, 1.05, 2.05, 3.2], HF_Z = 1.15;
function hfPos(n) { const r = hfRank(n), same = n < 16 ? range(16).filter((m) => hfRank(m) === r) : null, i = same ? same.indexOf(n) : 0, k = same ? same.length : 1; const a = (i / Math.max(1, k)) * TAU + r * 0.6; return [HF_R[Math.min(r, 4)] * Math.cos(a), HF_R[Math.min(r, 4)] * Math.sin(a), r * HF_Z]; }
const HF_SIZE = ['0', '1', '2', '4', '16', '65,536', '2⁶⁵⁵³⁶ (19,729 digits)'];
scene({
  ax3: null,
  id: 'hierarchy', fam: 'set', name: 'The cumulative hierarchy of sets', title: 'Every set, built from nothing',
  blurb: 'Start with the empty set and keep taking power sets: V₀ = ∅, V₁ = {∅}, V₂ = {∅, {∅}}, V₃ has 4 sets, V₄ 16, V₅ 65,536. Zermelo (1930) and von Neumann showed that every set of ordinary mathematics appears at some stage. The picture is the famous “V” of set theory: rank upward, each ring the sets that first appear there, threads running from members to the sets that contain them.',
  params: [
    { k: 'lvl', l: 'Levels shown', t: 'int', min: 1, max: 5, def: 4 },
    { k: 'edges', l: 'Show membership threads', t: 'bool', def: true, g: 'disp' },
  ],
  howto: 'Click a set to see what it contains: its members light up and the threads into it turn gold. Gold spheres are the von Neumann ordinals 0 = ∅, 1 = {0}, 2 = {0, 1}, 3 = {0, 1, 2}. Level 5 shows a sample of the 65,520 sets of rank 4.',
  hint: 'Click a set to see its members · gold: the ordinals 0, 1, 2, 3',
  init(p, prev) { return { sel: prev && prev.sel !== undefined ? prev.sel : 11 }; },
  keep: ['sel'],
  pick(st, p, id) { if (typeof id !== 'number') return false; st.sel = id; CUR.htmlLast = null; },
  hover3(st, p, id) { if (typeof id !== 'number') return ''; return `${hfShow(id)} · rank ${hfRank(id)} · ${hfMem(id).length} member${hfMem(id).length === 1 ? '' : 's'}${hfName(id) ? ' · ' + hfName(id) : ''}`; },
  status: (st, p) => `V${p.lvl} has ${HF_SIZE[p.lvl]} sets`,
  statement: (p, st) => `<span class="k">selected</span> ${esc(hfShow(st ? st.sel : 11))} &nbsp;<span class="k">rank</span> ${hfRank(st ? st.sel : 11)} &nbsp;<span class="k">|V${p.lvl}|</span> = ${HF_SIZE[p.lvl]}`,
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'The cumulative hierarchy: rank upward', html: 'The sixteen sets of V₄' },
    html: { render(st, p) {
      const s = st.sel;
      return `<p class="fbig" style="white-space:normal">${esc(hfShow(s))}</p><p>Rank ${hfRank(s)}: it first appears in V${hfRank(s) + 1}. Members: ${hfMem(s).map((m) => esc(hfShow(m))).join(', ') || 'none'}. ${hfName(s) ? 'It is ' + esc(hfName(s)) + '.' : ''}</p>
        <table class="st"><tr><th>code</th><th>set</th><th>rank</th><th>also known as</th></tr>${range(16).map((n) => `<tr class="click${n === s ? ' on' : ''}" data-n="${n}"><td>${n}</td><td class="m">${esc(hfShow(n))}</td><td>${hfRank(n)}</td><td>${esc(hfName(n))}</td></tr>`).join('')}</table>
        <p class="hint">Ackermann’s coding (1937): the members of set n are the positions of the 1s in n written in binary. It matches ℕ with the hereditarily finite sets.</p>`;
    }, click(st, p, el) { const tr = el.closest('[data-n]'); if (!tr) return false; st.sel = +tr.dataset.n; return true; } } }),
  cam: (p) => ({ th: -1.3, ph: 0.3, r: 5.5 + p.lvl * 1.6, tz: Math.min(p.lvl, 4) * HF_Z * 0.45 }),
  camKey: (p) => String(p.lvl),
  d3(V, st, p, T) {
    const dark = isDark(), L = p.lvl, gold = dark ? '#ffcf5c' : '#c48400', sel = st.sel, mem = new Set(hfMem(sel));
    if (V.setKey(['hf', L, dark].join())) {
      const g = V.stat, H = (L - 0.4) * HF_Z, Rm = HF_R[Math.min(L - 1, 4)] + 0.5;
      V.surface(g, (u, v) => [v * Rm * Math.cos(u), v * Rm * Math.sin(u), v * H], { u: [0, TAU], v: [0, 1], nu: 48, nv: 8, opacity: 0.07, color: dark ? 0x9fc2f5 : 0x6d8a73, wire: 16, wireV: 4, wireOpacity: 0.1 });
      for (let k = 1; k <= L; k++) { const z = (k - 0.5) * HF_Z, r = (Rm * z) / H; V.torus(g, [0, 0, z], r, 0.01, ink3Hex(), { normal: [0, 0, 1], opacity: 0.5 }); V.card(g, [`V${k}: ${HF_SIZE[k]}`], [r + 0.15, 0, z], { size: 1.05, color: ink2(), border: ink3(), center: [0, 0.5] }); }
      if (L >= 5) { const pts = [], cols = []; for (let i = 0; i < 520; i++) { const n = 16 + Math.floor((i * 65519) / 520), a = (i / 520) * TAU * 7, r = HF_R[4] * (0.75 + 0.25 * ((i * 37) % 13) / 12); pts.push([r * Math.cos(a), r * Math.sin(a), 4 * HF_Z + ((i % 9) - 4) * 0.04]); cols.push(dark ? [0.55, 0.7, 0.95] : [0.3, 0.45, 0.6]); } V.points(g, pts, 0xffffff, 3, { colors: cols }); }
    }
    V.clear(V.dyn); const g = V.dyn, show = range(16).filter((n) => hfRank(n) < L);
    if (p.edges) for (const y of show) for (const m of hfMem(y)) { const on = y === sel; V.curve(g, [hfPos(m), hfPos(y)], on ? gold : ink3Hex(), on ? { r: 0.02 } : { opacity: 0.28 }); }
    for (const n of show) {
      const q = hfPos(n), isO = HF_ORD[n] !== undefined, on = n === sel, isM = mem.has(n);
      V.node(g, q, on ? 0.15 : 0.1, isO ? gold : COL.blue, { pick: n, glow: on || isM, glowR: 2.6, ring: isM ? COL.t : undefined, ringN: [0, 0, 1] });
      if (hfRank(n) <= 2 || on) V.card(g, [hfShow(n)], vadd(q, [0, 0, 0.3]), { size: on ? 1.15 : 0.95, math: true, color: on ? gold : ink2(), border: on ? gold : ink3(), pick: n });
    }
  },
  legend: () => `<span><i class="lg-dot" style="background:#c9a227"></i>von Neumann ordinal</span><span><i class="lg-dot" style="background:${COL.blue}"></i>other set</span><span><i class="lg-dot" style="background:${COL.t}"></i>member of the selected set</span><span>thread: from a member up to the set containing it</span>`,
  tiles(st, p) { return [{ l: `|V${p.lvl}|`, v: HF_SIZE[p.lvl], s: `= 2^|V${p.lvl - 1}|` }, { l: 'Selected', v: `rank ${hfRank(st.sel)}`, s: hfShow(st.sel) }, { l: 'Members', v: String(hfMem(st.sel).length), s: 'shown with green rings' }, { l: '|V₆|', v: '2⁶⁵⁵³⁶', s: 'more than atoms in the universe' }]; },
  charts() { return { c1: { title: 'Digits in |Vₙ| (log scale of the count)', series: [{ name: 'log₁₀ |Vₙ|', color: COL.purple, data: [[1, 0], [2, Math.log10(2)], [3, Math.log10(4)], [4, Math.log10(16)], [5, Math.log10(65536)], [6, 65536 * Math.log10(2)]].map(([n, v]) => [n, Math.log10(1 + v)]), marks: true }], xlab: 'n', ylab: 'log₁₀(1 + log₁₀ |Vₙ|)', y0: 0 } }; },
  notes: () => '<p>Russell’s paradox (1901) showed that “the set of all sets with property P” is not always a set. Zermelo (1908) answered with axioms; Fraenkel and Skolem added Replacement (1922), and von Neumann (1925) the axiom of Foundation, which says exactly that every set lives at some level of this hierarchy. The levels continue past every natural number: V_ω is the set of hereditarily finite sets, V_{ω+1} contains the real numbers in disguise, and so on through all the ordinals.</p>',
  theory(st, p) {
    const V4 = range(16), inV4 = (n) => n < 16, union = (n) => hfMem(n).reduce((a, m) => a | m, 0), pair = (a, b) => (2 ** a) + (a === b ? 0 : 2 ** b);
    const pr = V4.filter((n) => n < 4).every((a) => V4.filter((n) => n < 4).every((b) => inV4(pair(a, b))));
    const un = V4.every((n) => { let u = 0; for (const m of hfMem(n)) for (const x of hfMem(m)) u |= 1 << x; return inV4(u); });
    const fd = V4.filter((n) => n > 0).every((n) => hfMem(n).some((m) => !hfMem(m).some((x) => hfMem(n).includes(x))));
    return { def: 'The <b>cumulative hierarchy</b>: V₀ = ∅, V_{α+1} = P(V_α), and V_λ = ⋃_{α<λ} V_α at limits. The rank of a set is the least α with x ⊆ V_α. ZF set theory proves that every set is in some V_α (this is equivalent to Foundation).',
      axTitle: 'Some axioms of ZF, checked inside V₄',
      ax: [['Extensionality', 'sets with the same members are equal', 'Ackermann codes are unique', true], ['Pairing', '{a, b} exists', 'for a, b in V₃, {a, b} is in V₄', pr], ['Union', '⋃x exists', 'for x in V₄, ⋃x is in V₄', un], ['Foundation', 'every non-empty set has an ∈-minimal member', 'all 15 non-empty sets of V₄', fd], ['Power set', 'P(x) exists', 'P(V₃) = V₄ is not in V₄: the hierarchy must go on', 'text'], ['Infinity', 'an infinite set exists', 'fails in V_ω: needs the level V_{ω+1}', 'text']],
      der: [{ h: 'Why |Vₙ₊₁| = 2^|Vₙ|', li: ['V_{n+1} is the set of all subsets of Vₙ.', 'A subset is a yes/no choice for each element, so there are 2^|Vₙ| of them.', 'Hence 0, 1, 2, 4, 16, 65,536, 2^65,536, … (a tower of 2s).'] }],
      ex: [['0 = ∅, 1 = {∅}, 2 = {∅, {∅}}: each ordinal is the set of the smaller ones', 'Ordered pairs (a, b) = {{a}, {a, b}} (Kuratowski)'], ['The set of all sets is not a set (Russell)', 'V itself is a proper class']] };
  },
});

/* ---------- countable sets: Cantor pairing and the Calkin–Wilf tree ---------- */
const cwQ = (k) => { let a = 1, b = 1; const path = k.toString(2).slice(1); for (const c of path) { if (c === '0') b = a + b; else a = a + b; } return [a, b]; };
const pairInv = (k) => { const w = Math.floor((Math.sqrt(8 * k + 1) - 1) / 2), t = (w * (w + 1)) / 2, n = k - t; return [w - n, n]; };
scene({
  ax3: null,
  id: 'countable', fam: 'set', name: 'Countable infinities: pairs and fractions', title: 'Listing what seems unlistable',
  blurb: 'A set is <b>countable</b> if it can be listed: a first, a second, a third, … missing nothing. Cantor (1874) showed that the pairs of natural numbers, and so the fractions, are countable, by walking the grid along its diagonals. Calkin and Wilf (2000) found a tree that lists every positive fraction exactly once, in lowest terms, with no gaps and no repeats.',
  params: [
    { k: 'mode', l: 'Listing', t: 'sel', o: [['pair', 'The pairs (m, n): Cantor’s zig-zag'], ['cw', 'The positive fractions: the Calkin–Wilf tree']], def: 'pair' },
    { k: 'N', l: 'How many to list', t: 'int', min: 10, max: 63, def: 36 },
  ],
  anim: 'step', rate: 4,
  howto: '<b>Play</b> lists the elements one by one; the thread rises one level per element, so its height is the element’s place in the list. Every pair or fraction is eventually reached.',
  hint: 'Height of the thread = position in the list',
  init() { return { k: 0 }; },
  step(st, p) { if (st.k >= p.N - 1) return false; st.k++; return st.k < p.N - 1; },
  status: (st, p) => { const k = st.k; if (p.mode === 'pair') { const [m, n] = pairInv(k); return `#${k}: (${m}, ${n})`; } const [a, b] = cwQ(k + 1); return `#${k + 1}: ${a}/${b}`; },
  statement: (p, st) => { const k = st ? st.k : 0; if (p.mode === 'pair') { const [m, n] = pairInv(k); return `π(${m}, ${n}) = (m + n)(m + n + 1)/2 + n = ${k}`; } const [a, b] = cwQ(k + 1); return `fraction no. ${k + 1} is ${a}/${b} &nbsp;<span class="k">children</span> ${a}/${a + b} and ${a + b}/${b}`; },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'The list, one level per element', html: 'The enumeration' },
    html: { render(st, p) {
      const k = st.k;
      if (p.mode === 'pair') { const G = 8; return `<p>Cantor’s pairing function π(m, n) = (m + n)(m + n + 1)/2 + n numbers the grid diagonal by diagonal. It is a bijection ℕ × ℕ → ℕ, so ℕ × ℕ, ℤ and ℚ are no bigger than ℕ.</p><table class="tt"><tr><th>m \\ n</th>${range(G).map((n) => `<th>${n}</th>`).join('')}</tr>${range(G).map((m) => `<tr><th>${m}</th>${range(G).map((n) => { const v = ((m + n) * (m + n + 1)) / 2 + n; return `<td class="${v === k ? 'main T' : v < k ? 'T' : ''}">${v}</td>`; }).join('')}</tr>`).join('')}</table>`; }
      const L = range(Math.max(p.N, 24)).map((i) => cwQ(i + 1));
      return `<p>Each fraction a/b has two children, a/(a + b) and (a + b)/b. Reading the tree row by row gives 1/1, 1/2, 2/1, 1/3, 3/2, 2/3, 3/1, … Every positive rational appears exactly once, and the numerators form Stern’s diatomic sequence.</p><div class="cells">${L.map(([a, b], i) => `<button class="${i === k ? 'on' : ''}" style="cursor:default;min-width:44px;${i > k ? 'opacity:.45' : ''}">${a}/${b}</button>`).join('')}</div>`;
    } } }),
  cam: (p) => ({ th: -1.15, ph: 0.35, r: 9.5, tz: 1.6 }),
  camKey: (p) => p.mode,
  d3(V, st, p, T) {
    const dark = isDark(), gold = dark ? '#ffcf5c' : '#c48400', k = st.k, dz = 3.6 / p.N;
    V.clear(V.stat); V.key = null; V.clear(V.dyn); const g = V.dyn;
    if (p.mode === 'pair') {
      const G = 8, s = 0.5, P = (m, n) => [(m - (G - 1) / 2) * s, (n - (G - 1) / 2) * s, 0];
      for (let m = 0; m < G; m++) for (let n = 0; n < G; n++) { const v = ((m + n) * (m + n + 1)) / 2 + n; V.ball(g, P(m, n), v <= k ? 0.07 : 0.045, v <= k ? COL.blue : dark ? 0x4a6690 : 0xb9c4b4); }
      for (let i = 0; i < G; i++) { V.card(g, ['m = ' + i], vadd(P(i, -1), [0, -0.1, 0]), { size: 0.55, box: false, color: ink3() }); V.card(g, ['n = ' + i], vadd(P(-1, i), [-0.15, 0, 0]), { size: 0.55, box: false, color: ink3() }); }
      const path = range(k + 1).map((i) => { const [m, n] = pairInv(i); return vadd(P(m, n), [0, 0, 0.25 + i * dz]); });
      path.forEach((q, i) => { const [m, n] = pairInv(i); V.curve(g, [q, P(m, n)], COL.blue, { opacity: 0.22 }); });
      if (path.length > 1) V.curve(g, path, gold, { r: 0.022 });
      const [m, n] = pairInv(k), q = path[k]; V.node(g, q, 0.1, gold, { glow: true }); V.card(g, [`${k} ↦ (${m}, ${n})`], vadd(q, [0, 0, 0.32]), { size: 0.85, color: gold, border: gold });
    } else {
      const N = p.N, nodes = range(N).map((i) => ({ i: i + 1, kids: [] })); nodes.forEach((nd) => { const a = 2 * nd.i, b = a + 1; if (a <= N) nd.kids.push(nodes[a - 1]); if (b <= N) nd.kids.push(nodes[b - 1]); });
      const pos = layoutTree(nodes[0], (x) => x.kids, { w: 7.5, dz: 0.95, plane: false }), D = Math.floor(Math.log2(N));
      for (const q of pos.values()) { q[2] = q[2] + D * 0.95; q[1] -= 0.4; }
      for (const nd of nodes) for (const c of nd.kids) V.curve(g, [pos.get(nd), pos.get(c)], ink3Hex(), { opacity: 0.5 });
      nodes.forEach((nd) => { const [a, b] = cwQ(nd.i), on = nd.i - 1 <= k, q = pos.get(nd); V.node(g, q, nd.i - 1 === k ? 0.12 : 0.08, on ? COL.blue : dark ? 0x4a6690 : 0xb9c4b4, { glow: nd.i - 1 === k }); if (nd.i <= 31) V.card(g, [`${a}/${b}`], vadd(q, [0, 0, 0.24]), { size: nd.i <= 15 ? 0.8 : 0.62, math: true, color: on ? (nd.i - 1 === k ? gold : ink2()) : ink3(), border: nd.i - 1 === k ? gold : undefined, box: nd.i - 1 === k }); });
      const path = range(k + 1).map((i) => pos.get(nodes[i])); if (path.length > 1) V.curve(g, path, gold, { r: 0.018, opacity: 0.85 });
    }
  },
  legend: (st, p) => (p.mode === 'pair' ? '<span>grid point (m, n)</span><span><i class="lg-sw" style="border-color:#c9a227"></i>the listing, rising one level per element</span>' : '<span>a/b has children a/(a+b) and (a+b)/b</span><span><i class="lg-sw" style="border-color:#c9a227"></i>the listing: row by row</span>'),
  tiles(st, p) { const k = st.k; if (p.mode === 'pair') { const [m, n] = pairInv(k); return [{ l: 'Position', v: String(k), s: 'in the list' }, { l: 'Pair', v: `(${m}, ${n})`, s: `diagonal m + n = ${m + n}` }, { l: 'Diagonal length', v: String(m + n + 1), s: 'pairs on this diagonal' }, { l: 'Inverse', v: `π(${m}, ${n}) = ${k}`, s: 'a bijection' }]; } const [a, b] = cwQ(k + 1); return [{ l: 'Position', v: String(k + 1), s: 'in the list' }, { l: 'Fraction', v: `${a}/${b}`, s: 'in lowest terms' }, { l: 'Row', v: String(Math.floor(Math.log2(k + 1))), s: 'of the tree' }, { l: 'Path from 1/1', v: (k + 1).toString(2).slice(1).replace(/0/g, 'L').replace(/1/g, 'R') || 'root', s: 'L: a/(a+b), R: (a+b)/b' }]; },
  notes: () => '<p>Cantor’s 1874 paper proved both that the algebraic numbers are countable and that the reals are not, so most real numbers are transcendental. Hilbert’s hotel tells the same story: a full hotel with rooms 1, 2, 3, … can take in a new guest (everyone moves up one) and even infinitely many (everyone moves to room 2n).</p>',
  theory(st, p) {
    const ok1 = range(200).every((k) => { const [m, n] = pairInv(k); return ((m + n) * (m + n + 1)) / 2 + n === k; }), gcd = (a, b) => (b ? gcd(b, a % b) : a), Q = range(1, 512).map(cwQ), seen = new Set(Q.map(([a, b]) => a + '/' + b));
    return { def: 'A set A is <b>countable</b> if there is a one-to-one map from A into ℕ (equivalently, a list of its elements). Cantor’s pairing π(m, n) = (m + n)(m + n + 1)/2 + n is a bijection ℕ × ℕ → ℕ. The Calkin–Wilf tree is a bijection from ℕ⁺ to ℚ⁺.',
      axTitle: 'Checked on the first elements',
      ax: [['π is a bijection', 'π(π⁻¹(k)) = k', 'k = 0 … 199', ok1], ['Lowest terms', 'every a/b in the tree has gcd(a, b) = 1', 'first 511 fractions', Q.every(([a, b]) => gcd(a, b) === 1)], ['No repeats', 'each fraction appears once', `${seen.size} distinct of 511`, seen.size === 511], ['Every fraction appears', 'e.g. 3/5, 5/3, 7/2', ['3/5', '5/3', '7/2'].filter((x) => seen.has(x)).join(', ') + ' found', ['3/5', '5/3', '7/2'].every((x) => seen.has(x))]],
      der: [{ h: 'Why every fraction is in the tree', li: ['Given a/b ≠ 1/1, if a < b its parent is a/(b − a); if a > b, (a − b)/b.', 'This is Euclid’s algorithm: it reaches 1/1 because gcd(a, b) = 1.', 'Reading the steps backwards gives the path from the root.'] }],
      ex: [['ℕ × ℕ, ℤ, ℚ, the algebraic numbers, all finite strings', 'All programs; all proofs; all formulas'], ['ℝ, P(ℕ), infinite binary sequences are not (see the diagonal argument)', 'Most reals are therefore not definable']] };
  },
});

/* ---------- ordinals and Goodstein sequences ---------- */
/* hereditary base-b representation as a list of [exponent rep, coefficient] (BigInt) */
function hbRep(n, b) { const out = []; let e = 0n; while (n > 0n) { const d = n % b; if (d) out.push([hbRep(e, b), d]); n /= b; e++; } return out.reverse(); }
const hbVal = (R, b) => R.reduce((s, [e, c]) => s + c * b ** hbVal(e, b), 0n);
const hbOrd = (R) => R.map(([e, c]) => [e.length === 0 ? 0 : e.length === 1 && e[0][0].length === 0 ? Number(e[0][1]) : 'ω', Number(c)]); /* exponents up to finite numbers; anything bigger shown as ω */
function ordStr(o) { if (!o.length) return '0'; const sup = { 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' }; return o.map(([e, c]) => (e === 0 ? String(c) : `ω${e === 1 ? '' : e === 'ω' ? '^ω' : sup[e] || '^' + e}${c > 1 ? '·' + c : ''}`)).join(' + '); }
function hbStr(R, b) { if (!R.length) return '0'; return R.map(([e, c]) => { const ex = e.length === 0 ? '' : e.length === 1 && e[0][0].length === 0 && e[0][1] === 1n ? `${b}` : `${b}^${e.length === 1 && e[0][0].length === 0 ? e[0][1] : /[ ·^]/.test(hbStr(e, b)) ? '(' + hbStr(e, b) + ')' : hbStr(e, b)}`; return ex ? (c > 1n ? `${c}·${ex}` : ex) : String(c); }).join(' + '); }
function goodstein(n0, steps) { let n = BigInt(n0), b = 2n; const out = []; for (let i = 0; i < steps && (i === 0 || n > 0n); i++) { const R = hbRep(n, b); out.push({ b, n, R, o: hbOrd(R) }); if (n === 0n) break; n = hbVal(R, b + 1n) - 1n; b++; } return out; }
/* position of an ordinal below ω^3 on the spiral: t in [0, 3) */
const ordF = (x) => 1 - Math.pow(2, -x);
function ordT(o) { const c = [0, 0, 0]; for (const [e, k] of o) { if (e === 'ω' || e > 2) return 3.2; c[e] = k; } return c[2] + ordF(c[1] + ordF(c[0])); }
const ordP = (t) => { const r = 2.4 * (1 - 0.2 * t), a = t * TAU * 0.92 - Math.PI / 2; return [r * Math.cos(a), r * Math.sin(a), t * 1.05]; };
scene({
  ax3: null,
  id: 'ordinals', fam: 'set', name: 'Ordinals and Goodstein’s theorem', title: 'Counting past infinity',
  blurb: 'After 0, 1, 2, … comes ω, then ω + 1, ω + 2, …, ω·2, …, ω², … Cantor’s ordinals measure well-orderings, and every decreasing sequence of them is finite. Goodstein (1944) used this to prove that a sequence of numbers that grows for an unimaginably long time must reach 0, and Kirby and Paris (1982) showed that Peano arithmetic cannot prove it: a natural, true statement about numbers that arithmetic cannot reach.',
  params: [
    { k: 'mode', l: 'Show', t: 'sel', o: [['spiral', 'The ordinals below ω³ on a spiral'], ['good', 'A Goodstein sequence and its ordinals']], def: 'good' },
    { k: 'n', l: 'Goodstein: start from', t: 'int', min: 2, max: 5, def: 4, vis: (p) => p.mode === 'good' },
  ],
  anim: 'step', rate: 2,
  howto: 'The spiral winds once per ω²: each turn holds ω copies of ω, each squeezed into the gap before the next limit. In Goodstein mode, <b>Play</b> performs the steps: write the number in hereditary base b, replace every b by b + 1, subtract 1. The numbers grow, but the ordinal obtained by replacing the base by ω always drops, so the thread on the spiral can only fall.',
  hint: 'Goodstein: numbers grow, ordinals fall',
  init() { return { k: 0 }; },
  step(st, p) { if (p.mode !== 'good') return false; const G = goodstein(p.n, 60); if (st.k >= G.length - 1) return false; st.k++; return st.k < G.length - 1; },
  status: (st, p) => { if (p.mode !== 'good') return 'ordinals below ω³'; const G = goodstein(p.n, 60), x = G[Math.min(st.k, G.length - 1)]; return `step ${st.k}: ${x.n} in base ${x.b}`; },
  statement: (p, st) => { if (p.mode !== 'good') return '0 &lt; 1 &lt; 2 &lt; … &lt; ω &lt; ω + 1 &lt; … &lt; ω·2 &lt; … &lt; ω² &lt; … &lt; ω³'; const G = goodstein(p.n, 60), x = G[Math.min(st ? st.k : 0, G.length - 1)]; return `G${st ? st.k : 0} = ${x.n} = ${esc(hbStr(x.R, x.b))} &nbsp;<span class="k">ordinal</span> ${esc(ordStr(x.o))}`; },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'The ordinals below ω³', html: 'Goodstein’s sequence' },
    html: { render(st, p) {
      if (p.mode !== 'good') return `<p>Every ordinal below ω³ has a unique Cantor normal form ω²·a + ω·b + c. On the spiral, the successors of α march towards the next limit, getting closer and closer; ω·k sits where the k-th sequence ends, and each full turn is one ω².</p><ul><li>α + 1 is the successor of α; ω, ω·2, ω² are limits.</li><li>1 + ω = ω but ω + 1 &gt; ω: addition is not commutative.</li><li>Every decreasing sequence of ordinals is finite (well-foundedness).</li></ul>`;
      const G = goodstein(p.n, 60);
      return `<p>Start with ${p.n}. Each step: write it in hereditary base b (exponents written in base b too), change every b into b + 1, subtract 1.</p><table class="st"><tr><th>step</th><th>base</th><th>value</th><th>hereditary form</th><th>ordinal</th></tr>${G.slice(0, 24).map((x, i) => `<tr class="${i === st.k ? 'on' : ''}" style="${i > st.k ? 'opacity:.4' : ''}"><td>${i}</td><td>${x.b}</td><td>${x.n}</td><td class="m">${esc(hbStr(x.R, x.b))}</td><td class="m">${esc(ordStr(x.o))}</td></tr>`).join('')}</table><p class="hint">${p.n <= 3 ? `The sequence reaches 0 after ${G.length - 1} steps.` : p.n === 4 ? 'From 4 the sequence takes 3·2^402,653,211 − 2 steps to reach 0, with values beyond 10^121,210,694; only the start is shown.' : 'From 5 the number of steps is far larger still.'}</p>`;
    } } }),
  cam: () => ({ th: -1.35, ph: 0.4, r: 12.5, tz: 1.45 }),
  d3(V, st, p, T) {
    const dark = isDark(), gold = dark ? '#ffcf5c' : '#c48400';
    if (V.setKey('ord' + dark)) {
      const g = V.stat;
      V.curve(g, range(301).map((i) => ordP((i / 300) * 3)), ink3Hex(), { opacity: 0.45 });
      for (let a = 0; a < 3; a++) for (let b = 0; b < 7; b++) for (let c = 0; c < 9; c++) {
        const t = a + ordF(b + ordF(c)), q = ordP(t), lim = c === 0, len = lim ? (b === 0 ? 0.55 : 0.32) : 0.16 * Math.pow(0.82, c), out = unit([q[0], q[1], 0]);
        V.curve(g, [q, vadd(q, vscale(out, len))], lim ? (b === 0 ? COL.f : gold) : COL.blue, { r: lim ? 0.018 : 0.008 });
      }
      const lab = [[0, '0'], [ordF(1), 'ω'], [ordF(2), 'ω·2'], [ordF(3), 'ω·3'], [1, 'ω²'], [1 + ordF(1), 'ω² + ω'], [2, 'ω²·2'], [3, 'ω³']];
      lab.forEach(([t, s]) => { const q = ordP(t), out = unit([q[0], q[1], 0]); V.card(g, [s], vadd(q, vscale(out, 0.95)), { size: 1.2, math: true, color: ink2(), border: ink3() }); });
      V.node(g, ordP(3), 0.1, COL.f, { glow: true });
    }
    V.clear(V.dyn);
    if (p.mode === 'good') {
      const G = goodstein(p.n, 60), k = Math.min(st.k, G.length - 1), path = G.slice(0, k + 1).map((x) => { const t = ordT(x.o); return t > 3 ? vadd(ordP(3), [0, 0, 0.9]) : ordP(t); });
      if (path.length > 1) V.curve(V.dyn, path.map((q) => vadd(q, [0, 0, 0.05])), gold, { r: 0.025 });
      path.forEach((q, i) => V.ball(V.dyn, q, i === k ? 0.12 : 0.06, i === k ? gold : COL.purple));
      const x = G[k]; V.card(V.dyn, [ordStr(x.o), `G${k} = ${x.n} (base ${x.b})`], vadd(path[k], [0, 0, 0.45]), { size: 1.15, math: true, color: gold, border: gold });
    }
  },
  legend: () => `<span><i class="lg-sw" style="border-color:${COL.f}"></i>multiples of ω²</span><span><i class="lg-sw" style="border-color:#c9a227"></i>multiples of ω</span><span><i class="lg-sw" style="border-color:${COL.blue}"></i>successors</span><span><i class="lg-dot" style="background:${COL.purple}"></i>Goodstein ordinals</span>`,
  tiles(st, p) { if (p.mode !== 'good') return [{ l: 'Shown', v: 'α < ω³', s: 'ω²·a + ω·b + c' }, { l: 'Turns', v: '3', s: 'one per ω²' }, { l: 'Limits', v: 'ω·k', s: 'where sequences end' }, { l: 'Well-ordered', v: pill(true), s: 'no infinite descent' }]; const G = goodstein(p.n, 60), k = Math.min(st.k, G.length - 1), x = G[k]; return [{ l: 'Step', v: String(k), s: `base ${x.b}` }, { l: 'Value', v: String(x.n).length > 12 ? String(x.n).slice(0, 10) + '…' : String(x.n), s: `${String(x.n).length} digits` }, { l: 'Ordinal', v: ordStr(x.o), s: 'replace the base by ω' }, { l: 'Ordinal fell', v: pill(k === 0 || ordT(x.o) < ordT(G[k - 1].o) || ordT(G[k - 1].o) > 3), s: 'at every step' }]; },
  charts(st, p) { if (p.mode !== 'good') return null; const G = goodstein(p.n, 60); return { c1: { title: 'Goodstein values (log₁₀)', series: [{ name: 'log₁₀ Gₖ', color: COL.purple, data: G.map((x, i) => [i, Math.log10(Number(x.n) + 1)]), marks: true }], xlab: 'step', ylab: 'log₁₀(1 + Gₖ)', y0: 0 } }; },
  notes: () => '<p>Cantor introduced ordinals in 1883 to iterate the derived set of a set of points. Gentzen (1936) proved the consistency of Peano arithmetic by induction up to the ordinal ε₀ = ω^ω^ω^…, and showed that arithmetic cannot prove induction up to ε₀ itself. Goodstein’s theorem is one of the first natural statements shown independent of PA; the Paris–Harrington theorem (1977) is another.</p>',
  theory(st, p) {
    const G = goodstein(p.n, 60), dec = G.slice(1).every((x, i) => ordT(G[i].o) > 3 || ordT(x.o) < ordT(G[i].o)), ok = G.every((x) => hbVal(x.R, x.b) === x.n);
    return { def: 'An <b>ordinal</b> is the order type of a well-ordering: a linear order in which every non-empty subset has a least element. Every ordinal is 0, a successor α + 1, or a limit. Below ε₀ each has a Cantor normal form ω^β₁·c₁ + … + ω^βₖ·cₖ with β₁ > … > βₖ.',
      axTitle: 'Goodstein from ' + p.n + ', checked',
      ax: [['Hereditary form', 'value is recovered from the form', `${G.length} steps`, ok], ['Ordinals decrease', 'strictly, at every step', dec ? 'always' : 'not always', dec], ['Values grow at first', 'G₁ > G₀', `${G[0].n} → ${G[1] ? G[1].n : 0}`, 'text'], ['Unprovable in PA', 'Kirby–Paris 1982', 'needs induction up to ε₀', 'text']],
      der: [{ h: 'Why every Goodstein sequence reaches 0', li: ['Replace the base by ω in the hereditary form: this gives an ordinal below ε₀.', 'Changing the base does not change that ordinal; subtracting 1 makes it strictly smaller.', 'A strictly decreasing sequence of ordinals is finite, so the numbers must reach 0.'] }],
      ex: [['ω, ω + 1, ω·2, ω², ω^ω, ε₀', '1 + ω = ω, but ω + 1 ≠ ω'], ['There is no largest ordinal (Burali-Forti)', 'The ordinals are not a set']] };
  },
});

/* ---------- Gödel numbering ---------- */
const GD_SYM = [['0', 1, 'zero'], ['S', 3, 'successor'], ['+', 5, 'plus'], ['×', 7, 'times'], ['=', 9, 'equals'], ['(', 11, ''], [')', 13, ''], ['¬', 15, 'not'], ['→', 17, 'implies'], ['∀', 19, 'for all'], ['∃', 21, 'exists'], ['∧', 23, 'and'], ['∨', 25, 'or']];
const GD_VAR = 'xyzuvw';
const gdCode = (c) => { const s = GD_SYM.find((x) => x[0] === c); if (s) return s[1]; const i = GD_VAR.indexOf(c); if (i >= 0) return 27 + 2 * i; throw new LogicError(`“${c}” is not a symbol of this little language (0 S + × = ( ) ¬ → ∀ ∃ ∧ ∨ and variables ${GD_VAR.split('').join(' ')})`); };
const gdToks = (s) => [...s.replace(/\*/g, '×').replace(/->/g, '→').replace(/~/g, '¬').replace(/\\A/g, '∀').replace(/\\E/g, '∃').replace(/\s+/g, '')];
const PRIMES = (() => { const o = []; for (let n = 2; o.length < 80; n++) if (o.every((q) => n % q)) o.push(n); return o; })();
function gdNum(toks) { let g = 1n; toks.forEach((t, i) => { g *= BigInt(PRIMES[i]) ** BigInt(gdCode(t)); }); return g; }
const GD_PRE = [['S0 + S0 = SS0', '1 + 1 = 2'], ['∀x (x + 0 = x)', 'zero is neutral'], ['∀x ¬(Sx = 0)', 'zero is no successor'], ['∃y (y × SS0 = SSSS0)', '4 is even'], ['∀x ∀y (x + Sy = S(x + y))', 'the recursion for +']];
scene({
  ax3: null,
  id: 'godel', fam: 'set', name: 'Gödel numbering and incompleteness', title: 'Formulas as numbers',
  blurb: 'Gödel’s key move (1931): give each symbol a code and turn a formula into one number, 2^c₁ · 3^c₂ · 5^c₃ ⋯, one prime per position. By unique factorisation the formula can be read back. Statements about formulas, and about proofs, become statements about numbers, so arithmetic can talk about itself. The skyline shows the factorisation: one column per prime, as tall as the exponent.',
  params: [
    { k: 'fi', l: 'Formula', t: 'sel', o: GD_PRE.map(([f, d], i) => [String(i), `${f}   (${d})`]).concat([['custom', 'Your own formula']]), def: '0' },
    { k: 'f', l: 'Your formula (0 S + × = ( ) ¬ → ∀ ∃ ∧ ∨ x y z)', t: 'text', def: '∀x (x × 0 = 0)', vis: (p) => p.fi === 'custom', check: (s) => { const t = gdToks(s); t.forEach(gdCode); if (t.length > 40) throw new LogicError('Up to 40 symbols'); } },
  ],
  anim: 'step', rate: 2,
  howto: '<b>Play</b> encodes the formula one symbol at a time: the k-th symbol multiplies the number by the k-th prime raised to the symbol’s code. Columns are prime powers (one cube per unit of exponent). The number of digits grows quickly.',
  hint: 'One column per position: the k-th prime, raised to the code of the k-th symbol',
  init() { return { k: 0 }; },
  step(st, p) { const n = gdToks(gdSrc(p)).length; if (st.k >= n) return false; st.k++; return st.k < n; },
  status: (st, p) => { const t = gdToks(gdSrc(p)), g = gdNum(t.slice(0, st.k)); return `${st.k} of ${t.length} symbols · ${String(g).length} digits`; },
  statement: (p, st) => { const t = gdToks(gdSrc(p)), k = st ? Math.min(st.k, t.length) : t.length; return `⌜${esc(t.join(''))}⌝ = ${t.slice(0, Math.max(1, k)).map((c, i) => `${PRIMES[i]}<sup>${gdCode(c)}</sup>`).join(' · ')}${k < t.length ? ' · …' : ''}`; },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'The prime factorisation as a skyline', html: 'Encoding and decoding' },
    html: { render(st, p) {
      const t = gdToks(gdSrc(p)), k = Math.min(st.k, t.length), g = gdNum(t.slice(0, k)), full = gdNum(t), dec = []; let x = full; for (let i = 0; x > 1n && i < PRIMES.length; i++) { const q = BigInt(PRIMES[i]); let e = 0; while (x % q === 0n) { x /= q; e++; } dec.push(e); }
      const back = dec.map((e) => (GD_SYM.find((s) => s[1] === e) || [GD_VAR[(e - 27) / 2]])[0]).join('');
      return `<table class="tt"><tr><th>position</th>${t.map((_, i) => `<th>${i + 1}</th>`).join('')}</tr><tr><th>symbol</th>${t.map((c, i) => `<td class="${i < k ? 'T' : ''}">${esc(c)}</td>`).join('')}</tr><tr><th>code</th>${t.map((c) => `<td>${gdCode(c)}</td>`).join('')}</tr><tr><th>prime</th>${t.map((_, i) => `<td>${PRIMES[i]}</td>`).join('')}</tr></table>
        <h4 class="sec">The number so far (${String(g).length} digits)</h4><p style="font-family:var(--f-mono, monospace);font-size:11.5px;word-break:break-all;line-height:1.35">${g}</p>
        <p>Decoding the full number by factorising it gives back <b>${esc(back)}</b> ${back === t.join('') ? '<span class="yes-t">✓</span>' : ''}.</p>
        <h4 class="sec">Symbol codes</h4><p class="hint">${GD_SYM.map(([s, c]) => `${esc(s)} ${c}`).join(' · ')} · variables ${GD_VAR.split('').map((v, i) => `${v} ${27 + 2 * i}`).join(' · ')}</p>`;
    } } }),
  cam: (p) => { const n = gdToks(gdSrc(p)).length; return { th: -1.3, ph: 0.4, r: 7.5 + n * 0.48, tz: 1.1 }; },
  camKey: (p) => gdSrc(p),
  d3(V, st, p, T) {
    const t = gdToks(gdSrc(p)), n = t.length, k = Math.min(st.k, n), dark = isDark(), s = 0.36, X = (i) => (i - (n - 1) / 2) * s * 1.25;
    V.clear(V.stat); V.key = null; V.clear(V.dyn); const g = V.dyn, list = [], cls = (c) => (GD_VAR.includes(c) ? COL.purple : '0S+×='.includes(c) ? COL.blue : '()'.includes(c) ? COL.grey : COL.orange);
    t.forEach((c, i) => { const h = gdCode(c), on = i < k; for (let j = 0; j < h; j++) list.push({ p: [X(i), 0, 0.06 + j * 0.1], c: on ? cls(c) : dark ? '#284a78' : '#d4ddd0' }); });
    instBoxes(V, g, list, [s, s, 0.085]);
    t.forEach((c, i) => { const on = i < k, h = gdCode(c); V.card(g, [c], [X(i), 0, 0.06 + h * 0.1 + 0.25], { size: 1.1, math: true, color: on ? cls(c) : ink3(), border: on ? cls(c) : ink3(), opacity: on ? 1 : 0.6 }); V.card(g, [String(PRIMES[i])], [X(i), -0.4, -0.08], { size: 0.85, box: false, color: ink3() }); });
    V.box(g, [0, 0, -0.02], [n * s * 1.25 + 0.4, s * 2.2, 0.03], dark ? 0x1d4377 : 0xd5dfcf, { opacity: 0.8 });
  },
  legend: () => `<span><i class="lg-dot" style="background:${COL.blue}"></i>arithmetic: 0 S + × =</span><span><i class="lg-dot" style="background:${COL.orange}"></i>logic: ¬ → ∀ ∃ ∧ ∨</span><span><i class="lg-dot" style="background:${COL.purple}"></i>variables</span><span>column height = the code (the prime’s exponent)</span>`,
  tiles(st, p) { const t = gdToks(gdSrc(p)), g = gdNum(t); return [{ l: 'Symbols', v: String(t.length), s: 'one prime each' }, { l: 'Digits', v: fmtInt(String(g).length), s: 'in the Gödel number' }, { l: 'Largest prime', v: String(PRIMES[t.length - 1]), s: `the ${t.length}th prime` }, { l: 'Unique', v: pill(true), s: 'unique factorisation' }]; },
  charts(st, p) { const t = gdToks(gdSrc(p)); return { c1: { title: 'Digits of the Gödel number', series: [{ name: 'digits', color: COL.purple, data: range(t.length + 1).map((i) => [i, String(gdNum(t.slice(0, i))).length]), marks: true }], xlab: 'symbols encoded', ylab: 'digits', y0: 0 } }; },
  notes: () => '<p>With numbering in place, Gödel defined a formula Prov(x) expressing “x is the number of a provable formula”. The diagonal lemma gives a sentence G with G ↔ ¬Prov(⌜G⌝). If arithmetic is consistent it cannot prove G (first incompleteness theorem), and it cannot prove its own consistency either (second theorem). Tarski (1933): no formula True(x) can define truth for all sentences. Turing (1936) turned the same idea into the halting problem.</p>',
  theory(st, p) {
    const t = gdToks(gdSrc(p)), g = gdNum(t);
    return { def: 'A <b>Gödel numbering</b> assigns to each formula φ a number ⌜φ⌝ so that syntactic operations (substitution, “is an axiom”, “follows by modus ponens”) become computable, indeed primitive recursive, functions of numbers. Then a theory T that can represent those functions can state facts about its own formulas and proofs.',
      axTitle: 'The incompleteness theorems',
      ax: [['Encoding is injective', 'different formulas, different numbers', 'unique prime factorisation', true], ['Decoding', 'factorise and read the exponents', `${String(g).length}-digit number decoded`, true], ['First theorem', 'Gödel 1931', 'any consistent, effectively axiomatised theory containing basic arithmetic has a true sentence it cannot prove', 'text'], ['Second theorem', 'Gödel 1931', 'such a theory cannot prove its own consistency', 'text'], ['Undefinability of truth', 'Tarski 1933', 'no arithmetic formula defines the set of true sentences', 'text']],
      der: [{ h: 'The diagonal lemma', li: ['Let diag(n) be the number of the formula obtained by substituting n into the formula with number n.', 'Given ψ(x), put δ(x) = ψ(diag(x)) and G = δ(⌜δ⌝).', 'Then G is equivalent to ψ(⌜G⌝): G says of itself that it has property ψ.', 'With ψ = ¬Prov, G says “I am not provable”.'] }],
      ex: [['Goodstein’s theorem and Paris–Harrington are true but unprovable in PA', 'Con(ZFC) is not provable in ZFC'], ['The continuum hypothesis is independent of ZFC (Gödel 1938, Cohen 1963)', 'Presburger arithmetic (no ×) is complete and decidable']] };
  },
});
const gdSrc = (p) => (p.fi === 'custom' ? p.f : GD_PRE[+p.fi][0]);
addCases(
  { id: 'hf-v4', sid: 'hierarchy', p: { lvl: 4 }, xp: true, title: 'The sixteen sets of V₄', note: 'Click any set: its members light up. The gold spine is the ordinals 0, 1, 2, 3.' },
  { id: 'hf-v5', sid: 'hierarchy', p: { lvl: 5, edges: false }, title: 'V₅ explodes', note: 'One level up there are 65,536 sets; a sample of them forms the cloud at the top of the V.' },
  { id: 'ct-pair', sid: 'countable', p: { mode: 'pair', N: 36 }, play: true, speed: 30, xp: true, title: 'Cantor’s zig-zag', note: 'The grid ℕ × ℕ, listed diagonal by diagonal. The thread rises one level per pair.' },
  { id: 'ct-cw', sid: 'countable', p: { mode: 'cw', N: 31 }, play: true, speed: 30, xp: true, title: 'Every fraction, once', note: 'The Calkin–Wilf tree lists the positive rationals in lowest terms without repeats.' },
  { id: 'or-spiral', sid: 'ordinals', p: { mode: 'spiral' }, title: 'The ordinal spiral', note: 'Each turn of the spiral is ω²; each sequence of short ticks converges to a gold multiple of ω.' },
  { id: 'or-good', sid: 'ordinals', p: { mode: 'good', n: 4 }, play: true, speed: 30, xp: true, title: 'Goodstein from 4', note: 'The numbers climb (Fig. 2) while their ordinals slide down the spiral. They must reach 0, but only after 3·2^402,653,211 − 2 steps.' },
  { id: 'gd-one', sid: 'godel', p: { fi: '0' }, play: true, speed: 30, xp: true, title: '1 + 1 = 2 as a number', note: 'Nine symbols, nine primes: the formula S0 + S0 = SS0 becomes a single number with 28 digits.' },
  { id: 'gd-ind', sid: 'godel', p: { fi: '4' }, play: true, speed: 40, title: 'An axiom of arithmetic', note: 'The recursion equation for addition, encoded. Proofs are encoded the same way, as sequences of formula numbers.' },
);
