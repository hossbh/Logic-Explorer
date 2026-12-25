/* =====================================================================
   Family: Aristotelian term logic. The square, hexagon and cube of
   opposition; the syllogism on 3-D Venn diagrams
   ===================================================================== */
/* ---------- the cube of opposition ---------- */
const SQ_V = { bot: [0, 0, 0], A: [1, 0, 0], E: [0, 1, 0], Y: [0, 0, 1], U: [1, 1, 0], I: [1, 0, 1], O: [0, 1, 1], top: [1, 1, 1] };
const SQ_LBL = {
  quant: { A: ['A', 'every S is P'], E: ['E', 'no S is P'], I: ['I', 'some S is P'], O: ['O', 'some S is not P'], U: ['U', 'all or none'], Y: ['Y', 'some but not all'], top: ['⊤', 'always true'], bot: ['⊥', 'never true'] },
  modal: { A: ['□p', 'necessary'], E: ['□¬p', 'impossible'], I: ['◇p', 'possible'], O: ['◇¬p', 'not necessary'], U: ['□p ∨ □¬p', 'non-contingent'], Y: ['◇p ∧ ◇¬p', 'contingent'], top: ['⊤', 'always true'], bot: ['⊥', 'never true'] },
};
/* map a 0/1 vector to a point with ⊥ at the bottom and ⊤ at the top: the cube stands on a corner */
function sqPos(v) { const c = [v[0] - 0.5, v[1] - 0.5, v[2] - 0.5], u = unit([1, 1, 1]), e1 = unit([1, -1, 0]), e2 = cross3(u, e1); return [dot(c, e1) * 2.2, dot(c, e2) * 2.2, dot(c, u) * 2.2]; }
function sqTruth(reg, read) {
  const n = (k) => reg.filter((r) => r === k).length, S = n(1) + n(2), SP = n(2), SnP = n(1);
  const A = read === 'medieval' ? S > 0 && SnP === 0 : SnP === 0, E = SP === 0, I = SP > 0, O = read === 'medieval' ? SnP > 0 || S === 0 : SnP > 0;
  return { A, E, I, O, U: A || E, Y: I && O, top: true, bot: false, S, SP, SnP };
}
const SQ_REL = [['A', 'O', 'contradictory'], ['E', 'I', 'contradictory'], ['U', 'Y', 'contradictory'], ['A', 'E', 'contrary'], ['A', 'Y', 'contrary'], ['E', 'Y', 'contrary'], ['I', 'O', 'subcontrary'], ['I', 'U', 'subcontrary'], ['O', 'U', 'subcontrary'], ['A', 'I', 'subaltern'], ['E', 'O', 'subaltern'], ['A', 'U', 'subaltern'], ['E', 'U', 'subaltern'], ['Y', 'I', 'subaltern'], ['Y', 'O', 'subaltern']];
const SQ_RC = { contradictory: '#d24a3c', contrary: '#3d7dd8', subcontrary: '#3a9d5d', subaltern: '#8a929c' };
const sqRelOK = (rel, a, b) => (rel === 'contradictory' ? a !== b : rel === 'contrary' ? !(a && b) : rel === 'subcontrary' ? a || b : !a || b);
const SQ_PRE = { all: [2, 2, 2, 0, 3, 3, 0, 0], none: [1, 1, 1, 0, 3, 3, 3, 0], some: [2, 1, 2, 0, 3, 0, 1, 0], emptyS: [0, 3, 3, 0, 0, 3, 0, 0] };
function sqShow(view) { return view === 'square' ? ['A', 'E', 'I', 'O'] : view === 'hexagon' ? ['A', 'E', 'I', 'O', 'U', 'Y'] : Object.keys(SQ_V); }
scene({
  ax3: null,
  id: 'square', fam: 'trm', name: 'The square, hexagon and cube of opposition', title: 'Opposition: square → hexagon → cube',
  blurb: 'Aristotle’s four forms A, E, I, O stand in four relations: contradictories never agree, contraries are never both true, subcontraries never both false, and subalterns pass truth downward. Blanché’s hexagon adds U (all or none) and Y (some but not all). All of it sits inside one <b>cube</b>, the Boolean algebra of three cases, standing on a corner: look straight down and the hexagon appears.',
  params: [
    { k: 'view', l: 'Diagram', t: 'sel', o: [['square', 'Square of opposition (A E I O)'], ['hexagon', 'Hexagon (Blanché, 1953)'], ['cube', 'Cube: the Boolean algebra of three cases']], def: 'cube', live: true },
    { k: 'interp', l: 'Reading', t: 'sel', o: [['quant', 'Quantifiers: every, no, some'], ['modal', 'Modalities: necessary, possible']], def: 'quant', live: true },
    { k: 'read', l: 'Existential import', t: 'sel', o: [['modern', 'Modern (Boole–Frege): “every S” is true if there are no S'], ['medieval', 'Medieval: affirmatives claim that S exists']], def: 'modern', live: true },
    { k: 'pre', l: 'Start from', t: 'sel', o: [['all', 'every S is P'], ['none', 'no S is P'], ['some', 'some S are P, some not'], ['emptyS', 'there are no S at all']], def: 'some', g: 'obj' },
    { k: 'rels', l: 'Show relations', t: 'bool', def: true, g: 'disp', live: true },
  ],
  howto: 'Click the dots in the Venn diagram (right) to move individuals between the regions S only, S and P, P only, and outside. The vertices of the 3-D diagram light up green when true and red when false; a relation line turns dashed when your model breaks it. Use <b>Top</b> to look along the ⊥–⊤ diagonal and see the hexagon.',
  hint: 'Click the dots to move individuals · Top looks down the cube’s diagonal',
  init(p, prev) { return { reg: SQ_PRE[p.pre].slice() }; },
  keep: ['reg'],
  status: (st, p) => { const t = sqTruth(st.reg, p.read); return t.S === 0 ? 'S is empty' : `${t.S} S, ${t.SP} of them P`; },
  statement: (p) => (p.interp === 'quant' ? `A: ∀x(Sx → Px) &nbsp; E: ∀x(Sx → ¬Px) &nbsp; I: ∃x(Sx ∧ Px) &nbsp; O: ∃x(Sx ∧ ¬Px) &nbsp;<span class="k">reading</span> ${p.read === 'modern' ? 'modern' : 'medieval (A and I claim S exists)'}` : `□p: p in every accessible world &nbsp; ◇p: p in some accessible world &nbsp;<span class="k">worlds</span> S = accessible, P = where p is true`),
  layout: () => ({ panes: ['3d', 'side'], cls: 'c2w', caps: { v3: 'The cube of opposition (⊥ at the bottom, ⊤ at the top)', side: 'A model: individuals in S and P' },
    side: { pan: false, zoom: false, axes: 'none', dom: () => ({ x0: -2.25, x1: 2.25, y0: -1.55, y1: 1.6 }),
      draw(c, pl, st, p, T) {
        const lb = p.interp === 'quant' ? ['S', 'P'] : ['accessible', 'p'];
        pl.poly(c, [[-2.15, -1.45], [2.15, -1.45], [2.15, 1.45], [-2.15, 1.45]], null, T.rule2, 1.2);
        pl.circle(c, -0.55, 0, 1.08, COL.blue, 2, rgba(COL.blue, 0.08)); pl.circle(c, 0.55, 0, 1.08, COL.orange, 2, rgba(COL.orange, 0.08));
        pl.text(c, -1.25, 1.2, lb[0], { font: 'italic 18px "STIX Two Text", serif', col: COL.blue, align: 'center' }); pl.text(c, 1.25, 1.2, lb[1], { font: 'italic 18px "STIX Two Text", serif', col: COL.orange, align: 'center' });
        pl.text(c, -2.05, -1.32, p.interp === 'quant' ? 'the universe' : 'all worlds', { font: '11px Archivo, sans-serif', col: T.ink3 });
        sqTokens(st).forEach(([x, y], i) => { pl.dot(c, x, y, 9, [T.ink3, COL.blue, COL.purple, COL.orange][st.reg[i]], T.field, 2); pl.text(c, x, y, String(i + 1), { font: '600 10px Archivo, sans-serif', col: '#fff', align: 'center', halo: false }); });
        const t = sqTruth(st.reg, p.read); if (t.S === 0) pl.text(c, -0.95, -0.2, p.interp === 'quant' ? 'S is empty' : 'no world is accessible', { font: '600 13px Archivo, sans-serif', col: COL.red, align: 'center' });
      },
      click(st, p, x, y) { const tk = sqTokens(st); let best = -1, bd = 0.25; tk.forEach(([a, b], i) => { const d = Math.hypot(a - x, b - y); if (d < bd) { bd = d; best = i; } }); if (best >= 0) st.reg[best] = (st.reg[best] + 1) % 4; },
      read: (st, p, x, y) => { const inS = Math.hypot(x + 0.55, y) < 1.08, inP = Math.hypot(x - 0.55, y) < 1.08; return inS && inP ? 'S and P' : inS ? 'S, not P' : inP ? 'P, not S' : 'neither'; } } }),
  cam: () => ({ th: -0.6, ph: 0.28, r: 6.2, tz: 0 }),
  d3(V, st, p, T) {
    const dark = isDark(), show = sqShow(p.view), t = sqTruth(st.reg, p.read), L = SQ_LBL[p.interp];
    if (V.setKey('sq' + p.view + p.interp + p.rels + dark)) {
      const g = V.stat;
      /* cube edges = entailment (Hasse diagram); faint where a vertex is hidden */
      const ks = Object.keys(SQ_V), E = [];
      for (const a of ks) for (const b of ks) { const va = SQ_V[a], vb = SQ_V[b]; if (va.reduce((s, x, i) => s + Math.abs(x - vb[i]), 0) === 1 && va.reduce((s, x) => s + x, 0) < vb.reduce((s, x) => s + x, 0)) E.push([a, b]); }
      for (const [a, b] of E) { const vis = show.includes(a) && show.includes(b); V.curve(g, [sqPos(SQ_V[a]), sqPos(SQ_V[b])], dark ? 0x9aa5b5 : 0x66726a, { opacity: vis ? 0.55 : 0.12, dash: vis ? 0 : 0.05 }); }
      if (p.view !== 'cube') { const hx = ['A', 'U', 'E', 'O', 'Y', 'I']; V.curve(g, [...hx, 'A'].filter((k) => show.includes(k)).map((k) => vadd(sqPos(SQ_V[k]), [0, 0, 0])), dark ? 0x4d5a6e : 0xc9d4c3, { opacity: 0.4 }); }
      V.curve(g, [sqPos(SQ_V.bot), sqPos(SQ_V.top)], dark ? 0x9aa5b5 : 0x9eae98, { dash: 0.06, opacity: 0.5 });
    }
    V.clear(V.dyn); const g = V.dyn;
    for (const k of Object.keys(SQ_V)) {
      const vis = show.includes(k), q = sqPos(SQ_V[k]), tv = t[k], col = tv ? COL.t : COL.f;
      if (!vis) { V.ball(g, q, 0.05, dark ? 0x4d5a6e : 0xc9d4c3); continue; }
      V.node(g, q, 0.13, col, { glow: true, glowR: 2.6 });
      V.card(g, [L[k][0], L[k][1]], vadd(q, [0, 0, 0.2]), { size: 0.85, center: [0.5, 0], math: true, color: col, border: col });
    }
    if (p.rels) for (const [a, b, rel] of SQ_REL) {
      if (!show.includes(a) || !show.includes(b)) continue;
      const ok = sqRelOK(rel, t[a], t[b]), pa = sqPos(SQ_V[a]), pb = sqPos(SQ_V[b]);
      if (rel === 'subaltern') { if (!ok) V.arc(g, pa, pb, COL.f, { lift: 0, r: 0.016, trim: 0.18 }); continue; }
      V.curve(g, [pa, pb], SQ_RC[rel], { r: ok ? 0.014 : 0, dash: ok ? 0 : 0.05, opacity: ok ? 0.85 : 1 });
    }
  },
  legend: (st, p) => `<span><i class="lg-dot" style="background:${COL.t}"></i>true in your model</span><span><i class="lg-dot" style="background:${COL.f}"></i>false</span>` + Object.entries(SQ_RC).map(([k, c]) => `<span><i class="lg-sw" style="border-color:${c}"></i>${k}${k === 'subaltern' ? ' (cube edges: truth flows upward)' : ''}</span>`).join('') + '<span>dashed: the relation fails in your model</span>',
  tiles(st, p) {
    const t = sqTruth(st.reg, p.read), show = sqShow(p.view), rel = SQ_REL.filter(([a, b]) => show.includes(a) && show.includes(b)), bad = rel.filter(([a, b, r]) => !sqRelOK(r, t[a], t[b]));
    return [{ l: 'Individuals in S', v: String(t.S), s: `${t.SP} also in P, ${t.SnP} not` }, { l: 'True statements', v: show.filter((k) => t[k]).map((k) => SQ_LBL[p.interp][k][0]).join(' ') || '–', s: 'green vertices' },
      { l: 'Relations that hold', v: `${rel.length - bad.length} / ${rel.length}`, s: bad.length ? `broken: ${bad.map(([a, b]) => SQ_LBL[p.interp][a][0] + '–' + SQ_LBL[p.interp][b][0]).join(', ')}` : 'the diagram is intact' },
      { l: 'Exactly one of A, E, Y', v: pill([t.A, t.E, t.Y].filter(Boolean).length === 1), s: 'the three cases partition the models' }];
  },
  notes(st, p) {
    const t = sqTruth(st.reg, p.read);
    return t.S === 0 ? `<p><b>S is empty.</b> ${p.read === 'modern' ? 'In the modern reading “every S is P” and “no S is P” are both vacuously true, so A and E are no longer contraries, I and O are both false, and A no longer implies I. The square breaks: this is why Boole and Frege’s logic has only the two diagonals.' : 'In the medieval reading A (and I) claim that some S exists, so both are false; O, its contradictory, is true. Every relation of the square survives.'}</p>` : '<p>With at least one S, the three cases A (all), E (none) and Y (some but not all) exclude each other and one of them must hold. Every other statement is a disjunction of cases, so the eight Boolean combinations form a <b>cube</b>, with contradictories at opposite corners.</p>';
  },
  theory(st, p) {
    const t = sqTruth(st.reg, p.read), L = SQ_LBL[p.interp];
    return { def: 'Two statements are <b>contradictory</b> if they always differ in truth value, <b>contrary</b> if they cannot both be true, <b>subcontrary</b> if they cannot both be false, and one is <b>subaltern</b> to another if it follows from it. In the Boolean algebra of the three cases {A, E, Y} every statement is a set of cases; contradiction is complement, and the hexagon is the cube seen along its main diagonal (Smessaert and Demey’s logical geometry).',
      axTitle: 'The relations, checked on your model',
      ax: SQ_REL.filter(([a, b]) => sqShow(p.view).includes(a) && sqShow(p.view).includes(b)).map(([a, b, rel]) => [rel[0].toUpperCase() + rel.slice(1), `${L[a][0]} – ${L[b][0]}`, `${L[a][0]} is ${t[a] ? 'true' : 'false'}, ${L[b][0]} is ${t[b] ? 'true' : 'false'}`, sqRelOK(rel, t[a], t[b])]),
      der: [{ h: 'Why the square needs S to exist', li: ['Modern reading: A = ∀x(Sx → Px), I = ∃x(Sx ∧ Px).', 'If nothing is S, ∀x(Sx → Px) is vacuously true and ∃x(Sx ∧ Px) false: A does not imply I.', `In your model S has ${t.S} member${t.S === 1 ? '' : 's'}: ${t.S ? 'the square holds.' : p.read === 'modern' ? 'so the contrary, subcontrary and subaltern relations fail.' : 'the medieval reading (A claims existence, O does not) still keeps every relation.'}`] },
        { h: 'From the hexagon to the cube', li: ['The three cases partition the non-empty models: A (all S are P), E (no S is P), Y (some are, some are not).', 'Each statement is a union of cases: I = A ∪ Y, O = E ∪ Y, U = A ∪ E; ⊤ = all three, ⊥ = none. That is 2³ = 8 statements: a cube.', 'The cube stands on ⊥; the atoms A, E, Y sit at height ⅓ and the co-atoms I, O, U at ⅔. Looking down the diagonal, they alternate around a hexagon: contraries form one triangle, subcontraries the other, and contradictories cross through the centre.'] },
        { h: 'The same shape for modalities', li: ['Read S as the accessible worlds and P as the worlds where p holds: A becomes □p, E becomes □¬p, I becomes ◇p, O becomes ◇¬p.', 'Existential import becomes the requirement that some world is accessible: the D axiom □p → ◇p of deontic logic (“ought implies may”).'] }],
      ex: [['Every human is mortal / Some human is not mortal: contradictory', 'Every swan is white / No swan is white: contrary (both false in our world)', 'Some numbers are even / Some numbers are not even: subcontrary (both true)'], ['“Every unicorn has a horn” and “no unicorn has a horn” are both true in the modern reading: not contraries', 'Two statements about different subjects stand in no relation of opposition']] };
  },
});
function sqTokens(st) {
  const slots = { 0: [[-1.75, 1.05], [1.75, 1.05], [-1.8, -1.05], [1.8, -1.05], [0, 1.3], [0, -1.3], [-1.95, 0], [1.95, 0]], 1: [[-0.95, 0.45], [-1.2, -0.1], [-0.95, -0.55], [-1.35, 0.4], [-0.75, 0.0], [-1.4, -0.45], [-0.7, 0.62], [-0.7, -0.62]], 2: [[0, 0.45], [0, 0], [0, -0.45], [0, 0.78], [0, -0.78], [-0.2, 0.22], [0.2, -0.22], [0.2, 0.22]], 3: [[0.95, 0.45], [1.2, -0.1], [0.95, -0.55], [1.35, 0.4], [0.75, 0.0], [1.4, -0.45], [0.7, 0.62], [0.7, -0.62]] };
  const used = { 0: 0, 1: 0, 2: 0, 3: 0 }; return st.reg.map((r) => slots[r][used[r]++ % 8]);
}

