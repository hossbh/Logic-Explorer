/* =====================================================================
   Family: philosophical logic. Truth and the liar (Kripke's fixed point,
   revision theory); vagueness and the sorites; counterfactuals in
   Lewis's spheres; abstract argumentation (Dung)
   ===================================================================== */
const LIAR = [
  ['C', 'Snow is white.', { t: 'c', v: 1 }], ['D', 'C is true.', { t: 'tr', s: 'C' }], ['E', 'D is false.', { t: 'not', a: { t: 'tr', s: 'D' } }],
  ['L', 'L is false.', { t: 'not', a: { t: 'tr', s: 'L' } }], ['T', 'T is true.', { t: 'tr', s: 'T' }], ['A', 'B is true.', { t: 'tr', s: 'B' }], ['B', 'A is false.', { t: 'not', a: { t: 'tr', s: 'A' } }],
  ['K', 'L is true or L is false.', { t: 'or', a: { t: 'tr', s: 'L' }, b: { t: 'not', a: { t: 'tr', s: 'L' } } }], ['M', 'E is false or L is true.', { t: 'or', a: { t: 'not', a: { t: 'tr', s: 'E' } }, b: { t: 'tr', s: 'L' } }],
];
const lrEval = (f, val) => { switch (f.t) { case 'c': return f.v; case 'tr': return val[f.s]; case 'not': return 1 - lrEval(f.a, val); case 'and': return Math.min(lrEval(f.a, val), lrEval(f.b, val)); case 'or': return Math.max(lrEval(f.a, val), lrEval(f.b, val)); default: return 0.5; } };
const lrRefs = (f) => (f.t === 'tr' ? [f.s] : [f.a, f.b].filter(Boolean).flatMap(lrRefs));
function lrStages(p, N = 9) {
  const S = []; let v = Object.fromEntries(LIAR.map(([k]) => [k, p.mode === 'kripke' ? 0.5 : p.h0 === 'true' ? 1 : 0]));
  S.push(v);
  for (let i = 1; i < N; i++) { const w = {}; for (const [k, , f] of LIAR) { const x = lrEval(f, v); w[k] = p.mode === 'kripke' ? (v[k] !== 0.5 ? v[k] : x) : x; } v = w; S.push(v); }
  return S;
}
function lrVerdict(k, p) {
  if (p.mode === 'kripke') { const S = lrStages(p); const x = S[S.length - 1][k]; return x === 0.5 ? 'ungrounded: never gets a value' : x ? 'grounded: true' : 'grounded: false'; }
  const a = lrStages({ mode: 'rev', h0: 'true' }, 12).slice(6).map((s) => s[k]), b = lrStages({ mode: 'rev', h0: 'false' }, 12).slice(6).map((s) => s[k]);
  const st = (x) => x.every((y) => y === x[0]); if (st(a) && st(b) && a[0] === b[0]) return a[0] ? 'stably true' : 'stably false'; if (st(a) && st(b)) return 'stable, but depends on the first guess'; return 'paradoxical: never settles';
}
const LV = (v) => (v === 1 ? COL.t : v === 0 ? COL.f : COL.u);
scene({
  ax3: null,
  id: 'liar', fam: 'phi', name: 'Truth and the liar', title: '“This sentence is false”',
  blurb: 'If the liar sentence is true, it is false; if false, true. Tarski (1933) concluded that a language cannot contain its own truth predicate. Kripke (1975) showed it can, if some sentences are allowed to lack a value: build up truth in stages from the non-semantic facts, and the liar simply never gets a value. Gupta and Herzberger’s <b>revision theory</b> (1982) keeps two values and watches what happens when a guess about truth is revised again and again.',
  params: [
    { k: 'mode', l: 'Theory', t: 'sel', o: [['kripke', 'Kripke: the least fixed point (strong Kleene)'], ['rev', 'Revision: revise a classical guess']], def: 'kripke' },
    { k: 'h0', l: 'First guess', t: 'sel', o: [['true', 'everything is true'], ['false', 'everything is false']], def: 'true', vis: (p) => p.mode === 'rev' },
  ],
  anim: 'step', rate: 1,
  howto: 'Each layer of the tower is one stage; time runs upward. Arrows on the top layer show which sentence talks about which. <b>Play</b> builds the stages: in Kripke’s construction values only ever get added, in revision theory each layer is the previous one revised. Green true, red false, amber no value.',
  hint: 'One layer per stage · green true · red false · amber no value',
  init() { return { k: 0 }; },
  step(st, p) { if (st.k >= 8) return false; st.k++; return st.k < 8; },
  hover3(st, p, id) { if (typeof id !== 'string') return ''; const s = LIAR.find((x) => x[0] === id); return `${id}: “${s[1]}” · ${lrVerdict(id, p)}`; },
  pick: () => false,
  status: (st, p) => `stage ${st.k}`,
  statement: (p, st) => { const S = lrStages(p), v = S[Math.min(st ? st.k : 0, 8)]; return `stage ${st ? st.k : 0}: ${LIAR.map(([k]) => `${k} ${v[k] === 0.5 ? '–' : v[k] ? 'T' : 'F'}`).join(' · ')}`; },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'Stages of truth, one layer each', html: 'The sentences' },
    html: { render(st, p) {
      const S = lrStages(p), k = st.k, sym = (x) => (x === 0.5 ? '–' : x ? 'T' : 'F');
      return `<table class="tt"><tr><th>name</th><th style="text-align:left">sentence</th>${range(9).map((i) => `<th style="${i > k ? 'opacity:.35' : ''}">${i}</th>`).join('')}<th style="text-align:left">verdict</th></tr>${LIAR.map(([n, txt]) => `<tr><td><b>${n}</b></td><td style="text-align:left;font-family:var(--f-ui)">${esc(txt)}</td>${S.map((v, i) => `<td class="${v[n] === 0.5 ? 'U' : v[n] ? 'T' : 'F'}" style="${i > k ? 'opacity:.3' : ''}">${sym(v[n])}</td>`).join('')}<td style="text-align:left;font-family:var(--f-ui)">${esc(lrVerdict(n, p))}</td></tr>`).join('')}</table>
        <p>${p.mode === 'kripke' ? 'Stage 0 knows nothing. Each stage declares true the sentences that the previous stage makes true in strong Kleene logic, and false those it makes false. The process stops at the <b>least fixed point</b>: the grounded sentences have values, the liar L, the truth-teller T and the loop A–B have none. M is true because one disjunct (E is false) is enough.' : 'Start from a classical guess about which sentences are true and recompute every sentence under that guess, again and again. Grounded sentences settle; the liar flips at every stage; the truth-teller keeps whatever it was given; K is stably true because “L is true or L is false” comes out true under any guess.'}</p>`;
    } } }),
  cam: () => ({ th: -1.25, ph: 0.5, r: 12.5, tz: 2.3 }),
  d3(V, st, p, T) {
    const S = lrStages(p), k = st.k, n = LIAR.length, pos = layoutCircle(n, 2.1, 0, Math.PI / 2), dz = 0.62, dark = isDark();
    V.clear(V.stat); V.key = null; V.clear(V.dyn); const g = V.dyn;
    for (let i = 0; i <= k; i++) {
      const z = i * dz; V.disc(g, [0, 0, z - 0.02], 2.55, dark ? 0x2c3646 : 0xe9efe4, { opacity: i === k ? 0.35 : 0.1 });
      LIAR.forEach(([nm], j) => { const v = S[i][nm], q = [pos[j][0], pos[j][1], z]; V.ball(g, q, i === k ? 0.17 : 0.1, LV(v), { opacity: i === k ? 1 : 0.75 }); if (i > 0) V.curve(g, [[pos[j][0], pos[j][1], z - dz], q], LV(v), { r: 0.02, opacity: 0.7 }); });
    }
    const z = k * dz;
    LIAR.forEach(([nm, txt, f], j) => { const q = [pos[j][0], pos[j][1], z]; V.node(g, q, 0.01, LV(S[k][nm]), { pick: nm }); V.card(g, [nm, txt], vadd(q, vscale(unit([pos[j][0], pos[j][1], 0]), 0.8)), { size: 1.05, color: LV(S[k][nm]), border: LV(S[k][nm]), pick: nm }); for (const r of lrRefs(f)) { const t = LIAR.findIndex((x) => x[0] === r); if (t === j) V.loop(g, q, 0.18, ink2Hex(), { dir: [0, 0, 1], r: 0.012, R: 0.16 }); else V.arc(g, q, [pos[t][0], pos[t][1], z], ink2Hex(), { lift: 0.5, trim: 0.25, r: 0.013 }); } });
  },
  legend: () => `<span><i class="lg-dot" style="background:${COL.t}"></i>true</span><span><i class="lg-dot" style="background:${COL.f}"></i>false</span><span><i class="lg-dot" style="background:${COL.u}"></i>no value</span><span>arrow: “talks about”</span>`,
  tiles(st, p) { const S = lrStages(p), v = S[Math.min(st.k, 8)], cnt = (x) => LIAR.filter(([k]) => v[k] === x).length; return [{ l: 'True', v: String(cnt(1)), s: 'at this stage' }, { l: 'False', v: String(cnt(0)), s: 'at this stage' }, { l: 'No value', v: String(cnt(0.5)), s: p.mode === 'kripke' ? 'ungrounded so far' : 'none in revision' }, { l: 'The liar', v: v.L === 0.5 ? '–' : v.L ? 'T' : 'F', s: lrVerdict('L', p) }]; },
  notes: () => '<p>The liar goes back to Eubulides (4th century BCE) and was studied as an <i>insoluble</i> by medieval logicians such as Bradwardine and Buridan. Tarski’s hierarchy of object language and metalanguage, Kripke’s fixed points, revision theory, paraconsistent dialetheism (Priest: the liar is both true and false) and contextualism are all live answers. The <b>strengthened liar</b>, “this sentence is not true”, troubles Kripke’s theory: if L lacks a value, it is not true, which is what it says.</p>',
  theory(st, p) {
    const K = lrStages({ mode: 'kripke' }), last = K[8], prev = K[7], mono = K.slice(1).every((v, i) => LIAR.every(([k]) => K[i][k] === 0.5 || K[i][k] === v[k]));
    return { def: 'Kripke’s construction: let (E, A) be the extension and anti-extension of “true”. The jump J(E, A) = (sentences true under (E, A) in strong Kleene logic, sentences false). Starting from (∅, ∅), J is monotone, so iterating reaches a <b>least fixed point</b> in which “φ is true” has the same value as φ for every grounded φ.',
      axTitle: 'Facts about the least fixed point',
      ax: [['Monotone', 'values are only added, never changed', 'stages 0 … 8', mono], ['Fixed point', 'one more stage changes nothing', LIAR.filter(([k]) => last[k] !== prev[k]).length ? 'not yet' : 'reached', LIAR.every(([k]) => last[k] === prev[k])], ['Transparency', 'T(⌜φ⌝) has the value of φ', 'for D = “C is true”', last.D === last.C], ['The liar', 'L gets no value', last.L === 0.5 ? 'no value' : 'a value', last.L === 0.5], ['The truth-teller', 'ungrounded, but consistent either way', 'other fixed points make T true or false', 'text']],
      der: [{ h: 'Why the classical liar is a paradox', li: ['L says: L is not true.', 'If L is true, then what it says holds, so L is not true.', 'If L is not true, then what it says holds, so L is true.', 'With bivalence and the T-schema T(⌜L⌝) ↔ L, contradiction (Tarski).'] }],
      ex: [['“This sentence is false” (Eubulides)', 'Yablo’s paradox: an infinite list, each saying all later ones are false'], ['Curry’s paradox: “if this sentence is true, then the moon is cheese”', 'Grelling: is “heterological” heterological?']] };
  },
});

