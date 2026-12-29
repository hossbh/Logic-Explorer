/* =====================================================================
   Family: propositional logic. Truth tables on the Boolean cube and the
   Karnaugh torus; formulas as trees, Frege's and Peirce's notations;
   logic circuits; SAT solving with DPLL
   ===================================================================== */
/* ---------- Boolean functions ---------- */
const bitOf = (r, i, n) => (r >> (n - 1 - i)) & 1;
const rowVal = (r, at) => Object.fromEntries(at.map((a, i) => [a, !!bitOf(r, i, at.length)]));
const rowStr = (r, n) => range(n).map((i) => bitOf(r, i, n)).join('');
const heightF = (f) => { const k = kidsF(f); return k.length ? 1 + Math.max(...k.map(heightF)) : 0; };
function bfOf(f) { const at = atomList(f); if (at.length > 6) throw new LogicError(`${at.length} atoms: this topic draws up to 6`); return { at, n: at.length, N: 1 << at.length, tt: ttable(f, at).map((b) => (b ? 1 : 0)) }; }
function anfOf(tt, n) { const a = tt.slice(); for (let i = 0; i < n; i++) for (let r = 0; r < a.length; r++) if (r & (1 << i)) a[r] ^= a[r ^ (1 << i)]; return a; }
function anfStr(a, at) { const n = at.length, t = []; for (let r = 0; r < a.length; r++) if (a[r]) t.push(r === 0 ? '1' : at.filter((_, i) => bitOf(r, i, n)).join('')); return t.length ? t.join(' ⊕ ') : '0'; }
function postClasses(tt, n) {
  const N = 1 << n, a = anfOf(tt, n);
  let sd = true, mono = true; for (let r = 0; r < N; r++) { if (tt[r] === tt[(N - 1) ^ r]) sd = false; for (let i = 0; i < n; i++) { const b = 1 << i; if (!(r & b) && tt[r] > tt[r | b]) mono = false; } }
  return { T0: tt[0] === 0, T1: tt[N - 1] === 1, S: sd, M: mono, L: a.every((x, r) => !x || popc(r) <= 1), anf: a };
}
function qmPrimes(tt, n) {
  const N = 1 << n, full = N - 1; let cur = new Map(); const primes = [];
  for (let r = 0; r < N; r++) if (tt[r]) cur.set(full + ':' + r, { mask: full, val: r });
  while (cur.size) {
    const next = new Map(), used = new Set(), arr = [...cur.values()];
    for (let i = 0; i < arr.length; i++) for (let j = i + 1; j < arr.length; j++) {
      const a = arr[i], b = arr[j]; if (a.mask !== b.mask) continue; const d = a.val ^ b.val; if (d & (d - 1)) continue;
      const m = a.mask & ~d; next.set(m + ':' + (a.val & m), { mask: m, val: a.val & m }); used.add(i); used.add(j);
    }
    arr.forEach((x, i) => { if (!used.has(i)) primes.push(x); }); cur = next;
  }
  return primes;
}
function qmCover(primes, tt, n) {
  const mins = range(1 << n).filter((r) => tt[r]); if (!mins.length) return [];
  const cov = primes.map((p) => mins.filter((m) => (m & p.mask) === p.val)); let best = null, calls = 0;
  const go = (chosen, covered) => {
    if (++calls > 30000 || (best && chosen.length >= best.length)) return;
    const u = mins.find((m) => !covered.has(m)); if (u === undefined) { best = chosen.slice(); return; }
    const opts = primes.map((_, i) => i).filter((i) => (u & primes[i].mask) === primes[i].val).sort((a, b) => cov[b].length - cov[a].length || popc(primes[a].mask) - popc(primes[b].mask));
    for (const i of opts) { const c2 = new Set(covered); cov[i].forEach((m) => c2.add(m)); chosen.push(i); go(chosen, c2); chosen.pop(); }
  };
  go([], new Set()); return (best || []).map((i) => primes[i]);
}
const impLits = (p, at) => at.map((a, i) => { const b = 1 << (at.length - 1 - i); return p.mask & b ? (p.val & b ? a : '¬' + a) : null; }).filter(Boolean);
const dnfStr = (imps, at) => (imps.length ? imps.map((p) => { const l = impLits(p, at); return !l.length ? '⊤' : l.length > 1 && imps.length > 1 ? '(' + l.join(' ∧ ') + ')' : l.join(' ∧ '); }).join(' ∨ ') : '⊥');
const gray = (i) => i ^ (i >> 1), grayInv = (g) => { let n = 0; for (; g; g >>= 1) n ^= g; return n; };
function kmapDims(n) { const nr = n >= 4 ? 2 : n >= 2 ? 1 : 0, nc = n - nr; return { nr, nc, R: 1 << nr, C: 1 << nc }; }
const TT_GRP = ['#3d7dd8', '#e0892b', '#8b5fc7', '#2ba3a1', '#d15b9a', '#c9a227', '#5c6bc0', '#3a9d5d'];
function hcPos(r, n) {
  const b = (i) => bitOf(r, i, n);
  if (n === 0) return [0, 0, 0]; if (n === 1) return [(b(0) - 0.5) * 2.6, 0, 0]; if (n === 2) return [(b(0) - 0.5) * 2.6, (b(1) - 0.5) * 2.6, 0];
  const s = n >= 4 ? (b(3) ? 1.25 : 0.55) : 1.2, q = [(b(0) - 0.5) * 2 * s, (b(1) - 0.5) * 2 * s, (b(2) - 0.5) * 2 * s];
  if (n >= 5) q[0] += (b(4) ? 1 : -1) * 2.1; if (n >= 6) q[1] += (b(5) ? 1 : -1) * 2.1; return q;
}
const TOR = { R: 2.05, r: 0.82 };
const torP = (u, v, off = 0) => { const rr = TOR.r + off; return [(TOR.R + rr * Math.cos(v)) * Math.cos(u), (TOR.R + rr * Math.cos(v)) * Math.sin(u), rr * Math.sin(v)]; };
function ttInfo(p) {
  const f = parseF(p.f), B = bfOf(f), pc = postClasses(B.tt, B.n), pr = qmPrimes(B.tt, B.n), cover = qmCover(pr, B.tt, B.n), models = B.tt.reduce((s, x) => s + x, 0);
  const inf = B.at.map((_, i) => { let c = 0; for (let r = 0; r < B.N; r++) if (B.tt[r] !== B.tt[r ^ (1 << (B.n - 1 - i))]) c++; return c / B.N; });
  return Object.assign(B, { f, pc, primes: pr, cover, models, inf });
}
let TT_C = { key: null, v: null };
const ttGet = (p) => { if (TT_C.key !== p.f) { TT_C = { key: p.f, v: ttInfo(p) }; } return TT_C.v; };
scene({
  ax3: null,
  id: 'truthtable', fam: 'pro', name: 'Truth tables on the Boolean cube and the Karnaugh torus', title: 'A formula is a colouring of a cube',
  blurb: 'With n atoms there are 2<sup>n</sup> rows in a truth table, one for each corner of an n-dimensional cube. A formula colours each corner true or false. Edges where the colour changes show which atoms matter. Fold a Karnaugh map onto a <b>torus</b> and its wrap-around neighbours really are neighbours: the minimal formula is a cover by rectangles (Quine–McCluskey).',
  params: [
    fParam('f', 'Formula (up to 6 atoms)', '(p → q) ∧ (q → r) → (p → r)', {}, { check: (s) => bfOf(parseF(s)) }),
    { k: 'view', l: 'Picture', t: 'sel', o: [['cube', 'Boolean hypercube (one corner per row)'], ['torus', 'Karnaugh map folded onto a torus']], def: 'cube' },
    { k: 'labels', l: 'Label the corners and cells', t: 'bool', def: true, g: 'disp', live: true },
    { k: 'groups', l: 'Show the minimal cover (prime implicants)', t: 'bool', def: true, g: 'disp', live: true, vis: (p) => p.view === 'torus' },
  ],
  howto: 'Type a formula with ¬ ∧ ∨ → ↔ ⊕ (or ~ & | -> <->) and press Apply. Click a corner of the cube, a cell of the torus or a row of the table to choose a valuation. On the cube, <b>orange</b> edges are the ones where flipping that atom flips the value: their number in each direction is the atom’s influence.',
  hint: 'Click a corner or a row to pick a valuation · orange edges change the value',
  init(p, prev) { return { row: prev && prev.row !== undefined ? prev.row : 0 }; },
  keep: ['row'],
  pick(st, p, id) { if (typeof id === 'number') { st.row = id; CUR.htmlLast = null; } },
  hover3(st, p, id) { const I = ttGet(p); if (typeof id !== 'number') return ''; const v = rowVal(id, I.at); return `${I.at.map((a) => a + '=' + (v[a] ? 1 : 0)).join(' ')} → ${I.tt[id] ? '<b class="yes-t">true</b>' : '<b class="no-t">false</b>'}`; },
  status: (st, p) => { const I = ttGet(p); return I.models === I.N ? 'a tautology' : I.models ? `${I.models} of ${I.N} rows true` : 'a contradiction'; },
  statement: (p, st) => { const I = ttGet(p), r = Math.min(st ? st.row : 0, I.N - 1); return `${esc(showF(I.f))} &nbsp;<span class="k">row</span> ${I.at.map((a) => `${a}=${bitOf(r, I.at.indexOf(a), I.n)}`).join(', ') || '–'} &nbsp;<span class="k">value</span> ${I.tt[r] ? 'true' : 'false'}`; },
  layout: (p) => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: p.view === 'cube' ? 'The Boolean cube: corners are rows of the truth table' : 'The Karnaugh map on a torus: every edge wraps', html: 'Truth table and normal forms' },
    html: {
      render(st, p) {
        const I = ttGet(p), r0 = Math.min(st.row, I.N - 1), subs = subsF(I.f).filter((g) => kidsF(g).length), cols = subs.length > 7 ? subs.slice(-7) : subs;
        let h = `<p class="fbig">${esc(showF(I.f))}</p><p>${I.models === I.N ? '<b class="yes-t">Tautology</b>: true in every row.' : I.models === 0 ? '<b class="no-t">Contradiction</b>: false in every row.' : `<b class="und-t">Contingent</b>: true in ${I.models} of ${I.N} rows.`}</p>`;
        h += `<table class="tt"><tr>${I.at.map((a) => `<th>${a}</th>`).join('')}${cols.map((g, i) => `<th class="${i === 0 ? 'sep ' : ''}${g === I.f ? 'main' : ''}">${esc(showF(g))}</th>`).join('')}</tr>`;
        for (let r = 0; r < I.N; r++) { const v = rowVal(r, I.at); h += `<tr class="click${r === r0 ? ' cur' : ''}" data-row="${r}">${I.at.map((a) => `<td class="atom">${v[a] ? 1 : 0}</td>`).join('')}${cols.map((g, i) => { const x = evalB(g, v); return `<td class="${x ? 'T' : 'F'}${i === 0 ? ' sep' : ''}${g === I.f ? ' main' : ''}">${x ? 1 : 0}</td>`; }).join('')}</tr>`; }
        h += '</table>';
        h += `<h4 class="sec">Normal forms</h4><dl class="kv"><dt>Minimal DNF</dt><dd class="fm">${esc(dnfStr(I.cover, I.at))}</dd><dt>Prime implicants</dt><dd>${I.primes.length}</dd><dt>Canonical DNF</dt><dd>${I.models} minterm${I.models === 1 ? '' : 's'}</dd><dt>Canonical CNF</dt><dd>${I.N - I.models} clause${I.N - I.models === 1 ? '' : 's'}</dd><dt>Zhegalkin polynomial</dt><dd class="fm">${esc(anfStr(I.pc.anf, I.at))}</dd><dt>Polish notation</dt><dd class="fm">${esc(polishF(I.f))}</dd></dl>`;
        return h;
      },
      click(st, p, el) { const tr = el.closest('[data-row]'); if (!tr) return false; st.row = +tr.dataset.row; return true; },
    } }),
  cam: (p) => (p.view === 'torus' ? { th: -1.35, ph: 0.82, r: 10.5, tz: -0.3 } : { th: -0.85, ph: 0.42, r: ttGet(p).n >= 5 ? 10 : 6.8, tz: 0 }),
  camKey: (p) => p.view + (ttGet(p).n >= 5),
  d3(V, st, p, T) {
    const I = ttGet(p), dark = isDark(), n = I.n, N = I.N, r0 = Math.min(st.row, N - 1);
    if (p.view === 'torus' && n <= 4 && n >= 1) {
      const K = kmapDims(n), cellOf = (r) => [grayInv(r >> K.nc), grayInv(r & (K.C - 1))];
      if (V.setKey('kt' + p.f + p.labels + p.groups + dark)) {
        const g = V.stat;
        for (let r = 0; r < N; r++) {
          const [i, j] = cellOf(r), col = I.tt[r] ? COL.t : COL.f;
          const m = V.surface(g, (a, b) => torP((TAU * a) / K.C, (TAU * b) / K.R), { u: [j + 0.04, j + 0.96], v: [i + 0.04, i + 0.96], nu: 10, nv: 10, color: col, opacity: 0.92, shine: 50 }); m.userData.pick = r;
          if (p.labels) V.card(g, [rowStr(r, n)], torP((TAU * (j + 0.5)) / K.C, (TAU * (i + 0.5)) / K.R, 0.18), { size: 0.5, math: false, color: dark ? '#eef2f7' : '#18211b', box: false });
        }
        const rl = I.at.slice(0, K.nr).join(''), cl = I.at.slice(K.nr).join('');
        for (let j = 0; j < K.C; j++) V.card(g, [`${cl} = ${gray(j).toString(2).padStart(K.nc, '0')}`], torP((TAU * (j + 0.5)) / K.C, Math.PI / 2, 0.5), { size: 0.62, color: ink2(), border: ink3() });
        if (K.nr) for (let i = 0; i < K.R; i++) V.card(g, [`${rl} = ${gray(i).toString(2).padStart(K.nr, '0')}`], torP(-0.02, (TAU * (i + 0.5)) / K.R, 0.55), { size: 0.62, color: ink2(), border: ink3() });
        if (p.groups) I.cover.forEach((pr, gi) => {
          const cells = range(N).filter((r) => (r & pr.mask) === pr.val).map(cellOf), rows = [...new Set(cells.map((c) => c[0]))], cs = [...new Set(cells.map((c) => c[1]))];
          const start = (S, M) => (S.length === M ? 0 : S.find((s) => !S.includes((s - 1 + M) % M)));
          const ri = start(rows, K.R), ci = start(cs, K.C), fr = rows.length === K.R, fc = cs.length === K.C, pad = 0.1 + 0.03 * gi;
          const u0 = fc ? 0 : ci + pad, u1 = fc ? K.C : ci + cs.length - pad, v0 = fr ? 0 : ri + pad, v1 = fr ? K.R : ri + rows.length - pad, off = 0.05 + 0.025 * gi, col = TT_GRP[gi % TT_GRP.length];
          const P = (a, b) => torP((TAU * a) / K.C, (TAU * b) / K.R, off);
          V.surface(g, P, { u: [u0, u1], v: [v0, v1], nu: 24, nv: 16, color: col, opacity: 0.3 });
          const edge = (a0, b0, a1, b1) => V.curve(g, range(41).map((k) => P(a0 + ((a1 - a0) * k) / 40, b0 + ((b1 - b0) * k) / 40)), col, { r: 0.022 });
          if (!fr) { edge(u0, v0, u1, v0); edge(u0, v1, u1, v1); } if (!fc) { edge(u0, v0, u0, v1); edge(u1, v0, u1, v1); }
          const [ci0, cj0] = [ri + rows.length / 2, ci + cs.length / 2]; V.card(g, [impLits(pr, I.at).join('∧') || '⊤'], P(cj0, ci0 + (fr ? 0.5 : 0)).map((x, k) => x + (k === 2 ? 0.25 : 0)), { size: 0.7, math: true, color: col, border: col });
        });
      }
      V.clear(V.dyn); const [i, j] = cellOf(r0); V.glow(V.dyn, torP((TAU * (j + 0.5)) / K.C, (TAU * (i + 0.5)) / K.R, 0.1), 0.7, dark ? '#ffcf5c' : '#c48400', { opacity: 0.9 });
      return;
    }
    if (V.setKey('hc' + p.f + p.labels + dark)) {
      const g = V.stat, flat = [], dimCol = [0xd24a3c, 0x3a9d5d, 0x3d7dd8, 0x8b5fc7, 0x2ba3a1, 0xc9a227];
      for (let r = 0; r < N; r++) for (let i = 0; i < n; i++) {
        const b = 1 << (n - 1 - i); if (r & b) continue; const s = r | b, a = hcPos(r, n), c = hcPos(s, n);
        if (I.tt[r] !== I.tt[s]) V.curve(g, [a, c], COL.orange, { r: 0.026 }); else V.curve(g, [a, c], dimCol[i], { opacity: dark ? 0.5 : 0.42 });
      }
      void flat;
      for (let r = 0; r < N; r++) {
        const q = hcPos(r, n), col = I.tt[r] ? COL.t : COL.f; V.node(g, q, n >= 5 ? 0.075 : 0.11, col, { pick: r, glow: !!I.tt[r], glowR: 2.4 });
        if (p.labels && n <= 4) V.card(g, [rowStr(r, n)], vadd(q, [0, 0, 0.2]), { size: 0.55, center: [0.5, 0], color: col, box: false, font: V3F.mono(40) });
      }
      if (n >= 1 && n <= 4) I.at.forEach((a, i) => { const e = vsub(hcPos(1 << (n - 1 - i), n), hcPos(0, n)), o = hcPos(0, n); V.card(g, [a], vadd(vadd(o, vscale(e, 0.5)), [-0.18, -0.18, -0.12]), { size: 0.8, math: true, color: css3(dimCol[i]), box: false }); });
      if (n === 0) V.card(g, [I.tt[0] ? '⊤ (no atoms)' : '⊥ (no atoms)'], [0, 0, 0.35], { size: 0.9 });
    }
    V.clear(V.dyn); const q = hcPos(r0, n); V.torus(V.dyn, q, 0.2, 0.018, dark ? 0xffcf5c : 0xc48400, { normal: [0, 0, 1] }); V.glow(V.dyn, q, 0.45, dark ? '#ffcf5c' : '#c48400');
  },
  legend: (st, p) => `<span><i class="lg-dot" style="background:${COL.t}"></i>true row</span><span><i class="lg-dot" style="background:${COL.f}"></i>false row</span>` + (p.view === 'cube' ? `<span><i class="lg-sw" style="border-color:${COL.orange};border-width:3px"></i>flipping this atom flips the value</span><span>thin coloured edges: one colour per atom</span>` : `<span>shaded patches: prime implicants in the minimal cover</span>`) + (ttGet(p).n > 4 && p.view === 'torus' ? '<span>(the torus takes up to 4 atoms: showing the cube)</span>' : ''),
  tiles(st, p) {
    const I = ttGet(p), pc = I.pc;
    return [{ l: 'Rows (corners)', v: String(I.N), s: `${I.n} atom${I.n === 1 ? '' : 's'}: ${I.at.join(', ') || 'none'}` }, { l: 'Models', v: `${I.models}`, s: I.models === I.N ? 'tautology' : I.models ? 'satisfiable' : 'unsatisfiable' },
      { l: 'Minimal DNF', v: `${I.cover.length} term${I.cover.length === 1 ? '' : 's'}`, s: `${I.cover.reduce((s, q) => s + impLits(q, I.at).length, 0)} literals, from ${I.primes.length} prime implicants` },
      { l: 'Post classes', v: ['T0', 'T1', 'S', 'M', 'L'].filter((k) => pc[k]).join(' ') || 'none', s: 'preserves 0 / 1, self-dual, monotone, linear' }];
  },
  charts(st, p) {
    const I = ttGet(p), lay = range(I.n + 1).map((k) => { let t = 0, all = 0; for (let r = 0; r < I.N; r++) if (popc(r) === k) { all++; t += I.tt[r]; } return [k, t, all]; });
    return { c1: { title: 'True rows in each layer of the cube (number of true atoms)', series: [{ name: 'rows in the layer', color: COL.grey, data: lay.map((x) => [x[0], x[2]]), marks: true, dash: [4, 3] }, { name: 'true rows', color: COL.t, data: lay.map((x) => [x[0], x[1]]), marks: true }], xlab: 'number of atoms set to 1', ylab: 'rows', y0: 0 },
      c2: I.n ? { title: 'Influence of each atom (share of orange edges in its direction)', series: [{ name: 'influence', color: COL.orange, data: I.inf.map((v, i) => [i + 1, v]), marks: true }], xlab: 'atom ' + I.at.map((a, i) => `${i + 1}=${a}`).join(' '), ylab: 'influence', y0: 0, y1: 1 } : null };
  },
  notes: (st, p) => { const I = ttGet(p); return `<p>A truth table with ${I.n} atom${I.n === 1 ? '' : 's'} has ${I.N} rows, and there are 2<sup>${I.N}</sup> = ${I.N <= 16 ? fmtInt(2 ** I.N) : '2^' + I.N} different Boolean functions of ${I.n} atom${I.n === 1 ? '' : 's'}. Every one of them is expressible with ¬, ∧ and ∨ alone (the canonical DNF), and even with the single connective ↑ (NAND).</p><p>On the torus, two cells touch exactly when their rows differ in one atom. A rectangle of 2<sup>k</sup> true cells is a single term with k atoms removed: Karnaugh’s 1953 trick and Quine–McCluskey’s algorithm find the same minimal cover.</p>`; },
  theory(st, p) {
    const I = ttGet(p), pc = I.pc;
    return { def: 'A <b>valuation</b> assigns true (1) or false (0) to each atom. A formula is a <b>tautology</b> if every valuation makes it true, <b>satisfiable</b> if some valuation does. Post (1941): a set of connectives can express every Boolean function exactly when, for each of the five classes below, it contains a connective outside that class.',
      axTitle: 'Post’s five classes, checked on your formula as a Boolean function',
      ax: [['T₀', 'preserves 0: f(0, …, 0) = 0', `f(${'0'.repeat(I.n)}) = ${I.tt[0]}`, pc.T0], ['T₁', 'preserves 1: f(1, …, 1) = 1', `f(${'1'.repeat(I.n)}) = ${I.tt[I.N - 1]}`, pc.T1], ['S', 'self-dual: f(¬x) = ¬f(x)', pc.S ? 'every row and its complement differ' : 'some row and its complement agree', pc.S], ['M', 'monotone: turning an atom on never turns f off', pc.M ? 'no orange edge goes from true to false upward' : 'some edge goes from true down to false', pc.M], ['L', 'linear (affine): f is a sum mod 2 of atoms', `ANF: ${esc(anfStr(pc.anf, I.at))}`, pc.L]],
      der: [{ h: 'The minimal formula, by Quine–McCluskey', li: [`Merge rows that differ in one atom, repeatedly: ${I.primes.length} prime implicant${I.primes.length === 1 ? '' : 's'} survive.`, `Choose the fewest that cover every true row: ${esc(dnfStr(I.cover, I.at))}.`, `Compare with the canonical DNF: ${I.models} terms of ${I.n} literals each.`] },
        { h: 'Influence and sensitivity', li: I.at.map((a, i) => `${a}: flipping it changes the value in ${Math.round(I.inf[i] * I.N)} of ${I.N} rows (influence ${fmtN(I.inf[i], 3)}).`).concat([`Total influence ${fmtN(sum(I.inf), 3)} = the average number of orange edges at a corner.`]) }],
      ex: [['p ∨ ¬p, ((p → q) → p) → p (Peirce’s law): tautologies', '(p ∧ q) ∨ (q ∧ r) ∨ (p ∧ r): majority, monotone and self-dual', 'p ⊕ q ⊕ r: parity, every edge is orange'], ['p ∧ ¬p: no valuation makes it true', 'p → q is not a tautology: the row p = 1, q = 0 refutes it']] };
  },
});

