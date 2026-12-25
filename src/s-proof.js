/* =====================================================================
   Family: proof theory. Natural deduction (Gentzen trees and Fitch
   boxes), sequent calculus proof search, and Curry–Howard
   ===================================================================== */
const DCOL = ['#3d7dd8', '#e0892b', '#8b5fc7', '#2ba3a1', '#d15b9a', '#c9a227', '#5c6bc0', '#3a9d5d'];
const SUPS = (n) => String(n).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
/* draw a proof tree with the conclusion at the bottom: nodes { lab: [line1, line2], kids, rule, col, hyp (discharge label), dischBy (node) } */
function ptreeDraw(V, g, root, o = {}) {
  const kids = (n) => (n.kids || []).filter((k) => !o.vis || o.vis(k));
  let H = 0; const dep = (n, d) => { H = Math.max(H, d); kids(n).forEach((k) => dep(k, d + 1)); }; dep(root, 0);
  let leaves = 0; const lf = (n) => { const k = kids(n); if (!k.length) leaves++; k.forEach(lf); }; lf(root);
  const dz = o.dz || 0.72, pos = layoutTree(root, kids, { w: o.w || Math.min(12, 1 + leaves * (o.leafW || 1.7)), dz, plane: false });
  for (const q of pos.values()) { q[2] = -q[2] - (H * dz) / 2; q[1] *= 0.8; }
  const dark = isDark(), inkc = dark ? 0xc4ccd8 : 0x445047, barEnd = new Map();
  for (const [n, q] of pos) {
    const k = kids(n), col = n.col || inkC();
    if ((k.length || n.rule) && !n.ghost) {
      const ks = k.map((c) => pos.get(c)), xs = k.length ? ks.map((c) => c[0]) : [q[0]], half = 0.026 * (o.size || 0.75) * Math.max(4, ...[n, ...k].map((c) => String(c.lab[0]).length)) + 0.12;
      const x0 = Math.min(...xs) - half, x1 = Math.max(...xs) + half, y = k.length ? mean([q[1], ...ks.map((c) => c[1])]) : q[1], z = q[2] + dz * 0.48;
      if (k.length) { V.cyl(g, [x0, y, z], [x1, y, z], 0.012, inkc); k.forEach((c) => { const pc = pos.get(c); V.curve(g, [[pc[0], pc[1], z], [pc[0], pc[1], pc[2] - 0.06]], inkc, { opacity: 0.25 }); }); }
      if (n.rule) V.card(g, [n.rule + (n.disch ? ' ' + SUPS(n.disch) : '')], [x1 + 0.1, y, z], { size: 0.55, center: [0, 0.5], box: false, color: n.disch ? DCOL[(n.disch - 1) % DCOL.length] : ink2(), font: V3F.ui(40, 600) });
      barEnd.set(n, [x1, y, z]);
    }
    if (n.ghost) { V.card(g, n.lab, vadd(q, [0, 0, -0.25]), { size: o.size || 0.75, math: true, color: ink3(), border: ink3(), opacity: 0.6 }); continue; }
    V.card(g, n.lab, q, { size: o.size || 0.75, math: true, color: col, border: n.border || (n.hyp ? DCOL[(n.hyp - 1) % DCOL.length] : col), pick: n.pick, lw: n.glow ? 6 : 3 });
    if (n.glow) V.glow(g, q, 0.7, n.glow === true ? '#ffcf5c' : n.glow, { opacity: 0.8 });
  }
  for (const [n, q] of pos) if (n.hyp && n.dischBy && barEnd.has(n.dischBy)) V.arc(g, vadd(q, [0.1, 0, 0.12]), barEnd.get(n.dischBy), DCOL[(n.hyp - 1) % DCOL.length], { r: 0.008, lift: 0.6, up: [0, -1, 0.3], trimA: 0.02, trimB: 0.05, opacity: 0.85 });
  return { pos, H, leaves };
}

