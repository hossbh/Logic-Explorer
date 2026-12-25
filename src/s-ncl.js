/* =====================================================================
   Family: non-classical logics. Many-valued and fuzzy logics with their
   value surfaces; intuitionistic Kripke models; the sixteen connectives
   and Post's completeness theorem; quantum logic in the lattice of
   subspaces of R^3
   ===================================================================== */
const mvMix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const MV_R = [0.82, 0.29, 0.24], MV_A = [0.88, 0.64, 0.17], MV_G = [0.18, 0.62, 0.34];
const mvRGB = (v) => (v <= 0.5 ? mvMix(MV_R, MV_A, v * 2) : mvMix(MV_A, MV_G, (v - 0.5) * 2));
const mvHex = (v) => '#' + mvRGB(Math.max(0, Math.min(1, v))).map((x) => Math.round(x * 255).toString(16).padStart(2, '0')).join('');
const mvFmt = (v) => (Math.abs(v - 0.5) < 1e-9 ? '½' : Math.abs(v) < 1e-9 ? '0' : Math.abs(v - 1) < 1e-9 ? '1' : v.toFixed(2));
const MV_LAWS = [
  ['p ∨ ¬p', 'excluded middle'], ['¬(p ∧ ¬p)', 'non-contradiction'], ['p → p', 'identity'], ['¬¬p → p', 'double negation'],
  ['((p → q) → p) → p', 'Peirce’s law'], ['(p → q) ∨ (q → p)', 'prelinearity'], ['(p → (p → q)) → (p → q)', 'contraction'],
  [['p', '¬p'], 'q', 'explosion: p, ¬p ⊨ q'], [['p', 'p → q'], 'q', 'modus ponens: p, p → q ⊨ q'],
];
const MV_KEYS = ['bool', 'k3', 'lp', 'l3', 'g3', 'luk', 'god', 'prod'];
function mvVals(L) { return L.cont ? range(11).map((i) => i / 10) : L.vals; }
const mvDes = (L, v) => (L.cont ? v >= 1 - 1e-9 : L.des.some((d) => Math.abs(d - v) < 1e-9));
function mvValid(L, prem, concl) {
  const fs = prem.map((s) => parseF(s)), c = parseF(concl), at = [...new Set([...fs, c].flatMap((g) => atomList(g)))], vs = mvVals(L);
  const go = (i, v) => { if (i === at.length) return !fs.every((g) => mvDes(L, evalMV(g, v, L))) || mvDes(L, evalMV(c, v, L)) ? null : Object.assign({}, v); for (const x of vs) { v[at[i]] = x; const r = go(i + 1, v); if (r) return r; } return null; };
  return go(0, {});
}
const mvLaw = (L, law) => (Array.isArray(law[0]) ? mvValid(L, law[0], law[1]) : mvValid(L, [], law[0]));
const mvF = (p) => parseF(p.f);
scene({
  ax3: null,
  id: 'manyvalued', fam: 'ncl', name: 'Many-valued and fuzzy logic', title: 'Between true and false',
  blurb: 'Łukasiewicz (1920) added a third value, “possible”, to deal with future contingents; Kleene (1938) read it as “undefined”, as in a computation that has not finished; Priest (1979) as “both true and false”, giving a <b>paraconsistent</b> logic in which a contradiction does not entail everything. Fuzzy logics take every value in [0, 1]. The picture is the formula’s value over all values of p and q: a surface for the fuzzy logics, bars for the finite ones.',
  params: [
    { k: 'L', l: 'Logic', t: 'sel', o: MV_KEYS.map((k) => [k, MVL[k].name]), def: 'luk' },
    fParam('f', 'Formula (in p and q)', 'p → q', {}, { live: true, check: (s) => { const f = parseF(s); evalMV(f, {}, MVL.luk); } }),
    { k: 'r', l: 'Value of the other atoms', t: 'num', min: 0, max: 1, step: 0.05, def: 0.5, live: true, vis: (p) => { try { return atomList(parseF(p.f)).length > 2; } catch (e) { return false; } } },
  ],
  howto: 'Pick a logic and type a formula in p and q (¬ ∧ ∨ → ↔). Height and colour give the value: red 0, amber ½, green 1. Gold rims mark designated values, the ones that count as “true” for validity. Fig. 3 tests the classical laws in every logic at once.',
  hint: 'Height = value · gold rim = designated · drag to turn',
  init() { return {}; },
  status: (st, p) => { const L = MVL[p.L], f = mvF(p), r = mvValid(L, [], p.f); return r ? 'not valid in ' + L.name : 'valid in ' + L.name; },
  statement: (p) => { const L = MVL[p.L], f = mvF(p); return `${esc(showF(f))} &nbsp;<span class="k">in</span> ${esc(L.name)} &nbsp;<span class="k">designated</span> ${L.cont ? '{1}' : '{' + L.des.map(mvFmt).join(', ') + '}'}`; },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'The value of the formula over p and q', html: 'Truth tables and the classical laws' },
    html: { render(st, p) {
      const L = MVL[p.L], f = mvF(p), at = atomList(f);
      let h = `<p class="fbig">${esc(showF(f))}</p>`;
      if (!L.cont) {
        const vs = L.vals, tab = (op, nm) => `<table class="tt" style="display:inline-table;margin:0 8px 8px 0"><tr><th>${nm}</th>${vs.map((b) => `<th>${mvFmt(b)}</th>`).join('')}</tr>${vs.map((a) => `<tr><th>${mvFmt(a)}</th>${vs.map((b) => { const v = L[op](a, b); return `<td style="color:${mvHex(v)};font-weight:650">${mvFmt(v)}</td>`; }).join('')}</tr>`).join('')}</table>`;
        h += `<table class="tt" style="display:inline-table;margin:0 8px 8px 0"><tr><th>a</th><th>¬a</th></tr>${vs.map((a) => `<tr><th>${mvFmt(a)}</th><td style="color:${mvHex(L.not(a))};font-weight:650">${mvFmt(L.not(a))}</td></tr>`).join('')}</table>${tab('and', '∧')}${tab('or', '∨')}${tab('imp', '→')}`;
        if (at.length <= 3) { const rows = []; const go = (i, v) => { if (i === at.length) { rows.push(Object.assign({}, v)); return; } for (const x of vs) { v[at[i]] = x; go(i + 1, v); } }; go(0, {}); h += `<table class="tt"><tr>${at.map((a) => `<th>${a}</th>`).join('')}<th class="sep main">${esc(showF(f))}</th></tr>${rows.map((v) => { const x = evalMV(f, v, L); return `<tr>${at.map((a) => `<td>${mvFmt(v[a])}</td>`).join('')}<td class="sep main" style="color:${mvHex(x)};font-weight:700">${mvFmt(x)}${mvDes(L, x) ? ' ★' : ''}</td></tr>`; }).join('')}</table><p class="hint">★ designated</p>`; }
      } else h += `<table class="st"><tr><th>connective</th><th>${esc(L.name)}</th></tr><tr><td>a ∧ b (t-norm)</td><td class="m">${p.L === 'luk' ? 'max(0, a + b − 1)' : p.L === 'god' ? 'min(a, b)' : 'a · b'}</td></tr><tr><td>a ∨ b (t-conorm)</td><td class="m">${p.L === 'luk' ? 'min(1, a + b)' : p.L === 'god' ? 'max(a, b)' : 'a + b − a · b'}</td></tr><tr><td>a → b (residuum)</td><td class="m">${p.L === 'luk' ? 'min(1, 1 − a + b)' : p.L === 'god' ? '1 if a ≤ b, else b' : '1 if a ≤ b, else b / a'}</td></tr><tr><td>¬a = a → 0</td><td class="m">${p.L === 'luk' ? '1 − a' : '1 if a = 0, else 0'}</td></tr></table>`;
      h += `<h4 class="sec">The classical laws, logic by logic</h4><table class="st"><tr><th>law</th>${MV_KEYS.map((k) => `<th title="${esc(MVL[k].name)}">${{ bool: '2', k3: 'K3', lp: 'LP', l3: 'Ł3', g3: 'G3', luk: 'Ł', god: 'G', prod: 'Π' }[k]}</th>`).join('')}</tr>${MV_LAWS.map((law) => `<tr><td class="m">${esc(Array.isArray(law[0]) ? law[2] : law[0] + '  (' + law[1] + ')')}</td>${MV_KEYS.map((k) => { const ok = !mvLaw(MVL[k], law); return `<td style="${k === p.L ? 'background:var(--hl-soft);' : ''}"><span class="${ok ? 'yes-t' : 'no-t'}">${ok ? '✓' : '✗'}</span></td>`; }).join('')}</tr>`).join('')}</table>`;
      return h;
    } } }),
  cam: () => ({ th: -0.95, ph: 0.48, r: 9.8, tz: 0.85 }),
  d3(V, st, p, T) {
    const L = MVL[p.L], f = mvF(p), at = atomList(f), dark = isDark(), S = 3, H = 2.2, X = (a) => (a - 0.5) * S;
    const val = (a, b) => { const v = {}; at.forEach((x, i) => (v[x] = i === 0 ? a : i === 1 ? b : p.r)); return evalMV(f, v, L); };
    V.clear(V.stat); V.key = null; V.clear(V.dyn); const g = V.dyn, ax = ink3Hex();
    V.segs(g, [X(0), X(0), 0, X(1), X(0), 0, X(1), X(0), 0, X(1), X(1), 0, X(1), X(1), 0, X(0), X(1), 0, X(0), X(1), 0, X(0), X(0), 0, X(0), X(0), 0, X(0), X(0), H, X(0), X(0), H, X(1), X(0), H], ax, 0.7);
    V.segs(g, [X(0), X(0), H, X(0), X(1), H], ax, 0.35);
    V.card(g, [at[0] || 'p'], [X(1.12), X(0), 0], { size: 1.05, math: true, box: false, color: ink2() });
    if (at.length > 1) V.card(g, [at[1]], [X(0), X(1.12), 0], { size: 1.05, math: true, box: false, color: ink2() });
    V.card(g, ['value 1'], [X(-0.06), X(-0.06), H], { size: 0.75, box: false, color: ink3() }); V.card(g, ['0'], [X(-0.06), X(-0.06), 0], { size: 0.75, box: false, color: ink3() });
    const ys = at.length > 1 ? null : [0.5];
    if (L.cont) {
      if (at.length > 1) V.surface(g, (u, v) => [X(u), X(v), val(u, v) * H], { nu: 60, nv: 60, colorFn: (u, v, P) => mvRGB(P[2] / H), opacity: 0.94, wire: 10, shine: 40 });
      else V.curve(g, range(101).map((i) => [X(i / 100), X(0.5), val(i / 100, 0) * H]), COL.blue, { r: 0.04 });
      V.disc(g, [0, 0, H], S * 0.72, dark ? 0xffcf5c : 0xc48400, { opacity: 0.08, seg: 4, normal: [0, 0, 1] });
    } else {
      const vs = L.vals, w = (S / vs.length) * 0.62;
      for (const a of vs) for (const b of ys || vs) {
        const v = val(a, b), h = Math.max(0.04, v * H), q = [X(a) * 0.8, ys ? 0 : X(b) * 0.8, h / 2];
        V.box(g, q, [w, w, h], mvHex(v), { edges: dark ? 0xeef2f7 : 0x18211b, edgeOp: 0.35, pick: `${a},${b}` });
        if (mvDes(L, v)) V.torus(g, [q[0], q[1], h + 0.02], w * 0.42, 0.035, dark ? 0xffcf5c : 0xc48400, { normal: [0, 0, 1] });
        V.card(g, [mvFmt(v)], [q[0], q[1], h + 0.28], { size: 0.85, math: true, color: mvHex(v), border: mvHex(v) });
      }
      vs.forEach((a) => { V.card(g, [mvFmt(a)], [X(a) * 0.8, X(-0.12), 0], { size: 0.7, math: true, box: false, color: ink3() }); if (!ys) V.card(g, [mvFmt(a)], [X(-0.12), X(a) * 0.8, 0], { size: 0.7, math: true, box: false, color: ink3() }); });
    }
  },
  hover3(st, p, id) { if (typeof id !== 'string') return ''; const [a, b] = id.split(',').map(Number), at = atomList(mvF(p)), v = {}; at.forEach((x, i) => (v[x] = i === 0 ? a : i === 1 ? b : p.r)); return `${at.map((x) => x + ' = ' + mvFmt(v[x])).join(', ')} → ${mvFmt(evalMV(mvF(p), v, MVL[p.L]))}`; },
  legend: (st, p) => `<span><i class="lg-dot" style="background:${mvHex(0)}"></i>0 (false)</span><span><i class="lg-dot" style="background:${mvHex(0.5)}"></i>½</span><span><i class="lg-dot" style="background:${mvHex(1)}"></i>1 (true)</span><span><i class="lg-sw" style="border-color:#c9a227"></i>designated value</span>`,
  tiles(st, p) {
    const L = MVL[p.L], f = mvF(p), bad = mvValid(L, [], p.f), at = atomList(f), cl = classify(f);
    return [{ l: 'Valid in ' + (L.cont ? 'this fuzzy logic' : 'this logic'), v: pill(!bad), s: bad ? 'fails at ' + Object.entries(bad).map(([a, x]) => `${a} = ${mvFmt(x)}`).join(', ') : 'designated everywhere' }, { l: 'Classical tautology', v: pill(cl.taut), s: 'with values 0 and 1 only' }, { l: 'Values', v: L.cont ? '[0, 1]' : String(L.vals.length), s: L.cont ? 'a continuum' : L.vals.map(mvFmt).join(', ') }, { l: 'Classical laws kept', v: `${MV_LAWS.filter((law) => !mvLaw(L, law)).length} / ${MV_LAWS.length}`, s: 'of the nine in Fig. 3' }];
  },
  charts(st, p) {
    const f = mvF(p), at = atomList(f), line = (k) => range(41).map((i) => { const t = i / 40, v = {}; at.forEach((x) => (v[x] = t)); return [t, evalMV(f, v, MVL[k])]; });
    return { c1: { title: `${showF(f)} with every atom set to t`, series: [{ name: 'Łukasiewicz', color: COL.blue, data: line('luk') }, { name: 'Gödel', color: COL.orange, data: line('god'), dash: [6, 4] }, { name: 'product', color: COL.purple, data: line('prod'), dash: [2, 3] }], xlab: 't', ylab: 'value', y0: 0, y1: 1 } };
  },
  notes: () => '<p>Many-valued logics found real uses: Kleene’s K3 in the semantics of partial functions and SQL’s NULL; Łukasiewicz logic in fuzzy control (Zadeh 1965, Mamdani 1975) and in the theory of MV-algebras; Belnap’s four values (true, false, both, neither) for databases fed by inconsistent sources. Hájek (1998) unified the fuzzy logics as extensions of BL, the logic of continuous t-norms.</p><p>Priest’s LP has exactly the classical tautologies; what it gives up is the <i>inference</i> from p and ¬p to anything, and with it modus ponens for its material conditional.</p>',
  theory(st, p) {
    const L = MVL[p.L];
    return { def: `A <b>many-valued logic</b> is given by a set of values, truth functions for the connectives and a set of <b>designated</b> values. A formula is valid when every valuation gives it a designated value; Γ ⊨ φ when every valuation that designates all of Γ designates φ. In ${esc(L.name)} the designated values are ${L.cont ? '{1}' : '{' + L.des.map(mvFmt).join(', ') + '}'}.`,
      axTitle: `The classical laws in ${L.name}`,
      ax: MV_LAWS.map((law) => { const r = mvLaw(L, law), lab = Array.isArray(law[0]) ? law[2] : law[1]; return [lab, Array.isArray(law[0]) ? '' : law[0], r ? 'fails at ' + Object.entries(r).map(([a, x]) => `${a} = ${mvFmt(x)}`).join(', ') : 'holds for every valuation', !r]; }),
      der: [{ h: 'Why K3 has no tautologies', li: ['Give every atom the value ½.', 'Every K3 connective maps ½ inputs to ½ (¬½ = ½, min, max, and max(1 − ½, ½) = ½).', 'So every formula gets ½, which is not designated.'] }, { h: 'Why LP is paraconsistent', li: ['Let p = ½ (both true and false) and q = 0.', 'Then p and ¬p are both designated, but q is not.', 'So p, ¬p ⊭ q: a contradiction does not explode.'] }],
      ex: [['Ł3 (∨ = max): p ∨ ¬p fails at ½; in Ł on [0, 1], with the strong ∨ = min(1, a + b), it holds', 'Gödel logic is the intermediate logic of linear Kripke frames'], ['Kleene’s K3 has no valid formulas at all', 'Fuzzy “and” need not be idempotent: in Ł, p ⊙ p < p']] };
  },
});