/* ---------- syntax: trees, Polish notation, Frege's Begriffsschrift, Peirce's graphs ---------- */
function polishNeed(f) { const seq = []; const pre = (g) => { seq.push(kidsF(g).length); kidsF(g).forEach(pre); }; pre(f); let need = 1; return seq.map((a) => (need += a - 1)); }
function toFrege(f) {
  const I = (a, b) => ({ t: 'imp', a, b }), N = (a) => ({ t: 'not', a });
  switch (f.t) {
    case 'v': case 'c': return f;
    case 'not': return N(toFrege(f.a));
    case 'imp': return I(toFrege(f.a), toFrege(f.b));
    case 'and': return N(I(toFrege(f.a), N(toFrege(f.b))));
    case 'or': return I(N(toFrege(f.a)), toFrege(f.b));
    case 'iff': return toFrege({ t: 'and', a: { t: 'imp', a: f.a, b: f.b }, b: { t: 'imp', a: f.b, b: f.a } });
    case 'xor': return N(toFrege({ t: 'iff', a: f.a, b: f.b }));
    case 'nand': return I(toFrege(f.a), N(toFrege(f.b)));
    case 'nor': return N(I(N(toFrege(f.a)), toFrege(f.b)));
    default: return null;
  }
}
function fregeSVG(f0, judge) {
  const f = toFrege(f0); if (!f || JSON.stringify(f).includes('null')) return '<p class="hint">Frege’s notation covers ¬ and → (and hence every truth function); modal operators are not part of it.</p>';
  const s = 26, H = 30, W = (g) => (g.t === 'not' ? s + W(g.a) : g.t === 'imp' ? s + Math.max(W(g.a), W(g.b)) : 0), x0 = 14, X = x0 + 16 + W(f), out = [], ink = 'currentColor';
  const draw = (g, x, y) => {
    if (g.t === 'not') { out.push(`<line x1="${x}" y1="${y}" x2="${x + s}" y2="${y}"/><line x1="${x + s / 2}" y1="${y}" x2="${x + s / 2}" y2="${y + 8}"/>`); return draw(g.a, x + s, y); }
    if (g.t === 'imp') { out.push(`<line x1="${x}" y1="${y}" x2="${x + s}" y2="${y}"/>`); const hb = draw(g.b, x + s, y); out.push(`<line x1="${x + s}" y1="${y}" x2="${x + s}" y2="${y + hb * H}"/>`); return hb + draw(g.a, x + s, y + hb * H); }
    out.push(`<line x1="${x}" y1="${y}" x2="${X}" y2="${y}"/><text x="${X + 6}" y="${y + 5}" font-style="italic" font-size="17" stroke="none" fill="${ink}" font-family="STIX Two Text, serif">${esc(g.t === 'c' ? (g.v ? '⊤' : '⊥') : g.n)}</text>`); return 1;
  };
  const rows = draw(f, x0 + 16, 16);
  if (judge) out.push(`<line x1="${x0}" y1="6" x2="${x0}" y2="26" stroke-width="2.6"/>`);
  out.push(`<line x1="${x0}" y1="16" x2="${x0 + 16}" y2="16"/>`);
  return `<svg viewBox="0 0 ${X + 40} ${rows * H + 8}" width="${Math.min(520, X + 40)}" style="max-width:100%;color:var(--ink)" stroke="currentColor" stroke-width="1.6" fill="none">${out.join('')}</svg>`;
}
/* Peirce's alpha graphs: items on a sheet are conjoined; a cut negates its area */
function peirceOf(f) {
  const cut = (...items) => [{ t: 'cut', items: items.flat() }];
  switch (f.t) {
    case 'v': return [{ t: 'atom', n: f.n }];
    case 'c': return f.v ? [] : cut();
    case 'not': return cut(peirceOf(f.a));
    case 'and': return [...peirceOf(f.a), ...peirceOf(f.b)];
    case 'imp': return cut(peirceOf(f.a), cut(peirceOf(f.b)));
    case 'or': return cut(cut(peirceOf(f.a)), cut(peirceOf(f.b)));
    case 'iff': return [...peirceOf({ t: 'imp', a: f.a, b: f.b }), ...peirceOf({ t: 'imp', a: f.b, b: f.a })];
    case 'xor': return cut(peirceOf({ t: 'iff', a: f.a, b: f.b }));
    case 'nand': return cut(peirceOf(f.a), peirceOf(f.b));
    case 'nor': return cut(cut(cut(peirceOf(f.a)), cut(peirceOf(f.b))));
    default: throw new LogicError('Peirce’s alpha graphs cover the truth-functional connectives only');
  }
}
function peirceLayout(items, c, out, depth) {
  /* returns the radius of the area holding the items, centred at c; pushes drawables into out */
  const sz = items.map((it) => (it.t === 'atom' ? 0.24 : peirceSize(it.items)));
  if (!items.length) return 0.18;
  const rmax = Math.max(...sz), ring = items.length === 1 ? 0 : Math.max(rmax * 1.05, sum(sz.map((x) => 2 * x + 0.1)) / TAU);
  let a = depth * 0.7;
  items.forEach((it, i) => {
    a += (i ? (sz[i - 1] + sz[i] + 0.1) / Math.max(ring, 1e-6) : 0);
    const q = items.length === 1 ? c : [c[0] + ring * Math.cos(a), c[1] + ring * Math.sin(a), c[2]];
    if (it.t === 'atom') out.push({ t: 'atom', n: it.n, q, depth });
    else { out.push({ t: 'cut', q, r: sz[i], depth: depth + 1, it }); peirceLayout(it.items, q, out, depth + 1); }
  });
  return ring + rmax;
}
function peirceSize(items) { const tmp = []; return peirceLayout(items, [0, 0, 0], tmp, 0) + 0.16; }
const PEIRCE_EG = { lem: 'p ∨ ¬p', mp: '(p ∧ (p → q)) → q', peirce: '((p → q) → p) → p' };
scene({
  ax3: null,
  id: 'syntax', fam: 'pro', name: 'Formulas as trees: Frege, Peirce and Łukasiewicz', title: 'One formula, four notations',
  blurb: 'A formula is a tree: atoms at the leaves, connectives at the branchings, the main connective at the root. Its truth value is computed from the leaves upward. Frege (1879) drew formulas as branching strokes, Peirce (1896) as nested cuts on a sheet, and Łukasiewicz (1924) wrote them without brackets in Polish notation: the same tree, read in different ways.',
  params: [
    fParam('f', 'Formula', '(p → q) ∧ (q → r) → (p → r)', { modal: true }),
    { k: 'view', l: 'Picture', t: 'sel', o: [['tree', 'Syntax tree (evaluated from the leaves up)'], ['peirce', 'Peirce’s existential graph (cuts as bubbles)']], def: 'tree' },
  ],
  anim: 'step', rate: 1.3,
  howto: 'Type a formula and press Apply. <b>Play</b> evaluates the tree level by level from the leaves. Click the atom buttons on the right to change the valuation. In the Peirce view each bubble is a <b>cut</b> (a negation); things side by side on the same area are conjoined; shaded areas are negative (an odd number of cuts deep).',
  hint: 'Play evaluates bottom-up · click the atom buttons to change the valuation',
  init(p, prev) { const f = pf(p.f, { modal: true }); return { val: prev && prev.val ? prev.val : {}, k: 99, H: f ? heightF(f) : 0 }; },
  keep: ['val'],
  step(st) { if (st.k > st.H) st.k = 0; else st.k++; return st.k <= st.H; },
  status: (st) => (st.k > st.H ? 'fully evaluated' : `level ${st.k} of ${st.H + 1}`),
  statement: (p) => { const f = pf(p.f, { modal: true }); return f ? `${esc(showF(f))} &nbsp;<span class="k">Polish</span> ${esc(polishF(f))} &nbsp;<span class="k">size</span> ${sizeF(f)} &nbsp;<span class="k">depth</span> ${depthF(f)}` : esc(p.f); },
  layout: (p) => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: p.view === 'tree' ? 'The syntax tree: the main connective at the top' : 'Peirce’s alpha graph: each bubble is a negation', html: 'Notations and the valuation' },
    html: {
      render(st, p) {
        const f = parseF(p.f, { modal: true }), at = atomList(f), modal = modalDepth(f) > 0; let val = null; try { val = modal ? null : evalB(f, st.val); } catch (e) { val = null; }
        const taut = !modal && at.length <= 10 && classify(f).taut;
        return `<h4>Valuation (click to flip)</h4><div class="cells">${at.map((a) => `<button data-atom="${a}" class="${st.val[a] ? 'on' : ''}" title="${a} is ${st.val[a] ? 'true' : 'false'}">${a} = ${st.val[a] ? 1 : 0}</button>`).join('')}</div>
          <p style="margin-top:8px">${modal ? 'This formula has modal operators: its value depends on a Kripke model (see the Modal family).' : `Value: ${pill(val)}${taut ? ' (a tautology: true under every valuation)' : ''}`}</p>
          <h4 class="sec">Infix (with the fewest brackets)</h4><p class="fbig">${esc(showF(f))}</p>
          <h4>Polish notation (Łukasiewicz, 1924): no brackets needed</h4><p class="fbig">${esc(polishF(f))}</p><p class="hint">N not · K and · A or · C if · E iff · J xor · D nand · X nor · L necessarily · M possibly</p>
          <h4>Reverse Polish (a stack machine reads it left to right)</h4><p class="fbig">${esc(rpnF(f))}</p>
          <h4>Frege’s Begriffsschrift (1879)${taut ? ', asserted with the judgement stroke' : ''}</h4>${fregeSVG(f, taut)}
          <p class="hint">Frege had only negation (the small tick) and the conditional: the consequent continues on the upper line, the antecedent hangs below. Every other connective is rewritten into these two.</p>
          <dl class="kv sec"><dt>Size</dt><dd>${sizeF(f)} symbols</dd><dt>Depth</dt><dd>${depthF(f)}</dd><dt>Atoms</dt><dd>${at.join(', ') || 'none'}</dd><dt>Subformulas</dt><dd>${subsF(f).length}</dd>${modal ? `<dt>Modal depth</dt><dd>${modalDepth(f)}</dd>` : ''}</dl>`;
      },
      click(st, p, el) { const b = el.closest('[data-atom]'); if (!b) return false; st.val[b.dataset.atom] = !st.val[b.dataset.atom]; st.k = 99; return true; },
    } }),
  cam: (p) => (p.view === 'tree' ? { th: -1.5, ph: 0.18, r: 7.5, tz: 0 } : { th: -1.4, ph: 0.75, r: 6.5, tz: 0 }),
  camKey: (p) => p.view,
  d3(V, st, p, T) {
    const f = parseF(p.f, { modal: true }), dark = isDark(), modal = modalDepth(f) > 0, H = heightF(f);
    const valOf = (g) => { if (modal) return null; try { return evalB(g, st.val); } catch (e) { return null; } };
    V.clear(V.stat); V.key = null; V.clear(V.dyn); const g = V.dyn;
    if (p.view === 'peirce') {
      let items; try { items = peirceOf(f); } catch (e) { V.card(g, [e.message], [0, 0, 0.5], { size: 0.8, color: COL.f, border: COL.f }); return; }
      const out = [], R = peirceLayout(items, [0, 0, 0], out, 0);
      V.disc(g, [0, 0, -0.02], R + 0.45, dark ? 0x2b3442 : 0xf6f8f2, { opacity: 0.6 }); V.curve(g, range(129).map((i) => [(R + 0.45) * Math.cos((i / 128) * TAU), (R + 0.45) * Math.sin((i / 128) * TAU), -0.02]), ink3Hex(), { opacity: 0.6 });
      V.card(g, ['the sheet of assertion'], [0, -(R + 0.45), 0.05], { size: 0.55, box: false, color: ink3() });
      for (const d of out) {
        if (d.t === 'cut') {
          const neg = d.depth % 2 === 1;
          V.ball(g, d.q, d.r, neg ? (dark ? 0x7da2d6 : 0x8aa1c6) : (dark ? 0xeef2f7 : 0xffffff), { opacity: neg ? 0.2 : 0.14, seg: 40 });
          V.torus(g, d.q, d.r, 0.012, neg ? COL.blue : ink3Hex(), { normal: [0, 0, 1] });
        } else { const v = modal ? null : !!st.val[d.n]; V.card(g, [d.n], d.q, { size: 0.95, math: true, color: v === null ? inkC() : tfCol(v), border: v === null ? ink3() : tfCol(v) }); }
      }
      const v = valOf(f); V.card(g, [v === null ? 'a modal formula' : v ? 'the graph is true' : 'the graph is false'], [0, R + 0.7, 0.4], { size: 0.8, color: v === null ? ink2() : tfCol(v), border: v === null ? ink3() : tfCol(v) });
      return;
    }
    const pos = layoutTree(f, kidsF, { w: Math.min(8, Math.max(2.6, (subsF(f).length + 2) * 0.42)), dz: Math.min(0.95, 5 / Math.max(1, H)), plane: false });
    for (const q of pos.values()) q[2] += (H * Math.min(0.95, 5 / Math.max(1, H))) / 2;
    for (const [nd, q] of pos) {
      const ht = heightF(nd), done = st.k > ht, v = done ? valOf(nd) : null, col = v === null ? (dark ? '#9aa5b5' : '#8a929c') : tfCol(v);
      for (const k of kidsF(nd)) { const c = pos.get(k), dk = st.k > heightF(k), vk = dk ? valOf(k) : null; V.curve(g, [q, c], vk === null ? ink3Hex() : tfCol(vk), { r: vk === null ? 0.01 : 0.016, opacity: 0.9 }); }
      V.node(g, q, kidsF(nd).length ? 0.1 : 0.085, col, { glow: v !== null && st.k === ht + 1, glowR: 3.4 });
      V.card(g, [opSym(nd)], vadd(q, [0, 0, 0.16]), { size: kidsF(nd).length ? 0.95 : 0.85, center: [0.5, 0], math: true, color: col, border: col });
    }
  },
  legend: (st, p) => (p.view === 'tree' ? `<span><i class="lg-dot" style="background:${COL.t}"></i>evaluated true</span><span><i class="lg-dot" style="background:${COL.f}"></i>evaluated false</span><span><i class="lg-dot" style="background:${COL.grey}"></i>not yet evaluated</span>` : '<span>bubble: a cut (negation)</span><span>blue bubbles: negative areas (odd depth)</span><span>side by side: and</span>'),
  tiles(st, p) {
    const f = parseF(p.f, { modal: true }), at = atomList(f); let peirce = 0; try { const o = []; peirceLayout(peirceOf(f), [0, 0, 0], o, 0); peirce = o.filter((d) => d.t === 'cut').length; } catch (e) { peirce = '–'; }
    return [{ l: 'Size', v: String(sizeF(f)), s: 'symbols, without brackets' }, { l: 'Depth', v: String(depthF(f)), s: 'longest path from root to leaf' }, { l: 'Atoms', v: String(at.length), s: at.join(', ') || 'none' }, { l: 'Cuts in Peirce’s graph', v: String(peirce), s: 'one per negation after rewriting' }];
  },
  notes: () => '<p>Polish notation puts each connective before its arguments, so brackets are never needed: CKpqp reads “if (p and q) then p”. Reverse Polish is the order in which a stack machine evaluates the tree, and the order the evaluation animation follows.</p><p>Peirce’s graphs have <b>rules of transformation</b> that form a complete proof system: erase anything on a positive area, draw anything on a negative area, copy a graph into deeper areas (iteration), and add or remove a double cut.</p>',
  theory(st, p) {
    const f = parseF(p.f, { modal: true });
    return { def: 'Formulas are built from atoms by the rules: every atom is a formula; if φ and ψ are formulas, so are ¬φ, (φ ∧ ψ), (φ ∨ ψ), (φ → ψ) and (φ ↔ ψ). Every formula has a <b>unique</b> parse tree (unique readability), so its truth value under a valuation is well defined by recursion on the tree.',
      axTitle: 'Unique readability, checked on your formula',
      ax: [['Round trip', 'print, parse, print again', esc(showF(parseF(showF(f), { modal: true }))), eqF(parseF(showF(f), { modal: true }), f)], ['Polish counting', 'start with 1 open slot; each symbol of arity k fills one and opens k; the count first reaches 0 at the very end', polishNeed(f).join(' '), polishNeed(f).every((x, i, a) => (i < a.length - 1 ? x > 0 : x === 0))]],
      der: [{ h: 'Evaluating from the leaves', li: subsF(f).slice(0, 10).map((g) => { let v = null; try { v = evalB(g, st.val); } catch (e) { v = null; } return `${esc(showF(g))} = ${v === null ? 'needs a Kripke model' : v ? 'true' : 'false'}`; }).concat(subsF(f).length > 10 ? [`… and ${subsF(f).length - 10} more subformulas`] : []) }],
      ex: [['CCpqCCqrCpr: Łukasiewicz’s first axiom (hypothetical syllogism)', 'Peirce’s double cut around p is the same as p', 'Frege’s Basic Law I: a → (b → a)'], ['p ∧ q ∨ r without conventions is ambiguous: two different trees', 'An unbalanced string such as Kp in Polish notation is not a formula']] };
  },
});

