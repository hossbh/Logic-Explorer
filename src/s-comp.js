/* =====================================================================
   Family: computability. Turing machines and busy beavers in a 3-D
   space-time tower; finite automata with their runs; the diagonal
   argument (Cantor, Russell, the halting problem)
   ===================================================================== */
/* many boxes in one draw call */
function instBoxes(V, g, list, size, o = {}) {
  if (!list.length) return null;
  const geo = o.sphere ? new THREE.SphereGeometry(size[0] / 2, 10, 8) : new THREE.BoxGeometry(size[0], size[1], size[2]), m = new THREE.InstancedMesh(geo, V.mat(0xffffff, o), list.length), M = new THREE.Matrix4(), c = new THREE.Color();
  list.forEach((b, i) => { M.makeTranslation(b.p[0], b.p[1], b.p[2]); if (b.s) M.scale(new THREE.Vector3(b.s[0], b.s[1], b.s[2])); m.setMatrixAt(i, M); c.set(b.c); m.setColorAt(i, c); });
  m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; if (o.pick !== undefined) m.userData.pick = o.pick; g.add(m); return m;
}
const TM_PRE = {
  bb2: { name: 'Busy beaver, 2 states', rules: 'A0 1RB, A1 1LB, B0 1LA, B1 1RH', blank: '0', input: '', start: 'A' },
  bb3: { name: 'Busy beaver, 3 states', rules: 'A0 1RB, A1 1RH, B0 0RC, B1 1RB, C0 1LC, C1 1LA', blank: '0', input: '', start: 'A' },
  bb4: { name: 'Busy beaver, 4 states (107 steps)', rules: 'A0 1RB, A1 1LB, B0 1LA, B1 0LC, C0 1RH, C1 1LD, D0 1RD, D1 0RA', blank: '0', input: '', start: 'A' },
  inc: { name: 'Add one to a binary number', rules: 'R0 0RR, R1 1RR, R_ _LC, C1 0LC, C0 1NH, C_ 1NH', blank: '_', input: '1011', start: 'R' },
  add: { name: 'Add two numbers in unary (111+11)', rules: 'A1 1RA, A+ 1RB, B1 1RB, B_ _LC, C1 _NH', blank: '_', input: '111+11', start: 'A' },
  par: { name: 'Is the number of 1s even?', rules: 'E0 0RE, E1 1RO, O0 0RO, O1 1RE, E_ YNH, O_ NNH', blank: '_', input: '1101', start: 'E' },
  custom: { name: 'Your own machine' },
};
const TM_SC = ['#3d7dd8', '#e0892b', '#8b5fc7', '#2ba3a1', '#d15b9a', '#c9a227', '#5c6bc0', '#3a9d5d'];
function tmParse(src) {
  const R = {};
  for (const t of src.split(/[,;\n]+/).map((x) => x.trim()).filter(Boolean)) {
    const m = /^([A-Za-z]\w*?)\s*([^\s:]+?)\s*[:\s→>-]+\s*(\S)\s*([LRN])\s*([A-Za-z]\w*)$/.exec(t) || /^([A-Z])(\S)\s+(\S)([LRN])([A-Z]\w*)$/.exec(t);
    if (!m) throw new LogicError(`Cannot read the rule “${t}”: write it as A0 1RB (in state A reading 0: write 1, move right, go to B; H halts)`);
    R[m[1] + '|' + m[2]] = { w: m[3], d: m[4], s: m[5] };
  }
  return R;
}
function tmMachine(p) { const P = p.pre === 'custom' ? { rules: p.rules, blank: p.blank || '0', input: p.input, start: 'A' } : TM_PRE[p.pre]; return Object.assign({ R: tmParse(P.rules) }, P, { input: p.pre === 'custom' ? p.input || '' : p.pre === 'inc' || p.pre === 'add' || p.pre === 'par' ? p.input || P.input : P.input }); }
function tmRun(p, cap = 1500) {
  const M = tmMachine(p), tape = new Map(); [...(M.input || '')].forEach((c, i) => { if (c !== M.blank) tape.set(i, c); });
  let h = 0, s = M.start; const H = [{ tape: new Map(tape), h, s }]; let halted = false, stuck = null;
  for (let t = 0; t < cap; t++) {
    const r = M.R[s + '|' + (tape.get(h) ?? M.blank)];
    if (!r) { stuck = `no rule for state ${s} reading ${tape.get(h) ?? M.blank}`; halted = true; break; }
    if (r.w === M.blank) tape.delete(h); else tape.set(h, r.w);
    h += r.d === 'R' ? 1 : r.d === 'L' ? -1 : 0; s = r.s; H.push({ tape: new Map(tape), h, s, rule: r, from: H[H.length - 1].s });
    if (s === 'H') { halted = true; break; }
  }
  let lo = 0, hi = Math.max(0, (M.input || '').length - 1); for (const c of H) { lo = Math.min(lo, c.h, ...c.tape.keys()); hi = Math.max(hi, c.h, ...c.tape.keys()); }
  const states = [...new Set(Object.keys(M.R).map((k) => k.split('|')[0]))];
  return { M, H, halted, stuck, lo, hi, states };
}
let TM_C = { key: null };
function tmGet(p) { const k = [p.pre, p.rules, p.blank, p.input].join('§'); if (TM_C.key !== k) TM_C = { key: k, r: tmRun(p) }; return TM_C.r; }
const tmOnes = (c) => [...c.tape.values()].filter((x) => x !== '_' && x !== '0').length;
scene({
  ax3: null,
  id: 'turing', fam: 'cmp', name: 'Turing machines and busy beavers', title: 'Computation as a stack of moments',
  blurb: 'Turing (1936) analysed a human computer into its simplest moves: read a symbol, write one, move one square, change state. Each row of the tower is the tape at one moment; time runs upward, and the bright thread is the head. The <b>busy beavers</b> are the machines with n states that run longest before halting; the function grows faster than anything computable, and its fifth value, 47,176,870 steps, was only settled in 2024.',
  params: [
    { k: 'pre', l: 'Machine', t: 'sel', o: Object.entries(TM_PRE).map(([k, m]) => [k, m.name]), def: 'bb3' },
    { k: 'input', l: 'Input on the tape (empty: the example)', t: 'text', def: '', vis: (p) => ['inc', 'add', 'par', 'custom'].includes(p.pre) },
    { k: 'rules', l: 'Rules (A0 1RB = in A reading 0: write 1, move right, go to B)', t: 'text', def: 'A0 1RB, A1 0LA, B0 1LA, B1 1RH', vis: (p) => p.pre === 'custom', check: (s) => { tmParse(s); } },
    { k: 'blank', l: 'Blank symbol', t: 'text', def: '0', vis: (p) => p.pre === 'custom' },
  ],
  anim: 'step', rate: 6,
  howto: '<b>Play</b> runs the machine one step at a time; each step adds a row to the tower. The head’s path is the coloured thread, coloured by state. The rule table on the right lights the rule being used. Write your own machine with “Your own machine”.',
  hint: 'Each row is one moment of the tape · time runs upward',
  init() { return { k: 0 }; },
  step(st, p) { const R = tmGet(p); if (st.k >= R.H.length - 1) return false; st.k++; return st.k < R.H.length - 1; },
  status: (st, p) => { const R = tmGet(p), k = Math.min(st.k, R.H.length - 1); return k === R.H.length - 1 ? (R.halted ? (R.stuck ? 'stopped: ' + R.stuck : `halted after ${k} steps`) : `still running after ${k} steps`) : `step ${k}`; },
  statement: (p, st) => { const R = tmGet(p), k = Math.min(st ? st.k : 0, R.H.length - 1), c = R.H[k]; return `${esc(R.M.name || 'custom machine')} &nbsp;<span class="k">step</span> ${k} &nbsp;<span class="k">state</span> ${c.s} &nbsp;<span class="k">ones</span> ${tmOnes(c)}`; },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'The space-time tower', html: 'Tape and rules' },
    html: { render(st, p) {
      const R = tmGet(p), k = Math.min(st.k, R.H.length - 1), c = R.H[k], nx = R.H[k + 1];
      const cells = range(R.hi - R.lo + 3).map((i) => R.lo - 1 + i), sym = (x) => c.tape.get(x) ?? R.M.blank;
      let h = `<div class="cells" style="flex-wrap:nowrap;overflow-x:auto;padding-bottom:4px">${cells.map((x) => `<button class="${x === c.h ? 'on' : ''}" style="cursor:default${x === c.h ? ';background:' + TM_SC[R.states.indexOf(c.s) % 8] + ';border-color:' + TM_SC[R.states.indexOf(c.s) % 8] : ''}">${esc(sym(x))}</button>`).join('')}</div>
        <p>Step <b>${k}</b>, state <b>${c.s}</b>, reading <b>${esc(sym(c.h))}</b>. ${nx ? `Next: write ${esc(nx.rule.w)}, move ${{ L: 'left', R: 'right', N: 'nowhere' }[nx.rule.d]}, go to ${nx.rule.s}.` : R.halted ? (R.stuck ? 'The machine stops: ' + esc(R.stuck) + '.' : '<b class="yes-t">Halted.</b>') : 'Not halted within the step limit.'}</p>
        <h4 class="sec">Rules</h4><table class="tt"><tr><th>state</th>${[...new Set(Object.keys(R.M.R).map((x) => x.split('|')[1]))].map((a) => `<th>reads ${esc(a)}</th>`).join('')}</tr>${R.states.map((s) => `<tr><td style="color:${TM_SC[R.states.indexOf(s) % 8]};font-weight:700">${s}</td>${[...new Set(Object.keys(R.M.R).map((x) => x.split('|')[1]))].map((a) => { const r = R.M.R[s + '|' + a], on = nx && c.s === s && sym(c.h) === a; return `<td${on ? ' class="T"' : ''}>${r ? esc(r.w + r.d + r.s) : '–'}</td>`; }).join('')}</tr>`).join('')}</table><p class="hint">Rule “1RB”: write 1, move right, go to state B. State H halts.</p>`;
      return h;
    } } }),
  cam: (p) => { const R = tmGet(p), n = R.H.length, dz = Math.min(0.3, 6.5 / n), w = (R.hi - R.lo + 1) * 0.3; return { th: -1.25, ph: 0.3, r: Math.max(9, Math.max(n * dz, w) * 1.75 + 2.5), tz: (n * dz) / 2 + 0.25 }; },
  camKey: (p) => [p.pre, p.rules, p.input].join('|'),
  d3(V, st, p, T) {
    const R = tmGet(p), k = Math.min(st.k, R.H.length - 1), n = R.H.length, dz = Math.min(0.3, 6.5 / n), cw = 0.3, x0 = (R.lo + R.hi) / 2, X = (x) => (x - x0) * cw, dark = isDark();
    V.clear(V.stat); V.key = null; V.clear(V.dyn); const g = V.dyn, list = [];
    for (let t = 0; t <= k; t++) { const c = R.H[t]; for (const [x, s] of c.tape) list.push({ p: [X(x), 0, t * dz], c: s === '1' ? (t === k ? '#5aa0ff' : dark ? '#3d7dd8' : '#3d7dd8') : s === '0' ? (dark ? '#66738a' : '#9aa79c') : COL.orange }); }
    instBoxes(V, g, list, [cw * 0.86, cw * 0.86, Math.max(0.03, dz * 0.82)], { opacity: 1 });
    const path = R.H.slice(0, k + 1).map((c, t) => [X(c.h), -0.02, t * dz]);
    if (path.length > 1) V.curve(g, path, dark ? '#ffcf5c' : '#c48400', { r: Math.min(0.035, dz * 0.25) });
    const c = R.H[k], sc = TM_SC[Math.max(0, R.states.indexOf(c.s)) % 8];
    V.node(g, [X(c.h), 0, k * dz + Math.max(0.12, dz)], 0.11, c.s === 'H' ? COL.t : sc, { glow: true, glowR: 3 });
    V.card(g, [c.s === 'H' ? 'halt' : 'state ' + c.s], [X(c.h), 0, k * dz + Math.max(0.12, dz) + 0.38], { size: 0.85, color: c.s === 'H' ? COL.t : sc, border: c.s === 'H' ? COL.t : sc });
    V.box(g, [X(x0), 0, -0.06], [(R.hi - R.lo + 3) * cw, cw * 1.6, 0.04], dark ? 0x364152 : 0xd5dfcf, { opacity: 0.8 });
    V.card(g, ['t = 0'], [X(R.lo) - 0.8, 0, 0], { size: 0.9, box: false, color: ink3() }); if (k > 2) V.card(g, ['t = ' + k], [X(R.lo) - 0.8, 0, k * dz], { size: 0.9, box: false, color: ink3() });
  },
  legend: () => `<span><i class="lg-dot" style="background:#3d7dd8"></i>a 1 on the tape</span><span><i class="lg-sw" style="border-color:#c9a227"></i>the head’s path</span><span>one row per step, time upward</span>`,
  tiles(st, p) { const R = tmGet(p), k = Math.min(st.k, R.H.length - 1), c = R.H[k]; return [{ l: 'Step', v: fmtInt(k), s: `of ${R.halted ? R.H.length - 1 + ' (halts)' : 'more than ' + (R.H.length - 1)}` }, { l: 'State', v: c.s, s: `${R.states.length} states` }, { l: 'Marks on the tape', v: String(tmOnes(c)), s: 'symbols other than blank and 0' }, { l: 'Tape used', v: String(R.hi - R.lo + 1), s: 'squares' }]; },
  charts(st, p) { const R = tmGet(p), k = Math.min(st.k, R.H.length - 1), H = R.H.slice(0, k + 1); return { c1: { title: 'Marks (1s) on the tape', series: [{ name: 'marks', color: COL.blue, data: H.map((c, t) => [t, tmOnes(c)]) }], xlab: 'step', ylab: 'symbols', y0: 0 }, c2: { title: 'Head position', series: [{ name: 'head', color: COL.gold, data: H.map((c, t) => [t, c.h]) }], xlab: 'step', ylab: 'square' } }; },
  notes: () => '<p>Radó defined the busy beaver function in 1962. Its values: S(1) = 1, S(2) = 6, S(3) = 21, S(4) = 107 (Brady 1983), S(5) = 47,176,870 (the bbchallenge collaboration, verified in Coq in 2024). No algorithm computes S(n): if one did, it would solve the halting problem by running a machine for S(n) steps.</p><p>Turing’s paper also built a <b>universal machine</b> that reads the description of any other machine and imitates it: the idea of the stored-program computer.</p>',
  theory(st, p) {
    const R = tmGet(p), last = R.H[R.H.length - 1], known = { bb2: [6, 4], bb3: [null, 6], bb4: [107, 13] }[p.pre];
    return { def: 'A <b>Turing machine</b> has finitely many states, a tape of squares in both directions, and a table δ(state, symbol) = (symbol to write, move L/R, next state). A function is <b>computable</b> if some machine computes it (the Church–Turing thesis says: if any mechanical procedure does). The busy beaver Σ(n) is the most 1s an n-state, 2-symbol machine can leave when it halts from a blank tape.',
      axTitle: 'This run',
      ax: [['Halts', 'reaches state H', R.halted ? `after ${R.H.length - 1} steps` : `not within ${R.H.length - 1} steps`, R.halted && !R.stuck], ...(known ? [['Steps', 'the known record', known[0] ? `${R.H.length - 1} (record ${known[0]})` : `${R.H.length - 1}`, !known[0] || R.H.length - 1 === known[0]], ['Ones left', `Σ(${p.pre.slice(2)}) = ${known[1]}`, String(tmOnes(last)), tmOnes(last) === known[1]]] : [['Output', 'the tape at the end', [...range(R.hi - R.lo + 1)].map((i) => last.tape.get(R.lo + i) ?? R.M.blank).join('').replace(/^_+|_+$/g, '') || '(blank)', 'text']])],
      der: [{ h: 'Why the halting problem is undecidable', li: ['Suppose H(m, x) decides whether machine m halts on input x.', 'Build D: on input m, run H(m, m); if it says “halts”, loop forever, otherwise halt.', 'D halts on D ⟺ H says D does not halt on D ⟺ D does not halt on D. Contradiction.', 'See the diagonal argument topic for the picture.'] }],
      ex: [['Every algorithm, every program, every proof checker', 'Conway’s Game of Life and rule 110 are Turing-complete'], ['The halting problem; the busy beaver function', 'Hilbert’s tenth problem (Matiyasevich 1970)']] };
  },
});

