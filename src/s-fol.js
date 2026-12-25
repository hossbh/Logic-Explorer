/* =====================================================================
   Family: first-order logic and model theory. Structures and the
   evaluation game; Ehrenfeucht–Fraïssé games; compactness and
   nonstandard models of arithmetic
   ===================================================================== */
const VARC = { x: '#3d7dd8', y: '#e0892b', z: '#8b5fc7', w: '#2ba3a1', u: '#d15b9a', v: '#c9a227' };
const varCol = (v) => VARC[v] || '#5c6bc0';
const FO_PRE = {
  cycle: { name: 'A directed 5-cycle', n: 5, E: (n) => range(n).map((i) => [i, (i + 1) % n]), P: [0, 2], Q: [1] },
  order: { name: 'A strict linear order (E = <)', n: 5, E: (n) => range(n).flatMap((i) => range(n).filter((j) => j > i).map((j) => [i, j])), P: [1, 3], Q: [4] },
  star: { name: 'A star: one hub points to all', n: 6, E: (n) => range(n - 1).map((i) => [0, i + 1]), P: [0], Q: [2, 4] },
  sym: { name: 'An undirected graph (edges both ways)', n: 6, E: () => [[0, 1], [1, 0], [1, 2], [2, 1], [2, 0], [0, 2], [3, 4], [4, 3], [4, 5], [5, 4]], P: [0, 3], Q: [5] },
  loops: { name: 'Two elements with loops', n: 4, E: () => [[0, 0], [1, 1], [0, 1], [2, 3]], P: [0, 2], Q: [1, 3] },
};
const FO_F = [
  ['∀x ∃y E(x, y)', 'everyone points somewhere (serial)'],
  ['∃x ∀y ¬E(y, x)', 'some element receives no arrow'],
  ['∀x (P(x) → ∃y (E(x, y) ∧ Q(y)))', 'every P points to a Q'],
  ['∀x ∀y (E(x, y) → E(y, x))', 'E is symmetric'],
  ['∀x ∀y ∀z (E(x, y) ∧ E(y, z) → E(x, z))', 'E is transitive'],
  ['∃x ∃y (x ≠ y ∧ E(x, y) ∧ E(y, x))', 'a two-way pair exists'],
  ['∀x ∃y ∀z (E(x, z) → z = y)', 'nobody points to two different elements'],
  ['∃y (E(x, y) ∧ Q(y))', 'one free variable: which x point to a Q?'],
];
function foStruct(st) {
  const E = new Set(st.E.map((e) => e.join(','))), P = new Set(st.P.map(String)), Q = new Set(st.Q.map(String)); E.arity = 2; P.arity = 1; Q.arity = 1;
  return { n: st.n, pred: { E, P, Q } };
}
function foGame(f, S) {
  const steps = []; let env = {}, ver = 'Eloise', fal = 'Abelard', g = f;
  const val = (h, e) => evalFO(h, S, e);
  for (let guard = 0; guard < 80; guard++) {
    const push = (txt, mover) => steps.push({ f: g, env: Object.assign({}, env), ver, mover, txt });
    switch (g.t) {
      case 'not': push(`¬ : the players swap roles. ${fal} now defends ${showF(g.a)}`, null); [ver, fal] = [fal, ver]; g = g.a; continue;
      case 'imp': push('φ → ψ is played as ¬φ ∨ ψ', null); g = { t: 'or', a: { t: 'not', a: g.a }, b: g.b }; continue;
      case 'iff': push('φ ↔ ψ is played as (φ → ψ) ∧ (ψ → φ)', null); g = { t: 'and', a: { t: 'imp', a: g.a, b: g.b }, b: { t: 'imp', a: g.b, b: g.a } }; continue;
      case 'or': { const pick = val(g.a, env) ? g.a : val(g.b, env) ? g.b : g.a; push(`${ver} picks the disjunct ${showF(pick)}`, ver); g = pick; continue; }
      case 'and': { const pick = !val(g.a, env) ? g.a : !val(g.b, env) ? g.b : g.a; push(`${fal} picks the conjunct ${showF(pick)}`, fal); g = pick; continue; }
      case 'ex': { let d = 0; for (let k = 0; k < S.n; k++) if (val(g.a, Object.assign({}, env, { [g.v]: k }))) { d = k; break; } push(`${ver} chooses ${g.v} = ${d + 1}`, ver); env = Object.assign({}, env, { [g.v]: d }); g = g.a; continue; }
      case 'all': { let d = 0; for (let k = 0; k < S.n; k++) if (!val(g.a, Object.assign({}, env, { [g.v]: k }))) { d = k; break; } push(`${fal} chooses ${g.v} = ${d + 1}`, fal); env = Object.assign({}, env, { [g.v]: d }); g = g.a; continue; }
      default: { const v = val(g, env); push(`${showF(g)} is ${v ? 'true' : 'false'} here, so ${v ? ver : fal} wins`, null); return { steps, winner: v ? ver : fal }; }
    }
  }
  return { steps, winner: '?' };
}
const foFormula = (p) => parseF(p.fi === 'custom' ? p.f : FO_F[+p.fi][0], { fo: true });
scene({
  ax3: null,
  id: 'structures', fam: 'fol', name: 'Structures and the evaluation game', title: 'Truth in a structure, as a game',
  blurb: 'A first-order sentence talks about a <b>structure</b>: a domain of elements with relations on it. Here the domain is a few dots, E is an arrow relation and P and Q are colours. Tarski (1933) defined truth clause by clause; Hintikka (1968) turned it into a <b>game</b>: Eloise defends the sentence, Abelard attacks it, ∃ and ∨ are her moves, ∀ and ∧ are his, and ¬ makes them swap roles. The sentence is true exactly when Eloise has a winning strategy.',
  params: [
    { k: 'pre', l: 'Start from', t: 'sel', o: Object.entries(FO_PRE).map(([k, s]) => [k, s.name]), def: 'cycle' },
    { k: 'fi', l: 'Sentence', t: 'sel', o: FO_F.map(([f, d], i) => [String(i), `${f}  (${d})`]).concat([['custom', 'Your own formula']]), def: '2', live: true, rebuild: true },
    { k: 'f', l: 'Your formula (E(x, y), P(x), Q(x), =, ∀, ∃)', t: 'text', def: '∀x (Q(x) → ∃y E(y, x))', vis: (p) => p.fi === 'custom', live: true, check: (s) => { const f = parseF(s, { fo: true }); if (freeVars(f).size > 1) throw new LogicError('Use at most one free variable'); } },
  ],
  anim: 'step', rate: 1.1,
  howto: 'Click a dot to change its colour (none → P → Q → both). Edit the arrows in the matrix on the right, or add and remove elements. <b>Play</b> or <b>Step</b> runs the evaluation game with both players playing perfectly: the coloured pins show which element each variable has been given.',
  hint: 'Click a dot to recolour it · edit arrows in the matrix · Play runs the game',
  init(p, prev) { const P = FO_PRE[p.pre]; const keep = prev && prev.pre === p.pre; return { pre: p.pre, n: keep ? prev.n : P.n, E: keep ? prev.E : P.E(P.n), P: keep ? prev.P : P.P.slice(), Q: keep ? prev.Q : P.Q.slice(), g: 0 }; },
  keep: ['n', 'E', 'P', 'Q', 'pre'],
  step(st, p) { const f = foFormula(p); if (freeVars(f).size) return false; const G = foGame(f, foStruct(st)); if (st.g >= G.steps.length - 1) { st.g = 0; return true; } st.g++; return st.g < G.steps.length - 1; },
  update(st) { st.g = 0; },
  pick(st, p, id) { if (typeof id !== 'number') return false; const inP = st.P.includes(id), inQ = st.Q.includes(id), s = (inP ? 1 : 0) + (inQ ? 2 : 0), t = (s + 1) % 4; st.P = st.P.filter((x) => x !== id); st.Q = st.Q.filter((x) => x !== id); if (t & 1) st.P.push(id); if (t & 2) st.Q.push(id); st.g = 0; CUR.htmlLast = null; },
  hover3(st, p, id) { if (typeof id !== 'number') return ''; const out = st.E.filter((e) => e[0] === id).map((e) => e[1] + 1), inn = st.E.filter((e) => e[1] === id).map((e) => e[0] + 1); return `element ${id + 1}${st.P.includes(id) ? ' · P' : ''}${st.Q.includes(id) ? ' · Q' : ''} · arrows to ${out.join(', ') || 'none'} · from ${inn.join(', ') || 'none'}`; },
  status: (st, p) => { const f = foFormula(p), S = foStruct(st); if (freeVars(f).size) return 'a formula with a free variable defines a set'; return evalFO(f, S) ? 'the sentence is true' : 'the sentence is false'; },
  statement: (p, st) => { const f = foFormula(p); if (!st) return esc(showF(f)); const S = foStruct(st), fv = [...freeVars(f)]; if (fv.length) { const set = range(S.n).filter((d) => evalFO(f, S, { [fv[0]]: d })); return `${esc(showF(f))} &nbsp;<span class="k">defines</span> {${set.map((d) => d + 1).join(', ')}}`; } return `${esc(showF(f))} &nbsp;<span class="k">quantifier rank</span> ${qRank(f)} &nbsp;<span class="k">value</span> ${evalFO(f, S) ? 'true' : 'false'}`; },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'The structure: elements, arrows E, colours P and Q', html: 'The game and the relation table' },
    html: {
      render(st, p) {
        const f = foFormula(p), S = foStruct(st), fv = [...freeVars(f)], n = st.n, Es = new Set(st.E.map((e) => e.join(',')));
        let h = `<p class="fbig">${esc(showF(f))}</p>`;
        if (fv.length) { const set = range(n).filter((d) => evalFO(f, S, { [fv[0]]: d })); h += `<p>The formula has the free variable <b>${fv[0]}</b>, so it is not true or false: it <b>defines the set</b> {${set.map((d) => d + 1).join(', ') || ' '}} (glowing green).</p>`; }
        else { const G = foGame(f, S); h += `<p>${evalFO(f, S) ? '<b class="yes-t">True</b>: Eloise has a winning strategy.' : '<b class="no-t">False</b>: Abelard has a winning strategy.'}</p><ol class="mlist" style="list-style:none">${G.steps.map((s, i) => `<li class="${i === st.g ? 'on' : ''}" data-g="${i}" style="grid-template-columns:34px minmax(0,1fr)"><b>${i + 1}</b><span>${s.mover ? `<i style="background:${s.mover === 'Eloise' ? COL.t : COL.f}"></i>` : ''}${esc(s.txt)}</span></li>`).join('')}</ol>`; }
        h += `<h4 class="sec">Arrows E (row → column; click to toggle)</h4><table class="tt"><tr><th></th>${range(n).map((j) => `<th>${j + 1}</th>`).join('')}</tr>${range(n).map((i) => `<tr><th>${i + 1}</th>${range(n).map((j) => `<td class="${Es.has(i + ',' + j) ? 'T' : ''}" data-e="${i},${j}" style="cursor:pointer">${Es.has(i + ',' + j) ? '1' : '·'}</td>`).join('')}</tr>`).join('')}
          <tr><th>P</th>${range(n).map((j) => `<td class="${st.P.includes(j) ? 'T' : ''}" data-c="P,${j}" style="cursor:pointer">${st.P.includes(j) ? '1' : '·'}</td>`).join('')}</tr><tr><th>Q</th>${range(n).map((j) => `<td class="${st.Q.includes(j) ? 'U' : ''}" data-c="Q,${j}" style="cursor:pointer">${st.Q.includes(j) ? '1' : '·'}</td>`).join('')}</tr></table>
          <div class="row" style="margin-top:6px"><button class="btn sm" data-n="1"${n >= 8 ? ' disabled' : ''}>Add an element</button><button class="btn sm" data-n="-1"${n <= 1 ? ' disabled' : ''}>Remove the last</button></div>`;
        return h;
      },
      click(st, p, el) {
        const e = el.closest('[data-e]'), c = el.closest('[data-c]'), b = el.closest('[data-n]'), g = el.closest('[data-g]');
        if (g) { st.g = +g.dataset.g; return true; }
        if (e) { const [i, j] = e.dataset.e.split(',').map(Number), k = st.E.findIndex((x) => x[0] === i && x[1] === j); if (k >= 0) st.E.splice(k, 1); else st.E.push([i, j]); }
        else if (c) { const [L, j] = c.dataset.c.split(','), arr = st[L], k = arr.indexOf(+j); if (k >= 0) arr.splice(k, 1); else arr.push(+j); }
        else if (b) { const d = +b.dataset.n; if (d > 0 && st.n < 8) st.n++; else if (d < 0 && st.n > 1) { st.n--; st.E = st.E.filter((x) => x[0] < st.n && x[1] < st.n); st.P = st.P.filter((x) => x < st.n); st.Q = st.Q.filter((x) => x < st.n); } }
        else return false;
        st.g = 0; return true;
      },
    } }),
  cam: () => ({ th: -1.3, ph: 0.75, r: 7.2, tz: 0 }),
  d3(V, st, p, T) {
    const f = foFormula(p), S = foStruct(st), n = st.n, dark = isDark(), pos = layoutCircle(n, n <= 2 ? 1 : 1.9, 0), fv = [...freeVars(f)];
    V.clear(V.stat); V.key = null; V.clear(V.dyn); const g = V.dyn;
    const G = fv.length ? null : foGame(f, S), step = G ? G.steps[Math.min(st.g, G.steps.length - 1)] : null, last = G && st.g >= G.steps.length - 1;
    V.disc(g, [0, 0, -0.32], 2.75, dark ? 0x2c3646 : 0xe9efe4, { opacity: 0.55 });
    const atom = last ? step.f : null, hiE = atom && atom.t === 'pred' && atom.n === 'E' ? atom.args.map((a) => step.env[a.n]) : null;
    for (const [i, j] of st.E) {
      const on = hiE && hiE[0] === i && hiE[1] === j;
      if (i === j) V.loop(g, pos[i], 0.17, on ? COL.t : ink2Hex(), { dir: unit([pos[i][0], pos[i][1], 0.6]), r: on ? 0.022 : 0.012, R: 0.2 });
      else V.arc(g, pos[i], pos[j], on ? COL.t : ink2Hex(), { lift: 0.32, trim: 0.22, r: on ? 0.024 : 0.013 });
    }
    if (hiE && !st.E.some((e) => e[0] === hiE[0] && e[1] === hiE[1]) && hiE[0] !== hiE[1]) V.curve(g, [pos[hiE[0]], pos[hiE[1]]], COL.f, { dash: 0.08 });
    const defd = fv.length ? new Set(range(n).filter((d) => evalFO(f, S, { [fv[0]]: d }))) : null;
    for (let i = 0; i < n; i++) {
      const q = pos[i], inP = st.P.includes(i), inQ = st.Q.includes(i);
      V.node(g, q, 0.17, inP ? COL.blue : dark ? 0x9aa5b5 : 0x9aa49c, { pick: i, glow: defd && defd.has(i), glowR: 3 });
      if (defd && defd.has(i)) V.glow(g, q, 0.55, COL.t, { opacity: 0.9 });
      if (inQ) V.torus(g, q, 0.27, 0.035, COL.orange, { normal: [0, 0, 1] });
      V.card(g, [String(i + 1)], vadd(q, vscale(unit([q[0], q[1], 0]), 0.42)), { size: 0.75, box: false, color: inkC(), font: V3F.ui(44, 700) });
    }
    if (step) {
      const at = {}; Object.entries(step.env).forEach(([v, d]) => (at[d] = at[d] || []).push(v));
      Object.entries(at).forEach(([d, vs]) => vs.forEach((v, k) => { const q = vadd(pos[+d], [0, 0, 0.42 + k * 0.3]); V.curve(g, [pos[+d], q], varCol(v), { r: 0.012 }); V.card(g, [v], q, { size: 0.8, math: true, color: '#ffffff', bg: varCol(v), border: varCol(v) }); }));
      V.card(g, [step.txt], [0, 0, 1.9], { size: 0.62, color: last ? (G.winner === 'Eloise' ? COL.t : COL.f) : inkC(), border: last ? (G.winner === 'Eloise' ? COL.t : COL.f) : ink3() });
    }
  },
  legend: () => `<span><i class="lg-dot" style="background:${COL.blue}"></i>in P</span><span><i class="lg-sw" style="border-color:${COL.orange};border-width:3px"></i>ring: in Q</span><span>arrow i → j: E(i, j)</span><span>pins: the values the players gave to the variables</span><span><i class="lg-dot" style="background:${COL.t}"></i>Eloise (∃, ∨)</span><span><i class="lg-dot" style="background:${COL.f}"></i>Abelard (∀, ∧)</span>`,
  tiles(st, p) {
    const f = foFormula(p), S = foStruct(st), fv = [...freeVars(f)], G = fv.length ? null : foGame(f, S);
    return [{ l: 'Domain', v: String(st.n), s: `${st.E.length} arrows, |P| = ${st.P.length}, |Q| = ${st.Q.length}` }, { l: fv.length ? 'Defined set' : 'Value', v: fv.length ? `{${range(st.n).filter((d) => evalFO(f, S, { [fv[0]]: d })).map((d) => d + 1).join(', ')}}` : pill(evalFO(f, S)), s: fv.length ? `the ${fv[0]} that satisfy it` : 'by Tarski’s definition' }, { l: 'Quantifier rank', v: String(qRank(f)), s: 'deepest nesting of ∀ and ∃' }, { l: 'Game', v: G ? `${G.steps.length} moves` : '–', s: G ? `${G.winner} wins` : 'needs a sentence' }];
  },
  notes: () => '<p>Tarski’s definition is recursive: ∃x φ is true when φ is true for some value of x, and so on down to the atomic facts. Evaluating a sentence with k nested quantifiers on n elements may take n<sup>k</sup> checks: model checking first-order logic on finite structures is PSPACE-complete in general, but each fixed sentence runs in polynomial time.</p><p>Game semantics extends to logics where Tarski’s recursion does not: independence-friendly logic, where a player must choose without seeing some earlier moves.</p>',
  theory(st, p) {
    const S = foStruct(st), chk = (s) => evalFO(parseF(s, { fo: true }), S), f = foFormula(p);
    return { def: 'A structure 𝔄 = (A, E<sup>𝔄</sup>, P<sup>𝔄</sup>, Q<sup>𝔄</sup>) interprets each relation symbol. Tarski: 𝔄 ⊨ E(a, b) iff (a, b) ∈ E<sup>𝔄</sup>; 𝔄 ⊨ ¬φ iff not 𝔄 ⊨ φ; 𝔄 ⊨ φ ∧ ψ iff both; 𝔄 ⊨ ∃x φ iff 𝔄 ⊨ φ[a/x] for some a ∈ A. Hintikka: 𝔄 ⊨ φ iff Eloise has a winning strategy in the evaluation game G(𝔄, φ).',
      axTitle: 'Properties of your relation E, each a first-order sentence',
      ax: [['Reflexive', '∀x E(x, x)', 'every element has a loop', chk('∀x E(x, x)')], ['Irreflexive', '∀x ¬E(x, x)', 'no loops', chk('∀x ¬E(x, x)')], ['Symmetric', '∀x ∀y (E(x, y) → E(y, x))', 'arrows come in pairs', chk('∀x ∀y (E(x, y) → E(y, x))')], ['Transitive', '∀x ∀y ∀z (E(x, y) ∧ E(y, z) → E(x, z))', 'shortcuts exist', chk('∀x ∀y ∀z (E(x, y) ∧ E(y, z) → E(x, z))')], ['Serial', '∀x ∃y E(x, y)', 'nobody is stuck', chk('∀x ∃y E(x, y)')], ['Functional', '∀x ∀y ∀z (E(x, y) ∧ E(x, z) → y = z)', 'at most one arrow out', chk('∀x ∀y ∀z (E(x, y) ∧ E(x, z) → y = z)')], ['Connected', '∀x ∀y (x = y ∨ E(x, y) ∨ E(y, x))', 'any two are linked', chk('∀x ∀y (x = y ∨ E(x, y) ∨ E(y, x))')]],
      der: [{ h: 'The game and Tarski agree', li: ['If φ is true, Eloise keeps the current formula true at every one of her moves (she picks a true disjunct or a witness), and Abelard cannot make it false (all conjuncts and instances are true).', 'At the end the atomic formula is true, so she wins. Symmetrically, Abelard wins when φ is false.', `Here: ${freeVars(f).size ? 'the formula has a free variable, so there is no single game.' : `${evalFO(f, S) ? 'true, and Eloise wins' : 'false, and Abelard wins'} in ${foGame(f, S).steps.length} moves.`}`] }],
      ex: [['∀x ∃y E(x, y) is true on the cycle (each points to the next)', '∃x ∀y ¬E(y, x) is true on the star (the hub)'], ['Connectivity of a graph is not first-order (Ehrenfeucht–Fraïssé games prove it)', '“The domain is finite” is not first-order (compactness)']] };
  },
});