/* ---------- natural deduction: Fitch proofs, checked, and their Gentzen trees ---------- */
const ND_PROOFS = {
  K: { name: 'p → (q → p)', note: 'Frege’s first axiom', L: [[1, 'p', 'Hyp'], [2, 'q', 'Hyp'], [2, 'p', 'R', '1'], [1, 'q → p', '→I', '2-3'], [0, 'p → (q → p)', '→I', '1-4']] },
  hs: { name: '(p → q) → ((q → r) → (p → r))', note: 'hypothetical syllogism', L: [[1, 'p → q', 'Hyp'], [2, 'q → r', 'Hyp'], [3, 'p', 'Hyp'], [3, 'q', '→E', '1,3'], [3, 'r', '→E', '2,4'], [2, 'p → r', '→I', '3-5'], [1, '(q → r) → (p → r)', '→I', '2-6'], [0, '(p → q) → ((q → r) → (p → r))', '→I', '1-7']] },
  andc: { name: 'p ∧ q → q ∧ p', note: '∧ commutes', L: [[1, 'p ∧ q', 'Hyp'], [1, 'p', '∧E', '1'], [1, 'q', '∧E', '1'], [1, 'q ∧ p', '∧I', '3,2'], [0, 'p ∧ q → q ∧ p', '→I', '1-4']] },
  orc: { name: 'p ∨ q → q ∨ p', note: '∨ commutes: proof by cases', L: [[1, 'p ∨ q', 'Hyp'], [2, 'p', 'Hyp'], [2, 'q ∨ p', '∨I', '2'], [2, 'q', 'Hyp'], [2, 'q ∨ p', '∨I', '4'], [1, 'q ∨ p', '∨E', '1,2-3,4-5'], [0, 'p ∨ q → q ∨ p', '→I', '1-6']] },
  dist: { name: 'p ∧ (q ∨ r) → (p ∧ q) ∨ (p ∧ r)', note: 'distributivity', L: [[1, 'p ∧ (q ∨ r)', 'Hyp'], [1, 'p', '∧E', '1'], [1, 'q ∨ r', '∧E', '1'], [2, 'q', 'Hyp'], [2, 'p ∧ q', '∧I', '2,4'], [2, '(p ∧ q) ∨ (p ∧ r)', '∨I', '5'], [2, 'r', 'Hyp'], [2, 'p ∧ r', '∧I', '2,7'], [2, '(p ∧ q) ∨ (p ∧ r)', '∨I', '8'], [1, '(p ∧ q) ∨ (p ∧ r)', '∨E', '3,4-6,7-9'], [0, 'p ∧ (q ∨ r) → (p ∧ q) ∨ (p ∧ r)', '→I', '1-10']] },
  contra: { name: '(p → q) → (¬q → ¬p)', note: 'contraposition', L: [[1, 'p → q', 'Hyp'], [2, '¬q', 'Hyp'], [3, 'p', 'Hyp'], [3, 'q', '→E', '1,3'], [3, '⊥', '¬E', '2,4'], [2, '¬p', '¬I', '3-5'], [1, '¬q → ¬p', '→I', '2-6'], [0, '(p → q) → (¬q → ¬p)', '→I', '1-7']] },
  dm: { name: '¬(p ∨ q) → ¬p ∧ ¬q', note: 'De Morgan (valid intuitionistically)', L: [[1, '¬(p ∨ q)', 'Hyp'], [2, 'p', 'Hyp'], [2, 'p ∨ q', '∨I', '2'], [2, '⊥', '¬E', '1,3'], [1, '¬p', '¬I', '2-4'], [2, 'q', 'Hyp'], [2, 'p ∨ q', '∨I', '6'], [2, '⊥', '¬E', '1,7'], [1, '¬q', '¬I', '6-8'], [1, '¬p ∧ ¬q', '∧I', '5,9'], [0, '¬(p ∨ q) → ¬p ∧ ¬q', '→I', '1-10']] },
  nnlem: { name: '¬¬(p ∨ ¬p)', note: 'excluded middle cannot be refuted, even intuitionistically', L: [[1, '¬(p ∨ ¬p)', 'Hyp'], [2, 'p', 'Hyp'], [2, 'p ∨ ¬p', '∨I', '2'], [2, '⊥', '¬E', '1,3'], [1, '¬p', '¬I', '2-4'], [1, 'p ∨ ¬p', '∨I', '5'], [1, '⊥', '¬E', '1,6'], [0, '¬¬(p ∨ ¬p)', '¬I', '1-7']] },
  lem: { name: 'p ∨ ¬p', note: 'excluded middle: one classical step', L: [[1, '¬(p ∨ ¬p)', 'Hyp'], [2, 'p', 'Hyp'], [2, 'p ∨ ¬p', '∨I', '2'], [2, '⊥', '¬E', '1,3'], [1, '¬p', '¬I', '2-4'], [1, 'p ∨ ¬p', '∨I', '5'], [1, '⊥', '¬E', '1,6'], [0, '¬¬(p ∨ ¬p)', '¬I', '1-7'], [0, 'p ∨ ¬p', '¬¬E', '8']] },
  peirce: { name: '((p → q) → p) → p', note: 'Peirce’s law: needs reductio', L: [[1, '(p → q) → p', 'Hyp'], [2, '¬p', 'Hyp'], [3, 'p', 'Hyp'], [3, '⊥', '¬E', '2,3'], [3, 'q', '⊥E', '4'], [2, 'p → q', '→I', '3-5'], [2, 'p', '→E', '1,6'], [2, '⊥', '¬E', '2,7'], [1, 'p', 'RAA', '2-8'], [0, '((p → q) → p) → p', '→I', '1-9']] },
  bad: { name: 'p → q ⊢ q → p (a broken proof)', note: 'affirming the consequent: the checker finds the bad step', L: [[1, 'p → q', 'Hyp'], [2, 'q', 'Hyp'], [2, 'p', '→E', '1,2'], [1, 'q → p', '→I', '2-3'], [0, '(p → q) → (q → p)', '→I', '1-4']] },
};
const ND_CLASSICAL = new Set(['RAA', '¬¬E']);
function ndRefs(s) { return (s || '').split(',').filter(Boolean).map((x) => (x.includes('-') ? x.split('-').map(Number) : +x)); }
function ndCheck(P) {
  const L = P.L.map(([d, f, r, refs], i) => ({ i: i + 1, d, f: parseF(f), fs: f, r, refs: ndRefs(refs) })), out = [];
  const F = (k) => L[k - 1] && L[k - 1].f, eq = eqF;
  for (const l of L) {
    const R = l.refs, f = l.f; let ok = false, why = '';
    const sub = (x) => Array.isArray(x), one = (x) => !sub(x) && x < l.i, rng = (x) => sub(x) && x[1] < l.i && L[x[0] - 1].r === 'Hyp';
    try {
      switch (l.r) {
        case 'Hyp': ok = true; why = 'assumption'; break;
        case 'R': ok = one(R[0]) && eq(F(R[0]), f); why = 'repeat an earlier line'; break;
        case '∧I': ok = one(R[0]) && one(R[1]) && f.t === 'and' && eq(f.a, F(R[0])) && eq(f.b, F(R[1])); why = 'φ, ψ ⊢ φ ∧ ψ'; break;
        case '∧E': ok = one(R[0]) && F(R[0]).t === 'and' && (eq(F(R[0]).a, f) || eq(F(R[0]).b, f)); why = 'φ ∧ ψ ⊢ φ (or ψ)'; break;
        case '∨I': ok = one(R[0]) && f.t === 'or' && (eq(f.a, F(R[0])) || eq(f.b, F(R[0]))); why = 'φ ⊢ φ ∨ ψ'; break;
        case '∨E': { const A = F(R[0]); ok = one(R[0]) && rng(R[1]) && rng(R[2]) && A.t === 'or' && eq(F(R[1][0]), A.a) && eq(F(R[2][0]), A.b) && eq(F(R[1][1]), f) && eq(F(R[2][1]), f); why = 'from φ ∨ ψ, and χ in both cases, infer χ'; break; }
        case '→I': ok = rng(R[0]) && f.t === 'imp' && eq(f.a, F(R[0][0])) && eq(f.b, F(R[0][1])); why = 'assume φ, derive ψ: infer φ → ψ'; break;
        case '→E': { const a = F(R[0]), b = F(R[1]); ok = one(R[0]) && one(R[1]) && ((a.t === 'imp' && eq(a.a, b) && eq(a.b, f)) || (b.t === 'imp' && eq(b.a, a) && eq(b.b, f))); why = 'modus ponens: φ → ψ, φ ⊢ ψ'; break; }
        case '¬I': ok = rng(R[0]) && f.t === 'not' && eq(f.a, F(R[0][0])) && F(R[0][1]).t === 'c' && !F(R[0][1]).v; why = 'assume φ, derive ⊥: infer ¬φ'; break;
        case '¬E': { const a = F(R[0]), b = F(R[1]); ok = one(R[0]) && one(R[1]) && f.t === 'c' && !f.v && ((a.t === 'not' && eq(a.a, b)) || (b.t === 'not' && eq(b.a, a))); why = '¬φ, φ ⊢ ⊥'; break; }
        case '⊥E': ok = one(R[0]) && F(R[0]).t === 'c' && !F(R[0]).v; why = 'ex falso: ⊥ ⊢ anything'; break;
        case '¬¬E': ok = one(R[0]) && F(R[0]).t === 'not' && F(R[0]).a.t === 'not' && eq(F(R[0]).a.a, f); why = 'classical: ¬¬φ ⊢ φ'; break;
        case 'RAA': ok = rng(R[0]) && F(R[0][0]).t === 'not' && eq(F(R[0][0]).a, f) && F(R[0][1]).t === 'c' && !F(R[0][1]).v; why = 'classical: assume ¬φ, derive ⊥: infer φ'; break;
        default: why = 'unknown rule';
      }
    } catch (e) { ok = false; why = e.message; }
    out.push({ ok, why });
  }
  return { L, chk: out, classical: L.some((l) => ND_CLASSICAL.has(l.r)), valid: out.every((x) => x.ok) };
}
function ndTree(C) {
  /* Gentzen tree of the last line; hypotheses are leaves, discharged by the rule whose range starts at them */
  const L = C.L, disch = new Map(); let lab = 0; const nodeOf = new Map();
  L.forEach((l) => l.refs.forEach((x) => { if (Array.isArray(x) && !disch.has(x[0])) disch.set(x[0], { by: l.i, n: 0 }); }));
  const used = new Map();
  const T = (k) => {
    const l = L[k - 1];
    if (l.r === 'R') return T(l.refs[0]);
    if (l.r === 'Hyp') { const d = disch.get(k); return { line: k, lab: [(d ? '[' : '') + showF(l.f) + (d ? ']' : '') + (d ? SUPS(dl(d)) : '')], kids: [], hyp: d ? dl(d) : 0, hypLine: k, f: l.f }; }
    const n = { line: k, lab: [showF(l.f)], rule: l.r, kids: [], f: l.f };
    for (const x of l.refs) n.kids.push(T(Array.isArray(x) ? x[1] : x));
    const ds = l.refs.filter(Array.isArray); if (ds.length) n.disch = dl(disch.get(ds[0][0]));
    nodeOf.set(k, n); return n;
  };
  const dl = (d) => { if (!used.has(d.by)) used.set(d.by, ++lab); d.n = used.get(d.by); return d.n; };
  const root = T(L.length);
  const link = (n) => { if (n.hypLine && disch.has(n.hypLine)) n.dischBy = nodeOf.get(disch.get(n.hypLine).by); n.kids.forEach(link); }; link(root);
  return root;
}
let ND_C = { key: null };
const ndGet = (p) => { if (ND_C.key !== p.proof) { const C = ndCheck(ND_PROOFS[p.proof]); ND_C = { key: p.proof, C, T: ndTree(C) }; } return ND_C; };
scene({
  ax3: null,
  id: 'natded', fam: 'prf', name: 'Natural deduction: Gentzen’s trees and Fitch’s boxes', title: 'Proofs as trees',
  blurb: 'Gentzen (1934) wanted rules that mirror how mathematicians reason: to prove φ → ψ, <b>assume</b> φ and derive ψ, then <b>discharge</b> the assumption. Each connective gets an introduction rule and an elimination rule. The 3-D tree shows the proof with its conclusion at the bottom; coloured arcs join each discharged assumption to the step that discharges it. On the right, the same proof in Fitch’s box notation, checked line by line.',
  params: [
    { k: 'proof', l: 'Proof', t: 'sel', o: Object.entries(ND_PROOFS).map(([k, P]) => [k, `${P.name}  (${P.note})`]), def: 'hs' },
  ],
  anim: 'step', rate: 1.4,
  howto: '<b>Play</b> or <b>Step</b> writes the proof one line at a time, in the Fitch column and in the tree. Click a line on the right to jump to it. The checker verifies every step against its rule; the last proof in the list contains a deliberate mistake.',
  hint: 'Step writes one line · coloured arcs show which step discharges each assumption',
  init(p) { return { k: ndGet(p).C.L.length }; },
  step(st, p) { const n = ndGet(p).C.L.length; if (st.k >= n) st.k = 0; st.k++; return st.k < n; },
  status: (st, p) => `line ${st.k} of ${ndGet(p).C.L.length}`,
  statement: (p) => { const C = ndGet(p).C; return `⊢ ${esc(showF(C.L[C.L.length - 1].f))} &nbsp;<span class="k">steps</span> ${C.L.length} &nbsp;<span class="k">logic</span> ${C.classical ? 'classical (uses reductio or ¬¬E)' : 'intuitionistic: no classical rule needed'}`; },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'Gentzen’s tree: the conclusion at the bottom', html: 'The same proof in Fitch notation' },
    html: {
      render(st, p) {
        const { C } = ndGet(p);
        const rows = C.L.map((l, i) => { const bars = range(l.d).map((j) => `<span class="bar${j === l.d - 1 && l.r === 'Hyp' ? ' h' : ''}"></span>`).join(''); const c = C.chk[i]; return `<tr class="${i + 1 > st.k ? 'dim' : i + 1 === st.k ? 'new' : ''}" data-line="${i + 1}" style="cursor:pointer"><td class="n">${i + 1}</td><td class="f">${bars}&nbsp;${esc(showF(l.f))}</td><td class="j">${l.r}${l.refs.length ? ' ' + l.refs.map((x) => (Array.isArray(x) ? x.join('–') : x)).join(', ') : ''}</td><td class="j" title="${esc(c.why)}">${c.ok ? '<b class="yes-t">✓</b>' : '<b class="no-t">✗</b>'}</td></tr>`; }).join('');
        const bad = C.chk.findIndex((c) => !c.ok);
        return `<table class="fitch">${rows}</table><p style="margin-top:10px">${C.valid ? `<b class="yes-t">Every step checks.</b> ${C.classical ? 'The proof uses a classical rule (reductio ad absurdum or double-negation elimination), so it is not intuitionistically valid as it stands.' : 'Only intuitionistic rules are used.'}` : `<b class="no-t">Line ${bad + 1} does not follow</b>: ${esc(C.chk[bad].why)} does not match. From p → q and q one cannot infer p (affirming the consequent).`}</p>
          <h4 class="sec">The rules</h4><table class="st"><tr><th>connective</th><th>introduction</th><th>elimination</th></tr><tr><td class="m">∧</td><td>φ, ψ ⊢ φ ∧ ψ</td><td>φ ∧ ψ ⊢ φ; φ ∧ ψ ⊢ ψ</td></tr><tr><td class="m">∨</td><td>φ ⊢ φ ∨ ψ</td><td>φ ∨ ψ, [φ]…χ, [ψ]…χ ⊢ χ</td></tr><tr><td class="m">→</td><td>[φ]…ψ ⊢ φ → ψ</td><td>φ → ψ, φ ⊢ ψ</td></tr><tr><td class="m">¬</td><td>[φ]…⊥ ⊢ ¬φ</td><td>¬φ, φ ⊢ ⊥</td></tr><tr><td class="m">⊥</td><td>–</td><td>⊥ ⊢ φ (ex falso)</td></tr><tr><td>classical</td><td colspan="2">[¬φ]…⊥ ⊢ φ (RAA), or ¬¬φ ⊢ φ</td></tr></table>`;
      },
      click(st, p, el) { const tr = el.closest('[data-line]'); if (!tr) return false; st.k = +tr.dataset.line; return true; },
    } }),
  cam: (p) => ({ th: -Math.PI / 2, ph: 0.16, r: 4.2 + ndGet(p).C.L.length * 0.66, tz: 0 }),
  camKey: (p) => p.proof,
  d3(V, st, p, T) {
    const { C, T: root } = ndGet(p); V.clear(V.stat); V.key = null; V.clear(V.dyn);
    const mark = (n) => { n.col = n.line === st.k ? (isDark() ? '#ffcf5c' : '#a36a00') : C.chk[n.line - 1].ok ? null : COL.f; n.glow = n.line === st.k; n.kids.forEach(mark); }; mark(root);
    if (st.k >= root.line) { ptreeDraw(V, V.dyn, root, { size: 1.45, leafW: 1.95, dz: 0.95 }); return; }
    /* part-way: the finished pieces hang under the goal, which is still to be reached */
    const front = []; const walk = (n, pv) => { const v = n.line <= st.k; if (v && !pv) front.push(n); n.kids.forEach((c) => walk(c, v)); }; walk(root, false);
    ptreeDraw(V, V.dyn, { lab: ['goal: ' + showF(root.f)], kids: front, ghost: true }, { vis: (n) => n.line <= st.k, size: 1.45, leafW: 1.95, dz: 0.95 });
  },
  legend: () => '<span>bar: one inference, rule on its right</span><span>[φ]¹: an assumption, discharged at the step marked ¹</span><span><i class="lg-dot" style="background:#c48400"></i>the line just written</span>',
  tiles(st, p) {
    const { C, T: root } = ndGet(p), n = (t) => 1 + t.kids.reduce((s, k) => s + n(k), 0), d = (t) => 1 + Math.max(0, ...t.kids.map(d)), hyps = C.L.filter((l) => l.r === 'Hyp').length;
    return [{ l: 'Fitch lines', v: String(C.L.length), s: `${hyps} assumption${hyps === 1 ? '' : 's'}, all discharged` }, { l: 'Tree nodes', v: String(n(root)), s: `height ${d(root)}` }, { l: 'Checker', v: pill(C.valid), s: C.valid ? 'every line follows by its rule' : 'a step is wrong' }, { l: 'Classical rules', v: String(C.L.filter((l) => ND_CLASSICAL.has(l.r)).length), s: C.classical ? 'not intuitionistic' : 'intuitionistically valid' }];
  },
  notes: () => '<p>Gentzen’s doctoral thesis (1934) introduced both natural deduction and the sequent calculus. Jaśkowski found a box notation independently in the same year; Fitch’s 1952 textbook made it the standard way to teach proofs.</p><p>In a tree each assumption can be used once per leaf, so a hypothesis used twice appears twice; in Fitch notation it is written once and cited twice. The trees are the objects of proof theory: Prawitz (1965) showed every proof can be <b>normalised</b> so that no introduction is immediately followed by an elimination of the same connective.</p>',
  theory(st, p) {
    const { C } = ndGet(p);
    return { def: 'A <b>natural deduction</b> proof of φ from assumptions Γ is a tree whose root is φ, whose leaves are assumptions (open ones in Γ, the rest discharged), and whose every inner node follows from its children by one of the rules. Soundness: if Γ ⊢ φ then every valuation that makes Γ true makes φ true. Completeness (Gödel 1929 for first-order logic): the converse.',
      axTitle: 'Every line of the proof, checked against its rule',
      ax: C.L.map((l, i) => [`${i + 1}. ${l.r}`, esc(showF(l.f)), esc(C.chk[i].why), C.chk[i].ok]),
      der: [{ h: 'Soundness, checked by truth table', li: [`The conclusion ${esc(showF(C.L[C.L.length - 1].f))} is ${classify(C.L[C.L.length - 1].f).taut ? '<b>a tautology</b>, as soundness demands' : '<b>not a tautology</b>: so no correct proof of it can exist'}.`, C.valid ? 'Every rule preserves truth, so a correct proof can only end in a tautology.' : 'The checker caught the step that would have proved a non-tautology.'] },
        { h: 'Intuitionistic or classical', li: [C.classical ? 'This proof uses a classical rule. ' + (proveG4([], C.L[C.L.length - 1].f).ok ? 'Another proof avoids it: the formula is intuitionistically provable.' : 'No proof can avoid it: the G4ip prover finds no intuitionistic proof.') : 'This proof is intuitionistic: it builds a construction (see Curry–Howard).'] }],
      ex: [['Modus ponens: from p → q and p infer q', 'Conditional proof: assume p, derive q, conclude p → q', 'Proof by cases (∨E)'], ['Affirming the consequent: from p → q and q infer p', 'Using an assumption after its box has closed']] };
  },
});

