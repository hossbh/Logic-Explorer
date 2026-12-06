/* =====================================================================
   The catalogue: branches of logic (families), topics (scenes) and cases
   ===================================================================== */
const FAMS = [
  { id: 'his', name: 'History', full: 'History of logic', blurb: 'Twenty-four centuries of logic in one 3-D landscape, from Aristotle, the Stoics, Nyāya and the Mohists to Gödel, Turing and Kripke, and the combinatorial wheels of Llull and Leibniz.' },
  { id: 'trm', name: 'Term logic', full: 'Aristotelian term logic', blurb: 'Categorical statements and the syllogism: the square, hexagon and cube of opposition, and all 256 moods tested on 3-D Venn diagrams.' },
  { id: 'pro', name: 'Propositional', full: 'Propositional logic', blurb: 'Truth tables and the Boolean cube, formulas as trees (and as Frege and Peirce drew them), logic circuits, Karnaugh maps on a torus, and SAT solving.' },
  { id: 'prf', name: 'Proof theory', full: 'Proof theory', blurb: 'Proofs as objects: Gentzen’s natural deduction and sequent calculus, automatic proof search, classical versus intuitionistic provability, and the Curry–Howard correspondence.' },
  { id: 'fol', name: 'First-order · models', full: 'First-order logic and model theory', blurb: 'Quantifiers over structures, evaluation games, Ehrenfeucht–Fraïssé games, compactness and the nonstandard models of arithmetic.' },
  { id: 'mod', name: 'Modal', full: 'Modal, epistemic and temporal logic', blurb: 'Possible worlds: Kripke models, the cube of modal logics, knowledge and public announcements (the muddy children) and temporal logic with model checking.' },
  { id: 'ncl', name: 'Non-classical', full: 'Non-classical logics', blurb: 'Beyond true and false: many-valued and fuzzy logics, paraconsistency, intuitionistic logic, the algebras of logic and quantum logic.' },
  { id: 'cmp', name: 'Computability', full: 'Computability and the limits of algorithms', blurb: 'Turing machines and busy beavers, finite automata and regular languages, and the diagonal argument behind Cantor, Russell, the halting problem, Gödel and Tarski.' },
  { id: 'set', name: 'Sets · arithmetic', full: 'Set theory, arithmetic and incompleteness', blurb: 'The cumulative hierarchy of sets, countable and uncountable infinities, ordinals and Goodstein’s theorem, and Gödel numbering.' },
  { id: 'phi', name: 'Philosophical', full: 'Philosophical logic', blurb: 'Truth and the liar, vagueness and the sorites, counterfactual conditionals and belief revision, and abstract argumentation.' },
];
const FAM = Object.fromEntries(FAMS.map((f) => [f.id, f]));
const addCases = (...a) => a.forEach((c) => { if (SCN[c.sid]) CASES.push(c); });
/* shared colours: true / false / undecided, and a categorical palette */
const COL = { t: '#2f9e57', f: '#d24a3c', u: '#e0a32b', b: '#8b5fc7', blue: '#3d7dd8', orange: '#e0892b', green: '#3a9d5d', red: '#d24a3c', purple: '#8b5fc7', teal: '#2ba3a1', gold: '#c9a227', grey: '#8a929c', pink: '#d15b9a', indigo: '#5c6bc0' };
const tfCol = (b) => (b === true || b === 1 ? COL.t : b === false || b === 0 ? COL.f : COL.u);
const pill = (v) => (v === true || v === 1 ? '<span class="pill T">true</span>' : v === false || v === 0 ? '<span class="pill F">false</span>' : v === 'B' ? '<span class="pill B">both</span>' : '<span class="pill U">undefined</span>');
const fm = (s) => `<span class="fm">${s}</span>`;
const inkHex = () => (isDark() ? 0xeaf2ff : 0x18211b), ink2Hex = () => (isDark() ? 0xb9cbe8 : 0x445047), ink3Hex = () => (isDark() ? 0x8aa1c6 : 0x66726a);
const ink2 = () => (isDark() ? '#b9cbe8' : '#445047'), ink3 = () => (isDark() ? '#8aa1c6' : '#66726a'), inkC = () => (isDark() ? '#eaf2ff' : '#18211b');
const popc = (m) => { let c = 0; while (m) { c += m & 1; m >>>= 1; } return c; };
/* a formula parameter: parsed when applied, with a friendly error */
const fParam = (k, l, def, opts = {}, extra = {}) => Object.assign({ k, l, t: 'text', def, check: (s) => { parseF(s, opts); } }, extra);
function pf(src, opts) { try { return parseF(src, opts); } catch (e) { return null; } }
