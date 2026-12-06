/* =====================================================================
   Family: modal, epistemic and temporal logic. Kripke models and
   correspondence; the cube of modal logics; the muddy children;
   CTL model checking
   ===================================================================== */
const ATC = { p: '#3d7dd8', q: '#e0892b', r: '#8b5fc7' };
const FRP = {
  T: ['reflexive', 'every world sees itself', (R, n) => range(n).every((w) => (R[w] >> w) & 1), '□p → p'],
  D: ['serial', 'every world sees some world', (R, n) => range(n).every((w) => R[w] !== 0), '□p → ◇p'],
  B: ['symmetric', 'if w sees v, v sees w', (R, n) => range(n).every((w) => range(n).every((v) => !((R[w] >> v) & 1) || (R[v] >> w) & 1)), 'p → □◇p'],
  4: ['transitive', 'if w sees v and v sees u, w sees u', (R, n) => range(n).every((w) => range(n).every((v) => !((R[w] >> v) & 1) || (R[v] & ~R[w]) === 0)), '□p → □□p'],
  5: ['euclidean', 'if w sees v and u, v sees u', (R, n) => range(n).every((w) => range(n).every((v) => !((R[w] >> v) & 1) || (R[w] & ~R[v]) === 0)), '◇p → □◇p'],
};
const KR_PRE = {
  s5: { name: 'Three worlds, everyone sees everyone (S5)', n: 3, R: [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2]], V: [['p'], ['p', 'q'], []] },
  chain: { name: 'A chain 1 → 2 → 3 → 4', n: 4, R: [[0, 1], [1, 2], [2, 3]], V: [[], ['p'], ['p', 'q'], ['p']] },
  refl: { name: 'A reflexive, non-transitive frame', n: 3, R: [[0, 0], [1, 1], [2, 2], [0, 1], [1, 2]], V: [['p'], ['p'], []] },
  branch: { name: 'A branching future', n: 5, R: [[0, 1], [0, 2], [1, 3], [2, 4], [3, 3], [4, 4]], V: [[], ['p'], ['q'], ['p', 'q'], ['q']] },
  dead: { name: 'A dead end (not serial)', n: 3, R: [[0, 1], [1, 2]], V: [['p'], [], ['q']] },
};
const KR_F = [['□p → p', 'T: what is necessary is true'], ['□p → □□p', '4: necessity is necessary'], ['p → □◇p', 'B'], ['◇p → □◇p', '5: possibility is necessary'], ['□p → ◇p', 'D: ought implies may'], ['□(p → q) → (□p → □q)', 'K: valid on every frame'], ['◇(p ∧ q) → ◇p ∧ ◇q', 'valid everywhere'], ['◇p ∧ ◇q → ◇(p ∧ q)', 'not valid'], ['□◇p', 'p stays reachable']];
function krModel(st) { const R = range(st.n).map((w) => st.R.filter((e) => e[0] === w).reduce((m, e) => m | (1 << e[1]), 0)), val = {}; st.V.forEach((as, w) => as.forEach((a) => (val[a] = (val[a] || 0) | (1 << w)))); return { n: st.n, R, val }; }
function frameValid(f, R, n, cap = 70000) {
  /* is f true at every world under every valuation of its atoms? returns null or a falsifying { val, w } */
  const at = atomList(f), tot = n * at.length; if (2 ** tot > cap) return undefined;
  for (let m = 0; m < 2 ** tot; m++) { const val = {}; at.forEach((a, i) => (val[a] = (m >> (i * n)) & ((1 << n) - 1))); const s = evalK(f, { n, R, val }); if (s !== (1 << n) - 1) return { val, w: range(n).find((w) => !((s >> w) & 1)) }; }
  return null;
}
const krF = (p) => parseF(p.fi === 'custom' ? p.f : KR_F[+p.fi][0], { modal: true });
scene({
  ax3: null,
  id: 'kripke', fam: 'mod', name: 'Kripke models and correspondence', title: 'Possible worlds',
  blurb: '□p (“necessarily p”) is true at a world when p is true at every world it can <b>see</b>; ◇p when p is true at some world it sees. Kripke (1959–63) made this precise with a set of worlds and an accessibility relation. Axioms then match shapes of the relation: □p → p holds on every valuation exactly when the relation is reflexive, □p → □□p exactly when it is transitive. That is <b>correspondence theory</b>.',
  params: [
    { k: 'pre', l: 'Start from', t: 'sel', o: Object.entries(KR_PRE).map(([k, m]) => [k, m.name]), def: 'refl' },
    { k: 'fi', l: 'Formula', t: 'sel', o: KR_F.map(([f, d], i) => [String(i), `${f}  (${d})`]).concat([['custom', 'Your own formula']]), def: '1', live: true, rebuild: true },
    { k: 'f', l: 'Your formula (□ ◇ or [] <>)', t: 'text', def: '□(□p → p) → □p', vis: (p) => p.fi === 'custom', live: true, check: (s) => { parseF(s, { modal: true }); } },
  ],
  howto: 'Click a world to change which atoms are true there (none → p → q → both). Toggle arrows in the matrix on the right; add or remove worlds. Green worlds make the formula true, red ones false. Fig. 3 checks which frame properties hold and whether each axiom is valid on the frame, for every possible valuation.',
  hint: 'Click a world to change its atoms · arrows in the matrix · green: true there',
  init(p, prev) { const P = KR_PRE[p.pre], keep = prev && prev.pre === p.pre; return { pre: p.pre, n: keep ? prev.n : P.n, R: keep ? prev.R : P.R.map((e) => e.slice()), V: keep ? prev.V : P.V.map((v) => v.slice()) }; },
  keep: ['pre', 'n', 'R', 'V'],
  pick(st, p, id) { if (typeof id !== 'number') return false; const v = st.V[id], s = (v.includes('p') ? 1 : 0) + (v.includes('q') ? 2 : 0), t = (s + 1) % 4; st.V[id] = [...(t & 1 ? ['p'] : []), ...(t & 2 ? ['q'] : []), ...v.filter((a) => a !== 'p' && a !== 'q')]; CUR.htmlLast = null; },
  hover3(st, p, id) { if (typeof id !== 'number') return ''; const M = krModel(st), f = krF(p), s = evalK(f, M); return `world ${id + 1}: ${st.V[id].join(', ') || 'no atoms'} true · sees ${bits(M.R[id], st.n).map((w) => w + 1).join(', ') || 'nothing'} · ${esc(showF(f))} is ${(s >> id) & 1 ? 'true' : 'false'}`; },
  status: (st, p) => { const M = krModel(st), s = evalK(krF(p), M); return `true at ${popcount(s)} of ${st.n} worlds`; },
  statement: (p, st) => { const f = krF(p); if (!st) return esc(showF(f)); const M = krModel(st), s = evalK(f, M); return `${esc(showF(f))} &nbsp;<span class="k">true at</span> {${bits(s, st.n).map((w) => w + 1).join(', ')}} &nbsp;<span class="k">frame</span> ${Object.entries(FRP).filter(([, v]) => v[2](M.R, st.n)).map(([, v]) => v[0]).join(', ') || 'no special properties'}`; },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'Worlds and what they can see', html: 'Truth at each world, and the relation' },
    html: {
      render(st, p) {
        const f = krF(p), M = krModel(st), n = st.n, subs = subsF(f).filter((g) => kidsF(g).length).slice(-6), Rs = new Set(st.R.map((e) => e.join(',')));
        let h = `<p class="fbig">${esc(showF(f))}</p><table class="tt"><tr><th>world</th><th>atoms</th>${subs.map((g, i) => `<th class="${i ? '' : 'sep'}${g === f ? ' main' : ''}">${esc(showF(g))}</th>`).join('')}</tr>`;
        for (let w = 0; w < n; w++) h += `<tr><td>${w + 1}</td><td class="atom">${st.V[w].join(' ') || '–'}</td>${subs.map((g, i) => { const v = (evalK(g, M) >> w) & 1; return `<td class="${v ? 'T' : 'F'}${i ? '' : ' sep'}${g === f ? ' main' : ''}">${v ? 1 : 0}</td>`; }).join('')}</tr>`;
        h += '</table>';
        const fv = frameValid(f, M.R, n);
        h += `<p>${fv === undefined ? 'Too many valuations to check frame validity.' : fv ? `<b class="no-t">Not valid on this frame</b>: make ${Object.entries(fv.val).map(([a, m]) => `${a} true at {${bits(m, n).map((w) => w + 1).join(', ')}}`).join(', ')} and it fails at world ${fv.w + 1}.` : '<b class="yes-t">Valid on this frame</b>: true at every world under every valuation.'}</p>`;
        h += `<h4 class="sec">Accessibility (row sees column; click to toggle)</h4><table class="tt"><tr><th></th>${range(n).map((j) => `<th>${j + 1}</th>`).join('')}</tr>${range(n).map((i) => `<tr><th>${i + 1}</th>${range(n).map((j) => `<td class="${Rs.has(i + ',' + j) ? 'T' : ''}" data-e="${i},${j}" style="cursor:pointer">${Rs.has(i + ',' + j) ? '1' : '·'}</td>`).join('')}</tr>`).join('')}</table>
          <div class="row" style="margin-top:6px"><button class="btn sm" data-n="1"${n >= 7 ? ' disabled' : ''}>Add a world</button><button class="btn sm" data-n="-1"${n <= 1 ? ' disabled' : ''}>Remove the last</button><button class="btn sm" data-c="refl">Make reflexive</button><button class="btn sm" data-c="trans">Make transitive</button><button class="btn sm" data-c="sym">Make symmetric</button></div>`;
        return h;
      },
      click(st, p, el) {
        const e = el.closest('[data-e]'), b = el.closest('[data-n]'), c = el.closest('[data-c]');
        const has = (i, j) => st.R.some((x) => x[0] === i && x[1] === j), add = (i, j) => { if (!has(i, j)) st.R.push([i, j]); };
        if (e) { const [i, j] = e.dataset.e.split(',').map(Number), k = st.R.findIndex((x) => x[0] === i && x[1] === j); if (k >= 0) st.R.splice(k, 1); else st.R.push([i, j]); }
        else if (b) { if (+b.dataset.n > 0 && st.n < 7) { st.n++; st.V.push([]); } else if (+b.dataset.n < 0 && st.n > 1) { st.n--; st.V.pop(); st.R = st.R.filter((x) => x[0] < st.n && x[1] < st.n); } }
        else if (c) { const m = c.dataset.c; if (m === 'refl') range(st.n).forEach((i) => add(i, i)); else if (m === 'sym') st.R.slice().forEach(([i, j]) => add(j, i)); else { let grow = true; while (grow) { grow = false; for (const [i, j] of st.R.slice()) for (const [k, l] of st.R.slice()) if (j === k && !has(i, l)) { add(i, l); grow = true; } } } }
        else return false; return true;
      },
    } }),
  cam: () => ({ th: -1.25, ph: 0.62, r: 8, tz: -0.1 }),
  d3(V, st, p, T) {
    const M = krModel(st), f = krF(p), s = evalK(f, M), n = st.n, dark = isDark(), pos = layoutCircle(n, n <= 1 ? 0 : n === 2 ? 1.2 : 1.9, 0).map((q, i) => [q[0], q[1], 0.25 * Math.sin(i * 2.1)]);
    V.clear(V.stat); V.key = null; V.clear(V.dyn); const g = V.dyn;
    V.disc(g, [0, 0, -0.55], 2.8, dark ? 0x123661 : 0xe9efe4, { opacity: 0.5 });
    for (const [i, j] of st.R) { if (i === j) V.loop(g, pos[i], 0.2, ink2Hex(), { dir: unit([pos[i][0] || 0.01, pos[i][1] || 0.01, 0.35]), r: 0.012, R: 0.17 }); else V.arc(g, pos[i], pos[j], ink2Hex(), { lift: 0.35, trim: 0.27, r: 0.014 }); }
    for (let w = 0; w < n; w++) {
      const q = pos[w], tv = (s >> w) & 1, col = tv ? COL.t : COL.f;
      V.node(g, q, 0.2, col, { pick: w, glow: true, glowR: 2.2, opacity: 0.92 });
      V.card(g, [`w${w + 1}`], vadd(q, [0, 0, 0.4]), { size: 1.25, color: col, border: col, pick: w });
      st.V[w].forEach((a, k) => V.card(g, [a], vadd(q, [(k - (st.V[w].length - 1) / 2) * 0.36, 0, -0.42]), { size: 1.25, math: true, color: '#ffffff', bg: ATC[a] || COL.indigo, border: ATC[a] || COL.indigo }));
    }
  },
  legend: () => `<span><i class="lg-dot" style="background:${COL.t}"></i>formula true at this world</span><span><i class="lg-dot" style="background:${COL.f}"></i>false</span><span><i class="lg-dot" style="background:${ATC.p}"></i>p true</span><span><i class="lg-dot" style="background:${ATC.q}"></i>q true</span><span>arrow w → v: from w, v is possible</span>`,
  tiles(st, p) {
    const M = krModel(st), f = krF(p), s = evalK(f, M), fv = frameValid(f, M.R, st.n);
    return [{ l: 'Worlds', v: String(st.n), s: `${st.R.length} arrows` }, { l: 'True at', v: `${popcount(s)} / ${st.n}`, s: popcount(s) === st.n ? 'valid in this model' : 'not valid in this model' }, { l: 'Valid on the frame', v: fv === undefined ? '–' : pill(!fv), s: 'every valuation of the atoms' }, { l: 'Modal depth', v: String(modalDepth(f)), s: 'nesting of □ and ◇' }];
  },
  notes: () => '<p>Leibniz spoke of necessary truths as those true in all possible worlds; Kripke’s innovation was the accessibility relation, which lets different worlds have different possibilities. Reading R as “later than” gives tense logic, as “compatible with what agent a knows” epistemic logic, as “a morally ideal alternative” deontic logic, as “a run of the program” dynamic logic.</p><p>Some axioms correspond to no first-order frame property at all: Löb’s axiom □(□p → p) → □p needs a transitive relation with no infinite ascending chains.</p>',
  theory(st, p) {
    const M = krModel(st), n = st.n;
    return { def: 'A <b>Kripke model</b> is (W, R, V): worlds, an accessibility relation and a valuation. w ⊨ □φ iff v ⊨ φ for every v with wRv; w ⊨ ◇φ iff v ⊨ φ for some v with wRv. A formula is <b>valid on a frame</b> (W, R) if it is true at every world under every valuation. Correspondence: the axiom is frame-valid exactly when the property holds.',
      axTitle: 'Correspondence on your frame: property versus axiom',
      ax: Object.entries(FRP).map(([k, [name, desc, test, ax]]) => { const hp = test(M.R, n), fv = frameValid(parseF(ax, { modal: true }), M.R, n); return [`${k}: ${name}`, `${desc} ⟺ ${ax}`, `property ${hp ? 'holds' : 'fails'}; axiom ${fv ? 'fails at world ' + (fv.w + 1) : 'valid'}`, hp === !fv]; }),
      der: [{ h: 'Why □p → p needs reflexivity', li: ['Suppose w does not see itself. Make p true everywhere except at w.', 'Then □p is true at w (every world w sees has p) but p is false at w.', 'Conversely, if w sees itself, □p at w gives p at w.'] }, { h: 'Why □p → □□p needs transitivity', li: ['Suppose w sees v, v sees u, but w does not see u. Make p true exactly at the worlds w sees.', 'Then □p holds at w, but □p fails at v (u lacks p), so □□p fails at w.'] }],
      ex: [['K: □(p → q) → (□p → □q) is valid on every frame', 'S5 (equivalence relations) validates T, B, 4 and 5'], ['□p → p fails on the chain 1 → 2', 'Löb’s axiom has no first-order correspondent']] };
  },
});

