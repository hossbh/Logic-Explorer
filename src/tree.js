/* =====================================================================
   Fig. 4: the family tree of logics, and two tables
   ===================================================================== */
const TX = (i) => 75 + 152 * i, TY = (r) => 34 + 94 * r;
/* each node: id, name, the ingredient it adds or drops, position, the topic (and case) it opens, and two short texts */
const TNODES = [
  { id: 'syl', n: 'Syllogistic', s: 'all · some · no · not', x: TX(4), y: TY(0), sc: 'syllogism', add: 'Aristotle’s logic of terms (c. 350 BC): four kinds of categorical statement (A, E, I, O) and the valid moods of the syllogism. For two thousand years it was simply “logic”, in Europe and in the Islamic world.', not: 'Term logic is decidable and easy to picture with Venn diagrams, but it cannot combine whole sentences (“if p then q”), nest quantifiers (“everyone loves someone”) or talk about relations. Each step down the tree adds one of the missing pieces, or deliberately drops a classical law.' },
  { id: 'cpc', n: 'Classical logic', s: '¬ ∧ ∨ → · true/false', x: TX(4), y: TY(1), sc: 'truthtable', add: 'Classical propositional logic: sentences built with ¬, ∧, ∨, → and ↔, each true or false. The Stoics studied it, Boole made it algebra (1847), Frege made it formal (1879), and truth tables (Post, Wittgenstein, 1921) decide it.', not: 'It is sound, complete, compact and decidable: a formula is provable exactly when its truth table is all true. Deciding satisfiability is NP-complete (Cook, 1971). Every branch below keeps or changes one of these features.' },
  { id: 'ql', n: 'Quantum logic', s: '− distributive law', x: TX(0), y: TY(2), sc: 'quantum', cs: 'q-dist', add: 'Birkhoff and von Neumann (1936): propositions about a quantum system are closed subspaces of Hilbert space; “and” is intersection, “or” is the span and “not” the orthogonal complement.', not: 'The lattice is orthomodular but not distributive: p ∧ (q ∨ r) can differ from (p ∧ q) ∨ (p ∧ r), because the span of two lines contains vectors that lie in neither. Incompatible measurements show up as failures of distributivity.' },
  { id: 'fol', n: 'First-order logic', s: '+ ∀, ∃ over objects', x: TX(2), y: TY(2), sc: 'structures', add: 'Frege (1879) and Peirce (1885) add variables, relations and quantifiers: “for every x there is a y with R(x, y)”. Formulas are true or false in a structure: a set with relations and functions on it.', not: 'Gödel’s completeness theorem (1929): what is true in every structure is provable. Compactness and Löwenheim–Skolem follow, so first-order axioms cannot pin down an infinite structure up to isomorphism. Validity is undecidable (Church and Turing, 1936), though semi-decidable. Its monadic fragment, which contains the syllogistic, is decidable.' },
  { id: 'mso', n: 'Automata · MSO', s: '+ ∀, ∃ over sets', x: TX(1), y: TY(3), sc: 'automata', cs: 'fa-div3', add: 'Monadic second-order logic on words quantifies over sets of positions as well as positions. Büchi, Elgot and Trakhtenbrot (1960–1962): a language is definable in it exactly when a finite automaton recognises it.', not: 'Finite memory makes everything decidable: emptiness, equivalence and minimisation of automata. This is the engine behind regular expressions, lexers and model checkers. First-order logic on words captures only the star-free languages (McNaughton and Papert).' },
  { id: 'tm', n: 'Turing machines', s: '+ an unbounded tape', x: TX(1), y: TY(4), sc: 'turing', cs: 'tm-bb3', add: 'Give a finite automaton an unbounded tape it can read and write and you get Turing’s machine (1936): a model of every algorithm, equivalent to Church’s λ-calculus and to Gödel’s recursive functions.', not: 'Unbounded memory brings undecidability: no machine decides whether machines halt (the diagonal argument), so Hilbert’s Entscheidungsproblem has no solution. Busy beavers grow faster than any computable function.' },
  { id: 'pa', n: 'Peano arithmetic', s: '+ 0, S, +, ×, induction', x: TX(2), y: TY(3), sc: 'godel', add: 'First-order axioms for the natural numbers (Dedekind 1888, Peano 1889): zero, successor, addition, multiplication and the induction schema.', not: 'Gödel (1931): PA talks about its own proofs through Gödel numbering, so it has a true sentence it cannot prove, and it cannot prove its own consistency. By compactness it has nonstandard models with infinite numbers. Goodstein’s theorem is true but unprovable in PA (Kirby and Paris, 1982).' },
  { id: 'zfc', n: 'ZFC set theory', s: '+ an infinite set', x: TX(2), y: TY(4), sc: 'hierarchy', add: 'Zermelo (1908) and Fraenkel (1922), with the axiom of choice: every mathematical object is a set in the cumulative hierarchy. Without the axiom of infinity, ZF is equivalent to PA through Ackermann’s coding (1937); adding it gives ω and the transfinite.', not: 'ZFC proves the consistency of PA and Goodstein’s theorem, using ordinals up to ε₀. It is incomplete in turn: the continuum hypothesis is independent of it (Gödel 1938, Cohen 1963).' },
  { id: 'k', n: 'Modal logic K', s: '+ □, ◇ over worlds', x: TX(4), y: TY(2), sc: 'kripke', add: '“Necessarily” and “possibly” (□ and ◇), read over possible worlds linked by an accessibility relation (Kripke, 1959–1963). K holds on every frame: □(p → q) → (□p → □q).', not: 'Each further axiom matches a property of the accessibility relation: T reflexive, 4 transitive, B symmetric, 5 Euclidean. Modal logics are typically decidable (the finite-model property) and serve as the language of knowledge, time, programs and provability.' },
  { id: 'vc', n: 'Counterfactuals', s: '+ the conditional □→', x: TX(5), y: TY(2), sc: 'conditionals', cs: 'cf-match', add: 'Stalnaker (1968) and Lewis (1973): “if A had been the case, C would have been” is true when C holds at the A-worlds closest to the actual one, with closeness drawn as spheres of similarity. Lewis’s logic is called VC.', not: 'Counterfactuals are not material conditionals: strengthening the antecedent fails (if the match had been struck it would have lit; if it had been struck when wet, it would not), and so does transitivity. Theories of causation and decision rest on them.' },
  { id: 'tmp', n: 'Temporal logic', s: '+ G, F, X, U over time', x: TX(3), y: TY(3), sc: 'temporal', cs: 'ct-mutex', add: 'Prior’s tense logic (1957) became, with Pnueli (1977), the logic of program behaviour: LTL over single runs and CTL (Clarke and Emerson, 1981) over branching futures.', not: 'Model checking decides whether a finite system satisfies a temporal specification, in time linear in the size of the system for CTL. It verifies hardware and protocols automatically (Turing Award 2007: Clarke, Emerson and Sifakis).' },
  { id: 't', n: 'T', s: '+ □p → p', x: TX(4), y: TY(3), sc: 'kripke', cs: 'kr-t', add: 'Axiom T: what is necessary is true. It holds exactly on reflexive frames, where every world sees itself.', not: 'T separates knowledge, which is factive (what is known is true), from belief, which uses the weaker D (□p → ◇p, serial frames).' },
  { id: 's4', n: 'S4', s: '+ □p → □□p', x: TX(4), y: TY(4), sc: 'modalcube', add: 'Lewis and Langford (1932). T plus axiom 4: reflexive and transitive frames, so necessity is itself necessary.', not: 'Gödel (1933) translated intuitionistic logic into S4 by reading “p is true” as “p is provable”. Topologically, □ is the interior operator (McKinsey and Tarski, 1944).' },
  { id: 's5', n: 'S5', s: '+ ◇p → □◇p', x: TX(5), y: TY(4), sc: 'modalcube', cs: 'kr-s5', add: 'Lewis and Langford (1932). T plus axiom 5: the frames are equivalence relations, so each world sees exactly the worlds of its class. S5 also contains S4.', not: 'S5 is the logic of metaphysical necessity and of knowledge with full introspection: if you know, you know that you know; if you do not know, you know that you do not.' },
  { id: 'epi', n: 'Epistemic logic', s: '+ agents, announcements', x: TX(5), y: TY(5), sc: 'muddy', cs: 'md-3', add: 'Hintikka (1962): Kₐp, “agent a knows p”, one S5 operator per agent. Common knowledge (Lewis 1969, Aumann 1976) and public announcements (Plaza 1989) make knowledge dynamic.', not: 'It explains puzzles such as the muddy children, where an announcement everyone already knew changes what everyone knows, and it is used for distributed systems, security protocols and game theory.' },
  { id: 'ipc', n: 'Intuitionistic', s: '− excluded middle', x: TX(6), y: TY(2), sc: 'intuitionistic', cs: 'in-lem', add: 'Brouwer’s intuitionism, formalised by Heyting (1930): a statement is true when it has a proof, so p ∨ ¬p and ¬¬p → p are not laws. Kripke (1965) models it with knowledge that grows over time.', not: 'Proofs are constructions: a proof of ∃x φ yields a witness, a proof of p ∨ q says which. Glivenko (1929): p is a classical tautology exactly when ¬¬p is intuitionistically provable; Gödel embeds the logic in S4.' },
  { id: 'lam', n: 'Typed λ-calculus', s: '+ proofs as programs', x: TX(6), y: TY(3), sc: 'curry', add: 'Curry (1934) and Howard (1969): an intuitionistic proof of A → B is a program taking A to B, and simplifying a proof is running the program.', not: 'Proof assistants (Coq/Rocq, Agda, Lean) and typed functional languages (Haskell, OCaml) are built on this correspondence. Typed λ-terms always terminate, which is another way to see that the logic is consistent.' },
  { id: 'k3', n: 'Three-valued', s: '+ a third value', x: TX(7), y: TY(2), sc: 'manyvalued', add: 'Łukasiewicz (1920) added a value for future contingents, Kleene (1938) one for undefined computations, and Priest’s LP (1979) reads the middle value as “both true and false”. Kripke’s theory of truth (1975) is built on Strong Kleene logic.', not: 'Excluded middle fails in Kleene’s K3 and in Ł3; explosion fails in LP, so a contradiction need not make everything true (paraconsistency). The liar sentence can take the middle value instead of producing a contradiction.' },
  { id: 'fuzzy', n: 'Fuzzy logic', s: '+ values in [0, 1]', x: TX(7), y: TY(3), sc: 'sorites', cs: 'so-fuzzy', add: 'Łukasiewicz and Tarski’s infinite-valued logic (1930), Zadeh’s fuzzy sets (1965) and Hájek’s basic logic (1998), which unites the Łukasiewicz, Gödel and product logics through t-norms.', not: 'Degrees of truth model vague predicates: a sorites series can decline from true to false with no sharp boundary. Fuzzy controllers run washing machines, camera autofocus and trains.' },
  { id: 'nm', n: 'Nonmonotonic', s: '− monotonicity', x: TX(8), y: TY(2), sc: 'argumentation', cs: 'af-nixon', add: 'Default reasoning (Reiter and McCarthy, 1980): conclusions drawn by default are withdrawn when more is learnt. Dung (1995) recast it as abstract argumentation: which arguments survive their attackers.', not: 'Classical consequence is monotonic: adding premises never removes a conclusion. Everyday reasoning, law and planning are not (“birds fly; Tweety is a penguin”). Argumentation semantics (grounded, preferred, stable) give the alternatives.' },
];
const TN = Object.fromEntries(TNODES.map((n) => [n.id, n]));
/* [from, to, what changes, dashed = also contains / embeds] */
const TEDGES = [
  ['syl', 'cpc', '+ connectives between whole sentences'], ['syl', 'fol', 'the syllogistic is part of monadic first-order logic', true],
  ['cpc', 'ql', '− the distributive law'], ['cpc', 'fol', '+ quantifiers over objects'], ['cpc', 'k', '+ modal operators □, ◇'], ['cpc', 'vc', '+ a counterfactual conditional'], ['cpc', 'ipc', '− excluded middle'], ['cpc', 'k3', '+ a third truth value'], ['cpc', 'nm', '− monotonicity'],
  ['fol', 'mso', '+ quantifiers over sets of positions'], ['fol', 'pa', '+ axioms for 0, S, +, × and induction'], ['mso', 'tm', '+ an unbounded read/write tape'], ['pa', 'zfc', '+ an infinite set'],
  ['k', 'tmp', '+ time operators'], ['k', 't', '+ axiom T'], ['t', 's4', '+ axiom 4'], ['t', 's5', '+ axiom 5'], ['s5', 'epi', '+ several agents and announcements'],
  ['ipc', 'lam', '+ proof terms'], ['k3', 'fuzzy', '+ a continuum of values'],
];
const TBRANCH = { syl: 'old', cpc: 'cls', fol: 'cls', ql: 'ncl', mso: 'cmp', tm: 'cmp', lam: 'cmp', pa: 'fnd', zfc: 'fnd', k: 'mod', t: 'mod', s4: 'mod', s5: 'mod', epi: 'mod', tmp: 'mod', vc: 'mod', ipc: 'ncl', k3: 'ncl', fuzzy: 'ncl', nm: 'ncl' };
const TBR_NAME = [['old', 'Term logic'], ['cls', 'Classical logic'], ['mod', 'Modal logics'], ['ncl', 'Non-classical logics'], ['fnd', 'Arithmetic and sets'], ['cmp', 'Computation']];
/* when each logic took the shape it has in the box */
const TYR = { syl: 'c. 350 BCE', cpc: 'c. 300 BCE', ql: '1936', fol: '1879', mso: '1960', tm: '1936', pa: '1889', zfc: '1908', k: '1918', vc: '1968', tmp: '1957', t: '1937', s4: '1932', s5: '1932', epi: '1962', ipc: '1930', lam: '1969', k3: '1920', fuzzy: '1965', nm: '1980' };
/* which box each topic belongs to */
const SC_NODE = { square: 'syl', syllogism: 'syl', truthtable: 'cpc', syntax: 'cpc', circuits: 'cpc', sat: 'cpc', algebras: 'cpc', natded: 'cpc', sequent: 'cpc', curry: 'lam', structures: 'fol', ef: 'fol', nonstandard: 'pa', kripke: 'k', modalcube: 's5', muddy: 'epi', temporal: 'tmp', manyvalued: 'k3', intuitionistic: 'ipc', quantum: 'ql', turing: 'tm', automata: 'mso', diagonal: 'tm', hierarchy: 'zfc', countable: 'zfc', ordinals: 'zfc', godel: 'pa', liar: 'k3', sorites: 'fuzzy', conditionals: 'vc', argumentation: 'nm' };
/* the history of each box: a milestone goes to the box of its topic, except where another box tells its story better */
const TOPIC_NODE = { llull: 'syl', lambda: 'lam', kmap: 'cpc' };
const MS_NODE = { abel: 'cpc', frege1: 'fol', peirce1: 'fol', russ2: 'fol', lowen: 'fol', skol: 'fol', hilb2: 'fol', arob: 'fol', jrob: 'fol', prolog: 'fol', church: 'tm', cantor1: 'zfc', gentz2: 'pa', goodst: 'pa', parisH: 'pa', kirby: 'pa', lewis1: 'k', montague: 'k', vwright: 't', feys: 't', godel4: 's4', mckt: 's4', lewis2: 's5', carnap: 's5', zadeh: 'fuzzy', luktar: 'fuzzy', hajek: 'fuzzy' };
const nodeOf = (m) => MS_NODE[m.id] || SC_NODE[m.topic] || TOPIC_NODE[m.topic] || 'syl';
const THIST = {};
for (const m of HIST) (THIST[nodeOf(m)] = THIST[nodeOf(m)] || []).push(m);
/* a short name for "after …" links: the surname, or the whole group when several people share the work */
const whoS = (w) => (/&|,| and /.test(w) ? w : /\(([^)]+)\)/.test(w) ? /\(([^)]+)\)/.exec(w)[1] : w.split(' ').pop());
let TSEL = null, TSEL_SC = null;
function ancestors(id) { const out = new Set([id]); let grow = true; while (grow) { grow = false; for (const [a, b] of TEDGES) if (out.has(b) && !out.has(a)) { out.add(a); grow = true; } } return out; }
function openTopic(sc, cs) {
  const c = cs && CASES.find((x) => x.id === cs);
  if (c) applyCase(c); else if (SCN[sc]) { CUR.note = null; $('caseSel').value = ''; loadScene(sc); } else return;
  $('fig1').scrollIntoView({ behavior: 'smooth' });
}