/* ---------- the syllogism ---------- */
const SY_FIG = { 1: [['M', 'P'], ['S', 'M']], 2: [['P', 'M'], ['S', 'M']], 3: [['M', 'P'], ['M', 'S']], 4: [['P', 'M'], ['M', 'S']] };
const SY_NAMES = { '1AAA': 'Barbara', '1EAE': 'Celarent', '1AII': 'Darii', '1EIO': 'Ferio', '1AAI': 'Barbari', '1EAO': 'Celaront', '2EAE': 'Cesare', '2AEE': 'Camestres', '2EIO': 'Festino', '2AOO': 'Baroco', '2EAO': 'Cesaro', '2AEO': 'Camestros', '3IAI': 'Disamis', '3AII': 'Datisi', '3OAO': 'Bocardo', '3EIO': 'Ferison', '3AAI': 'Darapti', '3EAO': 'Felapton', '4AEE': 'Calemes', '4IAI': 'Dimatis', '4EIO': 'Fresison', '4AAI': 'Bamalip', '4EAO': 'Fesapo', '4AEO': 'Calemos' };
const SY_BIT = { S: 1, M: 2, P: 4 };
const syHolds = (f, a, b, N) => { const A = SY_BIT[a], B = SY_BIT[b]; for (let r = 1; r < 8; r++) { if (!((N >> r) & 1)) continue; const inA = r & A, inB = r & B; if (f === 'I' && inA && inB) return true; if (f === 'O' && inA && !inB) return true; if (f === 'A' && inA && !inB) return false; if (f === 'E' && inA && inB) return false; } return f === 'A' || f === 'E'; };
const syNonEmpty = (N) => ['S', 'M', 'P'].every((t) => range(7).some((i) => ((N >> (i + 1)) & 1) && ((i + 1) & SY_BIT[t])));
/* N is a 8-bit mask of non-empty regions (bit r for region r = S·1 + M·2 + P·4; region 0 is outside) */
function syCheck(fig, mood, imp) {
  const [pr1, pr2] = SY_FIG[fig], cx = [];
  for (let N = 0; N < 256; N += 2) {
    if (imp && !syNonEmpty(N)) continue;
    if (syHolds(mood[0], pr1[0], pr1[1], N) && syHolds(mood[1], pr2[0], pr2[1], N) && !syHolds(mood[2], 'S', 'P', N)) cx.push(N);
  }
  return { valid: !cx.length, cx };
}
const SY_DIST = { A: [1, 0], E: [1, 1], I: [0, 0], O: [0, 1] };
function syRules(fig, mood) {
  const [pr1, pr2] = SY_FIG[fig], d = (f, which) => SY_DIST[f][which], dist = (prem, f, term) => (prem[0] === term ? d(f, 0) : prem[1] === term ? d(f, 1) : 0);
  const mid = dist(pr1, mood[0], 'M') || dist(pr2, mood[1], 'M');
  const maj = !d(mood[2], 1) || dist(pr1, mood[0], 'P'), min = !d(mood[2], 0) || dist(pr2, mood[1], 'S');
  const neg = (f) => f === 'E' || f === 'O', nn = neg(mood[0]) && neg(mood[1]), qual = (neg(mood[0]) || neg(mood[1])) === neg(mood[2]);
  const univ = (f) => f === 'A' || f === 'E', exi = !(univ(mood[0]) && univ(mood[1]) && !univ(mood[2]));
  return [['The middle term is distributed at least once', !!mid], ['Illicit major: P distributed in the conclusion ⇒ distributed in its premise', !!maj], ['Illicit minor: S distributed in the conclusion ⇒ distributed in its premise', !!min], ['Not both premises negative', !nn], ['A negative premise ⇔ a negative conclusion', qual], ['(Modern) Two universal premises give no particular conclusion', exi]];
}
const SY_TERMS = { greeks: ['Greeks', 'humans', 'mortals'], cats: ['cats', 'mammals', 'animals'], sq: ['squares', 'rectangles', 'polygons'], uni: ['unicorns', 'horses', 'animals'], abc: ['S', 'M', 'P'] };
const SY_RCOL = { 1: '#3d7dd8', 2: '#c9a227', 4: '#d24a3c', 3: '#3a9d5d', 6: '#e0892b', 5: '#8b5fc7', 7: '#eaeaea' };
const syForm = (f, a, b, T) => ({ A: `Every ${a} is ${b}`, E: `No ${a} is ${b}`, I: `Some ${a} is ${b}`, O: `Some ${a} is not ${b}` }[f]).replace(/\b([SMP])\b/g, (m) => T[m]);
const SY_CEN = { S: [-0.55, -0.34, 0], M: [0, 0.6, 0], P: [0.55, -0.34, 0] }, SY_R = 0.92;
let SY_PTS = null;
function syPoints() {
  if (SY_PTS) return SY_PTS; const rng = makeRng(7), out = {}; for (let r = 1; r < 8; r++) out[r] = [];
  for (let i = 0; i < 26000; i++) { const q = [rng.uni(-1.6, 1.6), rng.uni(-1.45, 1.65), rng.uni(-0.95, 0.95)]; let r = 0; for (const t of ['S', 'M', 'P']) if (dist(q, SY_CEN[t]) < SY_R) r |= SY_BIT[t]; if (r) out[r].push(q); }
  SY_PTS = out; return out;
}
const syCentroid = (r) => { const P = syPoints()[r]; return [0, 1, 2].map((k) => mean(P.map((q) => q[k]))); };
scene({
  ax3: null,
  id: 'syllogism', fam: 'trm', name: 'The syllogism: 256 moods on 3-D Venn diagrams', title: 'Aristotle’s syllogistic, decided by diagrams',
  blurb: 'A syllogism has two premises and a conclusion, each of the form A, E, I or O, linking the subject S, the middle term M and the predicate P. Four figures × 4³ moods = 256 forms. The three spheres are the classes S, M and P; their 7 regions fill with points. A universal premise <b>empties</b> regions, a particular one <b>marks</b> a region as inhabited. The form is valid when the conclusion can be read off the result.',
  params: [
    { k: 'fig', l: 'Figure', t: 'sel', o: [['1', '1: M–P, S–M'], ['2', '2: P–M, S–M'], ['3', '3: M–P, M–S'], ['4', '4: P–M, M–S']], def: '1' },
    { k: 'm1', l: 'Major premise', t: 'sel', o: [['A', 'A: every … is …'], ['E', 'E: no … is …'], ['I', 'I: some … is …'], ['O', 'O: some … is not …']], def: 'A' },
    { k: 'm2', l: 'Minor premise', t: 'sel', o: [['A', 'A'], ['E', 'E'], ['I', 'I'], ['O', 'O']], def: 'A' },
    { k: 'm3', l: 'Conclusion', t: 'sel', o: [['A', 'A'], ['E', 'E'], ['I', 'I'], ['O', 'O']], def: 'A' },
    { k: 'imp', l: 'Assume S, M and P are not empty (Aristotle)', t: 'bool', def: false },
    { k: 'terms', l: 'Terms', t: 'sel', o: [['greeks', 'Greeks, humans, mortals'], ['cats', 'cats, mammals, animals'], ['sq', 'squares, rectangles, polygons'], ['uni', 'unicorns, horses, animals'], ['abc', 'S, M, P']], def: 'greeks', g: 'disp', live: true },
  ],
  anim: 'step', rate: 0.9,
  howto: 'Choose a figure and mood, or click any cell of the 256-mood table on the right. <b>Play</b> or <b>Step</b> applies the major premise, then the minor premise, then reads the conclusion. For an invalid form the diagram shows a counter-model: a way of filling the regions that makes both premises true and the conclusion false.',
  hint: 'Step: premise 1, premise 2, verdict · click a cell in the table',
  init(p) { return { k: 0 }; },
  step(st) { st.k++; return st.k < 3; },
  status: (st) => ['the three classes', 'major premise applied', 'minor premise applied', 'verdict'][st.k],
  statement: (p) => { const T = Object.fromEntries(['S', 'M', 'P'].map((t, i) => [t, SY_TERMS[p.terms][i]])), [a, b] = SY_FIG[p.fig], key = p.fig + p.m1 + p.m2 + p.m3; return `${esc(syForm(p.m1, a[0], a[1], T))}; ${esc(syForm(p.m2, b[0], b[1], T)).toLowerCase()}; so ${esc(syForm(p.m3, 'S', 'P', T)).toLowerCase()} &nbsp;<span class="k">form</span> ${key.slice(1)}-${p.fig}${SY_NAMES[key] ? ' (' + SY_NAMES[key] + ')' : ''}`; },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'S, M, P as spheres: 7 regions', html: 'The argument and all 256 moods' },
    html: {
      render(st, p) {
        const T = Object.fromEntries(['S', 'M', 'P'].map((t, i) => [t, SY_TERMS[p.terms][i]])), [a, b] = SY_FIG[p.fig], r = syCheck(p.fig, p.m1 + p.m2 + p.m3, p.imp), key = p.fig + p.m1 + p.m2 + p.m3;
        const L = 'AEIO'.split(''); let grid = '<table class="tt" style="font-size:11px"><tr><th></th>' + range(16).map((i) => `<th>${L[i >> 2]}${L[i & 3]}</th>`).join('') + '</tr>';
        for (const f of ['1', '2', '3', '4']) for (const c of L) { grid += `<tr><th>${f}·${c}</th>`; for (let i = 0; i < 16; i++) { const m = L[i >> 2] + L[i & 3] + c, v0 = syCheck(f, m, false).valid, v1 = syCheck(f, m, true).valid, on = f === p.fig && m === p.m1 + p.m2 + p.m3; grid += `<td class="${v0 ? 'T' : v1 ? 'U' : ''}${on ? ' main' : ''}" data-mood="${f}${m}" title="${f}${m}${SY_NAMES[f + m] ? ' ' + SY_NAMES[f + m] : ''}" style="cursor:pointer;padding:1px 3px">${v0 || v1 ? '●' : '·'}</td>`; } grid += '</tr>'; }
        grid += '</table>';
        return `<h4>The argument</h4><p class="fbig" style="white-space:normal;font-size:15px">${esc(syForm(p.m1, a[0], a[1], T))}.<br>${esc(syForm(p.m2, b[0], b[1], T))}.<br>∴ ${esc(syForm(p.m3, 'S', 'P', T))}.</p>
          <p>${st.k < 3 ? 'Step through to the verdict, or read it now:' : ''} ${r.valid ? `<b class="yes-t">Valid</b>${p.imp ? ' (given that the terms are not empty)' : ''}${SY_NAMES[key] ? `: this is <b>${SY_NAMES[key]}</b>.` : '.'}` : `<b class="no-t">Invalid</b>: ${r.cx.length} of the ${p.imp ? 'models with non-empty terms' : '128 ways to fill the regions'} make the premises true and the conclusion false.`}</p>
          <h4 class="sec">All 256 moods (rows: figure · conclusion; columns: premises)</h4>${grid}<p class="hint"><span class="pill T">●</span> valid outright (15) · <span class="pill U">●</span> valid only if the terms are not empty (9 more) · click a cell to open it.</p>`;
      },
      click(st, p, el) { const c = el.closest('[data-mood]'); if (!c) return false; const m = c.dataset.mood; S.pp.syllogism = Object.assign({}, S.pp.syllogism || {}, { fig: m[0], m1: m[1], m2: m[2], m3: m[3] }); CUR.p = curP(); buildSetup(); restart(); updStatement(); return true; },
    } }),
  cam: () => ({ th: -1.25, ph: 0.62, r: 5.2, tz: 0.1, ty: 0.1 }),
  d3(V, st, p, T) {
    const dark = isDark(), Tm = Object.fromEntries(['S', 'M', 'P'].map((t, i) => [t, SY_TERMS[p.terms][i]])), pts = syPoints();
    if (V.setKey('sy' + dark + p.terms)) {
      const g = V.stat;
      for (const t of ['S', 'M', 'P']) {
        const c = SY_CEN[t], col = SY_RCOL[SY_BIT[t]];
        V.ball(g, c, SY_R, col, { opacity: 0.06, seg: 48 });
        V.curve(g, range(97).map((i) => vadd(c, [SY_R * Math.cos((i / 96) * TAU), SY_R * Math.sin((i / 96) * TAU), 0])), col, { opacity: 0.85 });
        const lp = vadd(c, vscale(unit(vsub(c, [0, 0, 0])), SY_R + 0.25)); V.card(g, [t, Tm[t]], [lp[0], lp[1], 0.15], { size: 0.8, color: col, border: col, math: false });
      }
    }
    V.clear(V.dyn); const g = V.dyn;
    const [pr1, pr2] = SY_FIG[p.fig], mood = p.m1 + p.m2 + p.m3, empty = new Set(), marks = [];
    const apply = (f, a, b) => { const A = SY_BIT[a], B = SY_BIT[b]; const rs = range(7).map((i) => i + 1); if (f === 'A') rs.filter((r) => r & A && !(r & B)).forEach((r) => empty.add(r)); else if (f === 'E') rs.filter((r) => r & A && r & B).forEach((r) => empty.add(r)); else marks.push(rs.filter((r) => (r & A) && (f === 'I' ? r & B : !(r & B)))); };
    if (st.k >= 1) apply(mood[0], pr1[0], pr1[1]);
    if (st.k >= 2) apply(mood[1], pr2[0], pr2[1]);
    for (let r = 1; r < 8; r++) {
      const P = pts[r], e = empty.has(r);
      V.points(g, P.filter((_, i) => i % (e ? 3 : 1) === 0), e ? (dark ? 0x4d5a6e : 0xc9d4c3) : SY_RCOL[r], e ? 1.6 : 2.4, { opacity: e ? 0.25 : 0.75 });
    }
    marks.forEach((rs) => { const live = rs.filter((r) => !empty.has(r)); if (!live.length) return; const q = [0, 1, 2].map((k) => mean(live.map((r) => syCentroid(r)[k]))); V.node(g, q, 0.07, dark ? 0xffcf5c : 0xc48400, { glow: true }); V.card(g, [live.length > 1 ? 'X (on the line)' : 'X'], vadd(q, [0, 0, 0.12]), { size: 0.75, center: [0.5, 0], color: dark ? '#ffcf5c' : '#8a5d00' }); });
    if (st.k >= 3) {
      const r = syCheck(p.fig, mood, p.imp), A = SY_BIT.S, B = SY_BIT.P, f = mood[2];
      const need = range(7).map((i) => i + 1).filter((x) => (x & A) && (f === 'A' || f === 'O' ? !(x & B) : x & B));
      need.forEach((x) => V.glow(g, syCentroid(x), 0.55, r.valid ? COL.t : COL.f, { opacity: 0.8 }));
      if (!r.valid) { const N = r.cx[0], wrong = range(7).map((i) => i + 1).filter((x) => (N >> x) & 1); wrong.forEach((x) => V.card(g, ['inhabited'], vadd(syCentroid(x), [0, 0, 0.3]), { size: 0.6, color: COL.f, border: COL.f })); }
      V.card(g, [r.valid ? 'VALID' : 'INVALID', r.valid ? 'the conclusion is already in the diagram' : 'a counter-model exists'], [0, -1.6, 0.9], { size: 1.1, color: r.valid ? COL.t : COL.f, border: r.valid ? COL.t : COL.f });
    }
  },
  legend: () => [[1, 'S only'], [2, 'M only'], [4, 'P only'], [3, 'S ∩ M'], [6, 'M ∩ P'], [5, 'S ∩ P'], [7, 'S ∩ M ∩ P']].map(([r, n]) => `<span><i class="lg-dot" style="background:${SY_RCOL[r]};border:1px solid var(--rule-2)"></i>${n}</span>`).join('') + '<span>grey: emptied by a universal premise</span><span>X: inhabited (particular premise)</span>',
  tiles(st, p) {
    const mood = p.m1 + p.m2 + p.m3, r0 = syCheck(p.fig, mood, false), r1 = syCheck(p.fig, mood, true); let v0 = 0, v1 = 0;
    for (const f of ['1', '2', '3', '4']) for (const a of 'AEIO') for (const b of 'AEIO') for (const c of 'AEIO') { if (syCheck(f, a + b + c, false).valid) v0++; if (syCheck(f, a + b + c, true).valid) v1++; }
    return [{ l: 'This form', v: `${mood}-${p.fig}`, s: SY_NAMES[p.fig + mood] || 'no traditional name' }, { l: 'Valid (modern)', v: pill(r0.valid), s: r0.valid ? 'no counter-model' : `${r0.cx.length} counter-models of 128` }, { l: 'Valid if terms non-empty', v: pill(r1.valid), s: r1.valid ? 'Aristotle’s reading' : `${r1.cx.length} counter-models` }, { l: 'Valid moods of 256', v: `${v0} / ${v1}`, s: 'modern / with existential import' }];
  },
  charts(st, p) {
    const per = (imp) => ['1', '2', '3', '4'].map((f) => { let n = 0; for (const a of 'AEIO') for (const b of 'AEIO') for (const c of 'AEIO') if (syCheck(f, a + b + c, imp).valid) n++; return [+f, n]; });
    return { c1: { title: 'Valid moods in each figure', series: [{ name: 'modern reading', color: COL.t, data: per(false), marks: true }, { name: 'with existential import', color: COL.u, data: per(true), marks: true }], xlab: 'figure', ylab: 'valid moods', y0: 0, y1: 8 } };
  },
  notes: () => '<p>Of the 256 forms only <b>15</b> are valid when terms may be empty, and <b>24</b> when, like Aristotle, we assume every term has members. The extra nine (Barbari, Darapti, Bamalip, …) draw a particular conclusion from universal premises: they need someone to exist.</p><p>Medieval students learned the valid moods by name: the vowels of <i>Barbara</i> are A A A, those of <i>Ferio</i> E I O; the consonants encode how to reduce each mood to the first figure.</p>',
  theory(st, p) {
    const mood = p.m1 + p.m2 + p.m3, rules = syRules(p.fig, mood), r = syCheck(p.fig, mood, p.imp), r0 = syCheck(p.fig, mood, false), byRules = rules.slice(0, 5).every((x) => x[1]) && (p.imp || rules[5][1]);
    return { def: 'Categorical forms: <b>A</b> every S is P (∀x(Sx → Px)), <b>E</b> no S is P, <b>I</b> some S is P (∃x(Sx ∧ Px)), <b>O</b> some S is not P. A term is <b>distributed</b> when the statement says something about all of it: A distributes its subject, E both terms, O its predicate, I neither. A syllogism is valid when every assignment of members to the 7 regions that makes both premises true makes the conclusion true.',
      axTitle: 'The medieval rules of the syllogism, checked on this form',
      ax: rules.map(([n, ok], i) => [`Rule ${i + 1}`, n, ok ? 'satisfied' : 'violated', i === 5 && p.imp ? 'n/a with import' : ok]),
      der: [{ h: 'Rules versus diagrams', li: [`The diagram says: <b>${r.valid ? 'valid' : 'invalid'}</b>${p.imp ? ' (terms non-empty)' : ''}.`, `The rules say: <b>${byRules ? 'valid' : 'invalid'}</b>${p.imp ? ' (rules 1–5)' : ' (rules 1–6)'}.`, 'They always agree: rules 1–5 pick out exactly the 24 moods valid with existential import, and rule 6 removes the nine that need it.'] },
        { h: 'How the Venn test works', li: ['Universal premises are applied first: each one empties one or two of the 7 regions.', 'A particular premise puts an X in the regions it allows; if one of two candidate regions is already empty, the X falls into the other.', `Then the conclusion ${mood[2]} must already be visible: ${mood[2] === 'A' || mood[2] === 'E' ? 'the regions it needs empty must be empty' : 'an X must sit inside the region it needs'}.`, r0.valid ? 'Here it is, so the form is valid.' : `Here it is not: the counter-model with inhabited regions ${range(7).map((i) => i + 1).filter((x) => (r0.cx[0] >> x) & 1).map((x) => ['', 'S', 'M', 'SM', 'P', 'SP', 'MP', 'SMP'][x]).join(', ') || 'none'} makes the premises true and the conclusion false.`] }],
      ex: [['Barbara: every M is P, every S is M ⇒ every S is P', 'Celarent: no M is P, every S is M ⇒ no S is P', 'Baroco: every P is M, some S is not M ⇒ some S is not P'], ['AAA in figure 2 (every P is M, every S is M ⇒ every S is P): undistributed middle', 'Darapti in the modern reading: every M is P, every M is S ⇒ some S is P fails when there are no M']] };
  },
});
addCases(
  { id: 'sq-cube', sid: 'square', p: { view: 'cube', pre: 'some' }, xp: true, title: 'The hexagon hidden in a cube', note: 'Eight statements, the Boolean combinations of the three cases “all”, “none” and “some but not all”, form a cube standing on its corner. Press Top to look along the diagonal: Blanché’s hexagon of opposition appears.' },
  { id: 'sq-empty', sid: 'square', p: { view: 'square', pre: 'emptyS', read: 'modern' }, xp: true, title: 'When there are no S, the square breaks', note: 'With S empty, “every S is P” and “no S is P” are both vacuously true in the modern reading. Switch the reading to medieval to repair the square.' },
  { id: 'sq-modal', sid: 'square', p: { view: 'hexagon', interp: 'modal', pre: 'some' }, title: 'The modal hexagon', note: 'Necessary, impossible, possible, not necessary, contingent and non-contingent: the same hexagon, with worlds in place of individuals.' },
  { id: 'sy-barbara', sid: 'syllogism', p: { fig: '1', m1: 'A', m2: 'A', m3: 'A' }, play: true, speed: 30, xp: true, title: 'Barbara: every Greek is mortal', note: 'Every human is mortal; every Greek is human; so every Greek is mortal. Two universal premises empty four regions, and the conclusion can be read off.' },
  { id: 'sy-undist', sid: 'syllogism', p: { fig: '2', m1: 'A', m2: 'A', m3: 'A', terms: 'cats' }, play: true, speed: 30, xp: true, title: 'The undistributed middle', note: 'Every animal is a mammal? No: every cat is an animal and every mammal is an animal does not make every cat a mammal. The diagram finds the counter-model.' },
  { id: 'sy-darapti', sid: 'syllogism', p: { fig: '3', m1: 'A', m2: 'A', m3: 'I', terms: 'uni' }, play: true, speed: 30, xp: true, title: 'Darapti needs unicorns', note: 'Every horse is an animal, every horse is a unicorn, so some unicorn is an animal? Valid only if there are horses: toggle the existential assumption.' },
  { id: 'sy-baroco', sid: 'syllogism', p: { fig: '2', m1: 'A', m2: 'O', m3: 'O', terms: 'sq' }, play: true, speed: 30, title: 'Baroco', note: 'Every polygon is a rectangle? Read it with the abstract terms: every P is M, some S is not M, so some S is not P. The X lands in the only region left.' },
);