/* ---------- intuitionistic logic: Kripke models of growing knowledge ---------- */
const IFR = [
  { name: 'one world', n: 1, E: [] }, { name: 'two stages', n: 2, E: [[0, 1]] }, { name: 'a fork', n: 3, E: [[0, 1], [0, 2]] }, { name: 'three stages', n: 3, E: [[0, 1], [1, 2]] },
  { name: 'a three-way fork', n: 4, E: [[0, 1], [0, 2], [0, 3]] }, { name: 'a fork with a longer branch', n: 4, E: [[0, 1], [1, 2], [0, 3]] }, { name: 'a diamond', n: 4, E: [[0, 1], [0, 2], [1, 3], [2, 3]] }, { name: 'four stages', n: 4, E: [[0, 1], [1, 2], [2, 3]] },
];
const IF_F = ['p ∨ ¬p', '¬¬p → p', '((p → q) → p) → p', '(p → q) ∨ (q → p)', '¬p ∨ ¬¬p', '¬(p ∧ q) → ¬p ∨ ¬q', '(¬q → ¬p) → (p → q)', '¬¬(p ∨ ¬p)', 'p → ¬¬p', '¬(p ∨ q) → ¬p ∧ ¬q'];
function ifUp(n, E) { const up = range(n).map((w) => 1 << w); let ch = true; while (ch) { ch = false; for (const [a, b] of E) { const m = up[a] | up[b]; if (m !== up[a]) { up[a] = m; ch = true; } } } return up; }
function ifModel(st) { const up = ifUp(st.n, st.E), val = {}; st.V.forEach((as, w) => as.forEach((a) => (val[a] = (val[a] || 0) | (1 << w)))); return { n: st.n, up, val }; }
function ifSearch(f) {
  const at = atomList(f).slice(0, 3);
  for (let k = 0; k < IFR.length; k++) {
    const F = IFR[k], up = ifUp(F.n, F.E), ups = range(1 << F.n).filter((m) => range(F.n).every((w) => !((m >> w) & 1) || (up[w] & ~m) === 0));
    const tot = ups.length ** at.length;
    for (let c = 0; c < tot; c++) { let x = c; const val = {}; for (const a of at) { val[a] = ups[x % ups.length]; x = Math.floor(x / ups.length); } if (!(evalI(f, { n: F.n, up, val }) & 1)) return { k, val }; }
  }
  return null;
}
function ifWhy(g, w, M) {
  const s = (h) => evalI(h, M), has = (h, v) => (s(h) >> v) & 1;
  if (has(g, w)) return `w${w + 1} forces ${showF(g)}.`;
  switch (g.t) {
    case 'v': return `${g.n} is not (yet) established at w${w + 1}.`;
    case 'or': return `w${w + 1} forces neither ${showF(g.a)} nor ${showF(g.b)}: a disjunction needs one of its sides to be settled now.`;
    case 'and': return has(g.a, w) ? ifWhy(g.b, w, M) : ifWhy(g.a, w, M);
    case 'not': case 'imp': { const v = bits(M.up[w], M.n).find((u) => has(g.a, u) && (g.t === 'not' || !has(g.b, u))); return v === undefined ? '' : g.t === 'not' ? `at the later stage w${v + 1}, ${showF(g.a)} becomes true, so ¬${showF(g.a)} cannot be asserted at w${w + 1}.` : `at w${v + 1}, reachable from w${w + 1}, ${showF(g.a)} holds but ${showF(g.b)} does not.`; }
    default: return '';
  }
}
const ifF = (p) => parseF(p.fi === 'custom' ? p.f : IF_F[+p.fi]);
const IF_ATC = { p: '#3d7dd8', q: '#e0892b', r: '#8b5fc7' };
scene({
  ax3: null,
  id: 'intuitionistic', fam: 'ncl', name: 'Intuitionistic logic: knowledge that grows', title: 'Truth as proof, stage by stage',
  blurb: 'For Brouwer a statement is true when it has been <b>proved</b>; p ∨ ¬p would require deciding every question. Kripke (1965) pictured this as stages of knowledge ordered in time: what is established stays established, ¬p means p will <i>never</i> be established, and p → q means every later stage that establishes p also establishes q. The Explorer searches small frames for a stage that refutes your formula.',
  params: [
    { k: 'fi', l: 'Formula', t: 'sel', o: IF_F.map((f, i) => [String(i), f]).concat([['custom', 'Your own formula']]), def: '0' },
    { k: 'f', l: 'Your formula', t: 'text', def: '(p → q ∨ r) → (p → q) ∨ (p → r)', vis: (p) => p.fi === 'custom', check: (s) => { const f = parseF(s); if (atomList(f).length > 3) throw new LogicError('Up to three atoms'); evalI(f, { n: 1, up: [1], val: {} }); } },
  ],
  howto: 'The search finds the smallest countermodel (time runs upward, the root is “now”). Click a stage to change what is known there: knowledge persists, so adding p at a stage adds it to every later stage, and removing it removes it from every earlier one. Green stages force the formula, red ones do not.',
  hint: 'Click a stage to change what is known · time runs upward',
  init(p) { const f = ifF(p), r = ifSearch(f); const k = r ? r.k : 2, F = IFR[k], V = range(F.n).map((w) => atomList(f).filter((a) => r && (r.val[a] >> w) & 1)); return { k, n: F.n, E: F.E.map((e) => e.slice()), V, found: !!r }; },
  pick(st, p, id) {
    if (typeof id !== 'number') return false; const at = atomList(ifF(p)).slice(0, 2); if (!at.length) return false; const M = ifModel(st), cur = at.reduce((m, a, i) => m | (st.V[id].includes(a) ? 1 << i : 0), 0), nx = (cur + 1) % (1 << at.length);
    at.forEach((a, i) => { const want = (nx >> i) & 1; for (let v = 0; v < st.n; v++) { const above = (M.up[id] >> v) & 1, below = (M.up[v] >> id) & 1; if (want && above && !st.V[v].includes(a)) st.V[v].push(a); if (!want && below) st.V[v] = st.V[v].filter((x) => x !== a); } });
    CUR.htmlLast = null;
  },
  hover3(st, p, id) { if (typeof id !== 'number') return ''; const M = ifModel(st), f = ifF(p); return `w${id + 1}: knows ${st.V[id].join(', ') || 'no atoms'} · later stages ${bits(M.up[id] & ~(1 << id), st.n).map((v) => 'w' + (v + 1)).join(', ') || 'none'} · ${(evalI(f, M) >> id) & 1 ? 'forces' : 'does not force'} ${showF(f)}`; },
  status: (st, p) => ((evalI(ifF(p), ifModel(st)) & 1) ? 'the root forces it' : 'countermodel: the root does not force it'),
  statement: (p, st) => { const f = ifF(p); if (!st) return esc(showF(f)); return `${esc(showF(f))} &nbsp;<span class="k">frame</span> ${IFR[st.k].name} &nbsp;<span class="k">root</span> ${(evalI(f, ifModel(st)) & 1) ? 'forces it' : 'does not force it'}`; },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'Stages of knowledge (time runs upward)', html: 'What each stage forces' },
    html: { render(st, p) {
      const f = ifF(p), M = ifModel(st), subs = subsF(f).filter((g) => kidsF(g).length).slice(-6), cl = classify(f); let g4 = null; try { g4 = proveG4([], f).ok; } catch (e) { g4 = null; }
      let h = `<p class="fbig">${esc(showF(f))}</p><p>${cl.taut ? 'A classical tautology.' : 'Not even a classical tautology.'} ${g4 === null ? '' : g4 ? '<b class="yes-t">Intuitionistically provable</b> (the G4ip prover finds a proof), so no countermodel exists.' : '<b class="no-t">Not intuitionistically provable</b>.'} ${st.found ? `Smallest countermodel found: <b>${IFR[st.k].name}</b>.` : 'No countermodel among the eight small frames; here is a fork to experiment with.'}</p>`;
      h += `<table class="tt"><tr><th>stage</th><th>knows</th>${subs.map((g, i) => `<th class="${i ? '' : 'sep'}${g === f ? ' main' : ''}">${esc(showF(g))}</th>`).join('')}</tr>${range(st.n).map((w) => `<tr${w === 0 ? ' class="cur"' : ''}><td>w${w + 1}${w === 0 ? ' (now)' : ''}</td><td class="atom">${st.V[w].join(' ') || '–'}</td>${subs.map((g, i) => { const v = (evalI(g, M) >> w) & 1; return `<td class="${v ? 'T' : 'F'}${i ? '' : ' sep'}${g === f ? ' main' : ''}">${v}</td>`; }).join('')}</tr>`).join('')}</table>`;
      if (!(evalI(f, M) & 1)) h += `<p><b>Why the root fails:</b> ${esc(ifWhy(f, 0, M))}</p>`;
      h += `<h4 class="sec">Try another frame</h4><div class="row">${IFR.map((F, i) => `<button class="btn sm${i === st.k ? ' on' : ''}" data-fr="${i}">${esc(F.name)}</button>`).join('')}</div>`;
      return h;
    }, click(st, p, el) { const b = el.closest('[data-fr]'); if (!b) return false; const F = IFR[+b.dataset.fr]; st.k = +b.dataset.fr; st.n = F.n; st.E = F.E.map((e) => e.slice()); st.V = range(F.n).map(() => []); st.found = false; return true; } } }),
  cam: () => ({ th: -1.45, ph: 0.25, r: 7.2, tz: 1.1 }),
  d3(V, st, p, T) {
    const f = ifF(p), M = ifModel(st), s = evalI(f, M), n = st.n, dark = isDark();
    const dep = range(n).map(() => 0); let ch = true; while (ch) { ch = false; for (const [a, b] of st.E) if (dep[b] < dep[a] + 1) { dep[b] = dep[a] + 1; ch = true; } }
    const lay = {}; range(n).forEach((w) => (lay[dep[w]] = (lay[dep[w]] || []).concat(w)));
    const pos = range(n).map((w) => { const L = lay[dep[w]], i = L.indexOf(w); return [(i - (L.length - 1) / 2) * 2.1, (dep[w] % 2 ? 0.5 : -0.2) * (L.length > 1 ? 1 : 0), dep[w] * 1.45]; });
    V.clear(V.stat); V.key = null; V.clear(V.dyn); const g = V.dyn;
    V.disc(g, [0, 0, -0.35], 2.6, dark ? 0x2c3646 : 0xe9efe4, { opacity: 0.45 });
    for (const [a, b] of st.E) V.arc(g, pos[a], pos[b], ink2Hex(), { lift: 0.15, up: [0, -1, 0], trim: 0.3, r: 0.016 });
    for (let w = 0; w < n; w++) {
      const q = pos[w], tv = (s >> w) & 1, col = tv ? COL.t : COL.f;
      V.node(g, q, 0.22, col, { pick: w, glow: w === 0, glowR: 2.6 });
      V.card(g, [`w${w + 1}${w === 0 ? '  now' : ''}`], vadd(q, [0, 0, -0.42]), { size: 1.05, color: col, border: col, pick: w });
      st.V[w].forEach((a, k) => V.card(g, [a], vadd(q, [0.42 + k * 0.34, 0, 0.12]), { size: 1.1, math: true, color: '#ffffff', bg: IF_ATC[a] || COL.indigo, border: IF_ATC[a] || COL.indigo, pick: w }));
    }
  },
  legend: () => `<span><i class="lg-dot" style="background:${COL.t}"></i>stage forces the formula</span><span><i class="lg-dot" style="background:${COL.f}"></i>does not</span><span><i class="lg-dot" style="background:${IF_ATC.p}"></i>p established</span><span><i class="lg-dot" style="background:${IF_ATC.q}"></i>q established</span><span>arrow: a possible later stage</span>`,
  tiles(st, p) {
    const f = ifF(p), M = ifModel(st), cl = classify(f); let g4 = null; try { g4 = proveG4([], f).ok; } catch (e) { g4 = null; } let gl = null; try { gl = proveG4([], NOT(NOT(f))).ok; } catch (e) { gl = null; }
    return [{ l: 'Root forces it', v: pill(!!(evalI(f, M) & 1)), s: IFR[st.k].name }, { l: 'Intuitionistically provable', v: g4 === null ? '–' : pill(g4), s: 'G4ip proof search' }, { l: 'Classical tautology', v: pill(cl.taut), s: 'truth table' }, { l: '¬¬φ provable', v: gl === null ? '–' : pill(gl), s: 'Glivenko: iff φ is a classical tautology' }];
  },
  notes: () => '<p>Brouwer’s intuitionism (1907) rejected the excluded middle for infinite domains; Heyting (1930) axiomatised the logic; Kolmogorov (1932) read formulas as problems; the BHK interpretation reads a proof of p → q as a method turning proofs of p into proofs of q, which Curry–Howard turns into programs. Gödel (1933) translated classical logic into intuitionistic logic by double negation, and intuitionistic logic into the modal logic S4.</p><p>Intuitionistic logic has the <b>disjunction property</b>: if p ∨ q is provable, so is p or so is q. It is the internal logic of every topos.</p>',
  theory(st, p) {
    const f = ifF(p), M = ifModel(st), subs = subsF(f), mono = subs.every((g) => { const s = evalI(g, M); return range(st.n).every((w) => !((s >> w) & 1) || (M.up[w] & ~s) === 0); });
    let gl = null, g4 = null; try { gl = proveG4([], NOT(NOT(f))).ok; g4 = proveG4([], f).ok; } catch (e) { /* not intuitionistic syntax */ }
    return { def: 'A <b>Kripke model for intuitionistic logic</b> is a partial order of stages with an upward-closed valuation. w ⊩ φ ∧ ψ and w ⊩ φ ∨ ψ are evaluated at w alone; w ⊩ φ → ψ iff every v ≥ w that forces φ forces ψ; w ⊩ ¬φ iff no v ≥ w forces φ. Intuitionistic logic is sound and complete for finite such models.',
      axTitle: 'Facts checked on this model and formula',
      ax: [['Persistence', 'once forced, always forced', 'every subformula, every stage', mono], ['Classical ⇒ ¬¬ provable', 'Glivenko’s theorem (1929)', gl === null ? '–' : `classical ${classify(f).taut ? 'tautology' : 'non-tautology'}; ¬¬φ ${gl ? 'provable' : 'not provable'}`, gl === null ? 'text' : gl === classify(f).taut], ['Provable ⇒ classically valid', 'intuitionistic ⊂ classical', g4 === null ? '–' : g4 ? 'provable, and a tautology' : 'not provable', g4 === null ? 'text' : !g4 || classify(f).taut], ['Countermodels refute provability', 'soundness', st.found ? 'countermodel found and no proof' : 'no countermodel needed', st.found ? g4 === false : true]],
      der: [{ h: 'Why p ∨ ¬p fails', li: ['Take two stages: now (p unknown) and later (p established).', 'Now does not force p: p is not yet established.', 'Now does not force ¬p: a later stage establishes p.', 'So now forces neither disjunct, and p ∨ ¬p fails.'] }],
      ex: [['p → ¬¬p, ¬¬(p ∨ ¬p), ¬(p ∨ q) → ¬p ∧ ¬q are provable', 'Every classical tautology is provable after a double negation'], ['p ∨ ¬p, ¬¬p → p, Peirce’s law are not', '(p → q) ∨ (q → p) fails on a fork: it characterises linear frames (Gödel–Dummett logic)']] };
  },
});