/* ---------- logic circuits ---------- */
const CIRC = {
  half: { name: 'Half adder', ins: ['a', 'b'], outs: [['S', 'a ⊕ b'], ['C', 'a ∧ b']], read: (v) => `${+v.a} + ${+v.b} = ${+v.C * 2 + +v.S}` },
  full: { name: 'Full adder', ins: ['a', 'b', 'c'], outs: [['S', 'a ⊕ b ⊕ c'], ['C', '(a ∧ b) ∨ (c ∧ (a ⊕ b))']], read: (v) => `${+v.a} + ${+v.b} + ${+v.c} = ${+v.C * 2 + +v.S}` },
  add2: { name: 'Two-bit adder', ins: ['a1', 'a0', 'b1', 'b0'], outs: [['s0', 'a0 ⊕ b0'], ['s1', 'a1 ⊕ b1 ⊕ (a0 ∧ b0)'], ['c', '(a1 ∧ b1) ∨ ((a0 ∧ b0) ∧ (a1 ⊕ b1))']], read: (v) => `${2 * v.a1 + +v.a0} + ${2 * v.b1 + +v.b0} = ${4 * v.c + 2 * v.s1 + +v.s0}` },
  mux: { name: 'Multiplexer', ins: ['s', 'a', 'b'], outs: [['out', '(¬s ∧ a) ∨ (s ∧ b)']], read: (v) => `select ${v.s ? 'b' : 'a'}: out = ${+v.out}` },
  maj: { name: 'Majority vote', ins: ['a', 'b', 'c'], outs: [['m', '(a ∧ b) ∨ (b ∧ c) ∨ (a ∧ c)']], read: (v) => `${+v.a + +v.b + +v.c} of 3 vote yes: ${v.m ? 'carried' : 'rejected'}` },
  xnand: { name: 'XOR from four NANDs', ins: ['a', 'b'], outs: [['x', '(a ↑ (a ↑ b)) ↑ (b ↑ (a ↑ b))']], read: (v) => `${+v.a} ⊕ ${+v.b} = ${+v.x}` },
  custom: { name: 'Your formula', ins: null, outs: null },
};
function nandF(f) {
  const D = (a, b) => ({ t: 'nand', a, b }), Nn = (a) => D(a, a);
  switch (f.t) {
    case 'v': case 'c': return f;
    case 'not': return Nn(nandF(f.a));
    case 'nand': return D(nandF(f.a), nandF(f.b));
    case 'and': { const x = D(nandF(f.a), nandF(f.b)); return Nn(x); }
    case 'or': return D(Nn(nandF(f.a)), Nn(nandF(f.b)));
    case 'nor': return Nn(D(Nn(nandF(f.a)), Nn(nandF(f.b))));
    case 'imp': return D(nandF(f.a), Nn(nandF(f.b)));
    case 'xor': { const a = nandF(f.a), b = nandF(f.b), m = D(a, b); return D(D(a, m), D(b, m)); }
    case 'iff': return Nn(nandF({ t: 'xor', a: f.a, b: f.b }));
    default: throw new LogicError(`“${opSym(f)}” is not a gate`);
  }
}
function circBuild(p) {
  const C = CIRC[p.circ], cu = p.circ === 'custom';
  let outs = cu ? [['out', p.f]] : C.outs; const fs = outs.map(([n, s]) => [n, parseF(s)]), ins = cu ? atomList(fs[0][1]) : C.ins;
  if (ins.length > 6) throw new LogicError('Up to 6 inputs');
  const nodes = [], idx = new Map();
  const add = (g) => {
    const k = showF(g); if (idx.has(k)) return idx.get(k);
    let nd; if (g.t === 'v') nd = { t: 'in', n: g.n, kids: [] }; else if (g.t === 'c') nd = { t: 'const', v: g.v, kids: [] };
    else { const t = g.t === 'imp' ? 'imp' : g.t; nd = { t, kids: kidsF(g).map(add) }; }
    nd.id = nodes.length; nd.key = k; nodes.push(nd); idx.set(k, nd.id); return nd.id;
  };
  ins.forEach((n) => add({ t: 'v', n }));
  const outIds = fs.map(([n, g]) => [n, add(p.nand ? nandF(g) : g)]);
  for (const nd of nodes) nd.lv = nd.kids.length ? 1 + Math.max(...nd.kids.map((k) => nodes[k].lv)) : 0;
  const depth = Math.max(0, ...nodes.map((x) => x.lv)), cols = range(depth + 1).map((L) => nodes.filter((x) => x.lv === L));
  cols.forEach((col, L) => col.forEach((nd, i) => { nd.q = [L * 1.45 - depth * 0.725, (i - (col.length - 1) / 2) * 0.95, 0.12]; }));
  /* order gates in each column by the mean height of their inputs, to reduce crossings */
  for (let L = 1; L <= depth; L++) { const col = cols[L]; col.sort((a, b) => mean(a.kids.map((k) => nodes[k].q[1])) - mean(b.kids.map((k) => nodes[k].q[1]))); col.forEach((nd, i) => (nd.q[1] = (i - (col.length - 1) / 2) * 0.95)); }
  return { nodes, outIds, ins, depth, gates: nodes.filter((x) => x.kids.length).length };
}
const GATE = { not: ['NOT', '¬', '#8a929c'], and: ['AND', '∧', '#3d7dd8'], or: ['OR', '∨', '#3a9d5d'], xor: ['XOR', '⊕', '#8b5fc7'], iff: ['XNOR', '↔', '#5c6bc0'], nand: ['NAND', '↑', '#e0892b'], nor: ['NOR', '↓', '#d15b9a'], imp: ['IMPLY', '→', '#2ba3a1'] };
function circEval(B, inp) { const v = []; for (const nd of B.nodes) v[nd.id] = nd.t === 'in' ? !!inp[nd.n] : nd.t === 'const' ? !!nd.v : evalB({ t: nd.t === 'iff' ? 'iff' : nd.t, a: { t: 'c', v: v[nd.kids[0]] ? 1 : 0 }, b: nd.kids[1] !== undefined ? { t: 'c', v: v[nd.kids[1]] ? 1 : 0 } : undefined }, {}); return v; }
let CB = { key: null, B: null };
const circGet = (p) => { const k = p.circ + '|' + p.f + '|' + p.nand; if (CB.key !== k) CB = { key: k, B: circBuild(p) }; return CB.B; };
const wirePts = (a, b, slot, ns) => { const x0 = a[0] + 0.3, x1 = b[0] - 0.3, yb = b[1] + (ns > 1 ? (slot - (ns - 1) / 2) * 0.22 : 0), xm = x0 + (x1 - x0) * (0.35 + 0.3 * ((Math.abs(a[1] * 7 + slot) % 5) / 5)); return [[x0, a[1], 0.12], [xm, a[1], 0.12], [xm, yb, 0.12], [x1, yb, 0.12]]; };
scene({
  ax3: null,
  id: 'circuits', fam: 'pro', name: 'Logic circuits: adders, multiplexers and NAND', title: 'Formulas as circuits',
  blurb: 'Shannon’s 1937 master’s thesis showed that relay circuits compute Boolean formulas. Each connective is a gate; shared subformulas are shared wires, so a circuit can be much smaller than its formula. The depth of the circuit is how many gate delays the answer takes to arrive. Every gate can be built from <b>NAND</b> alone.',
  params: [
    { k: 'circ', l: 'Circuit', t: 'sel', o: Object.entries(CIRC).map(([k, c]) => [k, c.name]), def: 'full' },
    fParam('f', 'Your formula', 'p ∧ ¬q ∨ ¬p ∧ q', {}, { vis: (p) => p.circ === 'custom' }),
    { k: 'nand', l: 'Rebuild with NAND gates only', t: 'bool', def: false },
  ],
  howto: 'Click an input switch (the cylinders on the left) to flip it: the new signal travels through the gates one layer at a time, and the lamps on the right show the outputs. Tick “NAND gates only” to compile the same circuit into one kind of gate.',
  hint: 'Click an input switch to flip it · watch the signal ripple through the gates',
  init(p, prev) { const B = circGet(p), inp = prev && prev.inp ? prev.inp : {}; for (const n of B.ins) if (inp[n] === undefined) inp[n] = n === 'a' || n === 'b' || n === 'a0'; return { inp, old: null, wave: 99 }; },
  keep: ['inp'],
  pick(st, p, id) { if (typeof id !== 'string' || !id.startsWith('in:')) return false; const B = circGet(p); st.old = circEval(B, st.inp); st.inp[id.slice(3)] = !st.inp[id.slice(3)]; st.wave = 0; CUR.htmlLast = null; },
  hover3(st, p, id) { if (typeof id !== 'string') return ''; const B = circGet(p); if (id.startsWith('in:')) return `input ${id.slice(3)} = ${st.inp[id.slice(3)] ? 1 : 0} (click to flip)`; const nd = B.nodes[+id.slice(2)]; return nd ? `${GATE[nd.t] ? GATE[nd.t][0] : nd.t} gate: ${esc(nd.key)} = ${circEval(B, st.inp)[nd.id] ? 1 : 0}` : ''; },
  idle(V, st, p, dt) { if (st.wave < 98) { st.wave += dt * 1.6; if (st.wave > circGet(p).depth + 1.2) { st.wave = 99; updFig3(); } dirty(); } },
  status: (st, p) => (st.wave < 98 ? 'signal propagating' : 'settled'),
  statement: (p, st) => { const B = circGet(p), C = CIRC[p.circ]; if (!st) return esc(C.name); const v = circEval(B, st.inp), o = Object.fromEntries(B.outIds.map(([n, id]) => [n, v[id]])), all = Object.assign({}, st.inp, o); return `${esc(C.name)} &nbsp;<span class="k">inputs</span> ${B.ins.map((n) => n + '=' + (st.inp[n] ? 1 : 0)).join(' ')} &nbsp;<span class="k">outputs</span> ${B.outIds.map(([n]) => n + '=' + (o[n] ? 1 : 0)).join(' ')}${C.read ? ` &nbsp;<span class="k">reads</span> ${C.read(all)}` : ''}`; },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'Gates on a board: inputs left, outputs right', html: 'Inputs, outputs and the full table' },
    html: {
      render(st, p) {
        const B = circGet(p), v = circEval(B, st.inp), n = B.ins.length, cnt = {}; B.nodes.forEach((x) => { if (GATE[x.t]) cnt[x.t] = (cnt[x.t] || 0) + 1; });
        let tt = `<table class="tt"><tr>${B.ins.map((a) => `<th>${a}</th>`).join('')}${B.outIds.map(([o], i) => `<th class="${i ? '' : 'sep'}">${o}</th>`).join('')}</tr>`;
        for (let r = 0; r < 1 << n; r++) { const inp = rowVal(r, B.ins), w = circEval(B, inp), cur = B.ins.every((a) => !!inp[a] === !!st.inp[a]); tt += `<tr class="click${cur ? ' cur' : ''}" data-row="${r}">${B.ins.map((a) => `<td class="atom">${inp[a] ? 1 : 0}</td>`).join('')}${B.outIds.map(([, id], i) => `<td class="${w[id] ? 'T' : 'F'}${i ? '' : ' sep'}">${w[id] ? 1 : 0}</td>`).join('')}</tr>`; }
        tt += '</table>';
        return `<h4>Inputs (click to flip)</h4><div class="cells">${B.ins.map((a) => `<button data-in="${a}" class="${st.inp[a] ? 'on' : ''}">${a} = ${st.inp[a] ? 1 : 0}</button>`).join('')}</div>
          <h4 class="sec">Outputs</h4><dl class="kv">${B.outIds.map(([o, id]) => `<dt>${o}</dt><dd>${pill(v[id])} <span class="fm">${esc(B.nodes[id].key)}</span></dd>`).join('')}</dl>
          <h4 class="sec">Gates</h4><p>${Object.entries(cnt).map(([t, c]) => `${c} × ${GATE[t][0]}`).join(', ') || 'none'} · depth ${B.depth} gate delay${B.depth === 1 ? '' : 's'}</p>
          <h4 class="sec">Every input combination (click a row to set the switches)</h4>${tt}`;
      },
      click(st, p, el) { const B = circGet(p), b = el.closest('[data-in]'), tr = el.closest('[data-row]'); if (!b && !tr) return false; st.old = circEval(B, st.inp); if (b) st.inp[b.dataset.in] = !st.inp[b.dataset.in]; else Object.assign(st.inp, rowVal(+tr.dataset.row, B.ins)); st.wave = 0; return true; },
    } }),
  cam: (p) => ({ th: -1.57, ph: 0.72, r: Math.max(6, circGet(p).depth * 1.25 + 3.2), tz: 0 }),
  camKey: (p) => p.circ + p.nand,
  d3(V, st, p, T) {
    const B = circGet(p), dark = isDark(), now = circEval(B, st.inp), old = st.old || now, shown = (id) => (B.nodes[id].lv <= st.wave ? now[id] : old[id]);
    const on = dark ? 0xffb347 : 0xe0892b, off = dark ? 0x4d5a6e : 0x9aa49c;
    if (V.setKey('cb' + CB.key + dark)) {
      const g = V.stat, W = B.depth * 1.45 + 2.2, Hh = Math.max(2.4, Math.max(...B.nodes.map((x) => Math.abs(x.q[1]))) * 2 + 1.4);
      V.box(g, [0, 0, -0.04], [W + 0.6, Hh, 0.08], dark ? 0x2b3442 : 0x2f6b4a, { opacity: 0.95, edges: dark ? 0x4d5a6e : 0x1d4a32 });
      CIRC_M.wires = []; CIRC_M.gates = []; CIRC_M.ins = []; CIRC_M.outs = [];
      for (const nd of B.nodes) {
        nd.kids.forEach((k, s) => { const pts = wirePts(B.nodes[k].q, nd.q, s, nd.kids.length); CIRC_M.wires.push({ m: V.curve(g, pts, off, { r: 0.022 }), src: k, pts }); });
        if (nd.t === 'in') { const m = V.cyl(g, vadd(nd.q, [0, 0, -0.08]), vadd(nd.q, [0, 0, 0.2]), 0.2, off, { pick: 'in:' + nd.n }); CIRC_M.ins.push({ m, id: nd.id }); V.card(g, [nd.n], vadd(nd.q, [-0.45, 0, 0.25]), { size: 0.85, math: true }); }
        else if (nd.t === 'const') V.card(g, [nd.v ? '1' : '0'], nd.q, { size: 0.8 });
        else { const G = GATE[nd.t] || ['?', '?', '#888']; const m = V.box(g, nd.q, [0.6, 0.5, 0.22], G[2], { pick: 'g:' + nd.id, edges: dark ? 0xeef2f7 : 0x18211b, edgeOp: 0.35 }); CIRC_M.gates.push({ m, id: nd.id }); V.flatText(g, G[1], vadd(nd.q, [0, 0, 0.115]), { w: 0.32, math: true, color: '#ffffff', fs: 80 }); V.card(g, [G[0]], vadd(nd.q, [0, 0.36, 0.2]), { size: 0.42, box: false, color: G[2] }); }
      }
      B.outIds.forEach(([n, id], i) => { const q = [B.depth * 0.725 + 1.0, (i - (B.outIds.length - 1) / 2) * 0.95, 0.25], src = B.nodes[id].q; CIRC_M.wires.push({ m: V.curve(g, [[src[0] + 0.3, src[1], 0.12], [q[0] - 0.4, src[1], 0.12], [q[0] - 0.4, q[1], 0.12], [q[0] - 0.18, q[1], 0.12]], off, { r: 0.022 }), src: id, pts: null }); const m = V.ball(g, q, 0.17, off, { shine: 90 }); CIRC_M.outs.push({ m, id, q }); V.card(g, [n], vadd(q, [0.45, 0, 0.1]), { size: 0.85, math: true }); });
    }
    const setC = (m, b, em) => { if (!m) return; m.material.color.set(b ? on : off); if (m.material.emissive) m.material.emissive.set(b && em ? (dark ? 0x6a3a00 : 0x4a2200) : 0x000000); };
    CIRC_M.wires.forEach((w) => setC(w.m, shown(w.src), true)); CIRC_M.ins.forEach((w) => setC(w.m, now[w.id], true)); CIRC_M.outs.forEach((w) => setC(w.m, shown(w.id), true));
    V.clear(V.dyn);
    CIRC_M.outs.forEach((w) => { if (shown(w.id)) V.glow(V.dyn, w.q, 0.6, '#ffb347', { opacity: dark ? 0.9 : 0.65 }); });
    if (st.wave < 98) for (const w of CIRC_M.wires) { if (!w.pts || old[w.src] === now[w.src]) continue; const L = B.nodes[w.src].lv, f = st.wave - L; if (f < 0 || f > 1) continue; const lens = w.pts.slice(1).map((q, i) => dist(q, w.pts[i])), tot = sum(lens); let d = f * tot, k = 0; while (k < lens.length - 1 && d > lens[k]) { d -= lens[k]; k++; } const q = vadd(w.pts[k], vscale(vsub(w.pts[k + 1], w.pts[k]), Math.min(1, d / lens[k]))); V.glow(V.dyn, q, 0.28, now[w.src] ? '#ffcf5c' : '#7da2d6', { opacity: 1 }); }
  },
  legend: () => Object.values(GATE).map(([n, s, c]) => `<span><i class="lg-dot" style="background:${c}"></i>${n} ${s}</span>`).join('') + '<span><i class="lg-sw" style="border-color:#e0892b;border-width:3px"></i>signal 1</span>',
  tiles(st, p) {
    const B = circGet(p), Bn = p.nand ? B : circBuild(Object.assign({}, p, { nand: true })), fsize = B.outIds.reduce((s, [, id]) => s + sizeF(parseF(B.nodes[id].key)), 0);
    return [{ l: 'Gates', v: String(B.gates), s: `formula size ${fsize}: sharing saves ${Math.max(0, fsize - B.gates - B.ins.length)} nodes` }, { l: 'Depth', v: String(B.depth), s: 'gate delays from input to output' }, { l: 'With NAND only', v: String(Bn.gates), s: `depth ${Bn.depth}` }, { l: 'Inputs · outputs', v: `${B.ins.length} · ${B.outIds.length}`, s: `${1 << B.ins.length} input combinations` }];
  },
  notes: () => '<p>Claude Shannon’s <i>A Symbolic Analysis of Relay and Switching Circuits</i> (1937) turned Boole’s algebra into electrical engineering: switches in series compute ∧, in parallel ∨. Today a processor has billions of NAND-like gates; their number and depth are the <b>circuit complexity</b> of the function.</p><p>A full adder adds three bits; chaining n of them (the carry rippling from one to the next) adds two n-bit numbers in depth proportional to n.</p>',
  theory(st, p) {
    const chk = (f, g) => { const at = ['a', 'b']; return range(4).every((r) => evalB(parseF(f), rowVal(r, at)) === evalB(parseF(g), rowVal(r, at))); };
    return { def: 'A <b>circuit</b> is a directed acyclic graph whose sources are inputs and whose other nodes are gates computing Boolean functions of their predecessors. Its <b>size</b> is the number of gates and its <b>depth</b> the longest path. A set of gates is <b>functionally complete</b> if every Boolean function has a circuit over it; {NAND} is complete on its own (Sheffer, 1913; Peirce knew it in 1880).',
      axTitle: 'NAND builds everything (checked on all four input pairs)',
      ax: [['NOT', '¬a = a ↑ a', 'a ↑ a', chk('¬a', 'a ↑ a')], ['AND', 'a ∧ b = (a ↑ b) ↑ (a ↑ b)', '2 NANDs', chk('a ∧ b', '(a ↑ b) ↑ (a ↑ b)')], ['OR', 'a ∨ b = (a ↑ a) ↑ (b ↑ b)', '3 NANDs', chk('a ∨ b', '(a ↑ a) ↑ (b ↑ b)')], ['XOR', 'a ⊕ b = (a ↑ m) ↑ (b ↑ m), m = a ↑ b', '4 NANDs', chk('a ⊕ b', '(a ↑ (a ↑ b)) ↑ (b ↑ (a ↑ b))')], ['IF', 'a → b = a ↑ (b ↑ b)', '2 NANDs', chk('a → b', 'a ↑ (b ↑ b)')]],
      der: [{ h: 'How the full adder works', li: ['S = a ⊕ b ⊕ c is 1 when an odd number of inputs are 1.', 'C = (a ∧ b) ∨ (c ∧ (a ⊕ b)) is 1 when at least two inputs are 1: the majority function.', 'The XOR a ⊕ b is computed once and shared by both outputs: that is the saving of a circuit over a formula.'] }, { h: 'Why the depth matters', li: [`This circuit has depth ${circGet(p).depth}: after a switch flips, the outputs are correct only after ${circGet(p).depth} gate delays (watch the pulses).`, 'Carry-lookahead adders trade more gates for logarithmic depth.'] }],
      ex: [['{¬, ∧}, {¬, ∨}, {→, ⊥}, {↑}, {↓}: functionally complete', 'A multiplexer can implement any function of its select inputs'], ['{∧, ∨} only: monotone, cannot compute ¬p', '{⊕, ↔}: linear, cannot compute p ∧ q', '{→} alone: preserves 1, cannot compute ⊥']] };
  },
});
const CIRC_M = { wires: [], gates: [], ins: [], outs: [] };