/* ---------- finite automata ---------- */
const DFA_PRE = {
  div3: { name: 'Binary numbers divisible by 3', A: ['0', '1'], S: ['r0', 'r1', 'r2'], start: 0, acc: [0], d: (s, a) => (2 * s + +a) % 3, re: '(0 | 1(01*0)*1)*', input: '1001', note: 'the state is the remainder so far: reading bit b turns remainder r into 2r + b mod 3' },
  even: { name: 'An even number of 1s', A: ['0', '1'], S: ['even', 'odd'], start: 0, acc: [0], d: (s, a) => (a === '1' ? 1 - s : s), re: '0*(10*10*)*', input: '10110', note: 'one bit of memory: the parity so far' },
  endab: { name: 'Strings over a, b ending in ab', A: ['a', 'b'], S: ['–', 'a', 'ab'], start: 0, acc: [2], d: (s, c) => (c === 'a' ? 1 : s === 1 ? 2 : 0), re: '(a | b)*ab', input: 'babab', note: 'the state remembers how much of “ab” has just been seen' },
  no11: { name: 'No two 1s in a row', A: ['0', '1'], S: ['ok', 'after 1', 'dead'], start: 0, acc: [0, 1], d: (s, a) => (s === 2 ? 2 : a === '0' ? 0 : s === 1 ? 2 : 1), re: '(0 | 10)*(1 | ε)', input: '10100', note: 'the number of accepted strings of length n is a Fibonacci number' },
};
const DFA_C = ['#3d7dd8', '#e0892b', '#8b5fc7', '#2ba3a1'];
const dfaRun = (D, w) => { const out = [D.start]; for (const c of w) out.push(D.d(out[out.length - 1], c)); return out; };
const dfaIn = (p) => [...(p.w || DFA_PRE[p.pre].input)].filter((c) => DFA_PRE[p.pre].A.includes(c)).join('');
scene({
  ax3: null,
  id: 'automata', fam: 'cmp', name: 'Finite automata and regular languages', title: 'Machines with finite memory',
  blurb: 'A finite automaton reads a string one symbol at a time and remembers only which of finitely many states it is in. Kleene (1956) proved that such machines recognise exactly the languages described by <b>regular expressions</b>; Rabin and Scott (1959) showed that guessing (nondeterminism) adds no power. The floor is the machine; the rising thread is the run on your input, one level per symbol.',
  params: [
    { k: 'pre', l: 'Automaton', t: 'sel', o: Object.entries(DFA_PRE).map(([k, d]) => [k, d.name]), def: 'div3' },
    { k: 'w', l: 'Input string (empty: the example)', t: 'text', def: '', live: true, rebuild: true },
  ],
  anim: 'step', rate: 2,
  howto: '<b>Play</b> feeds the input to the machine one symbol per step; the thread climbs one level per symbol and ends on an accepting state (double ring) or not. Type any input. The table lists every short string the machine accepts.',
  hint: 'One level per symbol read · double ring = accepting state',
  init() { return { k: 0 }; },
  step(st, p) { const n = dfaIn(p).length; if (st.k >= n) return false; st.k++; return st.k < n; },
  status: (st, p) => { const D = DFA_PRE[p.pre], w = dfaIn(p), r = dfaRun(D, w); return st.k >= w.length ? (D.acc.includes(r[w.length]) ? 'accepted' : 'rejected') : `read ${st.k} of ${w.length}`; },
  statement: (p, st) => { const D = DFA_PRE[p.pre], w = dfaIn(p), r = dfaRun(D, w); return `${esc(D.name)} &nbsp;<span class="k">input</span> ${esc(w) || 'ε'} &nbsp;<span class="k">verdict</span> ${D.acc.includes(r[w.length]) ? 'accept' : 'reject'} &nbsp;<span class="k">regex</span> ${esc(D.re)}`; },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'The automaton and its run', html: 'Transitions and the language' },
    html: { render(st, p) {
      const D = DFA_PRE[p.pre], w = dfaIn(p), r = dfaRun(D, w), k = Math.min(st.k, w.length), acc = (s) => D.acc.includes(dfaRun(D, s).pop());
      const all = []; for (let n = 0; n <= 5; n++) for (let m = 0; m < D.A.length ** n; m++) { let s = '', x = m; for (let i = 0; i < n; i++) { s = D.A[x % D.A.length] + s; x = Math.floor(x / D.A.length); } all.push(s); }
      const yes = all.filter(acc);
      return `<div class="cells">${[...w].map((c, i) => `<button class="${i === k - 1 ? 'on' : ''}" style="cursor:default;${i < k ? '' : 'opacity:.55'}">${esc(c)}</button>`).join('') || '<span class="hint">empty input ε</span>'}</div>
        <p>After ${k} symbol${k === 1 ? '' : 's'}: state <b style="color:${DFA_C[r[k] % 4]}">${esc(D.S[r[k]])}</b>. ${k === w.length ? (D.acc.includes(r[k]) ? '<b class="yes-t">Accepted.</b>' : '<b class="no-t">Rejected.</b>') : ''} The machine works because ${esc(D.note)}.</p>
        <table class="tt"><tr><th>state</th>${D.A.map((a) => `<th>on ${esc(a)}</th>`).join('')}<th>accepting</th></tr>${D.S.map((s, i) => `<tr${i === r[k] ? ' class="cur"' : ''}><td style="color:${DFA_C[i % 4]};font-weight:700">${esc(s)}${i === D.start ? ' →' : ''}</td>${D.A.map((a) => `<td>${esc(D.S[D.d(i, a)])}</td>`).join('')}<td class="${D.acc.includes(i) ? 'T' : 'F'}">${D.acc.includes(i) ? 'yes' : 'no'}</td></tr>`).join('')}</table>
        <p>Regular expression: <span class="m" style="font-family:var(--f-math)">${esc(D.re)}</span></p>
        <h4 class="sec">Accepted strings up to length 5 (${yes.length} of ${all.length})</h4><div class="cells">${yes.slice(0, 60).map((s) => `<button style="cursor:default">${esc(s) || 'ε'}</button>`).join('')}${yes.length > 60 ? ' …' : ''}</div>`;
    } } }),
  cam: () => ({ th: -1.2, ph: 0.38, r: 9.5, tz: 1.4 }),
  d3(V, st, p, T) {
    const D = DFA_PRE[p.pre], w = dfaIn(p), r = dfaRun(D, w), k = Math.min(st.k, w.length), n = D.S.length, pos = layoutCircle(n, n === 2 ? 1.3 : 1.7, 0, Math.PI / 2 + 0.3), dark = isDark(), dz = Math.min(0.55, 4.2 / Math.max(1, w.length));
    V.clear(V.stat); V.key = null; V.clear(V.dyn); const g = V.dyn;
    V.disc(g, [0, 0, -0.02], 2.7, dark ? 0x2c3646 : 0xe9efe4, { opacity: 0.55 });
    for (let s = 0; s < n; s++) for (const a of D.A) {
      const t = D.d(s, a), same = D.A.filter((b) => D.d(s, b) === t);
      if (same[0] !== a) continue; const lab = same.join(', ');
      if (t === s) { V.loop(g, pos[s], 0.26, ink2Hex(), { dir: unit([pos[s][0], pos[s][1], 0.2]), r: 0.014, R: 0.22 }); V.card(g, [lab], vadd(pos[s], vscale(unit([pos[s][0], pos[s][1], 0]), 0.98)), { size: 1.15, math: true, box: false, color: ink2() }); }
      else { V.arc(g, pos[s], pos[t], ink2Hex(), { lift: 0.4, up: [0, 0, 1], trim: 0.3, r: 0.014 }); const mid = vadd(vscale(vadd(pos[s], pos[t]), 0.5), [0, 0, 0.32]); V.card(g, [lab], vadd(mid, vscale(unit(cross3(vsub(pos[t], pos[s]), [0, 0, 1])), -0.2)), { size: 1.15, math: true, box: false, color: ink2() }); }
    }
    for (let s = 0; s < n; s++) {
      const col = DFA_C[s % 4]; V.node(g, pos[s], 0.22, col, { glow: s === r[k], glowR: 3 });
      if (D.acc.includes(s)) V.torus(g, pos[s], 0.34, 0.025, col, { normal: [0, 0, 1] });
      V.card(g, [D.S[s]], vadd(pos[s], [0, 0, -0.45]), { size: 1.2, color: col, border: col });
      if (s === D.start) V.arrow(g, vadd(pos[s], vscale(unit([pos[s][0], pos[s][1], 0]), 0.9)), vadd(pos[s], vscale(unit([pos[s][0], pos[s][1], 0]), 0.3)), ink2Hex(), 0.018);
    }
    const path = r.slice(0, k + 1).map((s, i) => [pos[s][0], pos[s][1], 0.45 + i * dz]);
    for (let i = 0; i <= k; i++) { const q = path[i], col = DFA_C[r[i] % 4]; V.ball(g, q, 0.07, col); V.curve(g, [q, [q[0], q[1], 0.25]], col, { opacity: 0.2 }); if (i) V.card(g, [w[i - 1]], vadd(vscale(vadd(path[i - 1], q), 0.5), [0.15, 0, 0]), { size: 0.95, math: true, color: dark ? '#ffcf5c' : '#9a6a00', border: dark ? '#ffcf5c' : '#c48400' }); }
    if (path.length > 1) V.curve(g, path, dark ? '#ffcf5c' : '#c48400', { r: 0.022 });
    if (k === w.length) { const q = path[k], ok = D.acc.includes(r[k]); V.card(g, [ok ? 'accept' : 'reject'], vadd(q, [0, 0, 0.4]), { size: 1, color: ok ? COL.t : COL.f, border: ok ? COL.t : COL.f }); }
  },
  legend: () => '<span>double ring: accepting state</span><span>arrow in: start state</span><span><i class="lg-sw" style="border-color:#c9a227"></i>the run, one level per symbol</span>',
  tiles(st, p) { const D = DFA_PRE[p.pre], w = dfaIn(p), r = dfaRun(D, w), cnt = range(9).map((n) => { let c = 0; for (let m = 0; m < D.A.length ** n; m++) { let x = m, s = D.start; for (let i = 0; i < n; i++) { s = D.d(s, D.A[x % D.A.length]); x = Math.floor(x / D.A.length); } if (D.acc.includes(s)) c++; } return c; }); return [{ l: 'States', v: String(D.S.length), s: `alphabet {${D.A.join(', ')}}` }, { l: 'Verdict', v: D.acc.includes(r[w.length]) ? 'accept' : 'reject', s: w || 'ε' }, { l: 'Accepted of length 8', v: fmtInt(cnt[8]), s: `of ${fmtInt(D.A.length ** 8)}` }, { l: 'Memory', v: `${Math.ceil(Math.log2(D.S.length))} bit${D.S.length > 2 ? 's' : ''}`, s: 'whatever the input length' }]; },
  charts(st, p) { const D = DFA_PRE[p.pre], cnt = range(11).map((n) => { let c = 0; for (let m = 0; m < D.A.length ** n; m++) { let x = m, s = D.start; for (let i = 0; i < n; i++) { s = D.d(s, D.A[x % D.A.length]); x = Math.floor(x / D.A.length); } if (D.acc.includes(s)) c++; } return [n, c]; }); return { c1: { title: 'Accepted strings of each length', series: [{ name: 'accepted', color: COL.blue, data: cnt, marks: true }], xlab: 'length', ylab: 'strings', y0: 0 } }; },
  notes: () => '<p>Finite automata came from McCulloch and Pitts’ 1943 model of neurons; Kleene named regular events; Rabin and Scott’s 1959 paper (Turing Award 1976) introduced nondeterminism. Every text editor’s search, every lexer in a compiler and every network packet filter runs one. A language like {aⁿbⁿ} is <b>not</b> regular: by the pumping lemma, a machine with k states cannot count past k.</p>',
  theory(st, p) {
    const D = DFA_PRE[p.pre];
    return { def: 'A <b>deterministic finite automaton</b> (Q, Σ, δ, q₀, F) has finitely many states Q, an alphabet Σ, a transition function δ: Q × Σ → Q, a start state and a set F of accepting states. It accepts w if the run from q₀ on w ends in F. The languages accepted are the <b>regular languages</b>, closed under union, intersection, complement, concatenation and star.',
      axTitle: 'This automaton',
      ax: [['Regular expression', 'Kleene’s theorem', D.re, 'text'], ['Why it works', '', D.note, 'text'], ['Deterministic', 'one transition per state and symbol', `${D.S.length * D.A.length} transitions`, true]],
      der: [{ h: 'The pumping lemma', li: ['If a DFA with k states accepts a string of length ≥ k, its run visits some state twice.', 'The loop between the two visits can be repeated (pumped) any number of times.', 'So {aⁿbⁿ : n ≥ 0} is not regular: pumping changes the number of as but not of bs.'] }],
      ex: [['Binary multiples of 3; even parity; strings ending in ab', 'Lexers, grep, network filters'], ['{aⁿbⁿ}, balanced brackets, palindromes are not regular', 'They need a stack: context-free grammars']] };
  },
});