/* ---------- Ehrenfeucht–Fraïssé games on finite linear orders ---------- */
const efEqv = (x, y, r) => x === y || (x >= 2 ** r - 1 && y >= 2 ** r - 1);
function efGaps(pairs, m, n) {
  const P = pairs.map(([a, b]) => [a, b]).sort((u, v) => u[0] - v[0] || u[1] - v[1]); const ga = [], gb = []; let pa = -1, pb = -1;
  for (const [a, b] of P) { if (a === pa && b === pb) continue; ga.push(a - pa - 1); gb.push(b - pb - 1); pa = a; pb = b; }
  ga.push(m - 1 - pa); gb.push(n - 1 - pb); return [ga, gb];
}
function efIso(pairs) { for (const [a, b] of pairs) for (const [c, d] of pairs) { if ((a < c) !== (b < d) || (a === c) !== (b === d)) return false; } return true; }
function efWins(pairs, m, n, r) { if (!efIso(pairs)) return false; const [ga, gb] = efGaps(pairs, m, n); return ga.every((x, i) => efEqv(x, gb[i], r)); }
function efDup(pairs, m, n, r, side, e) {
  /* Duplicator's answer to Spoiler playing element e in structure side ('A' or 'B'); r = rounds left after this one */
  const N = side === 'A' ? n : m, opts = range(N).map((x) => (side === 'A' ? [e, x] : [x, e]));
  const good = opts.filter((pr) => efWins([...pairs, pr], m, n, r)); if (good.length) { const mirror = (pr) => Math.abs((side === 'A' ? pr[1] : pr[0]) - e * (N - 1) / Math.max(1, (side === 'A' ? m : n) - 1)); return good.sort((a, b) => mirror(a) - mirror(b))[0]; }
  const iso = opts.filter((pr) => efIso([...pairs, pr])); return (iso.length ? iso : opts)[0];
}
function efSpoil(pairs, m, n, r) {
  /* a winning move for Spoiler with r rounds left (including this one), or a hard move if none */
  for (const side of ['A', 'B']) for (let e = 0; e < (side === 'A' ? m : n); e++) {
    const N = side === 'A' ? n : m; let all = true;
    for (let x = 0; x < N && all; x++) if (efWins([...pairs, side === 'A' ? [e, x] : [x, e]], m, n, r - 1)) all = false;
    if (all) return { side, e, win: true };
  }
  const [ga] = efGaps(pairs, m, n), big = ga.indexOf(Math.max(...ga)), sorted = pairs.map((x) => x[0]).sort((a, b) => a - b), lo = big === 0 ? -1 : sorted[big - 1];
  return { side: 'A', e: Math.min(m - 1, lo + 1 + Math.floor(ga[big] / 2)), win: false };
}
const EF_PC = ['#3d7dd8', '#e0892b', '#8b5fc7', '#2ba3a1', '#d15b9a', '#c9a227'];
scene({
  ax3: null,
  id: 'ef', fam: 'fol', name: 'Ehrenfeucht–Fraïssé games: what first-order logic cannot see', title: 'Spoiler against Duplicator',
  blurb: 'Two structures agree on every sentence of quantifier rank k exactly when <b>Duplicator</b> survives k rounds of this game (Fraïssé 1954, Ehrenfeucht 1961). Each round Spoiler pebbles an element in either structure and Duplicator answers in the other; Duplicator must keep the pebbles in the same order. On linear orders she survives k rounds iff the sizes are equal or both at least 2<sup>k</sup> − 1. So no sentence can say “the number of elements is even”.',
  params: [
    { k: 'm', l: 'Size of order A', t: 'int', min: 1, max: 16, def: 7 },
    { k: 'n', l: 'Size of order B', t: 'int', min: 1, max: 16, def: 8 },
    { k: 'k', l: 'Rounds', t: 'int', min: 1, max: 5, def: 3 },
    { k: 'mode', l: 'Spoiler is played by', t: 'sel', o: [['auto', 'the computer (Play or Step)'], ['you', 'you: click a bead in either row']], def: 'auto', g: 'obj' },
  ],
  anim: 'step', rate: 0.8,
  howto: 'Each <b>Step</b> plays one round: Spoiler pebbles a bead, Duplicator answers in the other row with the same colour. Shaded gaps between pebbles are green while Duplicator can still match them with the rounds left, red when she cannot. Choose “you” to play Spoiler yourself and try to beat a perfect Duplicator.',
  hint: 'Step plays a round · green gaps can still be matched, red ones cannot',
  init(p) { return { pairs: [], log: [], over: false }; },
  step(st, p) {
    if (st.over || st.pairs.length >= p.k) { st.over = true; return false; }
    const r = p.k - st.pairs.length, sp = efSpoil(st.pairs, p.m, p.n, r); efPlay(st, p, sp.side, sp.e, sp.win); return !st.over;
  },
  pick(st, p, id) { if (p.mode !== 'you' || typeof id !== 'string' || st.over) return false; const [side, e] = id.split(':'); efPlay(st, p, side, +e, null); },
  status: (st, p) => (st.over ? (efIso(st.pairs) ? 'Duplicator survived' : 'Spoiler won') : `round ${st.pairs.length + 1} of ${p.k}`),
  statement: (p) => `A = ${p.m}-element order, B = ${p.n}-element order &nbsp;<span class="k">rounds</span> ${p.k} &nbsp;<span class="k">with perfect play</span> ${efWins([], p.m, p.n, p.k) ? 'Duplicator wins: A ≡<sub>' + p.k + '</sub> B' : 'Spoiler wins: some sentence of rank ' + p.k + ' tells them apart'}`,
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'Two linear orders, pebbled round by round', html: 'Moves and the theorem' },
    html: { render(st, p) {
      const pre = efWins([], p.m, p.n, p.k), kmin = p.m === p.n ? '∞ (isomorphic)' : String(Math.floor(Math.log2(Math.min(p.m, p.n) + 1)) + 1);
      return `<p>${pre ? `<b class="yes-t">Duplicator has a winning strategy</b>: no first-order sentence with ${p.k} nested quantifier${p.k === 1 ? '' : 's'} distinguishes the orders.` : `<b class="no-t">Spoiler has a winning strategy</b>: the orders differ in some sentence of quantifier rank ${p.k}.`}</p>
        <p>Smallest number of rounds Spoiler needs: <b>${kmin}</b>. Sizes ${p.m} and ${p.n} ${p.m === p.n ? 'are equal' : `differ, and ${Math.min(p.m, p.n)} &lt; 2<sup>k</sup> − 1 first for k = ${kmin}`}.</p>
        <h4 class="sec">Moves</h4><ol class="mlist" style="list-style:none">${st.log.map((l, i) => `<li style="grid-template-columns:34px minmax(0,1fr)"><b style="color:${EF_PC[i % EF_PC.length]}">${i + 1}</b><span>${esc(l)}</span></li>`).join('') || '<li style="grid-template-columns:1fr"><span class="hint">No moves yet.</span></li>'}</ol>
        ${st.over ? `<p>${efIso(st.pairs) ? '<b class="yes-t">Duplicator survives</b>: the pebbled elements are in the same order in both structures.' : '<b class="no-t">Spoiler wins</b>: the pebbles are not in the same order, so the two structures are told apart.'}</p>` : ''}
        <h4 class="sec">Why it works</h4><p>Spoiler’s winning strategy translates into a sentence: “there are x<sub>1</sub> &lt; x<sub>2</sub> &lt; … with … ”. With k quantifiers one can say “there are at least 2<sup>k</sup> − 1 elements” but not more precisely. Parity, connectivity and finiteness escape first-order logic for the same reason.</p>`;
    } } }),
  cam: (p) => ({ th: -Math.PI / 2, ph: 0.7, r: Math.max(6, Math.max(p.m, p.n) * 0.48 + 3.5), tz: 0 }),
  camKey: (p) => p.m + ',' + p.n,
  d3(V, st, p, T) {
    V.clear(V.stat); V.key = null; V.clear(V.dyn); const g = V.dyn, dark = isDark(), sp = 0.5, X = (i, N) => (i - (N - 1) / 2) * sp, ya = 0.95, yb = -0.95, r = p.k - st.pairs.length;
    const iso = efIso(st.pairs);
    const rowGaps = (vals, N) => { const P = [...new Set(vals)].sort((u, v) => u - v), B = [-1, ...P, N]; return range(B.length - 1).map((i) => [B[i] + 1, B[i + 1] - 1]); };
    const GA = rowGaps(st.pairs.map((x) => x[0]), p.m), GB = rowGaps(st.pairs.map((x) => x[1]), p.n);
    const gapDraw = (G, O, N, y) => G.forEach(([s0, e0], i) => { const gl = e0 - s0 + 1; if (gl <= 0) return; const o = O[i], ol = o ? o[1] - o[0] + 1 : -1, ok = iso && G.length === O.length && efEqv(gl, ol, r), x0 = X(s0, N) - 0.18, x1 = X(e0, N) + 0.18; V.box(g, [(x0 + x1) / 2, y, -0.2], [x1 - x0, 0.4, 0.06], ok ? COL.t : COL.f, { opacity: 0.25 }); V.card(g, [String(gl)], [(x0 + x1) / 2, y + (y > 0 ? 0.42 : -0.42), -0.15], { size: 0.55, box: false, color: ok ? COL.t : COL.f }); });
    gapDraw(GA, GB, p.m, ya); gapDraw(GB, GA, p.n, yb);
    for (const [N, y, L] of [[p.m, ya, 'A'], [p.n, yb, 'B']]) {
      V.curve(g, [[X(0, N) - 0.4, y, 0], [X(N - 1, N) + 0.4, y, 0]], ink3Hex(), { opacity: 0.6 });
      for (let i = 0; i < N; i++) V.node(g, [X(i, N), y, 0], 0.11, dark ? 0xc4ccd8 : 0x445047, { pick: L + ':' + i });
      V.card(g, [L === 'A' ? `A: ${p.m} elements` : `B: ${p.n} elements`], [X(0, N) - 0.9, y, 0], { size: 0.7, box: false, color: ink2() });
    }
    st.pairs.forEach(([a, b], i) => { const c = EF_PC[i % EF_PC.length], qa = [X(a, p.m), ya, 0], qb = [X(b, p.n), yb, 0]; V.torus(g, qa, 0.17 + 0.03 * i, 0.03, c, { normal: [0, 0, 1] }); V.torus(g, qb, 0.17 + 0.03 * i, 0.03, c, { normal: [0, 0, 1] }); V.arc(g, qa, qb, c, { lift: 0.7 + 0.15 * i, head: false, r: 0.014 }); });
    if (st.over) V.card(g, [iso ? 'DUPLICATOR SURVIVES' : 'SPOILER WINS'], [0, 0, 1.4], { size: 0.95, color: iso ? COL.t : COL.f, border: iso ? COL.t : COL.f });
  },
  legend: () => `<span>pebbles: one colour per round, joined by an arc</span><span><i class="lg-dot" style="background:${COL.t}"></i>gap Duplicator can still match</span><span><i class="lg-dot" style="background:${COL.f}"></i>gap Spoiler can exploit</span>`,
  tiles(st, p) { const kmin = p.m === p.n ? '∞' : String(Math.floor(Math.log2(Math.min(p.m, p.n) + 1)) + 1); return [{ l: 'Orders', v: `${p.m} vs ${p.n}`, s: p.m === p.n ? 'isomorphic' : 'different sizes' }, { l: 'Rounds', v: String(p.k), s: `2^k − 1 = ${2 ** p.k - 1}` }, { l: 'Perfect play', v: efWins([], p.m, p.n, p.k) ? 'Duplicator' : 'Spoiler', s: efWins([], p.m, p.n, p.k) ? `A ≡${'₀₁₂₃₄₅'[p.k]} B` : 'distinguishable' }, { l: 'Rounds Spoiler needs', v: kmin, s: 'quantifier rank of the shortest separating sentence' }]; },
  charts(st, p) { return { c1: { title: 'Rounds needed to tell an m-element order from an (m + 1)-element one', series: [{ name: 'rounds', color: COL.purple, data: range(40).map((i) => [i + 1, Math.floor(Math.log2(i + 2)) + 1]), marks: false }, { name: 'your A', color: COL.orange, data: [[p.m, 0], [p.m, 7]], dash: [4, 3] }], xlab: 'm', ylab: 'rounds', y0: 0, y1: 7 } }; },
  notes: () => '<p>The game turns questions about definability into combinatorics. To show a property is <b>not</b> first-order, find, for every k, two structures that differ in the property yet on which Duplicator survives k rounds: orders of sizes 2<sup>k</sup> and 2<sup>k</sup> + 1 for parity, one long cycle and two cycles for connectivity.</p><p>Finite model theory and database theory use these games to prove the limits of query languages such as SQL without recursion.</p>',
  theory(st, p) {
    return { def: 'Two structures are <b>k-equivalent</b>, 𝔄 ≡<sub>k</sub> 𝔅, when they satisfy the same sentences of quantifier rank ≤ k. <b>Theorem</b> (Ehrenfeucht–Fraïssé): 𝔄 ≡<sub>k</sub> 𝔅 iff Duplicator has a winning strategy in the k-round game. For finite linear orders L<sub>m</sub> ≡<sub>k</sub> L<sub>n</sub> iff m = n or m, n ≥ 2<sup>k</sup> − 1.',
      axTitle: 'The criterion checked against brute-force play',
      ax: range(5).map((i) => { const k = i + 1, cr = efEqv(p.m, p.n, k), bf = efBrute(p.m, p.n, k); return [`k = ${k}`, `${p.m} = ${p.n} or both ≥ ${2 ** k - 1}`, `criterion says ${cr ? 'Duplicator' : 'Spoiler'}; search says ${bf === null ? '(too large to search)' : bf ? 'Duplicator' : 'Spoiler'}`, bf === null ? 'n/a' : cr === bf]; }),
      der: [{ h: 'Spoiler’s strategy, in sentences', li: ['With 1 round Spoiler can only tell an empty order from a non-empty one: ∃x (x = x).', 'With 2 rounds: “there are two elements”, ∃x ∃y x < y, separates sizes 1 and 2 (and 0, 1, 2 from each other).', 'Each extra round lets Spoiler halve a gap: k rounds separate every size below 2<sup>k</sup> − 1 from all others.'] }],
      ex: [['L₇ ≡₃ L₈: no rank-3 sentence tells 7 from 8 elements', 'L₃ ≢₃ L₄: “there are four elements” needs only three nested quantifiers here'], ['Even cardinality is not first-order definable', 'Graph connectivity is not first-order definable']] };
  },
});
function efPlay(st, p, side, e, win) {
  const r = p.k - st.pairs.length, pr = efDup(st.pairs, p.m, p.n, r - 1, side, e); st.pairs.push(pr);
  st.log.push(`Spoiler pebbles element ${e + 1} of ${side}${win ? ' (a winning move)' : ''}; Duplicator answers element ${(side === 'A' ? pr[1] : pr[0]) + 1} of ${side === 'A' ? 'B' : 'A'}`);
  if (!efIso(st.pairs) || st.pairs.length >= p.k) st.over = true;
}
const EF_BF = new Map();
function efBrute(m, n, k) {
  if (Math.pow(m * n, k) > 6e4) return null; const key = m + ',' + n + ',' + k; if (EF_BF.has(key)) return EF_BF.get(key);
  const memo = new Map();
  const win = (pairs, r) => { if (!efIso(pairs)) return false; if (r === 0) return true; const kk = pairs.map((x) => x.join(':')).sort().join('|') + '#' + r; if (memo.has(kk)) return memo.get(kk); let ok = true; for (let e = 0; e < m && ok; e++) ok = range(n).some((x) => win([...pairs, [e, x]], r - 1)); for (let e = 0; e < n && ok; e++) ok = range(m).some((x) => win([...pairs, [x, e]], r - 1)); memo.set(kk, ok); return ok; };
  const v = win([], k); EF_BF.set(key, v); return v;
}

