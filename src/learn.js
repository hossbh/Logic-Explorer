/* =====================================================================
   Fig. 6: learn
   ===================================================================== */
const LEARN = [
  ['What is logic?', '<p>Logic studies <b>valid inference</b>: when the truth of the premises guarantees the truth of the conclusion, whatever they are about. Validity depends on the <b>form</b> of an argument, not its subject: “all A are B, all B are C, so all A are C” holds for every A, B and C.</p><p>A logic has three parts: a <b>language</b> (which formulas exist), a <b>semantics</b> (when a formula is true in a model) and a <b>proof system</b> (rules for deriving formulas). Much of logic is about whether the last two agree.</p>'],
  ['Truth, proof and models', '<p>⊨ means “true in every model”, ⊢ means “provable”. <b>Soundness</b>: everything provable is true. <b>Completeness</b>: everything true in every model is provable. Classical propositional and first-order logic have both (Post 1921, Gödel 1929).</p><p>A model that makes the premises true and the conclusion false is a <b>counter-model</b>: one is enough to show that an argument is invalid.</p>'],
  ['Terms and syllogisms', '<p>Aristotle’s logic is about <b>terms</b> (man, mortal, Greek) and four statement forms: every S is P (A), no S is P (E), some S is P (I), some S is not P (O). A <b>syllogism</b> draws a conclusion from two premises that share a middle term.</p><p>The <b>square of opposition</b> records which forms contradict or imply each other; Venn diagrams decide which of the 256 moods are valid.</p>'],
  ['Propositional logic', '<p>Atoms p, q, r are true or false; the connectives ¬, ∧, ∨, → and ↔ combine them. A formula with n atoms has a truth table of 2ⁿ rows: it is a <b>tautology</b> if every row is true and <b>satisfiable</b> if some row is.</p><p>Every truth function can be written with ¬, ∧ and ∨, or with NAND alone. Checking a small table is easy; deciding satisfiability in general is NP-complete, the most famous open problem in computer science.</p>'],
  ['Quantifiers and structures', '<p>First-order logic adds variables for objects, predicates and relations, and the quantifiers ∀ (for all) and ∃ (there exists). A <b>structure</b> provides a domain and interprets each symbol; Tarski’s definition says when a formula is true in it.</p><p>Order matters: ∀x ∃y Loves(x, y) (everyone loves someone) differs from ∃y ∀x Loves(x, y) (someone is loved by everyone).</p>'],
  ['Proofs as objects', '<p>Natural deduction gives each connective an introduction rule and an elimination rule; the sequent calculus lists hypotheses and conclusions and builds proofs backwards from the goal. Gentzen’s <b>cut elimination</b> shows that proofs never need detours.</p><p>Under <b>Curry–Howard</b> a proof of A → B is a function from proofs of A to proofs of B: propositions are types and proofs are programs.</p>'],
  ['Necessity, knowledge and time', '<p>Modal logic adds □ (necessarily) and ◇ (possibly). In a <b>Kripke model</b>, □p is true at a world when p is true at every world it can see.</p><p>Reading □ in different ways gives different logics: “it is known that” (epistemic, S5), “it ought to be that” (deontic, KD), “always in the future” (temporal) or “it is provable that” (provability logic GL).</p>'],
  ['Beyond true and false', '<p>Intuitionistic logic drops excluded middle: asserting p ∨ ¬p needs a proof of p or a proof of ¬p. Many-valued logics add values (undefined, both, degrees); paraconsistent logics stop a contradiction from implying everything; quantum logic drops distributivity.</p><p>Each is the right logic for something (constructions, partial information, inconsistent data, Hilbert spaces), so they are tools for different questions rather than rivals.</p>'],
  ['Machines and languages', '<p>A <b>finite automaton</b> reads a string once with a fixed amount of memory; it recognises exactly the <b>regular languages</b>, those described by regular expressions. Give it an unbounded tape it can read and write and it becomes a <b>Turing machine</b>, which can run any algorithm.</p><p>The Church–Turing thesis: everything that is computable by any mechanical means is computable by a Turing machine.</p>'],
  ['The limits of proof and computation','<p>Gödel (1931): any consistent, effectively axiomatised theory containing basic arithmetic has true sentences it cannot prove, and cannot prove its own consistency. Turing (1936): no algorithm decides whether programs halt, or whether first-order formulas are valid.</p><p>Both rest on the <b>diagonal argument</b>: list all the candidates and build an object that differs from each one on the diagonal.</p>'],
  ['Sets and infinity', '<p>Set theory (ZFC) builds every mathematical object from the empty set, in a cumulative hierarchy of stages. Two sets have the same size when a bijection pairs them off: ℕ, ℤ and ℚ have the same size, ℝ is bigger (Cantor).</p><p>Ordinals continue counting beyond the finite (ω, ω + 1, …, ε₀) and measure the strength of theories.</p>'],
  ['Logic and philosophy', '<p>Philosophical logic applies these tools to old puzzles: the liar (truth), the heap (vagueness), counterfactuals (“if it had been otherwise…”) and conflicting arguments (defeasible reasoning).</p><p>Each puzzle forces a choice: give up a classical law, add structure (worlds, degrees, stages) or restrict the language.</p>'],
];
const GUIDE = [
  ['check a circuit or a configuration of yes/no choices', 'Propositional logic and SAT', 'Truth tables are finite, and SAT solvers handle millions of variables.'],
  ['formalise mathematics or query a database', 'First-order logic', 'It has complete proof systems, and relational queries are first-order formulas.'],
  ['pin down ℕ or ℝ up to isomorphism', 'Second-order logic', 'First-order axioms always have nonstandard models, but second-order logic has no complete proof system.'],
  ['extract programs from proofs', 'Intuitionistic logic and type theory', 'Constructive proofs carry their witnesses (Curry–Howard).'],
  ['verify a protocol or controller that runs forever', 'Temporal logic (LTL, CTL) and model checking', 'Specifications about sequences of states, checked automatically.'],
  ['reason about what agents know', 'Epistemic logic S5ₙ', 'Knowledge, common knowledge and public announcements.'],
  ['represent obligations and permissions', 'Deontic logic (KD)', '“Ought” implies “may”, but not “is”.'],
  ['handle missing or unknown values', 'Kleene’s three-valued logic', 'Like SQL’s NULL: unknown inputs give unknown results.'],
  ['tolerate contradictory data', 'Paraconsistent logic (LP)', 'A contradiction does not imply everything.'],
  ['model gradual, vague properties', 'Fuzzy logic (Łukasiewicz, Gödel, product)', 'Truth comes in degrees between 0 and 1.'],
  ['draw conclusions that may be withdrawn', 'Nonmonotonic logic and argumentation', 'Defaults and defeasible arguments.'],
  ['reason about counterfactuals and causes', 'Conditional logic (Lewis’s VC) and causal models', 'Closest-world semantics.'],
  ['recognise patterns in strings', 'Finite automata, regular expressions, MSO', 'Decidable, fast and minimisable.'],
  ['build ontologies for the semantic web', 'Description logics', 'Decidable fragments of first-order logic (ALC is multimodal K).'],
];
const SYMS = [
  ['¬', 'not', '<code>~</code> <code>!</code> <code>-</code> <code>not</code>', '<code>~p</code>'],
  ['∧', 'and', '<code>&amp;</code> <code>^</code> <code>/\\</code> <code>and</code>', '<code>p &amp; q</code>'],
  ['∨', 'or', '<code>|</code> <code>+</code> <code>\\/</code> <code>or</code>', '<code>p | q</code>'],
  ['→', 'if … then', '<code>-&gt;</code> <code>=&gt;</code> <code>implies</code>', '<code>p -&gt; q</code>'],
  ['↔', 'if and only if', '<code>&lt;-&gt;</code> <code>&lt;=&gt;</code> <code>iff</code>', '<code>p &lt;-&gt; ~~p</code>'],
  ['⊕ ↑ ↓', 'exclusive or, NAND, NOR', '<code>xor</code> <code>nand</code> <code>nor</code>', '<code>p xor q</code>'],
  ['⊤ ⊥', 'true, false', '<code>1</code> <code>0</code> <code>top</code> <code>bot</code>', '<code>p | ~p &lt;-&gt; 1</code>'],
  ['□ ◇', 'necessarily, possibly', '<code>[]</code> <code>&lt;&gt;</code>', '<code>[]p -&gt; p</code>'],
  ['Kₐ Mₐ', 'agent a knows, a considers possible', '<code>K_a</code> <code>M_a</code> (or <code>Ka</code>)', '<code>K_a p -&gt; K_a K_a p</code>'],
  ['∀ ∃', 'for all, there exists', '<code>forall</code> <code>exists</code>, then a variable and a dot', '<code>forall x. exists y. E(x, y)</code>'],
  ['AG AF AX', 'on all paths: always, eventually, next', '<code>AG</code> <code>AF</code> <code>AX</code>', '<code>AG ~(c1 &amp; c2)</code>'],
  ['EG EF EX', 'on some path: always, eventually, next', '<code>EG</code> <code>EF</code> <code>EX</code>', '<code>EF done</code>'],
  ['A[φ U ψ]', 'φ until ψ, on all (A) or some (E) paths', '<code>A[p U q]</code> <code>E[p U q]</code>', '<code>A[~err U done]</code>'],
  ['λ', 'function (Curry–Howard topic)', '<code>\\</code>', '<code>\\x y. x</code>'],
  ['⊢ ⊨', 'provable, true in every model', 'shown by the Explorer, not typed', '–'],
];
const rl = (label, url, title) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer" title="${esc(title || url)}">${esc(label)} ↗</a>`;
const doi = (d, who) => rl(`${who ? who + ': ' : ''}DOI ${d}`, `https://doi.org/${d}`);
const wc = (ti, au, who) => rl(`${who ? who + ': ' : ''}find in a library`, `https://search.worldcat.org/search?q=${encodeURIComponent('ti:' + ti + ' au:' + au)}`, 'Search WorldCat, the catalogue of the world’s libraries');
const sep = (slug, label) => rl(label || 'Stanford Encyclopedia', `https://plato.stanford.edu/entries/${slug}/`);
const REFS = [
  ['W. Kneale and M. Kneale, <i>The Development of Logic</i>. Oxford University Press, 1962.', [wc('The Development of Logic', 'Kneale')]],
  ['L. Haaparanta (ed.), <i>The Development of Modern Logic</i>. Oxford University Press, 2009.', [doi('10.1093/acprof:oso/9780195137316.001.0001')]],
  ['Stanford Encyclopedia of Philosophy: Aristotle’s logic, the square of opposition, ancient logic.', [sep('aristotle-logic', 'Aristotle’s logic'), sep('square', 'square of opposition'), sep('logic-ancient', 'ancient logic')]],
  ['H. B. Enderton, <i>A Mathematical Introduction to Logic</i>, 2nd ed. Academic Press, 2001.', [wc('A Mathematical Introduction to Logic', 'Enderton')]],
  ['D. van Dalen, <i>Logic and Structure</i>, 5th ed. Springer, 2013.', [doi('10.1007/978-1-4471-4558-5')]],
  ['A. S. Troelstra and H. Schwichtenberg, <i>Basic Proof Theory</i>, 2nd ed. Cambridge University Press, 2000.', [doi('10.1017/CBO9781139168717')]],
  ['J.-Y. Girard, Y. Lafont and P. Taylor, <i>Proofs and Types</i>. Cambridge University Press, 1989.', [rl('free online', 'https://www.paultaylor.eu/stable/Proofs+Types.html')]],
  ['W. Hodges, <i>A Shorter Model Theory</i>. Cambridge University Press, 1997.', [wc('A Shorter Model Theory', 'Hodges')]],
  ['L. Libkin, <i>Elements of Finite Model Theory</i>. Springer, 2004.', [doi('10.1007/978-3-662-07003-1')]],
  ['P. Blackburn, M. de Rijke and Y. Venema, <i>Modal Logic</i>. Cambridge University Press, 2001.', [doi('10.1017/CBO9781107050884')]],
  ['R. Fagin, J. Y. Halpern, Y. Moses and M. Y. Vardi, <i>Reasoning About Knowledge</i>. MIT Press, 1995.', [doi('10.7551/mitpress/5803.001.0001')]],
  ['C. Baier and J.-P. Katoen, <i>Principles of Model Checking</i>. MIT Press, 2008.', [wc('Principles of Model Checking', 'Baier')]],
  ['G. Priest, <i>An Introduction to Non-Classical Logic</i>, 2nd ed. Cambridge University Press, 2008.', [doi('10.1017/CBO9780511801174')]],
  ['P. Hájek, <i>Metamathematics of Fuzzy Logic</i>. Kluwer, 1998.', [doi('10.1007/978-94-011-5300-3')]],
  ['G. Birkhoff and J. von Neumann, “The logic of quantum mechanics”. <i>Annals of Mathematics</i> 37 (1936).', [doi('10.2307/1968621')]],
  ['A. M. Turing, “On computable numbers, with an application to the Entscheidungsproblem”. <i>Proc. London Math. Soc.</i> 42 (1936).', [doi('10.1112/plms/s2-42.1.230')]],
  ['M. Sipser, <i>Introduction to the Theory of Computation</i>, 3rd ed. Cengage, 2012.', [wc('Introduction to the Theory of Computation', 'Sipser')]],
  ['G. S. Boolos, J. P. Burgess and R. C. Jeffrey, <i>Computability and Logic</i>, 5th ed. Cambridge University Press, 2007.', [doi('10.1017/CBO9780511804076')]],
  ['K. Gödel, “Über formal unentscheidbare Sätze der Principia Mathematica und verwandter Systeme I”. <i>Monatshefte für Mathematik und Physik</i> 38 (1931).', [doi('10.1007/BF01700692')]],
  ['P. Smith, <i>An Introduction to Gödel’s Theorems</i>, 2nd ed. Cambridge University Press, 2013.', [doi('10.1017/CBO9781139149105')]],
  ['T. Jech, <i>Set Theory</i>, 3rd millennium ed. Springer, 2003.', [doi('10.1007/3-540-44761-X')]],
  ['L. Kirby and J. Paris, “Accessible independence results for Peano arithmetic”. <i>Bull. London Math. Soc.</i> 14 (1982).', [doi('10.1112/blms/14.4.285')]],
  ['S. Kripke, “Outline of a theory of truth”. <i>Journal of Philosophy</i> 72 (1975).', [doi('10.2307/2024634')]],
  ['Stanford Encyclopedia of Philosophy: the liar paradox, the sorites paradox, counterfactuals.', [sep('liar-paradox', 'liar paradox'), sep('sorites-paradox', 'sorites paradox'), sep('counterfactuals', 'counterfactuals')]],
  ['D. Lewis, <i>Counterfactuals</i>. Blackwell, 1973.', [wc('Counterfactuals', 'Lewis, David')]],
  ['P. M. Dung, “On the acceptability of arguments and its fundamental role in nonmonotonic reasoning, logic programming and n-person games”. <i>Artificial Intelligence</i> 77 (1995).', [doi('10.1016/0004-3702(94)00041-X')]],
];
function buildLearn() {
  $('learnLead').innerHTML = 'Logic is the study of what follows from what. The Explorer covers the whole field in nine branches: term and propositional logic, proofs, first-order logic and models, modal and non-classical logics, computability, sets and incompleteness, and philosophical logic. The family tree (Fig. 4) tells the history of each logic; the cards give the essentials; the tables help you choose a logic and type formulas into the topics.';
  $('learn').innerHTML = LEARN.map(([h, b]) => `<div class="lc"><h3>${h}</h3>${b}</div>`).join('');
  $('guide').innerHTML = '<tr><th>If you need to…</th><th>Work in</th><th>Why</th></tr>' + GUIDE.map((r) => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('');
  $('symtab').innerHTML = '<tr><th>Symbol</th><th>Meaning</th><th>Type it as</th><th>Example</th></tr>' + SYMS.map((r) => `<tr><td class="sym">${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('');
  $('xps').innerHTML = CASES.filter((c) => c.xp && SCN[c.sid]).map((c) => `<div class="xp"><h4>${esc(c.title)}</h4><p>${c.note}</p><div class="row"><span class="chip info">${esc(FAM[SCN[c.sid].fam].name)}</span><button class="btn sm" data-case="${c.id}">Open</button></div></div>`).join('');
  $('xps').onclick = (e) => { const b = e.target.closest('[data-case]'); if (b) { applyCase(CASES.find((c) => c.id === b.dataset.case)); $('fig1').scrollIntoView({ behavior: 'smooth' }); } };
  $('refs').innerHTML = REFS.map(([t, links]) => `<li>${t} <span class="rlinks">${links.join('')}</span></li>`).join('');
}