/* ---------- vagueness: the sorites ---------- */
const SR_N = 1200;
const SR_PTS = (() => { const rng = makeRng(4242), P = []; while (P.length < SR_N) { const x = rng.uni(-1, 1), y = rng.uni(-1, 1), z = rng.uni(0, 1), r = Math.hypot(x, y); if (r + z <= 1) P.push({ p: [x * 1.9, y * 1.9, z * 1.25], k: r + z }); } return P.sort((a, b) => a.k - b.k); })();
const srDeg = (n, a, b) => Math.max(0, Math.min(1, (n - a) / (b - a)));
scene({
  ax3: null,
  id: 'sorites', fam: 'phi', name: 'Vagueness and the sorites', title: 'When does a heap stop being a heap?',
  blurb: 'A million grains of sand make a heap; removing one grain never turns a heap into a non-heap; so one grain is a heap. Each premise looks true, the reasoning looks valid, the conclusion is false. <b>Epistemicism</b> (Williamson) says there is a sharp cut-off we cannot know; <b>supervaluationism</b> (Fine) says “heap” is true where every admissible sharpening agrees; <b>degree theories</b> (Goguen, Zadeh) make “heap” true to a degree, so each step loses a little truth.',
  params: [
    { k: 'view', l: 'Theory', t: 'sel', o: [['fuzzy', 'Degrees of truth (Łukasiewicz)'], ['super', 'Supervaluation'], ['epist', 'Epistemicism']], def: 'fuzzy' },
    { k: 'a', l: 'Surely not a heap below', t: 'int', min: 2, max: 300, def: 60 },
    { k: 'b', l: 'Surely a heap from', t: 'int', min: 100, max: 1100, def: 600 },
    { k: 'dn', l: 'Grains removed per step', t: 'int', min: 1, max: 100, def: 20, g: 'disp' },
  ],
  anim: 'step', rate: 6,
  howto: '<b>Play</b> removes grains from the heap. The gauge beside it shows how true “this is a heap” is in the chosen theory; the borderline zone between the two thresholds is where the theories disagree. Fig. 2 shows how a chain of almost-true conditionals carries truth down to zero.',
  hint: 'Gauge: how true “this is a heap” is · Play removes grains',
  init(p) { return { n: SR_N, k: 0 }; },
  step(st, p) { if (st.n <= 0) return false; st.n = Math.max(0, st.n - p.dn); st.k++; return st.n > 0; },
  status: (st, p) => `${st.n} grains`,
  statement: (p, st) => { const n = st ? st.n : SR_N, a = p.a, b = Math.max(p.b, a + 1); return `${n} grains &nbsp;<span class="k">“heap”</span> ${p.view === 'fuzzy' ? 'true to degree ' + srDeg(n, a, b).toFixed(2) : p.view === 'super' ? (n >= b ? 'super-true' : n < a ? 'super-false' : 'neither (borderline)') : n >= b ? 'true' : n < a ? 'false' : 'true or false, but unknowable'}`; },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'The heap and its gauge', html: 'Three answers to the paradox' },
    html: { render(st, p) {
      const n = st.n, a = p.a, b = Math.max(p.b, a + 1), d = srDeg(n, a, b), eps = 1 / (b - a);
      return `<p class="fbig">${n} grain${n === 1 ? '' : 's'}</p><table class="st"><tr><th>theory</th><th>“this is a heap”</th><th>“if n is a heap, so is n − 1”</th></tr>
        <tr class="${p.view === 'fuzzy' ? 'on' : ''}"><td><b>Degrees</b></td><td>true to degree ${d.toFixed(3)}</td><td>degree ≥ ${(1 - eps).toFixed(4)}: almost true; ${b - a} steps use up all the truth</td></tr>
        <tr class="${p.view === 'super' ? 'on' : ''}"><td><b>Supervaluation</b></td><td>${n >= b ? 'super-true' : n < a ? 'super-false' : 'neither: some sharpenings say yes, some no'}</td><td>each instance super-true or borderline; but “some n is a heap and n − 1 is not” is super-true</td></tr>
        <tr class="${p.view === 'epist' ? 'on' : ''}"><td><b>Epistemicism</b></td><td>${n >= b ? 'true' : n < a ? 'false' : 'true or false; nobody can know which'}</td><td>false for exactly one n, the unknown sharp boundary</td></tr></table>
        <p>Every theory rejects at least one thing that seemed obvious: degrees give up full truth of the tolerance premise, supervaluation gives up the idea that a true “there is a boundary” needs a true instance, epistemicism gives up the idea that meaning is fixed by use we can survey.</p>`;
    } } }),
  cam: () => ({ th: -1.2, ph: 0.35, r: 9.6, tx: 0.6, tz: 0.9 }),
  d3(V, st, p, T) {
    const n = st.n, a = p.a, b = Math.max(p.b, a + 1), d = srDeg(n, a, b), dark = isDark(), sand = dark ? '#d9b26a' : '#c4954a';
    V.clear(V.stat); V.key = null; V.clear(V.dyn); const g = V.dyn;
    V.disc(g, [0, 0, -0.01], 2.6, dark ? 0x2c3646 : 0xe9efe4, { opacity: 0.5 });
    instBoxes(V, g, SR_PTS.slice(0, n).map((x, i) => ({ p: x.p, c: i % 7 === 0 ? (dark ? '#e8c784' : '#d7aa60') : sand })), [0.12, 0.12, 0.12], { sphere: true });
    const gx = 2.55, H = 2.4; V.box(g, [gx, 0, H / 2], [0.32, 0.32, H], dark ? 0x364152 : 0xdde5d8, { opacity: 0.35, edges: ink3Hex(), edgeOp: 0.5 });
    const val = p.view === 'fuzzy' ? d : n >= b ? 1 : n < a ? 0 : 0.5, col = p.view === 'fuzzy' ? mvHex(d) : n >= b ? COL.t : n < a ? COL.f : COL.u;
    if (val > 0) V.box(g, [gx, 0, (val * H) / 2], [0.3, 0.3, Math.max(0.02, val * H)], col, { opacity: p.view === 'fuzzy' || n >= b || n < a ? 1 : 0.55 });
    V.torus(g, [gx, 0, (a / SR_N) * H], 0.24, 0.015, COL.f, { normal: [0, 0, 1] }); V.torus(g, [gx, 0, (b / SR_N) * H], 0.24, 0.015, COL.t, { normal: [0, 0, 1] });
    V.card(g, ['heap?', p.view === 'fuzzy' ? d.toFixed(2) : n >= b ? 'yes' : n < a ? 'no' : p.view === 'super' ? 'neither' : 'unknowable'], [gx, 0, H + 0.4], { size: 0.95, color: col, border: col });
    V.card(g, [`${n} grains`], [0, -2.4, 0], { size: 1.0, color: ink2(), border: ink3() });
  },
  legend: () => `<span><i class="lg-sw" style="border-color:${COL.t}"></i>surely a heap from here</span><span><i class="lg-sw" style="border-color:${COL.f}"></i>surely not below here</span><span>gauge: how true “heap” is</span>`,
  tiles(st, p) { const n = st.n, a = p.a, b = Math.max(p.b, a + 1), d = srDeg(n, a, b); return [{ l: 'Grains', v: fmtInt(n), s: `${st.k} steps taken` }, { l: 'Degree of “heap”', v: d.toFixed(2), s: 'degree theory' }, { l: 'Supervaluation', v: n >= b ? 'true' : n < a ? 'false' : 'neither', s: `sharpenings between ${a} and ${b}` }, { l: 'Borderline zone', v: `${a}–${b}`, s: `${b - a} grains wide` }]; },
  charts(st, p) {
    const a = p.a, b = Math.max(p.b, a + 1), eps = 1 / (b - a), xs = range(61).map((i) => Math.round((i / 60) * SR_N));
    return { c1: { title: 'How true is “n grains make a heap”?', series: [{ name: 'degrees', color: COL.blue, data: xs.map((n) => [n, srDeg(n, a, b)]) }, { name: 'supervaluation (½ = neither)', color: COL.purple, data: xs.map((n) => [n, n >= b ? 1 : n < a ? 0 : 0.5]), dash: [6, 4] }], xlab: 'grains', ylab: 'truth', y0: 0, y1: 1 },
      c2: { title: 'Truth guaranteed after k steps of modus ponens', series: [{ name: 'Łukasiewicz bound 1 − k·ε', color: COL.orange, data: range(41).map((i) => { const k = Math.round((i / 40) * (b - a) * 1.2); return [k, Math.max(0, 1 - k * eps)]; }) }], xlab: 'steps down from a sure heap', ylab: 'truth', y0: 0, y1: 1 } };
  },
  notes: () => '<p>Eubulides posed the heap and the bald man in the 4th century BCE. Frege thought vague predicates unfit for logic; Russell (1923) that all language is vague. Modern theories: many-valued and fuzzy (Goguen 1969), supervaluation (Fine 1975, after van Fraassen), epistemicism (Williamson 1994), contextualism (Raffman, Graff Fara). Vagueness also matters in law (“reasonable”), medicine (“obese”) and engineering tolerances.</p>',
  theory(st, p) {
    const a = p.a, b = Math.max(p.b, a + 1), eps = 1 / (b - a);
    return { def: 'The <b>sorites</b>: premises H(N) and ∀n (H(n) → H(n − 1)); by N applications of modus ponens, H(0). In Łukasiewicz logic, v(H(n) → H(n − 1)) = min(1, 1 − v(H(n)) + v(H(n − 1))) = 1 − ε for a linear degree function, and modus ponens only guarantees v(B) ≥ v(A) + v(A → B) − 1.',
      axTitle: 'The degree theory on this heap',
      ax: [['Each conditional', 'almost true', `1 − ε = ${(1 - eps).toFixed(4)}`, true], ['Modus ponens', 'v(B) ≥ v(A) + v(A → B) − 1', 'truth drops by ε per step', true], ['After b − a steps', 'nothing is guaranteed', `${b - a} steps × ε = 1`, Math.abs((b - a) * eps - 1) < 1e-9], ['The universal premise', '∀n (H(n) → H(n − 1))', `degree ${(1 - eps).toFixed(4)}, not 1`, 'text']],
      der: [{ h: 'Supervaluation in three lines', li: ['A sharpening picks a cut-off c with a ≤ c ≤ b.', 'A sentence is super-true if true on every sharpening, super-false if false on every one.', '“There is an n with H(n) and not H(n − 1)” is true on every sharpening, though no instance is.'] }],
      ex: [['Heap, bald, tall, red, child, adult', 'Legal thresholds make a vague predicate sharp by stipulation'], ['Number words and “prime” are not vague', 'Fuzzy control uses degrees deliberately']] };
  },
});