/* ---------- the cube of modal logics ---------- */
const MLOG = [['K', ''], ['KD', 'D'], ['KT', 'T'], ['K4', '4'], ['K5', '5'], ['KB', 'B'], ['KD4', 'D4'], ['KD5', 'D5'], ['KDB', 'DB'], ['K45', '45'], ['KB4', 'B4'], ['KD45', 'D45'], ['S4', 'T4'], ['B', 'TB'], ['S5', 'T5']];
/* a prism: x = has 4, y = has 5, height = none / D / T; logics containing B sit in a column beside it */
const MC_POS = { K: [0, 0, 0], KD: [0, 0, 1], KT: [0, 0, 2], K4: [1, 0, 0], K5: [0, 1, 0], KD4: [1, 0, 1], KD5: [0, 1, 1], K45: [1, 1, 0], KD45: [1, 1, 1], S4: [1, 0, 2], S5: [1, 1, 2.3], KB: [-0.62, 0.5, 0.45], KDB: [-0.62, 0.5, 1.45], B: [-0.62, 0.5, 2.45], KB4: [1.6, 1.6, 0.6] };
MLOG.forEach((L) => { const [x, y, z] = MC_POS[L[0]]; L[2] = [(x - 0.5) * 2.5, (y - 0.5) * 2.5, z * 1.5]; });
let MC_FR = null;
function mcFrames() {
  if (MC_FR) return MC_FR; const out = [];
  for (let n = 1; n <= 3; n++) for (let m = 0; m < 2 ** (n * n); m++) { const R = range(n).map((w) => (m >> (w * n)) & ((1 << n) - 1)), pr = {}; for (const k of Object.keys(FRP)) pr[k] = FRP[k][2](R, n); out.push({ n, R, pr }); }
  MC_FR = out; return out;
}
const inClass = (fr, ax) => ax.split('').every((a) => fr.pr[a]);
function mcAnalyse(f) {
  const res = MLOG.map(() => null), F = mcFrames();
  for (const fr of F) { const bad = frameValid(f, fr.R, fr.n, 4096); if (!bad) continue; MLOG.forEach(([, ax], i) => { if (!res[i] && inClass(fr, ax)) res[i] = { fr, bad }; }); }
  return res;
}
const mcSub = (a, b) => { const F = mcFrames(); return F.every((fr) => !inClass(fr, MLOG[b][1]) || inClass(fr, MLOG[a][1])); }; /* logic a ⊆ logic b */
let MC_C = { key: null };
const MC_F = [['□p → p', 'T'], ['□p → □□p', '4'], ['p → □◇p', 'B'], ['◇p → □◇p', '5'], ['□p → ◇p', 'D'], ['◇□p → □◇p', '.2 (Geach)'], ['□(□p → q) ∨ □(□q → p)', '.3 (linearity)'], ['□◇p → ◇□p', 'McKinsey'], ['□□p → □p', 'density']];
scene({
  ax3: null,
  id: 'modalcube', fam: 'mod', name: 'The cube of modal logics', title: 'Fifteen logics, five axioms',
  blurb: 'Adding the axioms D, T, B, 4 and 5 to the basic logic K in every combination gives only <b>15</b> distinct logics, from K at the bottom to S5 at the top (several combinations coincide: T implies D, and B with 4 gives 5). Type a formula and the Explorer searches every frame with up to three worlds for a countermodel, in each logic’s class of frames: green logics prove it, red ones refute it.',
  params: [
    { k: 'fi', l: 'Formula', t: 'sel', o: MC_F.map(([f, d], i) => [String(i), `${f}  (${d})`]).concat([['custom', 'Your own formula']]), def: '3' },
    { k: 'f', l: 'Your formula', t: 'text', def: '◇□p → □◇p', vis: (p) => p.fi === 'custom', check: (s) => { const f = parseF(s, { modal: true }); if (atomList(f).length > 3) throw new LogicError('Up to three atoms'); } },
  ],
  howto: 'Pick a formula. Each sphere is a logic; arrows point from a weaker logic to a stronger one. Click a sphere to see the smallest countermodel the search found for that logic, or confirmation that none exists among frames with up to three worlds.',
  hint: 'Click a logic to see its countermodel · green: no countermodel found',
  init(p, prev) { return { sel: prev && prev.sel !== undefined ? prev.sel : 0 }; },
  keep: ['sel'],
  pick(st, p, id) { if (typeof id !== 'number') return false; st.sel = id; CUR.htmlLast = null; },
  hover3(st, p, id) { if (typeof id !== 'number') return ''; const L = MLOG[id], r = mcGet(p)[id]; return `${L[0]}: K + ${L[1].split('').join(', ') || 'nothing'} · ${r ? 'refuted by a ' + r.fr.n + '-world frame' : 'no countermodel with ≤ 3 worlds'}`; },
  status: (st, p) => { const r = mcGet(p); return `valid in ${r.filter((x) => !x).length} of 15 logics`; },
  statement: (p) => { const f = mcF(p), r = mcGet(p); return `${esc(showF(f))} &nbsp;<span class="k">holds in</span> ${MLOG.filter((_, i) => !r[i]).map((L) => L[0]).join(', ') || 'none'}`; },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'Weaker logics below, stronger above', html: 'Countermodels' },
    html: { render(st, p) {
      const r = mcGet(p), L = MLOG[st.sel], x = r[st.sel], f = mcF(p);
      let h = `<p class="fbig">${esc(showF(f))}</p><h4>${L[0]} = K + ${L[1].split('').join(' + ') || '(no extra axioms)'}</h4><p>Frames: ${L[1].split('').map((a) => FRP[a][0]).join(', ') || 'all frames'}.</p>`;
      if (x) { const { fr, bad } = x, n = fr.n; h += `<p><b class="no-t">Refuted.</b> A ${n}-world frame in this class:</p><table class="tt"><tr><th>world</th><th>sees</th>${Object.keys(bad.val).map((a) => `<th>${a}</th>`).join('')}<th>${esc(showF(f))}</th></tr>${range(n).map((w) => { const tv = (evalK(f, { n, R: fr.R, val: bad.val }) >> w) & 1; return `<tr${w === bad.w ? ' class="cur"' : ''}><td>${w + 1}</td><td>${bits(fr.R[w], n).map((v) => v + 1).join(', ') || '–'}</td>${Object.values(bad.val).map((m) => `<td class="${(m >> w) & 1 ? 'T' : 'F'}">${(m >> w) & 1}</td>`).join('')}<td class="${tv ? 'T' : 'F'}">${tv}</td></tr>`; }).join('')}</table><p class="hint">The formula fails at the highlighted world.</p>`; }
      else h += '<p><b class="yes-t">No countermodel</b> among the frames of this class with up to three worlds. For the formulas in the list this agrees with provability in the logic.</p>';
      h += `<h4 class="sec">All fifteen</h4><table class="st"><tr><th>logic</th><th>axioms</th><th>verdict</th></tr>${MLOG.map((M, i) => `<tr class="click${i === st.sel ? ' on' : ''}" data-l="${i}"><td><b>${M[0]}</b></td><td>${M[1].split('').join(', ') || '–'}</td><td>${r[i] ? '<span class="pill F">refuted</span>' : '<span class="pill T">valid</span>'}</td></tr>`).join('')}</table>`;
      return h;
    }, click(st, p, el) { const tr = el.closest('[data-l]'); if (!tr) return false; st.sel = +tr.dataset.l; return true; } } }),
  cam: () => ({ th: -1.9, ph: 0.28, r: 11, tx: -0.45, ty: 0.2, tz: 1.7 }),
  d3(V, st, p, T) {
    const r = mcGet(p), dark = isDark();
    if (V.setKey('mc' + dark)) {
      const g = V.stat;
      for (let a = 0; a < MLOG.length; a++) for (let b = 0; b < MLOG.length; b++) {
        if (a === b || !mcSub(a, b) || mcSub(b, a)) continue;
        if (range(MLOG.length).some((c) => c !== a && c !== b && mcSub(a, c) && !mcSub(c, a) && mcSub(c, b) && !mcSub(b, c))) continue;
        V.arc(g, MLOG[a][2], MLOG[b][2], ink3Hex(), { lift: 0.0001, trim: 0.32, r: 0.012, opacity: 0.8 });
      }
    }
    V.clear(V.dyn);
    MLOG.forEach(([name, ax, q], i) => { const ok = !r[i], col = ok ? COL.t : COL.f; V.node(V.dyn, q, i === st.sel ? 0.24 : 0.19, col, { pick: i, glow: i === st.sel, glowR: 3 }); V.card(V.dyn, [name], vadd(q, [0, 0, 0.42]), { size: 1.2, color: col, border: col, pick: i }); });
  },
  legend: () => `<span><i class="lg-dot" style="background:${COL.t}"></i>no countermodel (valid)</span><span><i class="lg-dot" style="background:${COL.f}"></i>a countermodel exists</span><span>arrow: to a stronger logic</span><span>left to right: adding 4 · front to back: adding 5 · upwards: D then T · left column: logics with B</span>`,
  tiles(st, p) { const r = mcGet(p), F = mcFrames(); return [{ l: 'Valid in', v: `${r.filter((x) => !x).length} / 15`, s: 'logics with no small countermodel' }, { l: 'Weakest logic proving it', v: MLOG.find((_, i) => !r[i]) ? MLOG.find((_, i) => !r[i])[0] : 'none', s: 'lowest green sphere' }, { l: 'Frames searched', v: fmtInt(F.length), s: 'every relation on 1, 2 or 3 worlds' }, { l: 'Selected', v: MLOG[st.sel][0], s: r[st.sel] ? `refuted by ${r[st.sel].fr.n} worlds` : 'valid' }]; },
  notes: () => '<p>C. I. Lewis introduced the systems S1–S5 in 1932, years before possible-worlds semantics existed. Kripke’s semantics explained them: S4 is the logic of reflexive transitive frames (and of topology: □ as interior, McKinsey–Tarski 1944), S5 of equivalence relations, KD45 of belief, S4 and S5 of knowledge.</p><p>The search here is exhaustive on 530 frames. Every logic in the cube has the finite model property, so a non-theorem always has a finite countermodel, though not always one with only three worlds.</p>',
  theory(st, p) {
    const r = mcGet(p);
    return { def: 'A <b>normal modal logic</b> contains all tautologies and the axiom K: □(p → q) → (□p → □q), and is closed under modus ponens, substitution and necessitation (from φ infer □φ). Each logic in the cube is K plus some of D, T, B, 4, 5, and is sound and complete for the frames with the matching properties.',
      axTitle: 'Coincidences in the cube, checked on all frames with up to 3 worlds',
      ax: [['T ⇒ D', 'reflexive frames are serial', 'KT contains D', mcSub(1, 2)], ['B + 4 ⇒ 5', 'symmetric and transitive ⇒ euclidean', 'KB4 contains 5', mcSub(4, 10)], ['T + 5 = S5', 'reflexive + euclidean = equivalence', 'S5 contains B and 4', mcSub(13, 14) && mcSub(12, 14)], ['S4 ⊂ S5', 'S5 is strictly stronger', '5 fails on some S4 frame', mcSub(12, 14) && !mcSub(14, 12)]],
      der: [{ h: 'Reading the verdicts', li: MLOG.filter((_, i) => r[i]).slice(0, 4).map(([n]) => `${n}: a countermodel with ${r[MLOG.findIndex((L) => L[0] === n)].fr.n} world(s).`).concat(MLOG.filter((_, i) => !r[i]).length ? [`Valid in ${MLOG.filter((_, i) => !r[i]).map((L) => L[0]).join(', ')}.`] : ['Valid in none of the fifteen logics.']) }],
      ex: [['◇p → □◇p (5) is a theorem of S5 but not of S4', '□p → □□p is a theorem of S4, K4, KD45'], ['□p → p is not a theorem of KD45 (belief can be wrong)', '◇□p → □◇p (.2) is in S5 but not S4']] };
  },
});
function mcF(p) { return parseF(p.fi === 'custom' ? p.f : MC_F[+p.fi][0], { modal: true }); }
function mcGet(p) { const k = p.fi === 'custom' ? p.f : p.fi; if (MC_C.key !== k) MC_C = { key: k, r: mcAnalyse(mcF(p)) }; return MC_C.r; }