/* ---------- SAT: DPLL step by step ---------- */
function satInst(p) {
  if (p.src === 'php') {
    const k = p.holes, P = k + 1, vid = (i, j) => i * k + j, cls = [], names = [];
    for (let i = 0; i < P; i++) for (let j = 0; j < k; j++) names.push(`x${i + 1}${j + 1}`);
    for (let i = 0; i < P; i++) cls.push(range(k).map((j) => vid(i, j) + 1));
    for (let j = 0; j < k; j++) for (let i = 0; i < P; i++) for (let i2 = i + 1; i2 < P; i2++) cls.push([-(vid(i, j) + 1), -(vid(i2, j) + 1)]);
    return { n: P * k, names, cls, desc: `${P} pigeons, ${k} holes: x<sub>ij</sub> = pigeon i sits in hole j` };
  }
  if (p.src === 'custom') {
    const names = [], cls = [];
    for (const part of p.cnf.split(/[;\n]|∧|\)\s*\(|&/)) {
      const lits = part.replace(/[()]/g, ' ').split(/[\s,∨|]+|\bor\b/).filter(Boolean); if (!lits.length) continue;
      cls.push(lits.map((s) => { const neg = /^[-¬~!]/.test(s), nm = s.replace(/^[-¬~!]+/, ''); if (!/^\w+$/.test(nm)) throw new LogicError(`“${s}” is not a literal`); let i = names.indexOf(nm); if (i < 0) { names.push(nm); i = names.length - 1; } return neg ? -(i + 1) : i + 1; }));
    }
    if (!cls.length) throw new LogicError('Type clauses such as  p ∨ ¬q ; q ∨ r ; ¬p');
    if (names.length > 40) throw new LogicError('Up to 40 variables');
    return { n: names.length, names, cls, desc: 'your clauses' };
  }
  const rng = makeRng(p.seed * 7919 + p.n * 31 + 1), m = Math.max(1, Math.round(p.alpha * p.n)), cls = [];
  for (let c = 0; c < m; c++) { const vs = []; while (vs.length < Math.min(3, p.n)) { const v = rng.int(p.n); if (!vs.includes(v)) vs.push(v); } cls.push(vs.map((v) => (rng() < 0.5 ? -(v + 1) : v + 1))); }
  return { n: p.n, names: range(p.n).map((i) => 'x' + (i + 1)), cls, desc: `random 3-SAT, ${m} clauses on ${p.n} variables (ratio ${fmtN(m / p.n, 3)})` };
}
const litV = (l, A) => A[Math.abs(l) - 1] * Math.sign(l);
function clStat(c, A) { let u = 0; for (const l of c) { const x = litV(l, A); if (x > 0) return 'sat'; if (x === 0) u++; } return u === 0 ? 'conflict' : u === 1 ? 'unit' : 'open'; }
const litS = (l, I) => (l < 0 ? '¬' : '') + I.names[Math.abs(l) - 1];
let SI = { key: null, I: null };
const satGet = (p) => { const k = [p.src, p.n, p.alpha, p.seed, p.holes, p.cnf].join('|'); if (SI.key !== k) SI = { key: k, I: satInst(p) }; return SI.I; };
function dpllFast(cls, n) {
  let nodes = 0; const A = new Int8Array(n);
  const go = () => {
    if (++nodes > 100000) return false; const trail = [];
    for (;;) {
      let unit = 0, all = true, best = null, bl = 99;
      for (const c of cls) { let sat = false, u = 0, ul = 0; for (const l of c) { const x = A[Math.abs(l) - 1] * Math.sign(l); if (x > 0) { sat = true; break; } if (x === 0) { u++; ul = l; } } if (sat) continue; all = false; if (u === 0) { trail.forEach((v) => (A[v] = 0)); return false; } if (u === 1) { unit = ul; break; } if (u < bl) { bl = u; best = c; } }
      if (unit) { A[Math.abs(unit) - 1] = Math.sign(unit); trail.push(Math.abs(unit) - 1); continue; }
      if (all) return true;
      const l = best.find((x) => A[Math.abs(x) - 1] === 0), v = Math.abs(l) - 1;
      for (const s of [Math.sign(l), -Math.sign(l)]) { A[v] = s; if (go()) return true; A[v] = 0; }
      trail.forEach((x) => (A[x] = 0)); return false;
    }
  };
  return { sat: go(), nodes };
}
let SAT_PT = null;
function satPhase() {
  if (SAT_PT) return SAT_PT; const as = range(15).map((i) => 1 + i * 0.5), out = { as, p: {}, nodes: [] };
  for (const n of [10, 20]) out.p[n] = as.map((a) => { let s = 0; const nd = []; for (let k = 0; k < 28; k++) { const I = satInst({ src: 'random', n, alpha: a, seed: 1000 + k }), r = dpllFast(I.cls, n); s += r.sat; nd.push(r.nodes); } if (n === 20) out.nodes.push(median(nd)); return s / 28; });
  SAT_PT = out; return out;
}
function satPick(I, A, h) {
  let best = -1, bs = -1, pol = 1;
  if (h === 'first') { const v = A.findIndex((x) => x === 0); return [v, 1]; }
  const sc = new Map(); for (const c of I.cls) { if (clStat(c, A) === 'sat') continue; const w = 2 ** -c.filter((l) => litV(l, A) === 0).length; for (const l of c) if (litV(l, A) === 0) sc.set(l, (sc.get(l) || 0) + w); }
  for (const [l, s] of sc) if (s > bs) { bs = s; best = Math.abs(l) - 1; pol = Math.sign(l); }
  return [best, pol];
}
scene({
  ax3: null,
  id: 'sat', fam: 'pro', name: 'SAT: the DPLL search tree and the phase transition', title: 'Deciding satisfiability',
  blurb: 'Is there a valuation that makes every clause true? SAT was the first problem shown NP-complete (Cook, 1971), yet modern solvers handle millions of clauses. Their core is the 1962 <b>DPLL</b> procedure: propagate forced (unit) literals, guess a variable, and backtrack on a conflict. For random 3-SAT a sharp threshold near 4.27 clauses per variable separates the easy-satisfiable from the easy-unsatisfiable, and the hardest instances sit right on it.',
  params: [
    { k: 'src', l: 'Instance', t: 'sel', o: [['random', 'Random 3-SAT'], ['php', 'Pigeonhole: n + 1 pigeons, n holes'], ['custom', 'Your clauses']], def: 'random' },
    { k: 'n', l: 'Variables', t: 'int', min: 3, max: 24, def: 12, vis: (p) => p.src === 'random' },
    { k: 'alpha', l: 'Clauses per variable', t: 'num', min: 1, max: 8, step: 0.1, def: 4.3, vis: (p) => p.src === 'random' },
    { k: 'seed', l: 'Seed', t: 'int', min: 1, max: 999, def: 3, vis: (p) => p.src === 'random' },
    { k: 'holes', l: 'Holes', t: 'int', min: 1, max: 4, def: 3, vis: (p) => p.src === 'php' },
    { k: 'cnf', l: 'Clauses (separate with ; )', t: 'text', def: 'p ∨ q ; ¬p ∨ r ; ¬q ∨ ¬r ; ¬r ∨ p ; q ∨ r', vis: (p) => p.src === 'custom', check: (s) => satInst({ src: 'custom', cnf: s }) },
    { k: 'up', l: 'Unit propagation', t: 'bool', def: true, g: 'obj' },
    { k: 'h', l: 'Branching rule', t: 'sel', o: [['jw', 'Jeroslow–Wang (short clauses first)'], ['first', 'First unassigned variable, true first']], def: 'jw', g: 'obj' },
  ],
  anim: 'step', rate: 3,
  howto: '<b>Play</b> or <b>Step</b> runs DPLL one action at a time: a unit propagation, a guess (a new branch in the tree), or a backtrack after a conflict (a red leaf). <b>End</b> finishes the search. Switch off unit propagation to see how much it prunes; try the pigeonhole instances, which every DPLL tree finds exponentially hard.',
  hint: 'Play to search · red leaves are conflicts · End finishes the search',
  init(p) { const I = satGet(p); return { A: Array(I.n).fill(0), trail: [], nodes: [{ par: -1, lit: 0, s: 'open' }], cur: 0, res: null, ev: 'start: nothing assigned', dec: 0, conf: 0, props: 0, last: -1 }; },
  step(st, p) {
    if (st.res) return false; const I = satGet(p);
    const stat = I.cls.map((c) => clStat(c, st.A)), k = stat.indexOf('conflict');
    if (k >= 0) {
      st.conf++; st.nodes[st.cur].s = 'conflict'; st.last = k;
      while (st.trail.length) {
        const e = st.trail.pop(); st.A[e.v] = 0;
        if (e.dec && !e.flip) { st.A[e.v] = -e.val; const par = st.nodes[e.node].par; st.nodes.push({ par, lit: -e.val * (e.v + 1), s: 'open' }); st.cur = st.nodes.length - 1; st.trail.push({ v: e.v, val: -e.val, dec: true, flip: true, node: st.cur }); st.ev = `clause ${k + 1} is false: backtrack and try ${litS(-e.val * (e.v + 1), I)}`; return true; }
      }
      st.res = 'UNSAT'; st.ev = `clause ${k + 1} is false and no guess is left to undo: unsatisfiable`; return false;
    }
    if (stat.every((s) => s === 'sat')) { st.res = 'SAT'; st.nodes[st.cur].s = 'sat'; st.ev = 'every clause is true: satisfiable'; return false; }
    if (p.up) { const u = stat.indexOf('unit'); if (u >= 0) { const l = I.cls[u].find((x) => litV(x, st.A) === 0); st.A[Math.abs(l) - 1] = Math.sign(l); st.trail.push({ v: Math.abs(l) - 1, val: Math.sign(l), dec: false, node: st.cur }); st.props++; st.nodes[st.cur].u = (st.nodes[st.cur].u || 0) + 1; st.ev = `clause ${u + 1} has one free literal: ${litS(l, I)} is forced`; st.last = u; return true; } }
    const [v, pol] = satPick(I, st.A, p.h); if (v < 0) { st.res = 'SAT'; return false; }
    if (st.nodes.length > 6000) { st.res = 'stopped'; st.ev = 'stopped after 6000 tree nodes'; return false; }
    st.A[v] = pol; st.nodes.push({ par: st.cur, lit: pol * (v + 1), s: 'open' }); st.cur = st.nodes.length - 1; st.trail.push({ v, val: pol, dec: true, flip: false, node: st.cur }); st.dec++; st.ev = `guess ${litS(pol * (v + 1), I)}`; st.last = -1; return true;
  },
  status: (st) => (st.res ? (st.res === 'SAT' ? 'satisfiable' : st.res === 'UNSAT' ? 'unsatisfiable' : 'stopped') : `${st.dec} guesses, ${st.conf} conflicts`),
  statement: (p) => { const I = satGet(p); return `${I.desc} &nbsp;<span class="k">clauses</span> ${I.cls.length} &nbsp;<span class="k">method</span> DPLL${p.up ? ' with unit propagation' : ' without unit propagation'}`; },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'The DPLL search tree: each branch is a guess', html: 'Clauses under the current partial valuation' },
    html: { render(st, p) {
      const I = satGet(p), stat = I.cls.map((c) => clStat(c, st.A)), cc = { sat: 'T', conflict: 'F', unit: 'U', open: '' };
      const rows = I.cls.slice(0, 80).map((c, i) => `<tr${i === st.last ? ' class="on"' : ''}><td>${i + 1}</td><td class="m">${c.map((l) => { const x = litV(l, st.A); return `<span style="${x > 0 ? 'color:var(--ok);font-weight:650' : x < 0 ? 'color:var(--ink-3);text-decoration:line-through' : ''}">${esc(litS(l, I))}</span>`; }).join(' ∨ ')}</td><td>${stat[i] === 'open' ? '' : `<span class="pill ${cc[stat[i]]}">${stat[i] === 'sat' ? 'true' : stat[i]}</span>`}</td></tr>`).join('');
      return `<p class="fbig" style="white-space:normal;font-size:15px">${esc(st.ev)}</p>${st.res ? `<p>${st.res === 'SAT' ? '<b class="yes-t">Satisfiable</b>' : st.res === 'UNSAT' ? '<b class="no-t">Unsatisfiable</b>' : '<b class="und-t">Stopped</b>'}</p>` : ''}
        <h4>Current partial valuation</h4><div class="cells">${I.names.map((nm, i) => `<button class="${st.A[i] > 0 ? 'on' : ''}" style="${st.A[i] < 0 ? 'background:var(--tt-f);color:var(--bad)' : ''}" title="${nm}">${nm}${st.A[i] ? '=' + (st.A[i] > 0 ? 1 : 0) : ''}</button>`).join('')}</div>
        <h4 class="sec">Clauses (${stat.filter((s) => s === 'sat').length} of ${I.cls.length} true)</h4><table class="st"><tr><th>#</th><th>clause</th><th>status</th></tr>${rows}</table>${I.cls.length > 80 ? `<p class="hint">… ${I.cls.length - 80} more</p>` : ''}`;
    } } }),
  cam: () => ({ th: -1.57, ph: 0.12, r: 9, tz: 0.4 }),
  d3(V, st, p, T) {
    const dark = isDark(), N = st.nodes, kids = range(N.length).map(() => []); N.forEach((nd, i) => { if (nd.par >= 0) kids[nd.par].push(i); });
    const leaves = N.filter((_, i) => !kids[i].length).length, H = treeDepthN(kids, 0), dz = Math.min(0.8, 6 / Math.max(1, H));
    const pos = layoutTree(0, (i) => kids[i], { w: Math.min(11, 1.2 + leaves * 0.45), dz, plane: false });
    for (const q of pos.values()) q[2] += (H * dz) / 2;
    V.clear(V.stat); V.key = null; V.clear(V.dyn); const g = V.dyn, path = new Set(); for (let c = st.cur; c >= 0; c = N[c].par) path.add(c);
    const big = N.length > 160, seg = [], segP = [], pts = { conflict: [], sat: [], open: [], path: [] };
    for (let i = 1; i < N.length; i++) { const a = pos.get(N[i].par), b = pos.get(i); (path.has(i) ? segP : seg).push(...a, ...b); }
    if (big) { V.segs(g, seg, dark ? 0x9aa5b5 : 0x66726a, 0.55); V.segs(g, segP, dark ? 0xffcf5c : 0xc48400, 1); }
    else for (let i = 1; i < N.length; i++) { const a = pos.get(N[i].par), b = pos.get(i), on = path.has(i); V.curve(g, [a, b], on ? (dark ? 0xffcf5c : 0xc48400) : N[i].lit > 0 ? COL.blue : COL.orange, { r: on ? 0.022 : 0.012, opacity: on ? 1 : 0.75 }); if (N.length <= 70) V.card(g, [litS(N[i].lit, satGet(p))], vscale(vadd(a, b), 0.5), { size: 0.5, math: true, box: false, color: N[i].lit > 0 ? COL.blue : COL.orange }); }
    N.forEach((nd, i) => { const q = pos.get(i), k = nd.s === 'conflict' ? 'conflict' : nd.s === 'sat' ? 'sat' : path.has(i) ? 'path' : 'open'; if (big) pts[k].push(q); else V.node(g, q, i === st.cur ? 0.12 : 0.075, k === 'conflict' ? COL.f : k === 'sat' ? COL.t : k === 'path' ? (dark ? '#ffcf5c' : '#c48400') : ink3(), { glow: k === 'sat' || i === st.cur }); });
    if (big) { V.points(g, pts.conflict, COL.f, 5); V.points(g, pts.sat, COL.t, 9); V.points(g, pts.open, ink3Hex(), 4); V.points(g, pts.path, dark ? 0xffcf5c : 0xc48400, 7); }
    if (st.res) V.card(g, [st.res === 'SAT' ? 'SATISFIABLE' : st.res === 'UNSAT' ? 'UNSATISFIABLE' : 'STOPPED', `${st.dec} guesses · ${st.conf} conflicts · ${st.props} forced`], vadd(pos.get(0), [0, 0, 0.55]), { size: 0.95, color: st.res === 'SAT' ? COL.t : st.res === 'UNSAT' ? COL.f : COL.u, border: st.res === 'SAT' ? COL.t : st.res === 'UNSAT' ? COL.f : COL.u });
  },
  legend: () => `<span><i class="lg-sw" style="border-color:${COL.blue}"></i>guess true</span><span><i class="lg-sw" style="border-color:${COL.orange}"></i>guess false</span><span><i class="lg-dot" style="background:${COL.f}"></i>conflict</span><span><i class="lg-dot" style="background:${COL.t}"></i>solution</span><span><i class="lg-dot" style="background:#c48400"></i>current branch</span>`,
  tiles(st, p) { const I = satGet(p); return [{ l: 'Result', v: st.res ? (st.res === 'SAT' ? pill(true) : st.res === 'UNSAT' ? pill(false) : 'stopped') : '…', s: st.res ? '' : 'press Play or End' }, { l: 'Guesses', v: String(st.dec), s: `${st.nodes.length} tree nodes` }, { l: 'Conflicts', v: String(st.conf), s: 'red leaves = a tree-like resolution refutation' }, { l: 'Forced literals', v: String(st.props), s: `${I.n} variables, ${I.cls.length} clauses` }]; },
  charts(st, p) {
    const P = satPhase(), cur = p.src === 'random' ? [[p.alpha, 0], [p.alpha, 1]] : null;
    return { c1: { title: 'Random 3-SAT: probability of satisfiable (28 samples per point)', series: [{ name: '10 variables', color: COL.blue, data: P.as.map((a, i) => [a, P.p[10][i]]), marks: true }, { name: '20 variables', color: COL.purple, data: P.as.map((a, i) => [a, P.p[20][i]]), marks: true }].concat(cur ? [{ name: 'your ratio', color: COL.orange, data: cur, dash: [4, 3] }] : []), xlab: 'clauses per variable', ylab: 'P(satisfiable)', y0: 0, y1: 1 },
      c2: { title: 'Hardness peaks at the threshold (median DPLL nodes, 20 variables)', series: [{ name: 'DPLL nodes', color: COL.red, data: P.as.map((a, i) => [a, P.nodes[i]]), marks: true }], xlab: 'clauses per variable', ylab: 'nodes', y0: 0 } };
  },
  notes: () => '<p>Below about 4.27 clauses per variable a random 3-SAT formula is almost surely satisfiable; above it, almost surely not. The transition sharpens as the number of variables grows (Friedgut, 1999), and exactly at the threshold DPLL works hardest.</p><p>A DPLL tree for an unsatisfiable formula is a tree-like <b>resolution</b> refutation, one leaf per conflict. Haken (1985) proved every resolution refutation of the pigeonhole formulas is exponentially long: no DPLL solver can do them quickly.</p>',
  theory(st, p) {
    const I = satGet(p), ok = st.res === 'SAT' ? I.cls.every((c) => clStat(c, st.A) === 'sat') : null;
    return { def: 'A formula is in <b>conjunctive normal form</b> (CNF) when it is a conjunction of clauses, each a disjunction of literals. DPLL (Davis, Putnam, Logemann, Loveland, 1960–62) searches for a satisfying valuation: <b>unit propagation</b> sets a literal that is the last free one in an otherwise false clause; otherwise it <b>branches</b> on a variable and backtracks when a clause becomes false.',
      axTitle: 'Checks on your run',
      ax: [['Soundness', 'a reported solution makes every clause true', st.res === 'SAT' ? 'checked clause by clause' : 'no solution reported yet', st.res === 'SAT' ? ok : 'n/a'], ['Completeness', 'UNSAT only when every branch ends in a conflict', st.res === 'UNSAT' ? `${st.conf} conflict leaves close all branches` : 'search not finished as unsatisfiable', st.res === 'UNSAT' ? true : 'n/a'], ['Pigeonhole', 'n + 1 pigeons never fit in n holes', p.src === 'php' ? `${p.holes + 1} pigeons, ${p.holes} holes` : 'choose the pigeonhole instance', p.src === 'php' ? (st.res === 'UNSAT' ? true : 'searching') : 'n/a']],
      der: [{ h: 'What unit propagation saves', li: [`This run: ${st.dec} guesses, ${st.props} forced literals, ${st.conf} conflicts.`, 'Without propagation the solver must guess every forced literal too, and explore the losing half of each such guess.', 'Modern CDCL solvers add clause learning: each conflict produces a new clause that prevents the same mistake elsewhere in the tree.'] }, { h: 'Cook–Levin', li: ['Any computation of a nondeterministic machine running for t steps can be written as a CNF of size polynomial in t.', 'So a fast SAT algorithm would solve every NP problem fast: P = NP would follow.'] }],
      ex: [['(p ∨ q) ∧ (¬p ∨ q) ∧ (p ∨ ¬q): satisfiable by p = q = 1', 'Sudoku, scheduling and hardware verification are routinely solved as SAT'], ['(p) ∧ (¬p): unsatisfiable at once by propagation', 'Pigeonhole PHP(n+1, n): unsatisfiable, exponentially hard for resolution']] };
  },
});
function treeDepthN(kids, r) { let d = 0; const go = (i, k) => { d = Math.max(d, k); kids[i].forEach((c) => go(c, k + 1)); }; go(r, 0); return d; }
addCases(
  { id: 'tt-syll', sid: 'truthtable', p: { f: '(p → q) ∧ (q → r) → (p → r)' }, xp: true, title: 'Hypothetical syllogism: an all-green cube', note: 'A tautology colours every corner of the cube green. There are no orange edges: no atom can change the value.' },
  { id: 'tt-maj', sid: 'truthtable', p: { f: '(p ∧ q) ∨ (q ∧ r) ∨ (p ∧ r)' }, xp: true, title: 'Majority: the cube cut in half', note: 'True exactly when at least two of three atoms are true: the upper half of the cube. Monotone and self-dual (see Post’s classes in Fig. 3).' },
  { id: 'tt-parity', sid: 'truthtable', p: { f: 'p ⊕ q ⊕ r ⊕ s', view: 'torus' }, xp: true, title: 'Parity on the Karnaugh torus: a chessboard', note: 'XOR of four atoms: no two true cells touch, so no rectangle covers more than one cell and the minimal DNF needs all 8 minterms.' },
  { id: 'tt-wrap', sid: 'truthtable', p: { f: '(¬q ∧ ¬s) ∨ (p ∧ q ∧ r)', view: 'torus' }, xp: true, title: 'The four corners are one patch', note: 'On a flat Karnaugh map, ¬q ∧ ¬s lives in the four corners. On the torus the corners meet and the group is a single square.' },
  { id: 'tt-tess', sid: 'truthtable', p: { f: '(p ↔ q) ∧ (r ∨ s)' }, title: 'Four atoms: a tesseract', note: 'Sixteen rows form a cube inside a cube (a four-dimensional hypercube). Edges between the two cubes flip the fourth atom.' },
  { id: 'sx-frege', sid: 'syntax', p: { f: '(p → (q → r)) → ((p → q) → (p → r))' }, play: true, speed: 35, xp: true, title: 'Frege’s second axiom, four ways', note: 'Frege’s Begriffsschrift law (p → (q → r)) → ((p → q) → (p → r)) as a tree, in Polish notation (CCpCqrCCpqCpr) and in Frege’s own two-dimensional strokes.' },
  { id: 'sx-peirce', sid: 'syntax', p: { f: '((p → q) → p) → p', view: 'peirce' }, xp: true, title: 'Peirce’s law as nested cuts', note: 'Peirce wrote implication as a scroll: a cut containing the antecedent and a second cut around the consequent.' },
  { id: 'sx-lem', sid: 'syntax', p: { f: 'p ∨ ¬p', view: 'peirce' }, title: 'Excluded middle as a graph', note: 'p ∨ ¬p becomes a cut containing a cut around p and a double cut around p. By Peirce’s rules it can be drawn on any blank sheet.' },
  { id: 'ci-full', sid: 'circuits', p: { circ: 'full' }, xp: true, title: 'A full adder', note: 'Click the switches: the sum bit is the parity of the inputs, the carry is their majority. One XOR gate is shared by both outputs.' },
  { id: 'ci-add2', sid: 'circuits', p: { circ: 'add2' }, title: 'A two-bit adder', note: 'Two full adders in a chain: the carry from the low bit ripples into the high bit, which is why the circuit is deeper.' },
  { id: 'ci-nand', sid: 'circuits', p: { circ: 'full', nand: true }, xp: true, title: 'Everything from NAND', note: 'The same full adder compiled into NAND gates only. More gates, one kind: this is how chips are built.' },
  { id: 'sat-thr', sid: 'sat', p: { src: 'random', n: 14, alpha: 4.3, seed: 5 }, play: true, speed: 55, xp: true, title: 'Random 3-SAT at the threshold', note: 'Fourteen variables and 60 clauses: close to the phase transition of large formulas, where random instances are hardest. Watch the conflicts close branches.' },
  { id: 'sat-php', sid: 'sat', p: { src: 'php', holes: 3 }, play: true, speed: 70, xp: true, title: 'The pigeonhole principle is hard', note: 'Four pigeons cannot share three holes, yet DPLL must refute every partial seating. The tree grows exponentially with the number of holes.' },
  { id: 'sat-noup', sid: 'sat', p: { src: 'random', n: 10, alpha: 3, seed: 2, up: false, h: 'first' }, play: true, speed: 55, title: 'Without unit propagation', note: 'The plain backtracking search: compare its tree with the same instance when unit propagation is on.' },
);