/* ---------- compactness and nonstandard models of arithmetic ---------- */
const NS_TERMS = [['⌊√a⌋', 1 / 8], ['⌊a/2⌋', 1 / 4], ['a', 1 / 2], ['2a', 3 / 4], ['a²', 7 / 8], ['2ᵃ', 15 / 16]];
const nsX = (q) => 1.4 + q * 9;
scene({
  ax3: null,
  id: 'nonstandard', fam: 'fol', name: 'Compactness and nonstandard numbers', title: 'Numbers bigger than every number',
  blurb: 'Add a new constant c to arithmetic with the axioms c > 0, c > 1, c > 2, … Every <b>finite</b> set of these axioms has a model: the ordinary numbers with c large enough. By the <b>compactness theorem</b> (Gödel 1930, Malcev 1936) the whole set has a model, in which c is larger than every standard number. Every countable such model looks the same as an order: ℕ followed by copies of ℤ arranged densely like the rationals (ω + ℤ·ℚ).',
  params: [
    { k: 'view', l: 'Picture', t: 'sel', o: [['compact', 'Compactness: c climbs past every finite stage'], ['order', 'The order type ω + ℤ·ℚ and where a, 2a, a² live']], def: 'compact' },
    { k: 'depth', l: 'Levels of ℤ-blocks drawn', t: 'int', min: 1, max: 5, def: 4, g: 'disp', live: true },
  ],
  anim: 'step', rate: 2,
  howto: '<b>Play</b> adds the axioms c > 0, c > 1, … one at a time: each finite stage is satisfied by an ordinary number (the gold bead). After the last stage c leaps into the nonstandard part. In the order view, click a ℤ-block to read it; between any two blocks there is another one.',
  hint: 'Play adds axioms c > k · between any two ℤ-blocks lies another',
  init(p) { return { k: 0, lim: false }; },
  step(st) { if (st.lim) { st.k = 0; st.lim = false; return true; } if (st.k < 24) { st.k++; return true; } st.lim = true; return false; },
  status: (st) => (st.lim ? 'all axioms at once: c is nonstandard' : `axioms c > 0, …, c > ${st.k}`),
  statement: (p, st) => (p.view === 'compact' ? `T<sub>k</sub> = PA ∪ {c > 0, …, c > k} &nbsp;<span class="k">k</span> ${st ? (st.lim ? '∞' : st.k) : 0} &nbsp;<span class="k">model</span> ${st && st.lim ? 'nonstandard: c > n for every standard n' : `ℕ with c = ${st ? st.k + 1 : 1}`}` : 'ω + ℤ·ℚ: the standard numbers, then a dense line of ℤ-blocks'),
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'ℕ on the left, then ℤ-blocks: between any two, another', html: 'Why such numbers must exist' },
    html: { render(st, p) {
      const big = 1e6, chk = [['⌊√a⌋ < ⌊a/2⌋', Math.floor(Math.sqrt(big)) < Math.floor(big / 2)], ['⌊a/2⌋ + n < a for every standard n', true], ['a + n < 2a for every standard n', true], ['2a < a²', 2 * big < big * big], ['a² < 2ᵃ', true]];
      return p.view === 'compact' ? `<h4>The axioms so far</h4><div class="cells">${range(Math.min(st.k, 24) + 1).map((i) => `<button class="on" style="cursor:default">c &gt; ${i}</button>`).join('')}${st.lim ? '<button class="on" style="cursor:default">…all n</button>' : ''}</div>
        <p style="margin-top:8px">${st.lim ? '<b>All axioms together.</b> No ordinary number satisfies them all, yet every finite subset is satisfied. Compactness gives a model: a structure that obeys every first-order truth of arithmetic and still contains c.' : `<b>Stage ${st.k}.</b> The ordinary numbers satisfy these ${st.k + 1} axioms with c = ${st.k + 1}.`}</p>
        <h4 class="sec">Consequences</h4><ul><li>c − 1, c − 2, … are also nonstandard: the block of c is a copy of ℤ.</li><li>c/2 (rounded) and 2c are nonstandard but in other blocks: between ℕ and any block there are infinitely many blocks.</li><li>“Being standard” cannot be defined by a formula: otherwise induction would make every number standard (overspill).</li><li>First-order Peano arithmetic cannot pin down ℕ up to isomorphism; second-order arithmetic can (Dedekind).</li></ul>`
        : `<p>Fix a nonstandard element a. Each of these inequalities holds for every large ordinary number, so it is a theorem of arithmetic, so it holds for a too:</p><table class="st"><tr><th>fact about a</th><th>checked with a = 10⁶</th></tr>${chk.map(([s, ok]) => `<tr><td class="m">${s}</td><td>${pill(ok)}</td></tr>`).join('')}</table><p>So ⌊√a⌋, ⌊a/2⌋, a, 2a, a² and 2ᵃ lie in six different ℤ-blocks, in that order. The picture shows the order only, not distances: the blocks form a dense order without endpoints, like ℚ.</p>`;
    } } }),
  cam: (p) => ({ th: -Math.PI / 2, ph: 0.55, r: 9.5, tx: 2.2, tz: 0 }),
  pick(st, p, id) { return false; },
  hover3(st, p, id) { if (typeof id !== 'string') return ''; if (id.startsWith('n:')) return `the standard number ${id.slice(2)}`; const q = +id.slice(2); return `a ℤ-block at position ${fmtN(q, 4)} in the dense line of blocks: its elements are b, b ± 1, b ± 2, … for some nonstandard b`; },
  d3(V, st, p, T) {
    V.clear(V.stat); V.key = null; V.clear(V.dyn); const g = V.dyn, dark = isDark(), beadC = dark ? 0xc4ccd8 : 0x445047;
    for (let i = 0; i < 25; i++) { const x = -6 + i * 0.27; V.node(g, [x, 0, 0], 0.07 * (1 - i / 60), beadC, { pick: 'n:' + i }); if (i % 5 === 0) V.card(g, [String(i)], [x, -0.3, 0], { size: 0.55, box: false, color: ink2() }); }
    V.card(g, ['ℕ (standard numbers)'], [-3.8, 0.55, 0], { size: 0.7, box: false, color: inkC() });
    V.card(g, ['⋯'], [0.85, 0, 0], { size: 1.2, box: false, color: ink3() });
    const blocks = []; for (let L = 0; L < p.depth; L++) { const d = 2 ** (L + 1); for (let j = 1; j < d; j += 2) blocks.push([j / d, L]); }
    for (const [q, L] of blocks) {
      const x = nsX(q), s = 0.85 ** L, y = 0, z = -L * 0.32, w = 0.11 * s;
      for (let k = -4; k <= 4; k++) V.ball(g, [x + k * w, y, z], 0.035 * s, beadC, { opacity: 1 - Math.abs(k) / 5.5 });
      V.curve(g, [[x - 5.5 * w, y, z], [x + 5.5 * w, y, z]], ink3Hex(), { opacity: 0.35 });
      const hit = V.box(g, [x, y, z], [10 * w, 0.18, 0.18], 0xffffff, { opacity: 0.0 }); hit.userData.pick = 'q:' + q;
    }
    V.card(g, ['nonstandard ℤ-blocks, densely ordered'], [nsX(0.5), 0.6, 0], { size: 0.7, box: false, color: inkC() });
    if (p.view === 'compact') {
      const gold = dark ? '#ffcf5c' : '#c48400', q = st.lim ? [nsX(0.5), 0, 0] : [-6 + (st.k + 1) * 0.27, 0, 0];
      V.node(g, q, 0.1, gold, { glow: true, glowR: 4 }); V.card(g, [st.lim ? 'c: nonstandard' : `c = ${st.k + 1}`], vadd(q, [0, 0, 0.45]), { size: 0.85, color: gold, border: gold });
      if (!st.lim) for (let i = 0; i <= st.k; i++) V.ball(g, [-6 + i * 0.27, 0, 0.16], 0.03, COL.t);
    } else {
      NS_TERMS.forEach(([t, q], i) => { const x = nsX(q), z = -0.0, col = DCOL[i % DCOL.length]; V.glow(g, [x, 0, z], 0.4, col, { opacity: 0.8 }); V.card(g, [t], [x, 0, 0.55 + (i % 2) * 0.3], { size: 0.85, math: true, color: col, border: col }); if (t !== 'a') V.arc(g, [nsX(0.5), 0, 0.12], [x, 0, 0.12], col, { lift: 0.5 + Math.abs(q - 0.5) * 1.2, r: 0.01, trim: 0.15 }); });
      V.card(g, ['a − 1, a, a + 1: the same block'], [nsX(0.5), -0.6, -0.1], { size: 0.6, box: false, color: ink2() });
    }
  },
  legend: (st, p) => (p.view === 'compact' ? '<span>gold: the value of c that satisfies the axioms so far</span><span>green dots: numbers that c must exceed</span>' : '<span>each short string of beads is a copy of ℤ (infinite both ways)</span><span>arcs: where the terms in a land</span>'),
  tiles(st, p) { const nb = 2 ** p.depth - 1; return [{ l: 'Axioms added', v: st.lim ? '∞' : String(st.k + 1), s: 'c > 0, c > 1, …' }, { l: 'Value of c', v: st.lim ? 'nonstandard' : String(st.k + 1), s: st.lim ? 'exceeds every standard n' : 'an ordinary number works' }, { l: 'ℤ-blocks drawn', v: String(nb), s: 'there are infinitely many, densely ordered' }, { l: 'Order type', v: 'ω + ℤ·ℚ', s: 'every countable nonstandard model of PA' }]; },
  notes: () => '<p>Skolem built the first nonstandard model of arithmetic in 1934; Abraham Robinson used the same idea in 1961 to give infinitesimals a rigorous meaning (nonstandard analysis): the reciprocal of a nonstandard integer is a positive number smaller than every 1/n.</p><p>Tennenbaum (1959): in no nonstandard model can addition or multiplication be computed by an algorithm, so the picture can show the order but never the arithmetic exactly.</p>',
  theory(st, p) {
    return { def: '<b>Compactness theorem</b>: a set of first-order sentences has a model if every finite subset does. <b>Löwenheim–Skolem</b>: a theory with an infinite model has models of every infinite size. Together: first-order axioms cannot characterise ℕ (or any infinite structure) up to isomorphism.',
      axTitle: 'Each finite stage has a model: ℕ with c = k + 1',
      ax: range(Math.min(st.lim ? 24 : st.k, 24) + 1).slice(-8).map((i) => [`c > ${i}`, `holds when c = ${(st.lim ? 24 : st.k) + 1}`, `${(st.lim ? 24 : st.k) + 1} > ${i}`, (st.lim ? 24 : st.k) + 1 > i]),
      der: [{ h: 'Why the blocks are densely ordered', li: ['Take nonstandard a < b in different blocks, so b − a is nonstandard.', 'Then c = a + ⌊(b − a)/2⌋ is nonstandard distance from both: a new block in between.', 'Likewise ⌊a/2⌋ lies in a block before a and 2a in a block after it: no first or last block.', 'A countable dense order without endpoints is a copy of ℚ (Cantor): hence ω + ℤ·ℚ.'] }],
      ex: [['A model of PA with an element larger than all numerals', 'Infinitesimals 1/c in nonstandard analysis'], ['“x is standard” is not definable by a formula', 'No nonstandard model has computable + and × (Tennenbaum)']] };
  },
});
addCases(
  { id: 'fo-game', sid: 'structures', p: { pre: 'cycle', fi: '2' }, play: true, speed: 25, xp: true, title: 'The evaluation game on a cycle', note: 'Every P points to a Q? Abelard picks the P he thinks will fail; Eloise must answer with an arrow to a Q. Recolour the dots to change who wins.' },
  { id: 'fo-trans', sid: 'structures', p: { pre: 'order', fi: '4' }, play: true, speed: 25, title: 'A linear order is transitive', note: 'Abelard looks for x → y → z without x → z, and cannot find one: Eloise wins. Delete one arrow in the matrix and replay.' },
  { id: 'fo-def', sid: 'structures', p: { pre: 'star', fi: '7' }, xp: true, title: 'A formula with a free variable defines a set', note: '∃y (E(x, y) ∧ Q(y)) is neither true nor false: it picks out the elements with an arrow to a Q, glowing green.' },
  { id: 'ef-78', sid: 'ef', p: { m: 7, n: 8, k: 3 }, play: true, speed: 20, xp: true, title: '7 and 8 look alike in three rounds', note: 'With three rounds Duplicator survives on orders of 7 and 8 elements: no sentence of quantifier rank 3 can count that far.' },
  { id: 'ef-34', sid: 'ef', p: { m: 3, n: 4, k: 3 }, play: true, speed: 20, xp: true, title: 'Spoiler separates 3 from 4', note: 'Three elements against four: Spoiler’s three pebbles expose the difference, and a red gap appears.' },
  { id: 'ef-you', sid: 'ef', p: { m: 6, n: 9, k: 3, mode: 'you' }, title: 'You are Spoiler', note: 'Click beads in either row. Sizes 6 and 9 differ, and 6 < 2³ − 1, so a perfect Spoiler wins in three rounds. Can you find the moves?' },
  { id: 'ns-compact', sid: 'nonstandard', p: { view: 'compact' }, play: true, speed: 45, xp: true, title: 'Compactness builds an infinite number', note: 'Each finite batch of axioms c > k is satisfied by an ordinary number. All of them together force c beyond every standard number.' },
  { id: 'ns-order', sid: 'nonstandard', p: { view: 'order' }, title: 'Where a, 2a and a² live', note: 'For nonstandard a, the numbers √a, a/2, a, 2a, a² and 2ᵃ lie in six different copies of ℤ, in that order.' },
);