/* ---------- counterfactuals in Lewis's spheres ---------- */
const CF_W = (() => {
  const rng = makeRng(99), W = [{ id: 0, d: 0, S: 0, W: 0, L: 0, n: '@ (actual: the match lies unstruck)' }];
  const add = (cnt, d0, d1, S, Wt, L, n) => { for (let i = 0; i < cnt; i++) W.push({ id: W.length, d: rng.uni(d0, d1), S, W: Wt, L, n }); };
  add(4, 0.6, 1.4, 0, 0, 0, 'a world where something else is different'); add(3, 1.1, 1.6, 1, 0, 1, 'struck, dry: it lights'); add(3, 1.9, 2.5, 1, 1, 0, 'struck, wet: it does not light');
  add(2, 2.2, 2.7, 0, 1, 0, 'wet, not struck'); add(2, 2.9, 3.3, 1, 0, 0, 'struck, dry, but the laws of chemistry differ'); add(2, 2.6, 3.2, 1, 1, 1, 'struck, wet, and it lights by a miracle');
  return W.map((w, i) => { const a = i * 2.39996, e = Math.asin(rng.uni(-0.55, 0.75)); w.pos = i ? [w.d * Math.cos(e) * Math.cos(a), w.d * Math.cos(e) * Math.sin(a), w.d * Math.sin(e)] : [0, 0, 0]; return w; });
})();
const CF_F = [['S □→ L', 'If I had struck the match, it would have lit'], ['S ∧ W □→ L', 'If I had struck it and it had been wet, it would have lit'], ['S □→ ¬W', 'If I had struck it, it would have been dry'], ['W □→ ¬L', 'If it had been wet, it would not have lit'], ['S □→ W', 'If I had struck it, it would have been wet']];
function cfParse(s) { const [A, C] = s.split('□→').map((x) => x.trim()); return { A: parseF(A), C: parseF(C) }; }
const cfHolds = (f, w) => evalB(f, { S: !!w.S, W: !!w.W, L: !!w.L });
function cfEval(src) {
  const { A, C } = cfParse(src), As = CF_W.filter((w) => cfHolds(A, w)).sort((x, y) => x.d - y.d);
  if (!As.length) return { A, C, val: true, vac: true, As };
  const good = As.filter((w) => cfHolds(C, w)), bad = As.filter((w) => !cfHolds(C, w)), dG = good.length ? good[0].d : Infinity, dB = bad.length ? bad[0].d : Infinity;
  return { A, C, val: dG < dB, As, near: As[0], dG, dB, good, bad };
}
scene({
  ax3: null,
  id: 'conditionals', fam: 'phi', name: 'Counterfactuals: Lewis’s spheres', title: 'If it had been otherwise…',
  blurb: '“If I had struck the match, it would have lit” is not about the actual world, where the match was never struck. Stalnaker (1968) and Lewis (1973) read it as: in the <b>closest</b> worlds where the match is struck, it lights. Worlds sit at distances from the actual world @ according to overall similarity; the spheres around @ are the worlds within a given distance. Counterfactuals are not monotonic: adding “and it was wet” to the antecedent can turn true into false.',
  params: [{ k: 'fi', l: 'Counterfactual', t: 'sel', o: CF_F.map(([f, d], i) => [String(i), `${f}   (${d})`]), def: '0' }],
  howto: 'Each dot is a possible world; its distance from the gold centre @ is how different it is from actuality. Blue worlds make the antecedent true; among them, green ones make the consequent true and red ones false. The shaded sphere is the smallest one that reaches an antecedent world. The counterfactual is true when the closest antecedent worlds are all green.',
  hint: 'Distance from @ = dissimilarity · shaded: the smallest sphere with an antecedent world',
  init() { return {}; },
  hover3(st, p, id) { if (typeof id !== 'number') return ''; const w = CF_W[id]; return `${w.n} · distance ${w.d.toFixed(2)} · struck ${w.S ? 'yes' : 'no'}, wet ${w.W ? 'yes' : 'no'}, lights ${w.L ? 'yes' : 'no'}`; },
  pick: () => false,
  status: (st, p) => (cfEval(CF_F[+p.fi][0]).val ? 'true at @' : 'false at @'),
  statement: (p) => { const r = cfEval(CF_F[+p.fi][0]); return `${esc(CF_F[+p.fi][0])} &nbsp;<span class="k">at @</span> ${r.val ? 'true' : 'false'} &nbsp;<span class="k">closest antecedent world</span> ${r.near ? r.near.d.toFixed(2) : '—'}`; },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'Worlds around @, by similarity', html: 'The closest antecedent worlds' },
    html: { render(st, p) {
      const r = cfEval(CF_F[+p.fi][0]);
      return `<p class="fbig" style="white-space:normal">${esc(CF_F[+p.fi][1])}</p><p>${r.vac ? 'No world makes the antecedent true, so the counterfactual is vacuously true.' : r.val ? `<b class="yes-t">True.</b> The nearest antecedent world (distance ${r.dG.toFixed(2)}) makes the consequent true, and every world where it fails is farther away (${Number.isFinite(r.dB) ? r.dB.toFixed(2) : 'none'}).` : `<b class="no-t">False.</b> A world where the antecedent holds and the consequent fails (distance ${r.dB.toFixed(2)}) is at least as close as any where both hold (${Number.isFinite(r.dG) ? r.dG.toFixed(2) : 'none'}).`}</p>
        <table class="st"><tr><th>distance</th><th>world</th><th>S</th><th>W</th><th>L</th><th>consequent</th></tr>${r.As.slice(0, 12).map((w) => `<tr><td>${w.d.toFixed(2)}</td><td>${esc(w.n)}</td><td>${w.S}</td><td>${w.W}</td><td>${w.L}</td><td>${cfHolds(r.C, w) ? '<span class="pill T">holds</span>' : '<span class="pill F">fails</span>'}</td></tr>`).join('')}</table>
        <p class="hint">S: the match is struck · W: it is wet · L: it lights. Only worlds where the antecedent holds are listed.</p>
        <h4 class="sec">All five, at a glance</h4><table class="st">${CF_F.map(([f, d]) => `<tr><td class="m">${esc(f)}</td><td>${esc(d)}</td><td>${cfEval(f).val ? '<span class="pill T">true</span>' : '<span class="pill F">false</span>'}</td></tr>`).join('')}</table>`;
    } } }),
  cam: () => ({ th: -1.1, ph: 0.38, r: 10, tz: 0.3 }),
  d3(V, st, p, T) {
    const r = cfEval(CF_F[+p.fi][0]), dark = isDark(), gold = dark ? '#ffcf5c' : '#c48400';
    V.clear(V.stat); V.key = null; V.clear(V.dyn); const g = V.dyn;
    [1, 2, 3].forEach((R) => V.surface(g, (u, v) => [R * Math.cos(u) * Math.cos(v), R * Math.sin(u) * Math.cos(v), R * Math.sin(v)], { u: [0, TAU], v: [-Math.PI / 2, Math.PI / 2], nu: 32, nv: 16, opacity: 0.025, color: dark ? 0x9fc2f5 : 0x6d8a73, wire: 12, wireV: 6, wireOpacity: 0.08 }));
    if (r.near) { const R = r.near.d + 0.02; V.surface(g, (u, v) => [R * Math.cos(u) * Math.cos(v), R * Math.sin(u) * Math.cos(v), R * Math.sin(v)], { u: [0, TAU], v: [-Math.PI / 2, Math.PI / 2], nu: 40, nv: 20, opacity: 0.12, color: r.val ? 0x2f9e57 : 0xd24a3c }); }
    V.node(g, [0, 0, 0], 0.16, gold, { glow: true, pick: 0 }); V.card(g, ['@'], [0, 0, 0.38], { size: 1.1, math: true, color: gold, border: gold });
    for (const w of CF_W.slice(1)) {
      const a = cfHolds(r.A, w), c = a && cfHolds(r.C, w), col = !a ? (dark ? 0x66738a : 0xa9b6a6) : c ? COL.t : COL.f, near = r.near && Math.abs(w.d - r.near.d) < 1e-9;
      V.node(g, w.pos, a ? 0.12 : 0.08, col, { pick: w.id, glow: near, ring: a ? COL.blue : undefined });
      if (a) V.curve(g, [[0, 0, 0], w.pos], col, { opacity: 0.25 });
    }
    if (r.near) V.card(g, ['closest antecedent world'], vadd(r.near.pos, [0, 0, 0.4]), { size: 0.8, color: cfHolds(r.C, r.near) ? COL.t : COL.f, border: cfHolds(r.C, r.near) ? COL.t : COL.f });
  },
  legend: () => `<span><i class="lg-dot" style="background:#c9a227"></i>@, the actual world</span><span><i class="lg-dot" style="background:${COL.t}"></i>antecedent and consequent</span><span><i class="lg-dot" style="background:${COL.f}"></i>antecedent, not consequent</span><span>grey: antecedent false</span>`,
  tiles(st, p) { const r = cfEval(CF_F[+p.fi][0]); return [{ l: 'At @', v: pill(r.val), s: CF_F[+p.fi][0] }, { l: 'Antecedent worlds', v: String(r.As.length), s: `of ${CF_W.length}` }, { l: 'Closest', v: r.near ? r.near.d.toFixed(2) : '—', s: 'distance from @' }, { l: 'Material conditional at @', v: pill(!cfHolds(r.A, CF_W[0]) || cfHolds(r.C, CF_W[0])), s: 'true whenever the antecedent is false' }]; },
  notes: () => '<p>Goodman (1947) posed the problem of counterfactuals; Stalnaker and Lewis gave the possible-worlds answer; the Ramsey test (1929) says to evaluate “if A, C” by adding A to your beliefs and seeing whether C follows. That idea became the <b>AGM theory of belief revision</b> (Alchourrón, Gärdenfors and Makinson 1985), whose revision operators are exactly Lewis-style sphere systems (Grove 1988). Pearl’s causal models (2000) compute counterfactuals by intervening on a causal graph.</p>',
  theory(st, p) {
    const v = (f) => cfEval(f).val;
    return { def: 'In a <b>sphere system</b> around w, A □→ C is true at w iff either no sphere contains an A-world, or some sphere contains an A-world and every A-world in it is a C-world. With finitely many worlds this says: the closest A-worlds are all C-worlds.',
      axTitle: 'Inference patterns, checked on these worlds',
      ax: [['Strengthening the antecedent', 'A □→ C does not give A ∧ B □→ C', `S □→ L ${v('S □→ L') ? 'true' : 'false'}; S ∧ W □→ L ${v('S ∧ W □→ L') ? 'true' : 'false'}`, v('S □→ L') && !v('S ∧ W □→ L')], ['Not the material conditional', 'S → L is true at @ only because S is false there', 'counterfactuals look at other worlds', true], ['Contraposition fails', 'A □→ C does not give ¬C □→ ¬A', 'in general', 'text'], ['Centering', 'if A and C are true at @, A □→ C is true', '@ is the closest world to itself', true]],
      der: [{ h: 'Why strengthening fails', li: ['The closest S-worlds are dry, and the match lights there.', 'The closest (S ∧ W)-worlds are farther out, and the wet match does not light.', 'So S □→ L is true and S ∧ W □→ L is false: a non-monotonic conditional.'] }],
      ex: [['“If kangaroos had no tails, they would topple over” (Lewis)', 'AGM belief revision: revise by A, keep the closest A-worlds'], ['Material “if”: false antecedent makes it true', 'Indicative vs subjunctive: “if Oswald didn’t shoot Kennedy, someone else did”']] };
  },
});