/* ---------- the muddy children: knowledge and public announcements ---------- */
function mdRun(n, actual) {
  /* returns the list of stages: each { alive (Set of worlds), knows: [bool per child in the actual world], text } */
  const N = 1 << n, stages = [], know = (alive, w, i) => !alive.has(w ^ (1 << i));
  let alive = new Set(range(N)); stages.push({ alive: new Set(alive), text: 'Every child sees the others’ foreheads but not their own. Each considers two worlds possible: muddy or not.', knows: range(n).map((i) => know(alive, actual, i)) });
  alive.delete(0); stages.push({ alive: new Set(alive), text: 'The father announces: “At least one of you is muddy.” The world where nobody is muddy disappears.', knows: range(n).map((i) => know(alive, actual, i)) });
  for (let round = 1; round <= n + 1; round++) {
    const kn = range(n).map((i) => know(alive, actual, i));
    if (kn.some(Boolean)) { stages.push({ alive: new Set(alive), text: `Round ${round}: “Do you know whether you are muddy?” ${kn.filter(Boolean).length} child${kn.filter(Boolean).length === 1 ? '' : 'ren'} answer yes.`, knows: kn, done: true }); break; }
    const next = new Set([...alive].filter((w) => !range(n).some((i) => know(alive, w, i))));
    alive = next; stages.push({ alive: new Set(alive), text: `Round ${round}: everyone says “I don’t know.” That public answer removes every world in which someone would have known.`, knows: range(n).map((i) => know(alive, actual, i)) });
  }
  return stages;
}
const KIDC = ['#3d7dd8', '#e0892b', '#8b5fc7', '#2ba3a1', '#d15b9a'];
scene({
  ax3: null,
  id: 'muddy', fam: 'mod', name: 'The muddy children: knowledge in a hypercube', title: 'Common knowledge, one announcement at a time',
  blurb: 'n children play; k get mud on their foreheads. Each sees the others but not herself. The father says “at least one of you is muddy” (which everyone already knew!) and then asks, again and again, “does anyone know?” After k − 1 rounds of “no”, the muddy children know. Each corner of the cube is a possible world; an edge in a child’s colour joins two worlds she cannot tell apart. Every public announcement deletes worlds.',
  params: [
    { k: 'n', l: 'Children', t: 'int', min: 2, max: 5, def: 3 },
    { k: 'act', l: 'Muddy children (the actual world, as a bit pattern)', t: 'int', min: 1, max: 31, def: 5 },
  ],
  anim: 'step', rate: 0.6,
  howto: '<b>Step</b> makes the next announcement. Worlds that are ruled out shrink and fade. The actual world is ringed in gold. A child knows her state at a world when her coloured edge from that world leads to a deleted world. Click a corner before starting to choose who is muddy.',
  hint: 'Step: next announcement · a child knows when her edge leads to a deleted world',
  init(p) { return { k: 0 }; },
  step(st, p) { const S = mdRun(p.n, mdAct(p)); if (st.k >= S.length - 1) return false; st.k++; return st.k < S.length - 1; },
  pick(st, p, id) { if (typeof id !== 'number' || st.k > 0) return false; syncParam('act', id); restart(); updStatement(); },
  hover3(st, p, id) { if (typeof id !== 'number') return ''; return `world ${mdStr(id, p.n)}: ${range(p.n).filter((i) => (id >> i) & 1).map((i) => 'child ' + (i + 1)).join(', ') || 'nobody'} muddy`; },
  status: (st, p) => { const S = mdRun(p.n, mdAct(p)); return S[Math.min(st.k, S.length - 1)].done ? 'the muddy children know' : `stage ${st.k}`; },
  statement: (p, st) => { const a = mdAct(p), S = mdRun(p.n, a), s = S[Math.min(st ? st.k : 0, S.length - 1)]; return `${p.n} children, muddy: ${range(p.n).filter((i) => (a >> i) & 1).map((i) => i + 1).join(', ')} &nbsp;<span class="k">worlds left</span> ${s.alive.size} of ${1 << p.n}`; },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'Possible worlds: one corner per pattern of mud', html: 'What each child knows' },
    html: { render(st, p) {
      const a = mdAct(p), S = mdRun(p.n, a), cur = S[Math.min(st.k, S.length - 1)];
      return `<p class="fbig" style="white-space:normal;font-size:15px">${esc(cur.text)}</p><div class="cells">${range(p.n).map((i) => `<button class="${cur.knows[i] ? 'on' : ''}" style="border-color:${KIDC[i]};min-width:84px;cursor:default">child ${i + 1}: ${(a >> i) & 1 ? 'muddy' : 'clean'}${cur.knows[i] ? ' · knows' : ''}</button>`).join('')}</div>
        <h4 class="sec">Stages</h4><ol class="mlist" style="list-style:none">${S.map((s, i) => `<li class="${i === st.k ? 'on' : ''}" style="grid-template-columns:34px minmax(0,1fr)"><b>${i}</b><span>${esc(s.text)} <i style="background:none;width:auto">(${s.alive.size} world${s.alive.size === 1 ? '' : 's'})</i></span></li>`).join('')}</ol>
        <p>With ${popcount(a)} muddy child${popcount(a) === 1 ? '' : 'ren'}, the muddy ones know in round ${popcount(a)}. Without the father’s announcement nothing would ever change: it made “someone is muddy” <b>common knowledge</b>, where before everyone merely knew it.</p>`;
    } } }),
  cam: (p) => ({ th: -0.85, ph: 0.42, r: p.n >= 5 ? 10 : 7, tz: 0 }),
  camKey: (p) => String(p.n),
  d3(V, st, p, T) {
    const n = p.n, N = 1 << n, a = mdAct(p), S = mdRun(n, a), cur = S[Math.min(st.k, S.length - 1)], dark = isDark();
    V.clear(V.stat); V.key = null; V.clear(V.dyn); const g = V.dyn, P = (w) => hcPos(w, n);
    for (let w = 0; w < N; w++) for (let i = 0; i < n; i++) { const v = w ^ (1 << i); if (v < w) continue; const on = cur.alive.has(w) && cur.alive.has(v); V.curve(g, [P(w), P(v)], KIDC[i], on ? { r: 0.02 } : { opacity: 0.18 }); }
    for (let w = 0; w < N; w++) {
      const al = cur.alive.has(w), q = P(w);
      V.node(g, q, al ? 0.12 : 0.05, al ? (dark ? 0xeaf2ff : 0x445047) : dark ? 0x3a5f92 : 0xc9d4c3, { pick: w, opacity: al ? 1 : 0.5 });
      if (al && n <= 4) V.card(g, [mdStr(w, n)], vadd(q, [0, 0, 0.22]), { size: 0.5, box: false, color: inkC(), font: V3F.mono(40) });
    }
    const qa = P(a); V.torus(g, qa, 0.22, 0.03, dark ? 0xffcf5c : 0xc48400, { normal: [0, 0, 1] }); V.glow(g, qa, 0.6, dark ? '#ffcf5c' : '#c48400');
    cur.knows.forEach((k, i) => { if (k) { const q = P(a ^ (1 << i)); V.curve(g, [qa, q], KIDC[i], { r: 0.035 }); } });
  },
  legend: (st, p) => range(p.n).map((i) => `<span><i class="lg-sw" style="border-color:${KIDC[i]};border-width:3px"></i>child ${i + 1} cannot tell these apart</span>`).join('') + '<span>bit string: 1 = muddy, child 1 first</span>',
  tiles(st, p) { const a = mdAct(p), S = mdRun(p.n, a), cur = S[Math.min(st.k, S.length - 1)]; return [{ l: 'Worlds left', v: `${cur.alive.size} / ${1 << p.n}`, s: 'still possible for someone' }, { l: 'Muddy', v: String(popcount(a)), s: mdStr(a, p.n) }, { l: 'Who knows', v: String(cur.knows.filter(Boolean).length), s: cur.done ? 'exactly the muddy ones' : 'at the actual world' }, { l: 'Rounds needed', v: String(popcount(a)), s: 'one per muddy child' }]; },
  charts(st, p) { const S = mdRun(p.n, mdAct(p)); return { c1: { title: 'Worlds still possible after each announcement', series: [{ name: 'possible worlds', color: COL.purple, data: S.map((s, i) => [i, s.alive.size]), marks: true }], xlab: 'stage', ylab: 'worlds', y0: 0 } }; },
  notes: () => '<p>The puzzle goes back to Littlewood’s <i>Miscellany</i> (1953) and became the standard example of <b>common knowledge</b> in game theory (Aumann 1976) and computer science (Halpern and Moses 1990). Dynamic epistemic logic (Plaza 1989, van Ditmarsch, van der Hoek and Kooi 2007) models announcements as operations that delete worlds.</p>',
  theory(st, p) {
    const a = mdAct(p), S = mdRun(p.n, a), k = popcount(a);
    return { def: 'Epistemic logic: K<sub>i</sub>φ (“child i knows φ”) is true at w when φ holds at every world i cannot distinguish from w. The relations are equivalences, so each K<sub>i</sub> obeys S5. A public announcement [!ψ]φ means: after deleting the worlds where ψ is false, φ holds. Common knowledge Cψ: everyone knows ψ, everyone knows that everyone knows ψ, and so on.',
      axTitle: 'The theorem, checked on your run',
      ax: [['Before the father speaks', 'nobody knows', S[0].knows.some(Boolean) ? 'someone knows' : 'nobody knows', !S[0].knows.some(Boolean)], ['Rounds of “no”', `${k - 1} rounds before the muddy ones know`, `${S.length - 3} rounds`, S.length - 3 === k - 1], ['Who learns first', 'exactly the muddy children', S[S.length - 1].knows.map((x, i) => (x ? i + 1 : null)).filter(Boolean).join(', '), S[S.length - 1].knows.every((x, i) => x === !!((a >> i) & 1))]],
      der: [{ h: 'The induction', li: ['k = 1: the muddy child sees no mud, so after the announcement she knows it must be her.', 'k = 2: each muddy child sees one muddy face. If she were clean, that child would have known in round 1. Silence tells her she is muddy.', 'In general: after k − 1 silent rounds, every world with fewer than k muddy children has been deleted.'] }],
      ex: [['Coordinated attack: common knowledge cannot be reached over an unreliable channel', 'Traffic lights work because their meaning is common knowledge'], ['Telling every child privately “someone is muddy” changes nothing', 'An announcement that everyone already knows can still change what everyone knows about each other']] };
  },
});
function mdAct(p) { const a = p.act & ((1 << p.n) - 1); return a || 1; }
const mdStr = (w, n) => range(n).map((i) => (w >> i) & 1).join('');