/* the two tables: logics (decidable, complete, excluded middle, explosion, monotonic, complexity) and theories */
const PMX = [
  ['Syllogistic (Aristotle)', 'syllogism', '', 'y', 'y', '–', '–', 'y', 'by Venn diagrams', '24 valid moods of 256, if no term is empty'],
  ['Classical propositional', 'truthtable', '', 'y', 'y', 'y', 'y', 'y', 'coNP-complete', 'satisfiability is NP-complete (Cook, 1971)'],
  ['Monadic first-order', 'syllogism', '', 'y', 'y', 'y', 'y', 'y', 'coNEXPTIME-complete', 'one-place predicates only (Löwenheim, 1915)'],
  ['First-order', 'structures', '', 'n', 'y', 'y', 'y', 'y', 'semi-decidable', 'compact; Löwenheim–Skolem; Church and Turing, 1936'],
  ['Second-order (full semantics)', 'ef', '', 'n', 'n', 'y', 'y', 'y', 'not semi-decidable', 'not compact; pins down ℕ up to isomorphism'],
  ['MSO on finite words', 'automata', 'fa-div3', 'y', 'y', 'y', 'y', 'y', 'non-elementary', 'same power as finite automata (Büchi)'],
  ['Modal K', 'kripke', '', 'y', 'y', 'y', 'y', 'y', 'PSPACE-complete', 'finite-model property (Ladner, 1977)'],
  ['Modal S4', 'modalcube', '', 'y', 'y', 'y', 'y', 'y', 'PSPACE-complete', 'intuitionistic logic embeds in it (Gödel)'],
  ['Modal S5', 'kripke', 'kr-s5', 'y', 'y', 'y', 'y', 'y', 'coNP-complete', 'like propositional logic in complexity'],
  ['Epistemic S5ₙ with common knowledge', 'muddy', 'md-3', 'y', 'y', 'y', 'y', 'y', 'EXPTIME-complete', 'two or more agents (Halpern and Moses, 1992)'],
  ['Linear temporal logic (LTL)', 'temporal', '', 'y', 'y', 'y', 'y', 'y', 'PSPACE-complete', 'Sistla and Clarke, 1985'],
  ['Computation tree logic (CTL)', 'temporal', 'ct-mutex', 'y', 'y', 'y', 'y', 'y', 'EXPTIME-complete', 'model checking is linear in the size of the model'],
  ['Intuitionistic propositional', 'intuitionistic', 'in-lem', 'y', 'y', 'n', 'y', 'y', 'PSPACE-complete', 'disjunction property; PSPACE-hard (Statman, 1979)'],
  ['Strong Kleene K3', 'manyvalued', '', 'y', 'y', 'n', 'y', 'y', 'consequence: coNP-complete', 'has no tautologies at all'],
  ['Priest’s LP', 'manyvalued', 'mv-lp', 'y', 'y', 'y', 'n', 'y', 'coNP-complete', 'same tautologies as classical logic, fewer inferences'],
  ['Łukasiewicz Ł∞ (fuzzy)', 'manyvalued', 'mv-luk', 'y', 'y', 'n', 'y', 'y', 'coNP-complete', 'p ⊕ ¬p is valid, p ∨ ¬p is not (Mundici, 1987)'],
  ['Counterfactual logic VC', 'conditionals', 'cf-match', 'y', 'y', 'y', 'y', 'y', 'decidable', 'Lewis, 1973'],
  ['Default logic (propositional)', 'argumentation', '', 'y', '–', 'y', 'y', 'n', 'Σ₂ᵖ-complete', 'Gottlob, 1992; Dung’s argumentation, 1995'],
];
const THX = [
  ['Dense linear orders without endpoints', 'ef', 'y', 'y', 'every countable model is a copy of ℚ (Cantor)'],
  ['Presburger arithmetic (ℕ, 0, S, +)', 'automata', 'y', 'y', 'Presburger 1929; decidable by automata, at least doubly exponential (Fischer and Rabin)'],
  ['Real closed fields (ℝ, +, ×, <)', '', 'y', 'y', 'Tarski 1948: elementary Euclidean geometry is decidable'],
  ['Algebraically closed fields of characteristic 0 (ℂ)', '', 'y', 'y', 'quantifier elimination (Tarski, Chevalley)'],
  ['Successor arithmetic with sets: S1S', 'automata', 'y', 'y', 'Büchi 1962, through automata on infinite words'],
  ['Abelian groups', '', 'n', 'y', 'decidable (Szmielew, 1955), but not complete'],
  ['Group theory', '', 'n', 'n', 'undecidable (Tarski, 1953)'],
  ['Robinson arithmetic Q', 'diagonal', 'n', 'n', 'finitely many axioms, already essentially undecidable'],
  ['Peano arithmetic PA', 'godel', 'n', 'n', 'Gödel 1931; Goodstein, Paris–Harrington'],
  ['True arithmetic Th(ℕ, +, ×)', 'nonstandard', 'y', 'n', 'complete but not computably axiomatisable'],
  ['ZFC set theory', 'hierarchy', 'n', 'n', 'the continuum hypothesis is independent (Gödel 1938, Cohen 1963)'],
];
const tcell = (v) => (v === 'y' ? '<td class="y">✓</td>' : v === 'n' ? '<td class="n">✗</td>' : v === '–' ? '<td class="q">–</td>' : `<td>${esc(v)}</td>`);