/* ---------- the diagonal argument ---------- */
const DG = {
  cantor: { name: 'Cantor: the reals are uncountable', row: (i) => `r${i + 1}`, col: (j) => `digit ${j + 1}`, one: '1', zero: '0', newName: 'd', claim: 'Any list of infinite binary sequences (reals in [0, 1]) misses the sequence d that flips the diagonal: d differs from the n-th sequence in its n-th digit.', verdict: (n) => `d differs from every r_i, so no list r₁, r₂, … contains every real.` },
  russell: { name: 'Russell and Cantor: no set maps onto its power set', row: (i) => `f(${i + 1})`, col: (j) => `${j + 1} ∈ ?`, one: '∈', zero: '∉', newName: 'R', claim: 'Given any map f from a set to its subsets, R = { x : x ∉ f(x) } is a subset that f misses: R and f(x) disagree about x itself. With f(x) = “the set x” this is Russell’s paradox.', verdict: (n) => 'R ≠ f(x) for every x: f is not onto.' },
  halting: { name: 'Turing: the halting problem is undecidable', row: (i) => `program ${i + 1}`, col: (j) => `on input ${j + 1}`, one: 'halts', zero: 'loops', newName: 'D', claim: 'If some program H could fill in this table, the program D that does the opposite of the diagonal (loop if program n halts on input n, halt otherwise) would be in the list, as some program d. But D on input d does the opposite of itself.', verdict: (n) => 'D differs from every listed program: the table cannot be computed.' },
  godel: { name: 'Gödel and Tarski: a sentence that talks about itself', row: (i) => `φ${i + 1}(x)`, col: (j) => `x = ⌜φ${j + 1}⌝`, one: 'provable', zero: 'not provable', newName: 'G', claim: 'List the formulas with one free variable; entry (n, m) says whether φₙ(⌜φₘ⌝) is provable. The diagonal formula “φₓ(x) is not provable” is itself some φ_g, and its diagonal entry is the Gödel sentence G: G says “I am not provable”.', verdict: (n) => 'If the theory is consistent, G is true but not provable; by the same diagonal, truth is not definable in arithmetic (Tarski).' },
};
function dgTab(n, seed) { const rng = makeRng(seed * 7919 + 17); return range(n).map(() => range(n).map(() => (rng.uni(0, 1) < 0.5 ? 1 : 0))); }
scene({
  ax3: null,
  id: 'diagonal', fam: 'cmp', name: 'The diagonal argument', title: 'One trick, four theorems',
  blurb: 'Cantor (1891) proved that there are more real numbers than whole numbers with a single move: list them, then change the n-th digit of the n-th one. The same move, the <b>diagonal argument</b>, gives Russell’s paradox (1901), Gödel’s incompleteness theorem (1931), Tarski’s undefinability of truth (1933) and Turing’s halting problem (1936). The grid is the list; the floating row is built from the diagonal and differs from every row.',
  params: [
    { k: 'mode', l: 'Theorem', t: 'sel', o: Object.entries(DG).map(([k, d]) => [k, d.name]), def: 'cantor' },
    { k: 'n', l: 'Rows shown', t: 'int', min: 4, max: 14, def: 9 },
    { k: 'seed', l: 'Shuffle the table', t: 'int', min: 1, max: 99, def: 3 },
  ],
  anim: 'step', rate: 1.5,
  howto: '<b>Play</b> walks down the diagonal: at step n the new row takes the opposite of entry (n, n), and a red link shows where it differs from row n. Whatever the table, the new row escapes it. Change the theorem to see the same picture with different words.',
  hint: 'Gold: the diagonal · floating row: the flipped diagonal · red links: where they differ',
  init() { return { k: 0 }; },
  step(st, p) { if (st.k >= p.n) return false; st.k++; return st.k < p.n; },
  status: (st, p) => (st.k >= p.n ? 'differs from every row' : `checked ${st.k} of ${p.n} rows`),
  statement: (p, st) => { const D = DG[p.mode], k = st ? st.k : 0; return `${esc(D.name)} &nbsp;<span class="k">${D.newName}</span> differs from ${k} of ${p.n} rows`; },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'The table, its diagonal and the escapee', html: 'The argument' },
    html: { render(st, p) {
      const D = DG[p.mode], T = dgTab(p.n, p.seed), n = p.n, k = st.k, sym = (v) => (v ? D.one : D.zero), short = D.one.length > 2;
      return `<p>${esc(D.claim)}</p><table class="tt" style="font-size:${short ? 11 : 12.5}px"><tr><th></th>${range(n).map((j) => `<th>${short ? j + 1 : esc(D.col(j))}</th>`).join('')}</tr>${T.map((row, i) => `<tr><th style="text-align:left">${esc(D.row(i))}</th>${row.map((v, j) => `<td class="${i === j ? (i < k ? 'main' : 'sep') : ''} ${v ? 'T' : 'F'}" style="${i === j ? 'outline:2px solid #c9a227;outline-offset:-2px' : ''}">${short ? (v ? '●' : '○') : sym(v)}</td>`).join('')}</tr>`).join('')}<tr><th style="text-align:left;color:#c9a227">${D.newName}</th>${range(n).map((j) => `<td class="${j < k ? (T[j][j] ? 'F' : 'T') : ''}" style="font-weight:700">${j < k ? (short ? (T[j][j] ? '○' : '●') : sym(1 - T[j][j])) : '?'}</td>`).join('')}</tr></table>
        ${short ? `<p class="hint">● ${esc(D.one)} · ○ ${esc(D.zero)}; columns: ${esc(D.col(0))}, ${esc(D.col(1))}, …</p>` : ''}<p>${k >= n ? `<b class="yes-t">${esc(D.verdict(n))}</b>` : `So far ${D.newName} differs from rows 1 to ${k}.`}</p>`;
    } } }),
  cam: (p) => ({ th: -Math.PI / 2 + 0.25, ph: 0.85, r: 6 + p.n * 0.65, ty: -0.7, tz: 0.3 }),
  camKey: (p) => String(p.n),
  d3(V, st, p, T0) {
    const D = DG[p.mode], T = dgTab(p.n, p.seed), n = p.n, k = st.k, s = 0.42, X = (j) => (j - (n - 1) / 2) * s, Y = (i) => ((n - 1) / 2 - i) * s, dark = isDark(), gold = dark ? '#ffcf5c' : '#c48400';
    V.clear(V.stat); V.key = null; V.clear(V.dyn); const g = V.dyn, list = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = T[i][j], dg = i === j; list.push({ p: [X(j), Y(i), v ? 0.09 : 0.02], s: [1, 1, v ? 1 : 0.22], c: dg ? (v ? gold : dark ? '#7a6630' : '#e5d29a') : v ? (dark ? '#3d7dd8' : '#5b8fd9') : dark ? '#4d5a6e' : '#cfd9ca' }); }
    instBoxes(V, g, list, [s * 0.86, s * 0.86, 0.18]);
    const zN = 1.1, yN = Y(n) - 1.0;
    for (let j = 0; j < n; j++) {
      const v = 1 - T[j][j], on = j < k, q = [X(j), yN, zN];
      V.box(g, q, [s * 0.86, s * 0.86, v ? 0.18 : 0.05], on ? (v ? COL.t : '#7fb795') : dark ? 0x4d5a6e : 0xd8e0d3, { opacity: on ? 1 : 0.35 });
      if (on) { V.curve(g, [vadd(q, [0, 0, -0.05]), [X(j), Y(j), 0.22]], COL.f, { r: 0.012, opacity: 0.85 }); if (j === k - 1) V.glow(g, [X(j), Y(j), 0.25], 0.5, COL.f); }
    }
    V.card(g, [D.newName + ' = the flipped diagonal'], [X(n - 1) + 0.4, yN, zN + 0.5], { size: 1, color: gold, border: gold, center: [0, 0.5] });
    for (let i = 0; i < n; i += Math.max(1, Math.ceil(n / 7))) V.card(g, [D.row(i)], [X(0) - 0.35, Y(i), 0.05], { size: 0.9, box: false, color: ink3(), center: [1, 0.5] });
    V.card(g, ['the list'], [X(n - 1) + 0.5, Y(0) + 0.3, 0.1], { size: 1, box: false, color: ink3(), center: [0, 0.5] });
  },
  legend: () => `<span><i class="lg-dot" style="background:#c9a227"></i>the diagonal: row n, column n</span><span><i class="lg-dot" style="background:${COL.t}"></i>the new row</span><span><i class="lg-sw" style="border-color:${COL.f}"></i>where the new row differs from row n</span>`,
  tiles(st, p) { const D = DG[p.mode]; return [{ l: 'Rows checked', v: `${Math.min(st.k, p.n)} / ${p.n}`, s: 'any list, any length' }, { l: 'New object', v: D.newName, s: D.name.split(':')[0] }, { l: 'Differs from row n', v: 'at n', s: 'the diagonal entry' }, { l: 'Conclusion', v: st.k >= p.n ? 'escapes' : '…', s: D.name.split(': ')[1] }]; },
  notes: () => '<p>Lawvere (1969) showed that all these arguments are one fixed-point theorem in category theory: if a map A → B^A is onto, every map B → B has a fixed point. Since “not” has no fixed point on {true, false}, nothing maps onto the subsets of A (Cantor), and since a program that flips halting has no fixed point, no program decides halting (Turing).</p>',
  theory(st, p) {
    const T = dgTab(p.n, p.seed), d = range(p.n).map((j) => 1 - T[j][j]);
    return { def: 'The <b>diagonal argument</b>: given a table T(i, j), define d(j) = not T(j, j). Then for every i, d differs from row i at position i. Any “list” of objects (sequences, subsets, programs, formulas) indexed by the same things it acts on can therefore be escaped.',
      axTitle: 'Checked on the table shown',
      ax: range(p.n).slice(0, 8).map((i) => [`row ${i + 1}`, `d(${i + 1}) ≠ T(${i + 1}, ${i + 1})`, `${d[i]} vs ${T[i][i]}`, d[i] !== T[i][i]]),
      der: [{ h: 'Cantor’s theorem in general', li: ['Let f: A → P(A) be any map.', 'Put R = { x ∈ A : x ∉ f(x) }.', 'If R = f(r) for some r, then r ∈ R ⟺ r ∉ f(r) = R. Contradiction.', 'So |P(A)| > |A| for every set A, finite or infinite.'] }],
      ex: [['ℝ is uncountable; P(ℕ) is bigger than ℕ', 'There are undecidable problems and unprovable truths'], ['Russell’s set of all sets that do not contain themselves', 'The liar sentence (see Philosophical logic)']] };
  },
});
addCases(
  { id: 'tm-bb3', sid: 'turing', p: { pre: 'bb3' }, play: true, speed: 40, xp: true, title: 'The 3-state busy beaver', note: 'Six 1s from a blank tape before halting. No 3-state machine leaves more.' },
  { id: 'tm-bb4', sid: 'turing', p: { pre: 'bb4' }, play: true, speed: 80, xp: true, title: 'The 4-state champion: 107 steps', note: 'Brady proved in 1983 that no 4-state machine runs longer before halting. The tower shows its zig-zag growth.' },
  { id: 'tm-inc', sid: 'turing', p: { pre: 'inc', input: '1011' }, play: true, speed: 20, title: 'Binary increment', note: 'Run to the right end, then carry: 1011 + 1 = 1100.' },
  { id: 'tm-add', sid: 'turing', p: { pre: 'add', input: '111+11' }, play: true, speed: 20, title: 'Unary addition', note: '3 + 2 = 5: replace the plus sign with a 1 and erase the last 1.' },
  { id: 'fa-div3', sid: 'automata', p: { pre: 'div3', w: '1001' }, play: true, speed: 20, xp: true, title: 'Divisible by 3', note: '1001 is nine. The run tracks the remainder: 1, 2, 1, 0, accept.' },
  { id: 'fa-no11', sid: 'automata', p: { pre: 'no11', w: '1010010' }, play: true, speed: 20, title: 'No two 1s in a row', note: 'The counts of accepted strings, 1, 2, 3, 5, 8, 13, are the Fibonacci numbers (chart in Fig. 2).' },
  { id: 'dg-cantor', sid: 'diagonal', p: { mode: 'cantor', n: 9 }, play: true, speed: 20, xp: true, title: 'Cantor’s diagonal', note: 'Flip the diagonal, and the new sequence escapes every row of the list.' },
  { id: 'dg-halt', sid: 'diagonal', p: { mode: 'halting', n: 8, seed: 5 }, play: true, speed: 20, xp: true, title: 'The halting problem', note: 'The program that does the opposite of the diagonal cannot be in the list of programs.' },
  { id: 'dg-godel', sid: 'diagonal', p: { mode: 'godel', n: 8, seed: 11 }, play: true, speed: 20, title: 'Gödel’s sentence', note: 'The diagonal formula “φₓ(x) is not provable” applied to itself says “I am not provable”.' },
);