/* ---------- temporal logic: CTL model checking ---------- */
const CTL_SYS = {
  mutex: { name: 'Two processes and a critical section (first attempt)', S: ['n1 n2', 't1 n2', 'c1 n2', 't1 t2', 'c1 t2', 'n1 t2', 'n1 c2', 't1 c2'], E: [[0, 1], [0, 5], [1, 2], [1, 3], [2, 0], [2, 4], [3, 4], [3, 7], [4, 5], [5, 3], [5, 6], [6, 0], [6, 7], [7, 1]],
    F: [['AG ¬(c1 ∧ c2)', 'safety: never both critical'], ['AG (t1 → AF c1)', 'liveness: a waiting process gets in'], ['AG (n1 → EX t1)', 'a process can always ask'], ['AG EF n1', 'reset is always possible'], ['EF (c1 ∧ c2)', 'a collision is reachable']] },
  oven: { name: 'A microwave oven (Clarke, Grumberg, Peled)', S: ['idle', 'start error', 'close', 'close heat', 'start close error', 'start close', 'start close heat'], E: [[0, 1], [0, 2], [1, 4], [2, 0], [2, 5], [3, 0], [3, 2], [3, 3], [4, 1], [4, 2], [5, 6], [6, 3]],
    F: [['AG (start → AF heat)', 'starting always leads to heat'], ['AG ((start ∧ ¬error) → AF heat)', 'without an error it does'], ['EF heat', 'heating is possible'], ['AG (heat → close)', 'it never heats with the door open'], ['AG ¬(start ∧ error ∧ heat)', 'no heat in the error state']] },
  light: { name: 'A traffic light with a fault mode', S: ['red', 'red amber', 'green', 'amber', 'flash'], E: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [2, 4], [4, 4], [4, 0]],
    F: [['AG (green → AX amber ∨ AX flash)', 'after green comes amber or the fault'], ['AG AF red', 'red always comes back'], ['AG EF red', 'red can always come back'], ['EG ¬red', 'avoid red forever'], ['A[¬green U red]', 'red before green']] },
};
function ctlK(sys) { const n = sys.S.length, succ = range(n).map((i) => sys.E.filter((e) => e[0] === i).reduce((m, e) => m | (1 << e[1]), 0)), val = {}; sys.S.forEach((s, i) => s.split(' ').forEach((a) => (val[a] = (val[a] || 0) | (1 << i)))); return { n, succ, val }; }
const ctlF = (p) => parseF(p.fi === 'custom' ? p.f : CTL_SYS[p.sys].F[+p.fi][0], { ctl: true });
scene({
  ax3: null,
  id: 'temporal', fam: 'mod', name: 'Temporal logic: model checking with CTL', title: 'Checking every possible future',
  blurb: 'A system’s states and transitions form a graph; its runs unwind into an infinite <b>computation tree</b>. CTL (Clarke and Emerson 1981) asks questions about that tree: AG φ (on all paths, always φ), EF φ (on some path, eventually φ), AF, EG, A[φ U ψ]. A model checker computes, as fixed points on the finite graph, exactly which states satisfy the formula: a proof of correctness or a counterexample.',
  params: [
    { k: 'sys', l: 'System', t: 'sel', o: Object.entries(CTL_SYS).map(([k, s]) => [k, s.name]), def: 'mutex' },
    { k: 'fi', l: 'Property', t: 'sel', o: [['0', ''], ['1', ''], ['2', ''], ['3', ''], ['4', ''], ['custom', 'Your own CTL formula']], def: '1', live: true, rebuild: true },
    { k: 'f', l: 'Your formula (AX EX AF EF AG EG A[φ U ψ] E[φ U ψ])', t: 'text', def: 'AG (t1 → EF c1)', vis: (p) => p.fi === 'custom', live: true, check: (s) => { parseF(s, { ctl: true }); } },
    { k: 'view', l: 'Picture', t: 'sel', o: [['tree', 'The computation tree from the initial state'], ['graph', 'The state graph']], def: 'tree', g: 'disp' },
  ],
  anim: 'step', rate: 1,
  howto: 'Choose a system and a property. Green states satisfy the formula, red ones do not. <b>Play</b> unrolls the computation tree one level at a time from the initial state (click a state in the table to start from it). The table on the right is the model checker’s labelling: which states satisfy each subformula.',
  hint: 'Play unrolls the tree · green states satisfy the formula',
  init(p, prev) { return { k: 5, s0: prev && prev.s0 !== undefined && prev.sys === p.sys ? prev.s0 : 0, sys: p.sys }; },
  keep: ['s0', 'sys'],
  step(st) { if (st.k >= 6) st.k = 0; st.k++; return st.k < 6; },
  hover3(st, p, id) { if (typeof id !== 'number') return ''; const sys = CTL_SYS[p.sys], K = ctlK(sys), s = evalCTL(ctlF(p), K); return `state ${id + 1}: ${sys.S[id]} · ${(s >> id) & 1 ? 'satisfies' : 'violates'} the property · next: ${bits(K.succ[id], K.n).map((j) => sys.S[j]).join(' | ')}`; },
  pick(st, p, id) { if (typeof id !== 'number') return false; st.s0 = id; CUR.htmlLast = null; },
  status: (st, p) => { const K = ctlK(CTL_SYS[p.sys]), s = evalCTL(ctlF(p), K); return (s >> st.s0) & 1 ? 'the initial state satisfies it' : 'violated at the initial state'; },
  statement: (p, st) => { const sys = CTL_SYS[p.sys], f = ctlF(p), K = ctlK(sys), s = evalCTL(f, K); return `${esc(showF(f))} &nbsp;<span class="k">satisfied in</span> ${popcount(s)} of ${K.n} states &nbsp;<span class="k">initial state</span> ${esc(sys.S[st ? st.s0 : 0])} ${(s >> (st ? st.s0 : 0)) & 1 ? '✓' : '✗'}`; },
  layout: (p) => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: p.view === 'tree' ? 'The computation tree: every possible run' : 'The state graph', html: 'The model checker’s labelling' },
    html: { render(st, p) {
      const sys = CTL_SYS[p.sys], K = ctlK(sys), f = ctlF(p), subs = subsF(f).filter((g) => kidsF(g).length).slice(-5);
      return `<p class="fbig">${esc(showF(f))}</p><p class="hint">${p.fi === 'custom' ? '' : esc(sys.F[+p.fi][1])}</p><table class="tt"><tr><th>state</th>${subs.map((g, i) => `<th class="${i ? '' : 'sep'}${g === f ? ' main' : ''}">${esc(showF(g))}</th>`).join('')}</tr>${sys.S.map((s, w) => `<tr class="click${w === st.s0 ? ' cur' : ''}" data-s="${w}"><td class="atom" style="text-align:left">${w + 1}. ${esc(s)}</td>${subs.map((g, i) => { const v = (evalCTL(g, K) >> w) & 1; return `<td class="${v ? 'T' : 'F'}${i ? '' : ' sep'}${g === f ? ' main' : ''}">${v}</td>`; }).join('')}</tr>`).join('')}</table>
        <h4 class="sec">How the checker works</h4><ul><li>EX φ: states with a successor in the φ-set.</li><li>E[φ U ψ]: the least fixed point Z = ψ ∪ (φ ∩ EX Z), grown from ψ backwards.</li><li>EG φ: the greatest fixed point Z = φ ∩ EX Z, shrunk until stable.</li><li>AF, AG, AX, A[φ U ψ] by duality or the analogous fixed points with “all successors”.</li></ul>`;
    }, click(st, p, el) { const tr = el.closest('[data-s]'); if (!tr) return false; st.s0 = +tr.dataset.s; return true; } } }),
  cam: (p) => (p.view === 'tree' ? { th: -Math.PI / 2, ph: 0.28, r: 10, tz: 0 } : { th: -1.2, ph: 0.6, r: 7, tz: 0 }),
  camKey: (p) => p.view,
  d3(V, st, p, T) {
    const sys = CTL_SYS[p.sys], K = ctlK(sys), f = ctlF(p), inner = p.view === 'tree' && (f.t === 'TAG' || f.t === 'TEG') ? f.a : f, sat = evalCTL(inner, K), dark = isDark(), col = (s) => ((sat >> s) & 1 ? COL.t : COL.f);
    V.clear(V.stat); V.key = null; V.clear(V.dyn); const g = V.dyn;
    if (p.view === 'graph') {
      const pos = layoutForce(K.n, sys.E, 5 + K.n, { R: 2.1 });
      for (const [a, b] of sys.E) { if (a === b) V.loop(g, pos[a], 0.2, ink2Hex(), { dir: unit(pos[a].map((x) => x || 0.01)), r: 0.012 }); else V.arc(g, pos[a], pos[b], ink2Hex(), { lift: 0.25, trim: 0.26, r: 0.013 }); }
      for (let s = 0; s < K.n; s++) { V.node(g, pos[s], 0.2, col(s), { pick: s, glow: s === st.s0, glowR: 3 }); V.card(g, [sys.S[s]], vadd(pos[s], [0, 0, 0.36]), { size: 0.62, color: col(s), border: col(s) }); }
      return;
    }
    let id = 0; const root = { s: st.s0, d: 0, kids: [], id: id++ }, q = [root], all = [root];
    while (q.length) { const nd = q.shift(); if (nd.d >= st.k || all.length > 260) continue; for (const t of bits(K.succ[nd.s], K.n)) { const c = { s: t, d: nd.d + 1, kids: [], id: id++ }; nd.kids.push(c); all.push(c); q.push(c); } }
    const D = Math.max(...all.map((x) => x.d)), pos = layoutTree(root, (x) => x.kids, { w: Math.min(12, 2 + all.filter((x) => !x.kids.length).length * 0.42), dz: 0.85, plane: false });
    for (const qq of pos.values()) qq[2] += (D * 0.85) / 2;
    const big = all.length > 90;
    for (const nd of all) { const a = pos.get(nd); for (const c of nd.kids) V.curve(g, [a, pos.get(c)], ink3Hex(), { opacity: 0.6 }); V.node(g, a, nd === root ? 0.16 : big ? 0.07 : 0.1, col(nd.s), { pick: nd.s, glow: nd === root }); if (!big || nd.d <= 3) V.card(g, [sys.S[nd.s]], vadd(a, [0, 0, 0.22]), { size: big && nd.d > 1 ? 0.5 : 0.68, color: col(nd.s), border: col(nd.s) }); }
    if (inner !== f) V.card(g, [`colour: ${showF(inner)}`, `${showF(f)} holds at the root iff every node ${f.t === 'TAG' ? '' : 'on some path '}is green`], vadd(pos.get(root), [0, 0, 0.75]), { size: 0.62, color: ink2(), border: ink3() });
  },
  legend: (st, p) => { const f = ctlF(p), inn = p.view === 'tree' && (f.t === 'TAG' || f.t === 'TEG'); return `<span><i class="lg-dot" style="background:${COL.t}"></i>state satisfies ${inn ? esc(showF(f.a)) : 'the formula'}</span><span><i class="lg-dot" style="background:${COL.f}"></i>violates it</span><span>the tree repeats states: every path is a possible run</span>`; },
  tiles(st, p) { const sys = CTL_SYS[p.sys], K = ctlK(sys), s = evalCTL(ctlF(p), K); return [{ l: 'States', v: String(K.n), s: `${sys.E.length} transitions` }, { l: 'Satisfying states', v: `${popcount(s)} / ${K.n}`, s: 'computed as fixed points' }, { l: 'Initial state', v: pill(!!((s >> st.s0) & 1)), s: sys.S[st.s0] }, { l: 'Runs drawn', v: String(st.k), s: 'levels of the computation tree' }]; },
  notes: () => '<p>Amir Pnueli brought temporal logic to program verification in 1977 (Turing Award 1996). Clarke, Emerson and Sifakis invented model checking in 1981 (Turing Award 2007): instead of proving a program correct by hand, the computer explores every reachable state. Hardware companies verify chips this way; the first mutual-exclusion attempt here starves process 1, and the checker finds the loop t1 t2 → t1 c2 → t1 n2 → t1 t2 that proves it.</p>',
  theory(st, p) {
    const sys = CTL_SYS[p.sys], K = ctlK(sys), chk = (s) => { try { return evalCTL(parseF(s, { ctl: true }), K); } catch (e) { return null; } }, eq = (a, b) => chk(a) === chk(b);
    return { def: 'CTL formulas pair a path quantifier (A all paths, E some path) with a temporal operator (X next, F eventually, G always, U until). On a finite graph each is a fixed point: EF φ = μZ.(φ ∨ EX Z), EG φ = νZ.(φ ∧ EX Z), AF φ = μZ.(φ ∨ AX Z), AG φ = ¬EF¬φ.',
      axTitle: 'Dualities and fixed-point laws, checked on this system',
      ax: [['AG ↔ ¬EF¬', 'AG p ≡ ¬EF ¬p', 'for every atom p', sys.S.flatMap((s) => s.split(' ')).every((a) => eq(`AG ${a}`, `¬EF ¬${a}`))], ['AF ↔ ¬EG¬', 'AF p ≡ ¬EG ¬p', 'for every atom p', sys.S.flatMap((s) => s.split(' ')).every((a) => eq(`AF ${a}`, `¬EG ¬${a}`))], ['EF unfolds', 'EF p ≡ p ∨ EX EF p', 'for every atom p', sys.S.flatMap((s) => s.split(' ')).every((a) => eq(`EF ${a}`, `${a} ∨ EX EF ${a}`))], ['EG unfolds', 'EG p ≡ p ∧ EX EG p', 'for every atom p', sys.S.flatMap((s) => s.split(' ')).every((a) => eq(`EG ${a}`, `${a} ∧ EX EG ${a}`))]],
      der: [{ h: 'The properties of this system', li: sys.F.map(([f, d]) => { const s = chk(f); return `${esc(f)} (${esc(d)}): ${s === null ? '–' : (s >> st.s0) & 1 ? 'holds' : 'fails'} at ${esc(sys.S[st.s0])}`; }) }],
      ex: [['Safety AG ¬bad: nothing bad ever happens', 'Liveness AG (request → AF grant): something good eventually happens'], ['Fairness (“infinitely often”) is not expressible in CTL: it needs CTL* or LTL', 'A counterexample to AF is an infinite path, a lasso']] };
  },
});
addCases(
  { id: 'kr-t', sid: 'kripke', p: { pre: 'refl', fi: '1' }, xp: true, title: '□p → □□p needs transitivity', note: 'On a reflexive but not transitive frame, the 4 axiom fails at some world. Press “Make transitive” on the right and every world turns green.' },
  { id: 'kr-s5', sid: 'kripke', p: { pre: 's5', fi: '3' }, title: 'In S5 every possibility is necessary', note: 'When every world sees every world, ◇p → □◇p holds everywhere under every valuation: S5’s frames are equivalence relations.' },
  { id: 'kr-dead', sid: 'kripke', p: { pre: 'dead', fi: '4' }, xp: true, title: 'A dead end refutes D', note: 'At a world that sees nothing, □p is vacuously true and ◇p false: “ought implies may” needs every world to have an alternative.' },
  { id: 'mc-5', sid: 'modalcube', p: { fi: '3' }, xp: true, title: 'Where axiom 5 lives', note: '◇p → □◇p is a theorem of K5, KD45, S5 and their relatives, and the search finds a small countermodel for every other logic.' },
  { id: 'mc-g', sid: 'modalcube', p: { fi: '5' }, title: 'The Geach axiom .2', note: '◇□p → □◇p is valid in S5 but not in S4: S4.2 sits between them.' },
  { id: 'md-3', sid: 'muddy', p: { n: 3, act: 7 }, play: true, speed: 20, xp: true, title: 'Three muddy children', note: 'All three are muddy. The father’s announcement deletes one corner of the cube; two rounds of “I don’t know” delete six more, and everyone knows.' },
  { id: 'md-4', sid: 'muddy', p: { n: 4, act: 5 }, play: true, speed: 20, title: 'Four children, two muddy', note: 'A tesseract of 16 worlds. With two muddy children, one round of silence is enough.' },
  { id: 'ct-mutex', sid: 'temporal', p: { sys: 'mutex', fi: '1' }, play: true, speed: 30, xp: true, title: 'A starving process', note: 'The first mutual-exclusion attempt is safe but not live: process 1 can wait forever. The red states show where AF c1 fails.' },
  { id: 'ct-oven', sid: 'temporal', p: { sys: 'oven', fi: '0', view: 'graph' }, title: 'The microwave oven', note: 'Starting the oven with the door open is an error state from which heat may never come: AG (start → AF heat) fails.' },
  { id: 'ct-safe', sid: 'temporal', p: { sys: 'mutex', fi: '0' }, play: true, speed: 30, title: 'Safety holds', note: 'AG ¬(c1 ∧ c2): no reachable state has both processes in the critical section. Every node of the tree is green.' },
);