function buildTree() {
  const W = 138, H = 42;
  let s = `<svg viewBox="0 -2 1366 536" role="img" aria-label="Family tree of logics"><defs><marker id="tah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M0 0L10 5L0 10z" class="tah"/></marker><marker id="taha" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M0 0L10 5L0 10z" class="tah anc"/></marker></defs>`;
  /* connectors first: down from the parent, along a shared rail, down into the child, with rounded corners */
  const draw = (dashed) => TEDGES.forEach(([a, b, lab, d], i) => {
    if (!!d !== dashed) return;
    const A = TN[a], B = TN[b], y0 = A.y + H / 2, y1 = B.y - H / 2 - 1.5, my = y0 + Math.min(20, (y1 - y0) / 2), sx = Math.sign(B.x - A.x), r = Math.min(7, Math.abs(B.x - A.x) / 2, (my - y0) - 1);
    const path = Math.abs(A.x - B.x) < 2 ? `M${A.x} ${y0}V${y1}` : `M${A.x} ${y0}V${my - r}Q${A.x} ${my} ${A.x + sx * r} ${my}H${B.x - sx * r}Q${B.x} ${my} ${B.x} ${my + r}V${y1}`;
    s += `<path class="te${d ? ' d' : ''}" data-e="${i}" d="${path}" marker-end="url(#tah)"><title>${esc(A.n + ' → ' + B.n + ': ' + lab)}</title></path>`;
  });
  draw(true); draw(false);
  for (const n of TNODES) s += `<g class="tn br-${TBRANCH[n.id]}" data-n="${n.id}" tabindex="0" role="button" aria-label="${esc(n.n + ', ' + TYR[n.id] + ': ' + n.s + '. Show its history')}"><title>${esc(`${n.n} (${TYR[n.id]}): ${n.add}\nClick for its history (${(THIST[n.id] || []).length} milestones); double-click to open the topic.`)}</title><text class="yr" x="${n.x + W / 2 - 1}" y="${n.y - H / 2 - 5}">${esc(TYR[n.id])}</text><rect class="bx" x="${n.x - W / 2}" y="${n.y - H / 2}" width="${W}" height="${H}" rx="6"/><rect class="st" x="${n.x - W / 2 + 1}" y="${n.y - H / 2 + 1}" width="${W - 2}" height="4" rx="2"/><text class="t" x="${n.x}" y="${n.y - 1}">${esc(n.n)}</text><text class="s" x="${n.x}" y="${n.y + 14}">${esc(n.s)}</text></g>`;
  s += '</svg>';
  $('treeBox').innerHTML = s;
  $('treeLeg').innerHTML = TBR_NAME.map(([k, l]) => `<span><i class="tsw br-${k}"></i>${l}</span>`).join('') + '<span><svg width="34" height="12"><line x1="1" y1="6" x2="27" y2="6" class="te"/><path d="M26 2L33 6L26 10z" class="tah"/></svg>adds (+) or drops (−) one ingredient, named in grey in the box</span><span><svg width="34" height="12"><line x1="1" y1="6" x2="27" y2="6" class="te d"/><path d="M26 2L33 6L26 10z" class="tah"/></svg>is contained in</span><span><svg width="34" height="12"><line x1="1" y1="6" x2="27" y2="6" class="te anc"/><path d="M26 2L33 6L26 10z" class="tah anc"/></svg>the logic on screen and what it inherits</span><span><b class="tyk">1879</b>when the logic took this shape</span>';
  /* a click shows the history of a box; a double-click opens its topic */
  $('treeBox').onclick = (e) => { const g = e.target.closest('.tn'); if (g && TN[g.dataset.n]) selectNode(g.dataset.n); };
  $('treeBox').ondblclick = (e) => { const g = e.target.closest('.tn'); const n = g && TN[g.dataset.n]; if (n) openTopic(n.sc, n.cs); };
  $('treeBox').onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { const g = e.target.closest('.tn'); if (g) { e.preventDefault(); selectNode(g.dataset.n); } } };
  $('treeInfo').onclick = (e) => {
    const b = e.target.closest('[data-sc]'); if (b) { openTopic(b.dataset.sc, b.dataset.cs || undefined); return; }
    const a = e.target.closest('[data-m]'); const m = a && HM[a.dataset.m]; if (!m) return;
    selectNode(nodeOf(m));
    const li = document.getElementById('hm-' + m.id);
    if (li) { li.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); li.classList.add('flash'); setTimeout(() => li.classList.remove('flash'), 1600); }
  };
  $('treeInfo').onkeydown = (e) => { if (e.key === 'Enter' && e.target.matches('a[data-m], a[data-sc]')) { e.preventDefault(); e.target.click(); } };
  $('pmx').innerHTML = '<tr><th>Logic</th><th>Decidable</th><th>Complete proof system</th><th>p ∨ ¬p valid</th><th>Explosion: p, ¬p ⊢ q</th><th>Monotonic</th><th>Complexity</th><th style="text-align:left">Note</th></tr>' + PMX.map((r) => `<tr data-sc="${r[1]}" data-cs="${r[2]}" tabindex="0"><td>${esc(r[0])}</td>${r.slice(3, 8).map(tcell).join('')}<td>${esc(r[8])}</td><td class="note">${esc(r[9])}</td></tr>`).join('');
  $('thx').innerHTML = '<tr><th>Theory</th><th>Complete</th><th>Decidable</th><th style="text-align:left">Note</th></tr>' + THX.map((r) => `<tr${r[1] ? ` data-sc="${r[1]}" tabindex="0"` : ''}><td>${esc(r[0])}</td>${tcell(r[2])}${tcell(r[3])}<td class="note">${esc(r[4])}</td></tr>`).join('');
  for (const id of ['pmx', 'thx']) {
    $(id).onclick = (e) => { const tr = e.target.closest('tr[data-sc]'); if (tr) openTopic(tr.dataset.sc, tr.dataset.cs); };
    $(id).onkeydown = (e) => { if (e.key === 'Enter') { const tr = e.target.closest('tr[data-sc]'); if (tr) openTopic(tr.dataset.sc, tr.dataset.cs); } };
  }
}
function markTree() {
  if (!$('treeBox').firstChild || !CUR.sc) return;
  const node = SC_NODE[CUR.sc.id] || 'cpc', anc = ancestors(node);
  /* a new topic brings the history of its own box; changing settings keeps the box the reader picked */
  if (TSEL_SC !== CUR.sc.id) { TSEL = node; TSEL_SC = CUR.sc.id; }
  $('treeBox').querySelectorAll('.tn').forEach((g) => { g.classList.toggle('on', g.dataset.n === node); g.classList.toggle('anc', anc.has(g.dataset.n) && g.dataset.n !== node); });
  TEDGES.forEach(([a, b], i) => { const on = anc.has(a) && anc.has(b); const p = $('treeBox').querySelector(`[data-e="${i}"]`); if (p) { p.classList.toggle('anc', on); p.setAttribute('marker-end', on ? 'url(#taha)' : 'url(#tah)'); } });
  treeInfo();
  for (const id of ['pmx', 'thx']) $(id).querySelectorAll('tr[data-sc]').forEach((tr) => tr.classList.toggle('on', tr.dataset.sc === CUR.sc.id));
}
function selectNode(id) { TSEL = id; treeInfo(); }
/* the panel under the tree: the selected box, what it gains and loses, and its history */
function treeInfo() {
  const cur = SC_NODE[CUR.sc.id] || 'cpc', id = TN[TSEL] ? TSEL : cur, n = TN[id], anc = ancestors(id);
  $('treeBox').querySelectorAll('.tn').forEach((g) => g.classList.toggle('sel', g.dataset.n === id && id !== cur));
  const chain = TNODES.filter((x) => anc.has(x.id) && x.id !== id).map((x) => x.n);
  const tops = Object.keys(SC_NODE).filter((k) => SC_NODE[k] === id && SCN[k]);
  const hs = THIST[id] || [];
  const item = (m) => {
    const after = m.infl.map((k) => HM[k]).filter(Boolean).map((p) => `<a data-m="${p.id}" tabindex="0" title="${esc(p.who + ', ' + p.work)}">${esc(whoS(p.who))} ${yrS(p.y)}</a>`);
    const top = m.topic && SCN[m.topic] ? `<a data-sc="${m.topic}" tabindex="0">${esc(SCN[m.topic].name)}</a>` : '';
    const foot = [after.length ? 'After ' + after.join(', ') : '', top ? 'Topic: ' + top : ''].filter(Boolean).join(' · ');
    return `<li id="hm-${m.id}" class="m${m.imp}"><span class="y">${yrS(m.y)}</span><div><span class="w">${esc(m.who)}</span>, <span class="k">${esc(m.work)}</span> <span class="trad"><i style="background:${TRD[m.tr].col}"></i>${esc(TRD[m.tr].name)}</span><p>${esc(m.idea)}</p>${foot ? `<p class="af">${foot}</p>` : ''}</div></li>`;
  };
  const span = hs.length ? `${hs.length} milestone${hs.length > 1 ? 's' : ''}, ${yrS(hs[0].y)} to ${yrS(hs[hs.length - 1].y)}` : 'no milestones yet';
  $('treeInfo').innerHTML = `<div class="lc"><h3>${id === cur ? 'You are here: ' : ''}${esc(n.n)} · ${esc(TYR[id])}</h3><p>${esc(n.add)}</p>${chain.length ? `<p>It builds on: ${chain.map(esc).join(' · ')}.</p>` : ''}<div class="tops">${tops.map((k) => `<button class="btn${k === CUR.sc.id ? ' on' : ''}" data-sc="${k}"${k === n.sc && n.cs ? ` data-cs="${n.cs}"` : ''}>${esc(SCN[k].name)}</button>`).join('')}</div></div>`
    + `<div class="lc"><h3>What it gains, what it loses</h3><p>${esc(n.not)}</p></div>`
    + `<div class="lc thist"><h3>History of ${esc(n.n)}: ${span}</h3><ol class="hlist">${hs.map(item).join('')}</ol></div>`;
}