/* ---------- the sequent calculus: proof search, classical (G3) and intuitionistic (G4ip) ---------- */
function parseSeq(s) {
  const parts = String(s).split(/⊢|\|-|=>>/); if (parts.length > 2) throw new LogicError('Use ⊢ (or |-) once');
  const side = (t) => (t.trim() ? t.split(',').map((x) => parseF(x)) : []);
  return parts.length === 1 ? { G: [], D: [parseF(parts[0])] } : { G: side(parts[0]), D: side(parts[1]) };
}
function seqTree(p) {
  const S = parseSeq(p.seq);
  if (p.sys === 'g4') {
    if (S.D.length > 1) throw new LogicError('Intuitionistic sequents have one formula on the right');
    const t = proveG4(S.G, S.D[0] || { t: 'c', v: 0 });
    const conv = (n) => ({ G: n.G, D: [n.C], rule: n.rule, ok: n.ok, kids: (n.kids || []).map(conv), cut: n.cut });
    return { S, t: conv(t), count: t.count };
  }
  const t = proveLK(S.G, S.D), conv = (n) => ({ G: n.G, D: n.D, rule: n.rule, ok: n.ok, cm: n.cm, kids: n.kids.map(conv), cut: n.cut });
  return { S, t: conv(t), count: t.count };
}
let SQ_C = { key: null };
const seqGet = (p) => { const k = p.seq + p.sys; if (SQ_C.key !== k) SQ_C = { key: k, v: seqTree(p) }; return SQ_C.v; };
const seqStr = (n) => `${n.G.map((f) => showF(f)).join(', ')} ⊢ ${n.D.map((f) => showF(f)).join(', ')}`;
function bfsOrder(t) { const out = [], q = [t]; while (q.length) { const n = q.shift(); out.push(n); q.push(...n.kids); } return out; }
scene({
  ax3: null,
  id: 'sequent', fam: 'prf', name: 'Sequent calculus: proof search, classical and intuitionistic', title: 'Searching for a proof',
  blurb: 'A sequent Γ ⊢ Δ says: if everything in Γ is true, something in Δ is true. Gentzen’s sequent rules break formulas apart, so a proof can be <b>searched for</b> mechanically from the bottom up. If every branch closes with an axiom the sequent is proved; a branch that cannot close yields a <b>countermodel</b>. Restricting the right-hand side to one formula gives intuitionistic logic, where Peirce’s law and excluded middle fail.',
  params: [
    { k: 'seq', l: 'Sequent or formula', t: 'text', def: '⊢ ((p → q) → p) → p', check: (s) => { parseSeq(s); } },
    { k: 'sys', l: 'Calculus', t: 'sel', o: [['lk', 'Classical G3 (several formulas on the right)'], ['g4', 'Intuitionistic G4ip (one formula on the right)']], def: 'lk' },
  ],
  anim: 'step', rate: 2.5,
  howto: 'Type a formula, or a sequent such as <code>p → q, q → r ⊢ p → r</code>, and press Apply. <b>Play</b> grows the search tree upward from the goal. Green leaves are axioms (the same atom on both sides); a red leaf is a dead end whose atoms give a countermodel. Switch the calculus to compare classical and intuitionistic provability.',
  hint: 'Play grows the search tree · green: axiom · red: a countermodel',
  init(p) { return { k: 999 }; },
  step(st, p) { const n = bfsOrder(seqGet(p).t).length; if (st.k >= n) st.k = 0; st.k++; return st.k < n; },
  status: (st, p) => { const R = seqGet(p); return R.t.ok ? 'provable' : R.t.cut ? 'search stopped' : 'not provable'; },
  statement: (p) => { const R = seqGet(p); return `${esc(seqStr({ G: R.S.G, D: R.S.D }))} &nbsp;<span class="k">calculus</span> ${p.sys === 'g4' ? 'G4ip (Dyckhoff 1992)' : 'G3 (Kleene, after Gentzen)'} &nbsp;<span class="k">verdict</span> ${R.t.ok ? 'provable' : 'not provable'}`; },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'The search tree: the goal at the bottom', html: 'Verdict, countermodel and the rules' },
    html: { render(st, p) {
      const R = seqGet(p), S = R.S; let lk = null, g4 = null; try { lk = proveLK(S.G, S.D); } catch (e) { lk = null; } try { g4 = S.D.length <= 1 ? proveG4(S.G, S.D[0] || { t: 'c', v: 0 }) : null; } catch (e) { g4 = null; }
      const fail = bfsOrder(R.t).find((n) => !n.kids.length && !n.ok && n.cm);
      return `<p class="fbig">${esc(seqStr({ G: S.G, D: S.D }))}</p>
        <table class="st"><tr><th>calculus</th><th>verdict</th><th>search nodes</th></tr><tr><td>Classical (G3)</td><td>${lk ? pill(lk.ok) : '–'}</td><td>${lk ? lk.count : ''}</td></tr><tr><td>Intuitionistic (G4ip)</td><td>${g4 ? pill(g4.ok) : '<span class="hint">needs one formula on the right</span>'}</td><td>${g4 ? g4.count : ''}</td></tr></table>
        ${fail ? `<h4 class="sec">Countermodel from the red leaf</h4><p>Make ${fail.cm.t.length ? fail.cm.t.map((a) => `<b>${a}</b>`).join(', ') + ' true' : 'nothing true'}${fail.cm.f.length ? ' and ' + fail.cm.f.map((a) => `<b>${a}</b>`).join(', ') + ' false' : ''} (other atoms either way): every formula on the left of the goal is then true and every formula on the right false.</p>` : ''}
        ${!R.t.ok && p.sys === 'g4' && lk && lk.ok ? '<p><b class="und-t">Classically valid, intuitionistically unprovable.</b> A Kripke model with two worlds refutes it: see the intuitionistic topic in the Non-classical family.</p>' : ''}
        <h4 class="sec">Classical rules (read upward during search)</h4><table class="st"><tr><th></th><th>left</th><th>right</th></tr><tr><td class="m">¬</td><td>Γ ⊢ φ, Δ / Γ, ¬φ ⊢ Δ</td><td>Γ, φ ⊢ Δ / Γ ⊢ ¬φ, Δ</td></tr><tr><td class="m">∧</td><td>Γ, φ, ψ ⊢ Δ</td><td>Γ ⊢ φ, Δ and Γ ⊢ ψ, Δ</td></tr><tr><td class="m">∨</td><td>Γ, φ ⊢ Δ and Γ, ψ ⊢ Δ</td><td>Γ ⊢ φ, ψ, Δ</td></tr><tr><td class="m">→</td><td>Γ ⊢ φ, Δ and Γ, ψ ⊢ Δ</td><td>Γ, φ ⊢ ψ, Δ</td></tr><tr><td>axiom</td><td colspan="2">Γ, p ⊢ p, Δ</td></tr></table>`;
    } } }),
  cam: (p) => { const R = seqGet(p), n = bfsOrder(R.t).length; return { th: -Math.PI / 2, ph: 0.18, r: Math.min(18, 4 + Math.sqrt(n) * 1.6), tz: 0 }; },
  camKey: (p) => p.seq + p.sys,
  d3(V, st, p, T) {
    const R = seqGet(p), order = bfsOrder(R.t), shown = new Set(order.slice(0, st.k)); V.clear(V.stat); V.key = null; V.clear(V.dyn);
    const mk = (n) => ({ lab: [seqStr(n)], rule: n.kids.length ? n.rule : '', kids: n.kids.map(mk), col: !n.kids.length ? (n.ok ? COL.t : COL.f) : null, glow: !n.kids.length && shown.has(n) && order.indexOf(n) === st.k - 1 ? true : false, src: n });
    const root = mk(R.t);
    const fix = (m) => { if (!m.src.kids.length) { if (m.src.ok) m.lab.push('axiom ' + m.src.rule); else if (m.src.cm) m.lab.push('✗ ' + [...m.src.cm.t.map((a) => a + '=1'), ...m.src.cm.f.map((a) => a + '=0')].join(' ')); else if (m.src.cut) m.lab.push('search stopped'); else m.lab.push('✗ no rule applies'); } m.kids.forEach(fix); }; fix(root);
    ptreeDraw(V, V.dyn, root, { vis: (m) => shown.has(m.src), size: 1.05, leafW: 3.3, dz: 0.8 });
    if (st.k >= order.length) V.card(V.dyn, [R.t.ok ? 'PROVED' : 'NOT PROVABLE'], [0, 0, -(treeDepth(R.t) * 0.8) / 2 - 0.4], { size: 0.95, color: R.t.ok ? COL.t : COL.f, border: R.t.ok ? COL.t : COL.f });
  },
  legend: () => `<span><i class="lg-dot" style="background:${COL.t}"></i>axiom: closes the branch</span><span><i class="lg-dot" style="background:${COL.f}"></i>open leaf: a countermodel</span><span>read upward: each rule reduces one connective</span>`,
  tiles(st, p) {
    const R = seqGet(p), leaves = bfsOrder(R.t).filter((n) => !n.kids.length), sub = new Set(); const addS = (f) => subsF(f).forEach((g) => sub.add(showF(g))); R.S.G.forEach(addS); R.S.D.forEach(addS);
    let nonSub = 0; bfsOrder(R.t).forEach((n) => [...n.G, ...n.D].forEach((f) => { if (!sub.has(showF(f))) nonSub++; }));
    return [{ l: 'Verdict', v: pill(R.t.ok), s: p.sys === 'g4' ? 'intuitionistic' : 'classical' }, { l: 'Tree', v: `${treeSize(R.t)} nodes`, s: `height ${treeDepth(R.t)}, ${leaves.length} leaves` }, { l: 'Search effort', v: String(R.count), s: 'sequents examined' }, { l: 'Subformula property', v: nonSub ? `${nonSub} exceptions` : 'holds', s: nonSub ? 'G4ip rewrites implications' : 'every formula is a subformula of the goal' }];
  },
  notes: () => '<p>Gentzen’s <i>Hauptsatz</i> (1935): every proof using the <b>cut</b> rule (proving a lemma and then using it) can be transformed into a cut-free proof. Cut-free proofs have the subformula property, so the search only ever looks at pieces of the goal: that is why it terminates for propositional logic.</p><p>Dyckhoff’s G4ip (1992) splits the left implication rule by the shape of its antecedent, so intuitionistic search terminates without loop checking.</p>',
  theory(st, p) {
    const R = seqGet(p), S = R.S, at = [...new Set([...S.G, ...S.D].flatMap((f) => atomList(f)))], fail = bfsOrder(R.t).find((n) => !n.kids.length && !n.ok && n.cm);
    let cmOk = null; if (fail) { const v = Object.fromEntries(at.map((a) => [a, fail.cm.t.includes(a)])); cmOk = S.G.every((f) => evalB(f, v)) && S.D.every((f) => !evalB(f, v)); }
    return { def: 'A sequent Γ ⊢ Δ is <b>valid</b> when every valuation making all of Γ true makes some formula of Δ true. In G3 every rule is <b>invertible</b>: its premises are valid exactly when its conclusion is. So the order of rule applications never matters, and a failed branch always gives a countermodel.',
      axTitle: 'Checks on this search',
      ax: [['Countermodel', 'a red leaf’s valuation falsifies the goal', fail ? 'checked against every formula of the goal' : 'no open leaf', fail ? cmOk : 'n/a'], ['Cut-free', 'no lemma is introduced', 'cut is never used by the search', true], ['Termination', 'each rule removes one connective', `${R.count} sequents examined`, !R.t.cut]],
      der: [{ h: 'Why Peirce’s law splits the two logics', li: ['Classically: ⊢ ((p → q) → p) → p; R→ gives (p → q) → p ⊢ p; L→ gives two branches: ⊢ p → q, p and p ⊢ p.', 'The second is an axiom. The first: R→ gives p ⊢ q, p, an axiom because p is on both sides.', 'The trick used two formulas on the right (q and p). Intuitionistically only one is allowed, and the search fails.'] }],
      ex: [['p ∧ q ⊢ q ∧ p', 'p → q, q → r ⊢ p → r', '⊢ ¬¬(p ∨ ¬p) (also intuitionistic)'], ['p → q ⊢ q → p: open leaf q = 1, p = 0', '⊢ p ∨ ¬p in G4ip: no intuitionistic proof']] };
  },
});