/* ---------- the sixteen binary connectives and Post's theorem ---------- */
/* code c: bit r is the value at row r = 2p + q */
const CN = [
  ['⊥', 'falsum'], ['p ↓ q', 'NOR (Peirce arrow)'], ['¬p ∧ q', 'converse non-implication'], ['¬p', 'negation of p'], ['p ∧ ¬q', 'non-implication'], ['¬q', 'negation of q'], ['p ⊕ q', 'XOR'], ['p ↑ q', 'NAND (Sheffer stroke)'],
  ['p ∧ q', 'AND'], ['p ↔ q', 'IFF'], ['q', 'projection q'], ['p → q', 'implication'], ['p', 'projection p'], ['q → p', 'converse implication'], ['p ∨ q', 'OR'], ['⊤', 'verum'],
];
const CN_GEN = [['and', 8, '∧'], ['or', 14, '∨'], ['not', 3, '¬'], ['imp', 11, '→'], ['xor', 6, '⊕'], ['iff', 9, '↔'], ['nand', 7, '↑'], ['nor', 1, '↓'], ['bot', 0, '⊥'], ['top', 15, '⊤']];
const cnTT = (c) => [0, 1, 2, 3].map((r) => (c >> r) & 1);
const cnPost = (c) => postClasses(cnTT(c), 2);
function cnClone(gens) {
  const S = new Set([12, 10]); gens.filter((c) => c === 0 || c === 15).forEach((c) => S.add(c));
  const ops = gens.filter((c) => c !== 0 && c !== 15); let grow = true;
  while (grow) { grow = false; const cur = [...S]; for (const h of ops) for (const a of cur) for (const b of cur) { let r = 0; for (let i = 0; i < 4; i++) r |= ((h >> (2 * ((a >> i) & 1) + ((b >> i) & 1))) & 1) << i; if (!S.has(r)) { S.add(r); grow = true; } } }
  return S;
}
function cnPos(c) { const e = [0, 1, 2, 3].map((i) => { const a = (i * Math.PI) / 4 + Math.PI / 8; return [Math.cos(a) * 1.25, Math.sin(a) * 1.25, 0.95]; }), s = [0, 0, 0]; for (let i = 0; i < 4; i++) if ((c >> i) & 1) for (let k = 0; k < 3; k++) s[k] += e[i][k]; const m = e.reduce((a, b) => vadd(a, b), [0, 0, 0]); return vsub(s, vscale(m, 0.5)); }
const CN_CLS = [['T0', 'preserve falsity', 'f(0, 0) = 0'], ['T1', 'preserve truth', 'f(1, 1) = 1'], ['S', 'self-dual', 'f(¬x) = ¬f(x)'], ['M', 'monotone', 'raising an input never lowers the output'], ['L', 'affine (linear)', 'an XOR of inputs and constants']];
const cnGens = (p) => CN_GEN.filter(([k]) => p['g_' + k]).map(([, c]) => c);
scene({
  ax3: null,
  id: 'algebras', fam: 'ncl', name: 'The sixteen connectives and Post’s theorem', title: 'Which connectives are enough?',
  blurb: 'There are exactly 16 truth functions of two arguments. Ordered pointwise they form a 4-dimensional cube, the free Boolean algebra on p and q, drawn here graded by the number of rows that are true. Pick some connectives: everything you can build from p and q with them lights up. Post (1941) proved that a set is <b>functionally complete</b> exactly when it escapes five classes: falsity-preserving, truth-preserving, self-dual, monotone and affine.',
  params: CN_GEN.map(([k, c, s]) => ({ k: 'g_' + k, l: `${s}  ${CN[c][1]}`, t: 'bool', def: k === 'imp' })).concat([{ k: 'cls', l: 'Shade a Post class', t: 'sel', o: [['none', 'None'], ...CN_CLS.map(([k, n]) => [k, `${k}: ${n}`])], def: 'none', g: 'disp' }]),
  howto: 'Tick connectives in the setup sheet, or click a connective in the table on the right to add or remove it. Lit spheres are the functions you can define from p and q; gold rings mark your chosen connectives. Shade a Post class to see why a set is incomplete: the whole lit set stays inside one shaded class.',
  hint: 'Lit spheres: definable from p and q · click a row on the right to toggle a connective',
  init() { return {}; },
  pick(st, p, id) { if (typeof id !== 'number') return false; const g = CN_GEN.find(([, c]) => c === id); if (!g) return false; syncParam('g_' + g[0], !p['g_' + g[0]]); CUR.htmlLast = null; updStatement(); },
  hover3(st, p, id) { if (typeof id !== 'number') return ''; const P = cnPost(id); return `${CN[id][0]} (${CN[id][1]}) · truth table ${cnTT(id).slice().reverse().join('')} for pq = 11, 10, 01, 00 · classes ${CN_CLS.filter(([k]) => P[k]).map(([k]) => k).join(', ') || 'none'}`; },
  status: (st, p) => { const S = cnClone(cnGens(p)); return S.size === 16 ? 'functionally complete' : `${S.size} of 16 definable`; },
  statement: (p) => { const G = cnGens(p), S = cnClone(G); return `{ ${G.map((c) => CN_GEN.find((g) => g[1] === c)[2]).join(', ') || 'no connectives'} } &nbsp;<span class="k">defines</span> ${S.size} of 16 &nbsp;<span class="k">complete</span> ${S.size === 16 ? 'yes' : 'no'}`; },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'The 16 truth functions: ⊥ at the bottom, ⊤ at the top', html: 'Post’s five classes' },
    html: { render(st, p) {
      const G = cnGens(p), S = cnClone(G), esc5 = CN_CLS.map(([k]) => G.find((c) => !cnPost(c)[k]));
      let h = `<p>${S.size === 16 ? '<b class="yes-t">Functionally complete.</b> Every class is escaped by some chosen connective:' : `<b class="no-t">Not complete</b>: ${S.size} of 16 functions are definable.`}</p><table class="st"><tr><th>class</th><th>meaning</th><th>escaped by</th></tr>${CN_CLS.map(([k, n, d], i) => `<tr class="${esc5[i] !== undefined ? 'ok' : 'bad'}"><td><b>${k}</b></td><td>${n}: ${esc(d)}</td><td>${esc5[i] !== undefined ? esc(CN[esc5[i]][0]) : 'nothing: all stay inside'}</td></tr>`).join('')}</table>`;
      h += `<h4 class="sec">The sixteen functions (click one that has a name to toggle it)</h4><table class="tt"><tr><th>function</th><th>11</th><th>10</th><th>01</th><th>00</th>${CN_CLS.map(([k]) => `<th>${k}</th>`).join('')}<th>definable</th></tr>${range(16).map((c) => { const P = cnPost(c), tt = cnTT(c), gen = CN_GEN.find((g) => g[1] === c); return `<tr class="${gen ? 'click' : ''}${G.includes(c) ? ' cur' : ''}"${gen ? ` data-g="${gen[0]}"` : ''}><td class="atom" style="text-align:left">${esc(CN[c][0])} <span class="hint">${esc(CN[c][1])}</span></td>${[3, 2, 1, 0].map((r) => `<td class="${tt[r] ? 'T' : 'F'}">${tt[r]}</td>`).join('')}${CN_CLS.map(([k]) => `<td>${P[k] ? '●' : ''}</td>`).join('')}<td class="${S.has(c) ? 'T' : ''}">${S.has(c) ? '✓' : ''}</td></tr>`; }).join('')}</table>`;
      return h;
    }, click(st, p, el) { const tr = el.closest('[data-g]'); if (!tr) return false; const k = 'g_' + tr.dataset.g; syncParam(k, !p[k]); CUR.p = curP(); updStatement(); return true; } } }),
  cam: () => ({ th: -1.3, ph: 0.3, r: 9.6, tz: 0.1 }),
  d3(V, st, p, T) {
    const G = cnGens(p), S = cnClone(G), dark = isDark(), cls = p.cls;
    V.clear(V.stat); V.key = null; V.clear(V.dyn); const g = V.dyn;
    for (let c = 0; c < 16; c++) for (let i = 0; i < 4; i++) { if ((c >> i) & 1) continue; const d = c | (1 << i), on = S.has(c) && S.has(d); V.curve(g, [cnPos(c), cnPos(d)], on ? (dark ? 0x9fc2f5 : 0x3d7dd8) : ink3Hex(), on ? { r: 0.018 } : { opacity: 0.35 }); }
    for (let c = 0; c < 16; c++) {
      const q = cnPos(c), on = S.has(c), inC = cls !== 'none' && cnPost(c)[cls], col = on ? COL.blue : dark ? 0x66738a : 0xb9c4b4;
      V.node(g, q, on ? 0.17 : 0.12, col, { pick: c, glow: on, glowR: 2.4, ring: G.includes(c) ? (dark ? 0xffcf5c : 0xc48400) : undefined, ringN: [0, 0, 1] });
      if (inC) V.ball(g, q, 0.3, COL.purple, { opacity: 0.22 });
      V.card(g, [CN[c][0]], vadd(q, [0, 0, 0.36]), { size: on ? 0.95 : 0.78, math: c !== 15 && c !== 0, color: on ? COL.blue : ink3(), border: on ? COL.blue : ink3(), opacity: on ? 1 : 0.75, pick: c });
    }
  },
  legend: (st, p) => `<span><i class="lg-dot" style="background:${COL.blue}"></i>definable from p and q</span><span><i class="lg-sw" style="border-color:#c9a227"></i>a chosen connective</span>${p.cls !== 'none' ? `<span><i class="lg-dot" style="background:${COL.purple};opacity:.5"></i>class ${p.cls}</span>` : ''}<span>edge: the upper function is true on one more row</span>`,
  tiles(st, p) { const G = cnGens(p), S = cnClone(G); return [{ l: 'Definable', v: `${S.size} / 16`, s: 'functions of p and q' }, { l: 'Complete', v: pill(S.size === 16), s: 'Post’s criterion' }, { l: 'Chosen', v: String(G.length), s: G.map((c) => CN[c][0]).join(', ') || 'none' }, { l: 'Classes escaped', v: `${CN_CLS.filter(([k]) => G.some((c) => !cnPost(c)[k])).length} / 5`, s: 'all five needed' }]; },
  notes: () => '<p>Peirce noticed around 1880 that NOR alone suffices; Sheffer (1913) published the same for NAND, which is why chips are built from NAND gates. Post’s 1941 monograph classified every set of Boolean functions closed under composition: the countable lattice of <b>clones</b> now called Post’s lattice. Its five maximal clones are exactly the five classes above.</p>',
  theory(st, p) {
    const G = cnGens(p), S = cnClone(G), closed = (k) => [...S].every((c) => cnPost(c)[k]);
    return { def: 'A set of connectives is <b>functionally complete</b> if every truth function can be written with it. <b>Post’s theorem</b>: a set is complete iff for each of the classes T0, T1, S, M, L it contains a function outside that class. Each class is closed under composition, so a set inside one class can never leave it.',
      axTitle: 'Post’s criterion for your set',
      ax: CN_CLS.map(([k, n]) => { const e = G.find((c) => !cnPost(c)[k]); return [k, n, e !== undefined ? `escaped by ${CN[e][0]}` : `every definable function is ${n.replace('preserve', 'preserves')}`, e !== undefined || closed(k)]; }).concat([['Complete', 'all five escaped ⟺ 16 definable', `${S.size} definable`, (S.size === 16) === CN_CLS.every(([k]) => G.some((c) => !cnPost(c)[k]))]]),
      der: [{ h: 'Why NAND is enough', li: ['¬p = p ↑ p', 'p ∧ q = ¬(p ↑ q) = (p ↑ q) ↑ (p ↑ q)', 'p ∨ q = ¬p ↑ ¬q', 'and ∧, ∨, ¬ give every function through its disjunctive normal form.'] }, { h: 'Why {∧, ∨, →} is not', li: ['Each of them gives 1 when all inputs are 1 (class T1).', 'Compositions keep that property, so ¬ and ⊥ can never be built.'] }],
      ex: [['{↑}, {↓}, {¬, ∧}, {→, ⊥}, {→, ¬} are complete', '{⊕, ↔, ⊥} is not: everything stays affine'], ['{∧, ∨} is not: everything stays monotone', '{¬, ↔} is not: affine again']] };
  },
});