/* ---------- abstract argumentation (Dung 1995) ---------- */
const AF_PRE = {
  chain: { name: 'A chain: a attacks b, b attacks c', A: 'abc', R: 'a>b, b>c' },
  mutual: { name: 'Mutual attack: a and b', A: 'ab', R: 'a>b, b>a' },
  odd: { name: 'An odd cycle of three', A: 'abc', R: 'a>b, b>c, c>a' },
  nixon: { name: 'The Nixon diamond', A: 'qrpn', R: 'p>n, n>p', lab: { q: 'Nixon is a Quaker', r: 'Nixon is a Republican', p: 'Quakers are pacifists, so he is one', n: 'Republicans are not, so he is not' } },
  reinst: { name: 'Reinstatement and a floating defeat', A: 'abcde', R: 'a>b, b>c, c>d, d>e, e>d, b>e' },
  custom: { name: 'Your own framework' },
};
function afGet(p) {
  const P = p.pre === 'custom' ? { A: [...new Set((p.R || '').replace(/[^a-z]/g, '').split(''))].join(''), R: p.R } : AF_PRE[p.pre], A = [...P.A], ix = Object.fromEntries(A.map((a, i) => [a, i]));
  const E = (P.R || '').split(/[,;]+/).map((s) => s.trim()).filter(Boolean).map((s) => { const m = /^([a-z])\s*[>→-]+\s*([a-z])$/.exec(s); if (!m) throw new LogicError(`Write attacks as a>b, b>c (got “${s}”)`); return [m[1], m[2]]; }).filter(([x, y]) => x in ix && y in ix).map(([x, y]) => [ix[x], ix[y]]);
  const n = A.length, att = range(n).map((i) => E.filter((e) => e[1] === i).reduce((m, e) => m | (1 << e[0]), 0)), out = range(n).map((i) => E.filter((e) => e[0] === i).reduce((m, e) => m | (1 << e[1]), 0));
  const attacks = (S) => range(n).reduce((m, i) => ((S >> i) & 1 ? m | out[i] : m), 0), cf = (S) => (attacks(S) & S) === 0, def = (S) => range(n).reduce((m, i) => ((att[i] & ~attacks(S)) === 0 ? m | (1 << i) : m), 0);
  const adm = [], comp = []; for (let S = 0; S < 1 << n; S++) { if (!cf(S)) continue; const d = def(S); if ((S & ~d) === 0) { adm.push(S); if (d === S) comp.push(S); } }
  const pref = adm.filter((S) => !adm.some((T) => T !== S && (S & ~T) === 0)), stab = comp.filter((S) => (attacks(S) | S) === (1 << n) - 1);
  const gr = [0]; for (;;) { const nx = def(gr[gr.length - 1]); if (nx === gr[gr.length - 1]) break; gr.push(nx); }
  return { P, A, E, n, att, out, attacks, adm, comp, pref, stab, gr, ground: gr[gr.length - 1] };
}
const afSet = (S, A) => '{' + A.filter((_, i) => (S >> i) & 1).join(', ') + '}';
const afLab = (F, S, i) => ((S >> i) & 1 ? 'in' : (F.attacks(S) >> i) & 1 ? 'out' : 'undec');
scene({
  ax3: null,
  id: 'argumentation', fam: 'phi', name: 'Abstract argumentation', title: 'Which arguments survive?',
  blurb: 'Dung (1995) stripped arguments down to nodes and attacks. A set of arguments is <b>admissible</b> if it does not attack itself and defends each member against every attacker. The <b>grounded</b> extension is the sceptical answer, built by accepting the unattacked arguments, then those they defend, and so on; <b>preferred</b> extensions are the credulous answers, maximal admissible sets; <b>stable</b> ones attack everything outside them. Legal reasoning, multi-agent dialogue and non-monotonic logic all fit this picture.',
  params: [
    { k: 'pre', l: 'Framework', t: 'sel', o: Object.entries(AF_PRE).map(([k, f]) => [k, f.name]), def: 'reinst' },
    { k: 'R', l: 'Attacks (a>b, b>c, …)', t: 'text', def: 'a>b, b>a, b>c, c>d, d>c', vis: (p) => p.pre === 'custom', check: (s) => { afGet({ pre: 'custom', R: s }); } },
    { k: 'sem', l: 'Show', t: 'sel', o: [['ground', 'The grounded extension'], ['pref', 'A preferred extension'], ['stab', 'A stable extension']], def: 'ground' },
    { k: 'ix', l: 'Which one (if several)', t: 'int', min: 1, max: 8, def: 1, vis: (p) => p.sem !== 'ground' },
  ],
  anim: 'step', rate: 1.2,
  howto: 'Green arguments are in the chosen extension, red ones are attacked by it (out), amber ones undecided. <b>Play</b> builds the grounded extension: start with the unattacked arguments, then add everything they defend, until nothing changes. The table on the right lists every admissible, complete, preferred and stable set.',
  hint: 'Green in · red out · amber undecided · Play: build the grounded extension',
  init() { return { k: 0 }; },
  step(st, p) { const F = afGet(p); if (p.sem !== 'ground' || st.k >= F.gr.length - 1) return false; st.k++; return st.k < F.gr.length - 1; },
  hover3(st, p, id) { if (typeof id !== 'number') return ''; const F = afGet(p), a = F.A[id]; return `${a}${F.P.lab ? ': ' + F.P.lab[a] : ''} · attacked by ${F.A.filter((_, j) => (F.att[id] >> j) & 1).join(', ') || 'nothing'} · attacks ${F.A.filter((_, j) => (F.out[id] >> j) & 1).join(', ') || 'nothing'}`; },
  pick: () => false,
  status: (st, p) => { const F = afGet(p); return `${F.pref.length} preferred, ${F.stab.length} stable`; },
  statement: (p, st) => { const F = afGet(p), S = afCur(F, p, st); return `${esc(F.P.name)} &nbsp;<span class="k">${p.sem === 'ground' ? 'grounded' : p.sem === 'pref' ? 'preferred' : 'stable'}</span> ${S === null ? 'none exists' : afSet(S, F.A)}`; },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'Arguments and attacks', html: 'Extensions' },
    html: { render(st, p) {
      const F = afGet(p), row = (nm, L) => `<tr><td><b>${nm}</b></td><td class="m">${L.length ? L.map((S) => afSet(S, F.A)).join('  ') : 'none'}</td></tr>`;
      return `${F.P.lab ? `<ul>${F.A.map((a) => `<li><b>${a}</b>: ${esc(F.P.lab[a])}</li>`).join('')}</ul>` : ''}<table class="st"><tr><th>semantics</th><th>extensions</th></tr>${row('conflict-free and admissible', F.adm)}${row('complete', F.comp)}${row('preferred', F.pref)}${row('stable', F.stab)}<tr><td><b>grounded</b></td><td class="m">${afSet(F.ground, F.A)}</td></tr></table>
        <h4 class="sec">Building the grounded extension</h4><ol>${F.gr.map((S, i) => `<li class="${i === Math.min(st.k, F.gr.length - 1) && p.sem === 'ground' ? 'yes-t' : ''}">${afSet(S, F.A)}${i ? ': everything defended by the previous set' : ': start from nothing'}</li>`).join('')}</ol>`;
    } } }),
  cam: () => ({ th: -1.2, ph: 0.55, r: 8.8, tz: 0 }),
  camKey: (p) => p.pre,
  d3(V, st, p, T) {
    const F = afGet(p), S = afCur(F, p, st), dark = isDark(), pos = layoutCircle(F.n, F.n <= 2 ? 1.2 : 1.9, 0, Math.PI / 2);
    V.clear(V.stat); V.key = null; V.clear(V.dyn); const g = V.dyn;
    V.disc(g, [0, 0, -0.35], 2.9, dark ? 0x2c3646 : 0xe9efe4, { opacity: 0.45 });
    for (const [a, b] of F.E) { const mutual = F.E.some((e) => e[0] === b && e[1] === a); V.arc(g, pos[a], pos[b], S !== null && (S >> a) & 1 ? COL.t : ink2Hex(), { lift: mutual ? 0.35 : 0.15, trim: 0.32, r: 0.018 }); }
    for (let i = 0; i < F.n; i++) { const lab = S === null ? 'undec' : afLab(F, S, i), col = lab === 'in' ? COL.t : lab === 'out' ? COL.f : COL.u, q = vadd(pos[i], [0, 0, lab === 'in' ? 0.35 : lab === 'out' ? -0.2 : 0]); V.node(g, q, 0.24, col, { pick: i, glow: lab === 'in', glowR: 2.6 }); V.card(g, F.P.lab ? [F.A[i], F.P.lab[F.A[i]]] : [F.A[i]], vadd(q, [0, 0, 0.45]), { size: 1.05, math: !F.P.lab, color: col, border: col, pick: i }); }
  },
  legend: () => `<span><i class="lg-dot" style="background:${COL.t}"></i>in (accepted, raised)</span><span><i class="lg-dot" style="background:${COL.f}"></i>out (defeated, lowered)</span><span><i class="lg-dot" style="background:${COL.u}"></i>undecided</span><span>arrow: attack</span>`,
  tiles(st, p) { const F = afGet(p), S = afCur(F, p, st); return [{ l: 'Arguments', v: String(F.n), s: `${F.E.length} attacks` }, { l: 'Grounded', v: afSet(F.ground, F.A), s: 'sceptical' }, { l: 'Preferred', v: String(F.pref.length), s: F.pref.map((x) => afSet(x, F.A)).join(' ') }, { l: 'Stable', v: String(F.stab.length), s: F.stab.length ? F.stab.map((x) => afSet(x, F.A)).join(' ') : 'none exists' }]; },
  notes: () => '<p>Dung’s paper showed that logic programming with negation as failure, Reiter’s default logic and the stable marriage problem are all instances of abstract argumentation. Odd cycles of attack are the argumentation version of the liar: no stable extension exists. Today argumentation is used in explainable AI, legal reasoning tools and medical decision support.</p>',
  theory(st, p) {
    const F = afGet(p), isAdm = (S) => F.adm.includes(S), gr = F.ground;
    return { def: 'An <b>argumentation framework</b> is (A, →). S ⊆ A is conflict-free if no member attacks another; it defends a if every attacker of a is attacked by S; admissible if conflict-free and defends all its members; complete if it also contains everything it defends; preferred if maximal admissible; stable if it attacks every argument outside it; grounded = the least complete extension.',
      axTitle: 'Dung’s theorems, checked here',
      ax: [['Grounded is complete', 'and the least such', afSet(gr, F.A), F.comp.includes(gr) && F.comp.every((S) => (gr & ~S) === 0)], ['A preferred extension exists', 'always (Dung 1995)', `${F.pref.length} found`, F.pref.length > 0], ['Stable ⇒ preferred', 'every stable extension is preferred', `${F.stab.length} stable`, F.stab.every((S) => F.pref.includes(S))], ['Grounded ⊆ every preferred', 'scepticism', '', F.pref.every((S) => (gr & ~S) === 0)], ['∅ is admissible', 'trivially', '', isAdm(0)]],
      der: [{ h: 'The grounded extension as a fixed point', li: ['F(S) = the arguments defended by S. F is monotone.', 'F(∅) = the unattacked arguments; F(F(∅)) adds those they defend; and so on.', 'The sequence stops at the least fixed point of F: the grounded extension, like Kripke’s truth construction.'] }],
      ex: [['The Nixon diamond: two preferred extensions, grounded {q, r}', 'Reinstatement: c is defended by a against b'], ['Odd cycle: no stable extension (like the liar)', 'Even cycle: two stable extensions']] };
  },
});
function afCur(F, p, st) { if (p.sem === 'ground') return F.gr[Math.min(st ? st.k : F.gr.length - 1, F.gr.length - 1)]; const L = p.sem === 'pref' ? F.pref : F.stab; return L.length ? L[(Math.max(1, p.ix) - 1) % L.length] : null; }
addCases(
  { id: 'lr-kripke', sid: 'liar', p: { mode: 'kripke' }, play: true, speed: 20, xp: true, title: 'Kripke’s fixed point', note: 'Values flow up from the fact “snow is white”. The liar L, the truth-teller T and the loop A–B never get a value; M is true because one disjunct is.' },
  { id: 'lr-rev', sid: 'liar', p: { mode: 'rev', h0: 'true' }, play: true, speed: 20, xp: true, title: 'Revision: the liar flips forever', note: 'Starting from “everything is true”, the liar alternates at every stage and the A–B loop has period four, while K settles at true.' },
  { id: 'so-fuzzy', sid: 'sorites', p: { view: 'fuzzy' }, play: true, speed: 30, xp: true, title: 'A heap loses its truth', note: 'Each grain removed costs a little truth. Fig. 2: after 540 almost-true steps, nothing is left.' },
  { id: 'so-super', sid: 'sorites', p: { view: 'super' }, play: true, speed: 30, title: 'Supervaluation', note: 'In the borderline zone “heap” is neither super-true nor super-false, yet “there is a last heap” is super-true.' },
  { id: 'cf-match', sid: 'conditionals', p: { fi: '0' }, xp: true, title: 'The closest worlds where I strike the match', note: 'They are dry, and the match lights: the counterfactual is true at @.' },
  { id: 'cf-wet', sid: 'conditionals', p: { fi: '1' }, xp: true, title: 'Strengthening the antecedent fails', note: 'Add “and it had been wet”: the closest such worlds are farther out, and there the match does not light.' },
  { id: 'af-nixon', sid: 'argumentation', p: { pre: 'nixon', sem: 'pref', ix: 1 }, xp: true, title: 'The Nixon diamond', note: 'Quaker, so pacifist; Republican, so not. The two conclusions attack each other: two preferred extensions, and the sceptical grounded one accepts only the facts.' },
  { id: 'af-reinst', sid: 'argumentation', p: { pre: 'reinst', sem: 'ground' }, play: true, speed: 20, title: 'Reinstatement', note: 'a is unattacked, defeats b, and so reinstates c; d and e attack each other, and b’s attack on e is itself defeated.' },
  { id: 'af-odd', sid: 'argumentation', p: { pre: 'odd', sem: 'stab' }, title: 'An odd cycle', note: 'Three arguments attacking in a circle: no stable extension, and the grounded and only preferred extension is empty.' },
);