/* ---------- Curry–Howard: simply typed λ-terms are proofs ---------- */
function lamTok(s) {
  const t = []; let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) { i++; continue; }
    if (c === 'λ' || c === '\\') { t.push({ k: 'lam' }); i++; continue; }
    if ('.(),'.includes(c)) { t.push({ k: c }); i++; continue; }
    if (c === '<' || c === '⟨') { t.push({ k: '<' }); i++; continue; }
    if (c === '>' || c === '⟩') { t.push({ k: '>' }); i++; continue; }
    if (/[A-Za-z_]/.test(c)) { let j = i; while (j < s.length && /[\w']/.test(s[j])) j++; const w = s.slice(i, j); t.push(w === 'fst' || w === 'snd' ? { k: w } : { k: 'id', v: w }); i = j; continue; }
    throw new LogicError(`Unexpected “${c}” in the term`);
  }
  return t;
}
function parseLam(src) {
  const T = lamTok(src); let k = 0; const pk = () => T[k], eat = (kk) => { if (!T[k] || T[k].k !== kk) throw new LogicError(`Expected “${kk}” in the term`); return T[k++]; };
  const term = () => {
    if (pk() && pk().k === 'lam') { k++; const xs = []; while (pk() && pk().k === 'id') xs.push(T[k++].v); if (!xs.length) throw new LogicError('λ needs a variable'); eat('.'); let b = term(); for (let i = xs.length - 1; i >= 0; i--) b = { t: 'lam', x: xs[i], b }; return b; }
    let f = atom(); if (!f) throw new LogicError('Expected a term');
    for (;;) { if (pk() && pk().k === 'lam') { f = { t: 'app', f, a: term() }; break; } const a = atom(); if (!a) break; f = { t: 'app', f, a }; }
    return f;
  };
  const atom = () => {
    const t = pk(); if (!t) return null;
    if (t.k === 'id') { k++; return { t: 'var', n: t.v }; }
    if (t.k === '(') { k++; const m = term(); eat(')'); return m; }
    if (t.k === '<') { k++; const a = term(); eat(','); const b = term(); eat('>'); return { t: 'pair', a, b }; }
    if (t.k === 'fst' || t.k === 'snd') { k++; const a = atom(); if (!a) throw new LogicError(`${t.k} needs an argument`); return { t: t.k, a }; }
    return null;
  };
  const m = term(); if (k < T.length) throw new LogicError('Unexpected symbols at the end of the term'); return m;
}
function showLam(M, ctx = 0) {
  switch (M.t) {
    case 'var': return M.n;
    case 'lam': { let xs = [M.x], b = M.b; while (b.t === 'lam') { xs.push(b.x); b = b.b; } const s = `λ${xs.join(' ')}.${showLam(b, 0)}`; return ctx > 0 ? `(${s})` : s; }
    case 'app': { const s = `${showLam(M.f, 1)} ${showLam(M.a, 2)}`; return ctx > 1 ? `(${s})` : s; }
    case 'pair': return `⟨${showLam(M.a)}, ${showLam(M.b)}⟩`;
    default: { const s = `${M.t} ${showLam(M.a, 2)}`; return ctx > 1 ? `(${s})` : s; }
  }
}
const fvLam = (M, out = new Set()) => { if (M.t === 'var') out.add(M.n); else if (M.t === 'lam') { const s = fvLam(M.b); s.delete(M.x); s.forEach((x) => out.add(x)); } else if (M.t === 'app') { fvLam(M.f, out); fvLam(M.a, out); } else if (M.t === 'pair') { fvLam(M.a, out); fvLam(M.b, out); } else fvLam(M.a, out); return out; };
function substLam(M, x, N) {
  switch (M.t) {
    case 'var': return M.n === x ? N : M;
    case 'app': return { t: 'app', f: substLam(M.f, x, N), a: substLam(M.a, x, N) };
    case 'pair': return { t: 'pair', a: substLam(M.a, x, N), b: substLam(M.b, x, N) };
    case 'fst': case 'snd': return { t: M.t, a: substLam(M.a, x, N) };
    case 'lam': {
      if (M.x === x) return M; const fn = fvLam(N);
      if (fn.has(M.x) && fvLam(M.b).has(x)) { let y = M.x + "'"; const used = new Set([...fn, ...fvLam(M.b)]); while (used.has(y)) y += "'"; return { t: 'lam', x: y, b: substLam(substLam(M.b, M.x, { t: 'var', n: y }), x, N) }; }
      return { t: 'lam', x: M.x, b: substLam(M.b, x, N) };
    }
  }
  return M;
}
/* one leftmost-outermost reduction step; returns { M, redex } or null */
function betaStep(M) {
  if (M.t === 'app' && M.f.t === 'lam') return { M: substLam(M.f.b, M.f.x, M.a), kind: 'β' };
  if ((M.t === 'fst' || M.t === 'snd') && M.a.t === 'pair') return { M: M.t === 'fst' ? M.a.a : M.a.b, kind: 'π' };
  const tryK = (keys) => { for (const k of keys) { const r = betaStep(M[k]); if (r) return { M: Object.assign({}, M, { [k]: r.M }), kind: r.kind }; } return null; };
  if (M.t === 'app') return tryK(['f', 'a']); if (M.t === 'lam') return tryK(['b']); if (M.t === 'pair') return tryK(['a', 'b']); if (M.t === 'fst' || M.t === 'snd') return tryK(['a']);
  return null;
}
const isRedex = (M) => (M.t === 'app' && M.f.t === 'lam') || ((M.t === 'fst' || M.t === 'snd') && M.a.t === 'pair');
function firstRedex(M) { if (isRedex(M)) return M; for (const k of ['f', 'a', 'b']) if (M[k] && typeof M[k] === 'object' && M[k].t) { const r = firstRedex(M[k]); if (r) return r; } return null; }
function typeLam(M) {
  let cnt = 0, lamId = 0; const sub = new Map(), free = new Map(), fresh = () => ({ t: 'tv', n: cnt++ });
  const res = (T) => (T.t === 'tv' ? (sub.has(T.n) ? res(sub.get(T.n)) : T) : { t: T.t, a: res(T.a), b: res(T.b) });
  const occurs = (n, T) => { T = res(T); return T.t === 'tv' ? T.n === n : occurs(n, T.a) || occurs(n, T.b); };
  const unify = (A, B) => { A = res(A); B = res(B); if (A.t === 'tv' && B.t === 'tv' && A.n === B.n) return; if (A.t === 'tv') { if (occurs(A.n, B)) throw new LogicError('No simple type: the term would need an infinite type (self-application such as x x)'); sub.set(A.n, B); return; } if (B.t === 'tv') { unify(B, A); return; } if (A.t !== B.t) throw new LogicError('Type clash: a pair is used as a function, or a function as a pair'); unify(A.a, B.a); unify(A.b, B.b); };
  const go = (N, env) => {
    switch (N.t) {
      case 'var': { if (env.has(N.n)) { const e = env.get(N.n); return { N, T: e.T, rule: '', kids: [], hyp: e.id }; } const T = free.get(N.n) || fresh(); free.set(N.n, T); return { N, T, rule: '', kids: [], open: true }; }
      case 'lam': { const A = fresh(), id = ++lamId, e2 = new Map(env); e2.set(N.x, { T: A, id }); const d = go(N.b, e2); return { N, T: { t: 'fn', a: A, b: d.T }, rule: '→I', kids: [d], disch: id }; }
      case 'app': { const df = go(N.f, env), da = go(N.a, env), B = fresh(); unify(df.T, { t: 'fn', a: da.T, b: B }); return { N, T: B, rule: '→E', kids: [df, da] }; }
      case 'pair': { const da = go(N.a, env), db = go(N.b, env); return { N, T: { t: 'pr', a: da.T, b: db.T }, rule: '∧I', kids: [da, db] }; }
      default: { const d = go(N.a, env), A = fresh(), B = fresh(); unify(d.T, { t: 'pr', a: A, b: B }); return { N, T: N.t === 'fst' ? A : B, rule: N.t === 'fst' ? '∧E₁' : '∧E₂', kids: [d] }; }
    }
  };
  const D = go(M, new Map()), names = new Map(), nm = (n) => { if (!names.has(n)) names.set(n, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[names.size % 26] + (names.size >= 26 ? names.size / 26 | 0 : '')); return names.get(n); };
  const fix = (d) => { d.T = res(d.T); d.kids.forEach(fix); }; fix(D);
  const walk = (T) => { if (T.t === 'tv') nm(T.n); else { walk(T.a); walk(T.b); } }; walk(D.T); const wk = (d) => { walk(d.T); d.kids.forEach(wk); }; wk(D);
  const show = (T, logic, wrap) => { if (T.t === 'tv') return nm(T.n); const s = T.t === 'fn' ? `${show(T.a, logic, T.a.t === 'fn')} → ${show(T.b, logic, false)}` : `${show(T.a, logic, T.a.t !== 'tv')} ${logic ? '∧' : '×'} ${show(T.b, logic, T.b.t !== 'tv')}`; return wrap ? `(${s})` : s; };
  const showT = (T, logic) => show(T, logic, false);
  return { D, showT, free: [...free.keys()] };
}
function typeMatch(P, T, m = new Map()) { if (P.t === 'tv') { if (m.has(P.n)) return JSON.stringify(m.get(P.n)) === JSON.stringify(T) ? m : null; m.set(P.n, T); return m; } if (P.t !== T.t) return null; return typeMatch(P.a, T.a, m) && typeMatch(P.b, T.b, m); }
const CH_PRESETS = {
  I: ['λx.x', 'identity: A → A'], K: ['λx y.x', 'K: A → B → A'], S: ['λx y z.x z (y z)', 'S: Frege’s second axiom'], B: ['λf g x.g (f x)', 'composition: hypothetical syllogism'],
  swap: ['λp.⟨snd p, fst p⟩', 'swap: A ∧ B → B ∧ A'], curry: ['λf x y.f ⟨x, y⟩', 'currying: (A ∧ B → C) → A → B → C'],
  SKK: ['(λx y z.x z (y z)) (λx y.x) (λx y.x)', 'S K K reduces to the identity'], two: ['(λf x.f (f x)) (λf x.f (f x))', 'Church numeral 2 applied to 2 = 4'],
  detour: ['(λp.fst p) ⟨λx.x, λy.λz.y⟩', 'a detour: ∧I followed by ∧E'], omega: ['λx.x x', 'self-application: no simple type'], custom: [null, 'your own term'],
};
function chGet(p) {
  const src = p.term === 'custom' ? p.src : CH_PRESETS[p.term][0], key = src;
  if (CH_G.key === key) return CH_G.v;
  const M0 = parseLam(src), seq = [{ M: M0 }]; let M = M0;
  for (let i = 0; i < 40; i++) { const r = betaStep(M); if (!r) break; M = r.M; seq.push({ M, kind: r.kind }); }
  let err = null; seq.forEach((s) => { try { s.ty = typeLam(s.M); } catch (e) { s.ty = null; if (!err) err = e.message; } });
  CH_G = { key, v: { seq, err, normal: !betaStep(M) } }; return CH_G.v;
}
let CH_G = { key: null };
scene({
  ax3: null,
  id: 'curry', fam: 'prf', name: 'Curry–Howard: proofs are programs', title: 'Propositions as types',
  blurb: 'A proof of A → B is a <b>function</b> turning proofs of A into proofs of B; a proof of A ∧ B is a <b>pair</b>. Typed λ-terms are exactly natural-deduction proofs (Curry 1934, Howard 1969), and running the program, β-reduction, is Prawitz’s <b>normalisation</b> of the proof: each detour (an introduction followed at once by an elimination) is cut out.',
  params: [
    { k: 'term', l: 'Term', t: 'sel', o: Object.entries(CH_PRESETS).map(([k, [t, d]]) => [k, t ? `${t}  (${d})` : d]), def: 'SKK' },
    { k: 'src', l: 'Your term (λ or \\ for lambda, ⟨a, b⟩ or <a, b> for pairs)', t: 'text', def: 'λf.λx.f (f x)', vis: (p) => p.term === 'custom', check: (s) => { parseLam(s); } },
    { k: 'show', l: 'Label the tree with', t: 'sel', o: [['both', 'term : type'], ['proof', 'formulas only (the proof)'], ['term', 'terms only (the program)']], def: 'both', g: 'disp', live: true },
  ],
  anim: 'step', rate: 0.8,
  howto: 'Pick a term or type your own. The tree is its typing derivation, which is a natural-deduction proof of its type read as a formula. <b>Step</b> performs one β-reduction (the glowing node is the next redex): the program runs and the proof gets shorter, but its conclusion, the type, stays the same.',
  hint: 'Step runs one reduction · the glowing node is the next redex (a detour in the proof)',
  init(p) { return { k: 0 }; },
  step(st, p) { const C = chGet(p); if (st.k >= C.seq.length - 1) { st.k = 0; return true; } st.k++; return st.k < C.seq.length - 1; },
  status: (st, p) => { const C = chGet(p); return st.k >= C.seq.length - 1 ? (C.normal ? 'normal form' : 'still reducing') : `reduction ${st.k} of ${C.seq.length - 1}`; },
  statement: (p, st) => { const C = chGet(p), s = C.seq[Math.min(st ? st.k : 0, C.seq.length - 1)]; return `${esc(showLam(s.M))} &nbsp;<span class="k">type</span> ${s.ty ? esc(s.ty.showT(s.ty.D.T, false)) : 'none'} &nbsp;<span class="k">proves</span> ${s.ty ? esc(s.ty.showT(s.ty.D.T, true)) : '–'}`; },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'The typing derivation = a natural-deduction proof', html: 'Running the program' },
    html: { render(st, p) {
      const C = chGet(p);
      const rows = C.seq.map((s, i) => `<tr class="click${i === st.k ? ' on' : ''}" data-k="${i}"><td>${i}</td><td class="m">${esc(showLam(s.M))}</td><td class="m">${s.ty ? esc(s.ty.showT(s.ty.D.T, false)) : '–'}</td><td>${i ? s.kind : ''}</td></tr>`).join('');
      return `${C.err ? `<p><b class="no-t">Not typable.</b> ${esc(C.err)}. Untyped terms like this can run forever; typable ones cannot.</p>` : ''}
        <h4>Reduction sequence (click a row)</h4><table class="st"><tr><th>#</th><th>term</th><th>type</th><th>step</th></tr>${rows}</table>
        <p>${C.normal ? `<b class="yes-t">Normal form reached</b> after ${C.seq.length - 1} step${C.seq.length === 2 ? '' : 's'}.` : '<b class="und-t">Stopped after 40 steps</b> without reaching a normal form.'}</p>
        <h4 class="sec">The dictionary</h4><table class="st"><tr><th>logic</th><th>programming</th></tr><tr><td>proposition A → B</td><td>function type A → B</td></tr><tr><td>conjunction A ∧ B</td><td>pair type A × B</td></tr><tr><td>assumption [A]ˣ</td><td>variable x : A</td></tr><tr><td>→ introduction (discharge)</td><td>λx. … (function definition)</td></tr><tr><td>→ elimination (modus ponens)</td><td>application f a</td></tr><tr><td>normalising a proof</td><td>running the program</td></tr><tr><td>a normal proof</td><td>a value</td></tr></table>`;
    }, click(st, p, el) { const tr = el.closest('[data-k]'); if (!tr) return false; st.k = +tr.dataset.k; return true; } } }),
  cam: (p) => { const C = chGet(p), s = C.seq[0], n = s.ty ? JSON.stringify(s.ty.D.N).length : 50; return { th: -Math.PI / 2, ph: 0.16, r: Math.min(20, 5 + n / 60), tz: 0 }; },
  camKey: (p) => p.term + p.src,
  d3(V, st, p, T) {
    const C = chGet(p), s = C.seq[Math.min(st.k, C.seq.length - 1)]; V.clear(V.stat); V.key = null; V.clear(V.dyn);
    if (!s.ty) { V.card(V.dyn, [showLam(s.M), 'has no simple type'], [0, 0, 0.3], { size: 1, math: true, color: COL.f, border: COL.f }); return; }
    const red = firstRedex(s.M), ty = s.ty, lab = (d) => (p.show === 'proof' ? [ty.showT(d.T, true)] : p.show === 'term' ? [showLam(d.N)] : [showLam(d.N), ty.showT(d.T, false)]);
    const mk = (d) => { const n = { lab: lab(d), rule: d.rule, disch: d.disch, hyp: d.hyp, kids: d.kids.map(mk), glow: d.N === red, col: d.open ? COL.orange : null }; if (d.hyp) n.lab = [...n.lab]; n.lab[0] = (d.hyp ? '[' : '') + n.lab[0] + (d.hyp ? ']' + SUPS(d.hyp) : ''); return n; };
    const root = mk(ty.D), byId = new Map(); const reg = (n) => { if (n.disch) byId.set(n.disch, n); n.kids.forEach(reg); }; reg(root); const link = (n) => { if (n.hyp) n.dischBy = byId.get(n.hyp); n.kids.forEach(link); }; link(root);
    ptreeDraw(V, V.dyn, root, { size: 1.1, leafW: 2.8, dz: 0.95 });
  },
  legend: () => '<span>[x : A]¹: a variable is an assumption, discharged by the λ marked ¹</span><span><i class="lg-dot" style="background:#c48400"></i>next redex: a detour</span><span><i class="lg-dot" style="background:#e0892b"></i>free variable: an open assumption</span>',
  tiles(st, p) {
    const C = chGet(p), s0 = C.seq[0], s = C.seq[Math.min(st.k, C.seq.length - 1)], sz = (d) => 1 + d.kids.reduce((a, k) => a + sz(k), 0);
    return [{ l: 'Type (theorem)', v: s0.ty ? `<span class="fm">${esc(s0.ty.showT(s0.ty.D.T, true))}</span>` : 'none', s: s0.ty ? 'read → as implication, × as ∧' : 'not typable' }, { l: 'Proof size now', v: s.ty ? String(sz(s.ty.D)) : '–', s: `started at ${s0.ty ? sz(s0.ty.D) : '–'} nodes` }, { l: 'Reductions', v: `${st.k} / ${C.seq.length - 1}`, s: C.normal ? 'to normal form' : 'did not finish' }, { l: 'Open assumptions', v: String(s.ty ? s.ty.free.length : 0), s: s.ty && s.ty.free.length ? 'free variables: ' + s.ty.free.join(', ') : 'a closed proof' }];
  },
  charts(st, p) { const C = chGet(p), sz = (d) => 1 + d.kids.reduce((a, k) => a + sz(k), 0); return { c1: { title: 'Proof size along the reduction sequence', series: [{ name: 'derivation nodes', color: COL.purple, data: C.seq.map((s, i) => [i, s.ty ? sz(s.ty.D) : 0]), marks: true }, { name: 'you are here', color: COL.orange, data: [[st.k, 0], [st.k, Math.max(...C.seq.map((s) => (s.ty ? sz(s.ty.D) : 0)))]], dash: [4, 3] }], xlab: 'reduction step', ylab: 'nodes', y0: 0 } }; },
  notes: () => '<p>Haskell Curry noticed in 1934 that the types of his combinators K and S are the axioms of implicational logic; William Howard (1969, published 1980) extended the observation to natural deduction and to quantifiers. Proof assistants such as Coq, Agda and Lean are built on it: checking a proof is type-checking a program.</p><p>Simply typed terms always terminate (strong normalisation, Tait 1967). The self-application λx.x x has no simple type, which is why Turing-complete languages need recursion added on purpose.</p>',
  theory(st, p) {
    const C = chGet(p), s0 = C.seq[0], sl = C.seq[C.seq.length - 1];
    const keep = s0.ty && sl.ty ? !!typeMatch(sl.ty.D.T, s0.ty.D.T) : null;
    return { def: 'Simply typed λ-calculus: if x : A ⊢ M : B then ⊢ λx.M : A → B; if M : A → B and N : A then M N : B; pairs ⟨M, N⟩ : A × B with projections. <b>β-reduction</b>: (λx.M) N ⟶ M[N/x]. Under Curry–Howard a term of type T is a proof of T read as a formula.',
      axTitle: 'Checked on your term',
      ax: [['Typable', 'the term has a principal type (Hindley–Milner)', s0.ty ? esc(s0.ty.showT(s0.ty.D.T, false)) : esc(C.err || ''), !!s0.ty], ['Subject reduction', 'reduction preserves the type', s0.ty && sl.ty ? `${esc(sl.ty.showT(sl.ty.D.T, false))} is at least as general` : '–', s0.ty ? keep : 'n/a'], ['Normalisation', 'typable terms reach a normal form', C.normal ? `${C.seq.length - 1} steps` : 'not reached in 40 steps', s0.ty ? C.normal : 'n/a'], ['Tautology', 'the type, read as a formula, is classically valid', s0.ty ? 'by truth table' : '–', s0.ty ? classify(parseF(s0.ty.showT(s0.ty.D.T, true).replace(/\b([A-Z])(\d*)\b/g, (m) => m.toLowerCase()))).taut : 'n/a']],
      der: [{ h: 'Reduction as proof normalisation', li: C.seq.slice(0, 8).map((s, i) => `${i}. ${esc(showLam(s.M))}${s.ty ? ' : ' + esc(s.ty.showT(s.ty.D.T, false)) : ''}`).concat(C.seq.length > 8 ? ['…'] : []) }],
      ex: [['λx.x proves A → A', 'λx y.x proves A → (B → A)', 'λp.⟨snd p, fst p⟩ proves A ∧ B → B ∧ A'], ['λx.x x: no simple type', 'Peirce’s law ((A → B) → A) → A: no closed λ-term has this type (it needs control operators such as call/cc)']] };
  },
});
addCases(
  { id: 'nd-hs', sid: 'natded', p: { proof: 'hs' }, play: true, speed: 30, xp: true, title: 'Chaining implications', note: 'Three nested assumptions, each discharged by an →-introduction. The coloured arcs join every [assumption] to the bar that discharges it.' },
  { id: 'nd-dist', sid: 'natded', p: { proof: 'dist' }, play: true, speed: 30, title: 'Proof by cases', note: 'Distributivity uses ∨-elimination: two sub-proofs, one per case, reach the same conclusion. The tree branches three ways at that step.' },
  { id: 'nd-peirce', sid: 'natded', p: { proof: 'peirce' }, play: true, speed: 30, xp: true, title: 'Peirce’s law needs reductio', note: 'A classical proof: assume ¬p, reach a contradiction, conclude p. No intuitionistic proof exists.' },
  { id: 'nd-bad', sid: 'natded', p: { proof: 'bad' }, xp: true, title: 'Catching a fallacy', note: 'Affirming the consequent: the checker rejects line 3, and the truth table confirms the conclusion is not a tautology.' },
  { id: 'seq-peirce-lk', sid: 'sequent', p: { seq: '⊢ ((p → q) → p) → p', sys: 'lk' }, play: true, speed: 30, xp: true, title: 'Peirce’s law: provable classically', note: 'The search closes every branch, but only by keeping two formulas on the right of a sequent.' },
  { id: 'seq-peirce-g4', sid: 'sequent', p: { seq: '⊢ ((p → q) → p) → p', sys: 'g4' }, play: true, speed: 30, xp: true, title: 'Peirce’s law: unprovable intuitionistically', note: 'With one formula on the right the same search gets stuck: intuitionistic logic rejects Peirce’s law.' },
  { id: 'seq-cm', sid: 'sequent', p: { seq: 'p → q, q ⊢ p', sys: 'lk' }, play: true, speed: 30, title: 'A countermodel from a failed proof', note: 'Affirming the consequent fails: the open leaf says q true, p false makes the premises true and the conclusion false.' },
  { id: 'seq-dist', sid: 'sequent', p: { seq: 'p ∧ (q ∨ r) ⊢ (p ∧ q) ∨ (p ∧ r)', sys: 'lk' }, play: true, speed: 30, title: 'Distributivity, by search', note: 'The ∨ on the left splits the search into two branches, just as ∨-elimination splits a natural-deduction proof into cases.' },
  { id: 'ch-skk', sid: 'curry', p: { term: 'SKK' }, play: true, speed: 20, xp: true, title: 'S K K = I', note: 'The combinators S and K are proofs of Frege’s two axioms. Applying them and reducing yields the identity: the proof of A → A.' },
  { id: 'ch-two', sid: 'curry', p: { term: 'two' }, play: true, speed: 25, xp: true, title: 'Two applied to two is four', note: 'Church numerals: the program computes 2² = 4, and the proof it represents normalises step by step.' },
  { id: 'ch-detour', sid: 'curry', p: { term: 'detour' }, play: true, speed: 20, title: 'Cutting out a detour', note: 'Build a pair, then project it: an ∧-introduction followed at once by ∧-elimination. One reduction removes the detour.' },
  { id: 'ch-omega', sid: 'curry', p: { term: 'omega' }, title: 'Self-application has no type', note: 'λx.x x would need a type A with A = A → B: there is none, and correspondingly no proof.' },
);