/* ---------- quantum logic: the lattice of subspaces ---------- */
const QV = {
  x: { n: 'the x-axis', b: [[1, 0, 0]] }, y: { n: 'the y-axis', b: [[0, 1, 0]] }, z: { n: 'the z-axis', b: [[0, 0, 1]] }, d: { n: 'the diagonal x = y', b: [[1, 1, 0]] }, e: { n: 'the line through (1, 1, 1)', b: [[1, 1, 1]] }, f: { n: 'the line through (1, −1, 1)', b: [[1, -1, 1]] },
  xy: { n: 'the xy-plane', b: [[1, 0, 0], [0, 1, 0]] }, xz: { n: 'the xz-plane', b: [[1, 0, 0], [0, 0, 1]] }, dz: { n: 'the plane x = y', b: [[1, 1, 0], [0, 0, 1]] },
};
function qSpan(vs) { const B = []; for (const v0 of vs) { let v = v0.slice(); for (const b of B) v = vsub(v, vscale(b, dot(v, b))); const L = Math.hypot(...v); if (L > 1e-8) B.push(vscale(v, 1 / L)); if (B.length === 3) break; } return B; }
function qPerp(S) { return qSpan([[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((e) => { let v = e; for (const b of S) v = vsub(v, vscale(b, dot(v, b))); return v; })); }
const qJoin = (A, B) => qSpan([...A, ...B]), qMeet = (A, B) => qPerp(qJoin(qPerp(A), qPerp(B))), qEq = (A, B) => A.length === B.length && qJoin(A, B).length === A.length, qLe = (A, B) => qJoin(A, B).length === B.length;
function qNice(v) { const m = Math.max(...v.map(Math.abs)), s = v.find((x) => Math.abs(x) > 1e-9) < 0 ? -1 : 1, w = v.map((x) => (s * x) / m); return '(' + w.map((x) => (Math.abs(x - Math.round(x)) < 1e-6 ? String(Math.round(x)) : x.toFixed(2))).join(', ').replace(/-/g, '−') + ')'; }
function qDesc(S) { return S.length === 0 ? '{0}, the zero subspace' : S.length === 3 ? 'all of ℝ³' : S.length === 1 ? 'the line through ' + qNice(S[0]) : 'the plane with normal ' + qNice(cross3(S[0], S[1])); }
const Q_EXP = {
  dist: { name: 'Distributivity: A ∧ (B ∨ C) = (A ∧ B) ∨ (A ∧ C)?', st: (A, B, C) => { const BC = qJoin(B, C), L = qMeet(A, BC), AB = qMeet(A, B), AC = qMeet(A, C), R = qJoin(AB, AC); return [['A', A], ['B', B], ['C', C], ['B ∨ C', BC], ['A ∧ (B ∨ C)', L, 'L'], ['A ∧ B', AB], ['A ∧ C', AC], ['(A ∧ B) ∨ (A ∧ C)', R, 'R']]; } },
  dist2: { name: 'Dual distributivity: A ∨ (B ∧ C) = (A ∨ B) ∧ (A ∨ C)?', st: (A, B, C) => { const BC = qMeet(B, C), L = qJoin(A, BC), AB = qJoin(A, B), AC = qJoin(A, C), R = qMeet(AB, AC); return [['A', A], ['B', B], ['C', C], ['B ∧ C', BC], ['A ∨ (B ∧ C)', L, 'L'], ['A ∨ B', AB], ['A ∨ C', AC], ['(A ∨ B) ∧ (A ∨ C)', R, 'R']]; } },
  om: { name: 'Orthomodularity: if A ≤ B then B = A ∨ (B ∧ A⊥)', st: (A, B) => { const B2 = qJoin(A, B), Ap = qPerp(A), M = qMeet(B2, Ap), R = qJoin(A, M); return [['A', A], ['B′ = A ∨ B (so A ≤ B′)', B2, 'L'], ['A⊥', Ap], ['B′ ∧ A⊥', M], ['A ∨ (B′ ∧ A⊥)', R, 'R']]; } },
  dm: { name: 'De Morgan: (A ∨ B)⊥ = A⊥ ∧ B⊥', st: (A, B) => { const J = qJoin(A, B), L = qPerp(J), Ap = qPerp(A), Bp = qPerp(B), R = qMeet(Ap, Bp); return [['A', A], ['B', B], ['A ∨ B', J], ['(A ∨ B)⊥', L, 'L'], ['A⊥', Ap], ['B⊥', Bp], ['A⊥ ∧ B⊥', R, 'R']]; } },
};
const Q_COL = ['#3d7dd8', '#e0892b', '#8b5fc7', '#2ba3a1', '#2f9e57', '#d15b9a', '#c9a227', '#d24a3c'];
const qStages = (p) => Q_EXP[p.ex].st(QV[p.A].b.map((v) => unit(v)), QV[p.B].b.map((v) => unit(v)), QV[p.C].b.map((v) => unit(v)));
scene({
  ax3: null,
  id: 'quantum', fam: 'ncl', name: 'Quantum logic: the lattice of subspaces', title: 'Where distributivity breaks',
  blurb: 'Birkhoff and von Neumann (1936) noticed that the experimental propositions of quantum mechanics behave like the closed subspaces of a Hilbert space: “and” is intersection, “or” is the span (not the union), “not” is the orthogonal complement. These form an <b>orthomodular lattice</b>, which is not distributive. In ℝ³ you can see it: a line inside the span of two others need not lie in either of them.',
  params: [
    { k: 'ex', l: 'Law', t: 'sel', o: Object.entries(Q_EXP).map(([k, e]) => [k, e.name]), def: 'dist' },
    { k: 'A', l: 'A', t: 'sel', o: Object.entries(QV).map(([k, s]) => [k, s.n]), def: 'd' },
    { k: 'B', l: 'B', t: 'sel', o: Object.entries(QV).map(([k, s]) => [k, s.n]), def: 'x' },
    { k: 'C', l: 'C', t: 'sel', o: Object.entries(QV).map(([k, s]) => [k, s.n]), def: 'y', vis: (p) => p.ex === 'dist' || p.ex === 'dist2' },
  ],
  anim: 'step', rate: 0.8,
  howto: '<b>Step</b> through the computation: each stage draws one subspace (lines as rods, planes as discs, {0} as a dot at the origin, ℝ³ as a ball). The two sides of the law are ringed in gold at the end. Pick other subspaces to find cases where the law holds.',
  hint: 'Step: compute the next subspace · lines are rods, planes are discs',
  init() { return { k: 0 }; },
  step(st, p) { const n = qStages(p).length; if (st.k >= n - 1) return false; st.k++; return st.k < n - 1; },
  status: (st, p) => { const S = qStages(p), L = S.find((s) => s[2] === 'L')[1], R = S.find((s) => s[2] === 'R')[1]; return qEq(L, R) ? 'the two sides agree' : 'the two sides differ'; },
  statement: (p, st) => { const S = qStages(p), k = Math.min(st ? st.k : S.length - 1, S.length - 1), L = S.find((s) => s[2] === 'L')[1], R = S.find((s) => s[2] === 'R')[1]; return `${esc(S[k][0])} = ${esc(qDesc(S[k][1]))} &nbsp;<span class="k">law</span> ${qEq(L, R) ? 'holds here' : 'fails here'}`; },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'Subspaces of ℝ³', html: 'The computation' },
    html: { render(st, p) {
      const S = qStages(p), L = S.find((s) => s[2] === 'L')[1], R = S.find((s) => s[2] === 'R')[1];
      return `<p class="fbig" style="white-space:normal">${esc(Q_EXP[p.ex].name)}</p><table class="st"><tr><th></th><th>subspace</th><th>dim</th><th>what it is</th></tr>${S.map(([nm, s, tag], i) => `<tr class="${i === st.k ? 'on' : ''}" style="${i > st.k ? 'opacity:.4' : ''}"><td><i class="lg-dot" style="background:${Q_COL[i % Q_COL.length]};display:inline-block"></i></td><td class="m">${esc(nm)}${tag ? ` <span class="pill ${tag === 'L' ? 'B' : 'U'}">${tag === 'L' ? 'left side' : 'right side'}</span>` : ''}</td><td>${s.length}</td><td>${esc(qDesc(s))}</td></tr>`).join('')}</table>
        <p>${qEq(L, R) ? '<b class="yes-t">The two sides are the same subspace.</b>' : `<b class="no-t">The law fails:</b> the left side is ${esc(qDesc(L))}, the right side is ${esc(qDesc(R))}.`}</p>
        <p class="hint">In quantum mechanics, A could be “the spin along a diagonal is up”, B and C “the spin along x (or y) is up or down”: B ∨ C is certain, A is possible, but A is incompatible with each of B and C separately.</p>`;
    } } }),
  cam: () => ({ th: -0.7, ph: 0.42, r: 9.2, tz: 0 }),
  d3(V, st, p, T) {
    const S = qStages(p), dark = isDark(), R = 1.9;
    if (V.setKey('q' + dark)) {
      const g = V.stat;
      [[1, 0, 0, 'x'], [0, 1, 0, 'y'], [0, 0, 1, 'z']].forEach(([a, b, c, n]) => { V.curve(g, [[-a * 2.3, -b * 2.3, -c * 2.3], [a * 2.3, b * 2.3, c * 2.3]], ink3Hex(), { opacity: 0.55 }); V.card(g, [n], [a * 2.55, b * 2.55, c * 2.55], { size: 0.85, math: true, box: false, color: ink3() }); });
      V.surface(g, (u, v) => [R * Math.cos(u) * Math.cos(v), R * Math.sin(u) * Math.cos(v), R * Math.sin(v)], { u: [0, TAU], v: [-Math.PI / 2, Math.PI / 2], nu: 36, nv: 18, opacity: 0.04, color: dark ? 0x9fc2f5 : 0x6d8a73, wire: 12, wireV: 6, wireOpacity: 0.12 });
    }
    V.clear(V.dyn); const g = V.dyn, k = Math.min(st.k, S.length - 1), last = k === S.length - 1;
    S.slice(0, k + 1).forEach(([nm, s, tag], i) => {
      const col = Q_COL[i % Q_COL.length], cur = i === k, op = cur ? 1 : last && tag ? 0.95 : 0.3, off = 0.03 * i;
      if (s.length === 0) V.ball(g, [0, 0, 0], cur ? 0.13 : 0.08, col, { opacity: op });
      else if (s.length === 3) V.ball(g, [0, 0, 0], R * 0.995, col, { opacity: cur ? 0.13 : 0.05 });
      else if (s.length === 1) { const u = s[0]; V.cyl(g, vscale(u, -R * 1.15), vscale(u, R * 1.15), cur ? 0.05 : 0.032, col, { opacity: op }); if (cur || (last && tag)) V.card(g, [nm], vscale(u, R * 1.3 + off * 4), { size: 0.85, math: true, color: col, border: col }); }
      else { const nrm = unit(cross3(s[0], s[1])); V.disc(g, vscale(nrm, off), R * 1.05, col, { normal: nrm, opacity: cur ? 0.38 : op * 0.4 }); V.torus(g, vscale(nrm, off), R * 1.05, 0.015, col, { normal: nrm, opacity: op }); if (cur || (last && tag)) V.card(g, [nm], vadd(vscale(s[0], R * 0.75), vscale(nrm, 0.25)), { size: 0.85, math: true, color: col, border: col }); }
      if (last && tag) { const q = s.length === 1 ? vscale(s[0], R * 1.15) : s.length === 0 ? [0, 0, 0.3] : vscale(unit(cross3(s[0], s[1])), 0.6); V.glow(g, q, 0.5, dark ? '#ffcf5c' : '#c48400'); }
    });
    V.ball(g, [0, 0, 0], 0.045, inkC());
  },
  legend: () => '<span>rod: a line through 0 (a 1-dimensional subspace)</span><span>disc: a plane through 0</span><span>dot: {0} (the absurd proposition)</span><span>ball: ℝ³ (the trivial truth)</span>',
  tiles(st, p) { const S = qStages(p), L = S.find((s) => s[2] === 'L')[1], R = S.find((s) => s[2] === 'R')[1], k = Math.min(st.k, S.length - 1); return [{ l: 'Stage', v: `${k + 1} / ${S.length}`, s: S[k][0] }, { l: 'Dimension', v: String(S[k][1].length), s: qDesc(S[k][1]) }, { l: 'Left side', v: `dim ${L.length}`, s: qDesc(L) }, { l: 'Law holds here', v: pill(qEq(L, R)), s: qEq(L, R) ? 'same subspace' : `dim ${L.length} vs dim ${R.length}` }]; },
  notes: () => '<p>The failure of distributivity is the logical shadow of complementarity: position and momentum (or spin along two axes) cannot both be sharp. Gleason’s theorem (1957) shows that quantum probabilities are determined by this lattice; the Kochen–Specker theorem (1967), proved with 117 directions in ℝ³, shows that no assignment of true/false to all its elements respects ∧ and ∨ on commuting propositions. Orthomodularity is the weakening of distributivity that survives.</p>',
  theory(st, p) {
    const A = unitB(QV[p.A].b), B = unitB(QV[p.B].b), C = unitB(QV[p.C].b), Ap = qPerp(A);
    return { def: 'The closed subspaces of a Hilbert space form a complete <b>orthomodular lattice</b>: A ∧ B = A ∩ B, A ∨ B = the closed span of A ∪ B, A⊥ = the orthogonal complement. It satisfies A ∧ A⊥ = 0, A ∨ A⊥ = 1, A⊥⊥ = A and De Morgan’s laws, and if A ≤ B then B = A ∨ (B ∧ A⊥); it fails distributivity whenever A, B, C do not pairwise commute.',
      axTitle: 'Laws checked on your A, B, C',
      ax: [['A ∧ A⊥ = 0', 'non-contradiction', `dim ${qMeet(A, Ap).length}`, qMeet(A, Ap).length === 0], ['A ∨ A⊥ = 1', 'excluded middle', `dim ${qJoin(A, Ap).length}`, qJoin(A, Ap).length === 3], ['A⊥⊥ = A', 'double negation', qDesc(qPerp(Ap)), qEq(qPerp(Ap), A)], ['(A ∨ B)⊥ = A⊥ ∧ B⊥', 'De Morgan', '', qEq(qPerp(qJoin(A, B)), qMeet(Ap, qPerp(B)))], ['A ∧ (A ∨ B) = A', 'absorption', '', qEq(qMeet(A, qJoin(A, B)), A)], ['A ∧ (B ∨ C) = (A ∧ B) ∨ (A ∧ C)', 'distributivity', '', qEq(qMeet(A, qJoin(B, C)), qJoin(qMeet(A, B), qMeet(A, C)))], ['A ≤ B ⇒ B = A ∨ (B ∧ A⊥)', 'orthomodularity (with B := A ∨ B)', '', qEq(qJoin(A, B), qJoin(A, qMeet(qJoin(A, B), Ap)))]],
      der: [{ h: 'The counterexample', li: ['A = the diagonal line, B = the x-axis, C = the y-axis.', 'B ∨ C is the xy-plane, which contains A, so A ∧ (B ∨ C) = A.', 'A meets neither axis except at 0: A ∧ B = A ∧ C = {0}.', 'So (A ∧ B) ∨ (A ∧ C) = {0} ≠ A.'] }],
      ex: [['Excluded middle A ∨ A⊥ = 1 still holds', 'Every Boolean algebra is orthomodular'], ['Distributivity fails for non-commuting A, B, C', 'The span is not the union: “or” can be true when neither side is']] };
  },
});
const unitB = (b) => b.map((v) => unit(v));
addCases(
  { id: 'mv-luk', sid: 'manyvalued', p: { L: 'luk', f: 'p → q' }, xp: true, title: 'Łukasiewicz implication', note: 'The surface min(1, 1 − p + q): a flat plateau of truth where p ≤ q and a ramp down to 0 at p = 1, q = 0.' },
  { id: 'mv-lem', sid: 'manyvalued', p: { L: 'k3', f: 'p ∨ ¬p' }, title: 'Excluded middle in Kleene’s logic', note: 'At p = ½, p ∨ ¬p is ½: not designated. K3 has no tautologies at all.' },
  { id: 'mv-lp', sid: 'manyvalued', p: { L: 'lp', f: 'p ∧ ¬p → q' }, xp: true, title: 'A contradiction that does not explode', note: 'In Priest’s LP, ½ is designated (“both”). The formula is valid, yet the inference from p and ¬p to q fails: see Fig. 3.' },
  { id: 'mv-tnorm', sid: 'manyvalued', p: { L: 'prod', f: 'p ∧ q' }, title: 'The product t-norm', note: 'Fuzzy “and” as multiplication: a saddle-free surface from 0 to 1. Switch to Łukasiewicz or Gödel to compare the three basic t-norms.' },
  { id: 'in-lem', sid: 'intuitionistic', p: { fi: '0' }, xp: true, title: 'The excluded middle fails', note: 'Two stages: p is not known now but will be later. Now forces neither p nor ¬p.' },
  { id: 'in-lin', sid: 'intuitionistic', p: { fi: '3' }, title: 'Prelinearity needs a fork', note: '(p → q) ∨ (q → p) fails only when the future branches: p on one branch, q on the other.' },
  { id: 'in-dn', sid: 'intuitionistic', p: { fi: '7' }, title: '¬¬(p ∨ ¬p) is provable', note: 'Glivenko: the double negation of every classical tautology is intuitionistically provable. The search finds no countermodel.' },
  { id: 'cn-nand', sid: 'algebras', p: { g_imp: false, g_nand: true }, xp: true, title: 'NAND alone builds everything', note: 'The Sheffer stroke escapes all five of Post’s classes, and all 16 functions light up.' },
  { id: 'cn-mono', sid: 'algebras', p: { g_imp: false, g_and: true, g_or: true, cls: 'M' }, title: '∧ and ∨ stay monotone', note: 'Only p, q, p ∧ q and p ∨ q are definable, all inside the monotone class.' },
  { id: 'cn-aff', sid: 'algebras', p: { g_imp: false, g_xor: true, g_top: true, cls: 'L' }, title: 'XOR and ⊤ stay affine', note: '⊕ and ⊤ escape T0, M and S but never leave the affine class: eight functions, the linear ones.' },
  { id: 'q-dist', sid: 'quantum', p: { ex: 'dist', A: 'd', B: 'x', C: 'y' }, play: true, speed: 20, xp: true, title: 'Distributivity fails', note: 'A lies in the plane B ∨ C, but meets neither B nor C. The left side is a line; the right side is the zero subspace.' },
  { id: 'q-om', sid: 'quantum', p: { ex: 'om', A: 'e', B: 'xy' }, play: true, speed: 20, title: 'Orthomodularity holds', note: 'The weaker law that replaces distributivity: here B′ is all of ℝ³ and A ∨ (B′ ∧ A⊥) recovers it.' },
);
