/* =====================================================================
   Family: history of logic. A 3-D timeline of 2,400 years; Llull's wheels
   and Leibniz's characteristic numbers
   ===================================================================== */
const TRAD = [
  ['gr', 'Greek & Hellenistic', '#3d7dd8'], ['in', 'Indian', '#e0892b'], ['ch', 'Chinese', '#d24a3c'], ['is', 'Arabic & Persian', '#2ba3a1'], ['md', 'Medieval Latin', '#8b5fc7'],
  ['em', 'Early modern', '#c9a227'], ['al', 'Algebra of logic', '#3a9d5d'], ['fd', 'Foundations', '#5c6bc0'], ['cp', 'Computation', '#d15b9a'], ['ph', 'Philosophical logic', '#a1887f'],
];
const TRD = Object.fromEntries(TRAD.map((t, i) => [t[0], { i, name: t[1], col: t[2] }]));
const HIST = [];
const H = (id, y, who, work, idea, tr, imp, topic, infl) => HIST.push({ id, y, who, work, idea, tr, imp, topic, infl: infl || [] });
H('zeno', -460, 'Zeno of Elea', 'paradoxes of motion', 'Achilles never overtakes the tortoise, the flying arrow is at rest: arguments by reductio ad absurdum and the first puzzles about infinite division.', 'gr', 2, 'countable');
H('plato', -370, 'Plato', 'Sophist; Parmenides', 'Dialectic and the method of division; how a false statement can still be meaningful.', 'gr', 1, null);
H('eubul', -355, 'Eubulides of Miletus', 'the Megarian paradoxes', 'The liar (“what I am saying now is false”) and the heap: two paradoxes that are still at the centre of philosophical logic.', 'gr', 2, 'liar', ['plato']);
H('aris1', -350, 'Aristotle', 'Prior Analytics', 'The first formal logic: the categorical syllogism, with letters standing for terms, proofs of the valid moods and counterexamples for the invalid ones.', 'gr', 3, 'syllogism', ['plato']);
H('aris2', -345, 'Aristotle', 'On Interpretation', 'Contradictories and contraries (the square of opposition) and the sea battle: is “there will be a sea battle tomorrow” already true or false today?', 'gr', 2, 'square', ['aris1']);
H('diod', -305, 'Diodorus Cronus', 'the Master Argument', 'The possible is what is or will be true: an early modal logic tied to time.', 'gr', 1, 'temporal', ['eubul']);
H('philo', -295, 'Philo of Megara', 'the conditional', 'A conditional is false only when the antecedent is true and the consequent false: the material conditional, 2,200 years before truth tables.', 'gr', 2, 'truthtable', ['diod']);
H('chrys', -240, 'Chrysippus of Soli', 'Stoic logic', 'A logic of whole propositions joined by “if”, “and” and “or”, with five indemonstrable argument forms such as modus ponens and the disjunctive syllogism.', 'gr', 3, 'natded', ['philo', 'diod']);
H('galen', 170, 'Galen', 'Introduction to Dialectic', 'Combines Aristotelian and Stoic logic; the fourth syllogistic figure was later credited to him.', 'gr', 1, 'syllogism', ['aris1', 'chrys']);
H('porph', 270, 'Porphyry', 'Isagoge', 'Genus, species, difference, property and accident; the “tree of Porphyry”, the first classification tree.', 'gr', 1, null, ['aris1']);
H('mozi', -300, 'The Later Mohists', 'Mohist Canons', 'Disputation (biàn) about names and kinds, rules for analogical inference, and puzzles such as “killing a robber is not killing a man”.', 'ch', 2, null);
H('gong', -285, 'Gongsun Long', 'White Horse Dialogue', '“A white horse is not a horse”: a puzzle about names, kinds and identity.', 'ch', 1, null, ['mozi']);
H('xunzi', -250, 'Xunzi', 'Rectification of names', 'Names are fixed by convention, and muddled names breed bad arguments.', 'ch', 1, null, ['mozi']);
H('nyaya', 150, 'Akṣapāda Gautama', 'Nyāya Sūtra', 'A theory of valid knowledge with a five-step inference: thesis, reason, example, application, conclusion (“the hill has fire, because it has smoke, as in a kitchen”).', 'in', 2, null);
H('naga', 165, 'Nāgārjuna', 'Mūlamadhyamakakārikā', 'The catuṣkoṭi or tetralemma: a statement may be true, false, both or neither; the same four values return in Belnap’s FOUR.', 'in', 2, 'manyvalued');
H('dign', 500, 'Dignāga', 'Pramāṇasamuccaya', 'Buddhist logic: the wheel of reasons sorts the nine ways a reason can relate to similar and dissimilar cases.', 'in', 2, null, ['nyaya']);
H('dharm', 640, 'Dharmakīrti', 'Pramāṇavārttika', 'Grounds inference in natural relations of identity and causality; the dominant logic of India and Tibet for a millennium.', 'in', 1, null, ['dign']);
H('gang', 1325, 'Gaṅgeśa', 'Tattvacintāmaṇi', 'Navya-Nyāya: a technical language of qualifiers and relations, precise enough to be compared with modern predicate logic.', 'in', 2, null, ['nyaya', 'dharm']);
H('farabi', 930, 'al-Fārābī', 'commentaries on the Organon', 'The “Second Teacher” after Aristotle: logic as a universal grammar of thought shared by all languages.', 'is', 1, null, ['aris1']);
H('avic', 1027, 'Ibn Sīnā (Avicenna)', 'The Cure (al-Shifāʾ)', 'A temporal-modal syllogistic (“every S, while it is S, is P”) and a theory of hypothetical reasoning; the standard logic of the Islamic world.', 'is', 3, 'temporal', ['farabi', 'aris1']);
H('ghaz', 1095, 'al-Ghazālī', 'The Standard of Knowledge', 'Brings Avicenna’s logic into theology and law.', 'is', 1, null, ['avic']);
H('averr', 1180, 'Ibn Rushd (Averroes)', 'commentaries on Aristotle', 'Commentaries that carry Aristotle’s logic back into Latin Europe.', 'is', 1, null, ['aris1']);
H('boeth', 520, 'Boethius', 'translations and commentaries', 'Puts Aristotle into Latin, draws the square of opposition and writes on hypothetical syllogisms: the logic the Latin West inherits.', 'md', 2, 'square', ['aris2', 'porph']);
H('abel', 1120, 'Peter Abelard', 'Dialectica', 'Separates the force of an assertion from its content, negates whole sentences, and treats entailment as necessary connection.', 'md', 2, null, ['boeth']);
H('sherw', 1245, 'William of Sherwood, Peter of Spain', 'logic manuals', 'Supposition, a theory of reference, and the verse “Barbara, Celarent, Darii, Ferio…” naming the valid moods.', 'md', 2, 'syllogism', ['abel', 'averr']);
H('llull', 1305, 'Ramon Llull', 'Ars generalis ultima', 'Rotating paper wheels that combine basic concepts mechanically: an early dream of reasoning by machine.', 'md', 2, 'llull', ['avic']);
H('ockham', 1323, 'William of Ockham', 'Summa Logicae', 'Supposition theory in full, consequences, and the laws now called De Morgan’s, stated in words.', 'md', 2, 'truthtable', ['sherw']);
H('bradw', 1330, 'Thomas Bradwardine', 'Insolubilia', 'An influential answer to the liar: a sentence also signifies that it is true, so the liar is simply false.', 'md', 1, 'liar', ['eubul']);
H('burid', 1350, 'Jean Buridan', 'Summulae de Dialectica', 'A theory of valid consequence and careful work on self-reference and modal syllogisms.', 'md', 2, 'liar', ['ockham', 'bradw']);
H('portr', 1662, 'Arnauld & Nicole', 'Port-Royal Logic', 'Logic as the art of thinking; separates the comprehension (intension) of a term from its extension.', 'em', 1, null, ['aris1']);
H('leib1', 1666, 'Gottfried Wilhelm Leibniz', 'De Arte Combinatoria', 'Inspired by Llull, imagines a universal language of thought and a calculus of reasoning: disputes settled by saying “let us calculate”.', 'em', 3, 'llull', ['llull']);
H('leib2', 1679, 'Leibniz', 'characteristic numbers', 'Concepts as products of primes: “every man is an animal” holds when the number of animal divides the number of man. Binary arithmetic follows in 1703.', 'em', 2, 'llull', ['leib1']);
H('euler', 1768, 'Leonhard Euler', 'Letters to a German Princess', 'Circles that picture the four categorical forms: the ancestors of Venn diagrams.', 'em', 1, 'syllogism', ['aris1']);
H('kant', 1787, 'Immanuel Kant', 'Critique of Pure Reason (2nd ed.)', 'Remarks that logic has not taken a step forward since Aristotle and seems complete. The next century proves otherwise.', 'em', 1, null, ['aris1']);
H('boole', 1847, 'George Boole', 'The Mathematical Analysis of Logic', 'Logic as algebra: classes as symbols with x·x = x, inference as solving equations; The Laws of Thought (1854) adds probability.', 'al', 3, 'truthtable', ['leib2']);
H('demor', 1847, 'Augustus De Morgan', 'Formal Logic', 'De Morgan’s laws in algebraic form, quantified predicates and the first logic of relations.', 'al', 2, 'truthtable', ['ockham']);
H('jevons', 1869, 'William Stanley Jevons', 'the logic piano', 'A keyboard machine that solves Boolean problems mechanically, shown to the Royal Society in 1870.', 'al', 1, 'circuits', ['boole']);
H('venn', 1880, 'John Venn', 'diagrammatic representation', 'Overlapping circles that show every combination of classes, empty or not: Venn diagrams.', 'al', 2, 'syllogism', ['boole', 'euler']);
H('peirce1', 1885, 'Charles S. Peirce', 'On the Algebra of Logic', 'Quantifiers (independently of Frege), truth-functional analysis and, in his notes, truth tables.', 'al', 3, 'truthtable', ['boole', 'demor']);
H('schro', 1890, 'Ernst Schröder', 'Vorlesungen über die Algebra der Logik', 'The algebra of logic in three volumes: lattices, relations and the setting of Löwenheim’s theorem.', 'al', 1, 'algebras', ['peirce1']);
H('peirce2', 1896, 'Peirce', 'existential graphs', 'Logic drawn as diagrams: writing side by side means “and”, an enclosing cut means “not”.', 'al', 2, 'syntax', ['peirce1']);
H('cantor1', 1874, 'Georg Cantor', 'uncountability of the reals', 'There are more real numbers than natural numbers: infinities have sizes. The diagonal argument follows in 1891.', 'fd', 3, 'diagonal');
H('frege1', 1879, 'Gottlob Frege', 'Begriffsschrift', 'Quantifiers and variables in a formal language, and the first formal system of predicate logic: the birth of modern logic.', 'fd', 3, 'syntax', ['leib1']);
H('dedek', 1888, 'Richard Dedekind', 'Was sind und was sollen die Zahlen?', 'Defines the natural numbers as a simply infinite system and justifies proof by induction.', 'fd', 1, 'godel', ['cantor1']);
H('peano', 1889, 'Giuseppe Peano', 'Arithmetices principia', 'Axioms for arithmetic and much of today’s notation (∈, ⊂, ∃).', 'fd', 2, 'godel', ['dedek']);
H('frege2', 1893, 'Frege', 'Grundgesetze der Arithmetik', 'Derives arithmetic from logic alone (logicism), with an unrestricted rule for forming classes.', 'fd', 2, 'hierarchy', ['frege1']);
H('hilb1', 1900, 'David Hilbert', 'twenty-three problems', 'Asks for the continuum hypothesis and the consistency of arithmetic: a programme for the new century.', 'fd', 2, 'hierarchy', ['cantor1']);
H('russ1', 1901, 'Bertrand Russell', 'Russell’s paradox', 'The set of all sets that are not members of themselves both is and is not a member of itself; Frege’s system is inconsistent (letter of 1902).', 'fd', 3, 'hierarchy', ['frege2', 'cantor1']);
H('russ2', 1905, 'Russell', 'On Denoting', 'Definite descriptions analysed with quantifiers: “the present king of France is bald” is false, not meaningless.', 'fd', 2, null, ['frege1']);
H('zerm', 1908, 'Ernst Zermelo', 'axiomatic set theory', 'Axioms that build sets in stages and avoid Russell’s paradox; with Fraenkel’s and Skolem’s additions, ZF.', 'fd', 3, 'hierarchy', ['russ1', 'cantor1']);
H('brouw', 1908, 'L. E. J. Brouwer', 'The unreliability of the logical principles', 'Rejects the law of excluded middle for infinite domains: intuitionism.', 'fd', 3, 'intuitionistic');
H('pm', 1910, 'Whitehead & Russell', 'Principia Mathematica', 'Three volumes deriving mathematics from logic in a ramified type theory; 1 + 1 = 2 is proved as *54.43.', 'fd', 3, 'natded', ['russ1', 'peano', 'frege2']);
H('lowen', 1915, 'Leopold Löwenheim', 'Über Möglichkeiten im Relativkalkül', 'A satisfiable first-order sentence has a countable model.', 'fd', 1, 'nonstandard', ['schro']);
H('skol', 1922, 'Thoralf Skolem', 'Löwenheim–Skolem theorem', 'Countable models of set theory, in which “uncountable” sets are countable from outside (Skolem’s paradox); nonstandard models of arithmetic in 1934.', 'fd', 2, 'nonstandard', ['lowen', 'zerm']);
H('hilb2', 1928, 'Hilbert & Ackermann', 'Grundzüge der theoretischen Logik', 'First-order logic as a system of its own, and the Entscheidungsproblem: is there an algorithm that decides validity?', 'fd', 2, 'diagonal', ['pm', 'hilb1']);
H('presb', 1929, 'Mojżesz Presburger', 'Presburger arithmetic', 'Arithmetic with addition alone is complete and decidable.', 'fd', 1, 'godel', ['peano']);
H('godel1', 1929, 'Kurt Gödel', 'the completeness theorem', 'Every valid first-order sentence is provable: for first-order logic, proof and truth coincide.', 'fd', 3, 'structures', ['hilb2']);
H('heyt', 1930, 'Arend Heyting', 'formal rules of intuitionistic logic', 'Turns Brouwer’s intuitionism into a formal logic, with the proof reading of the connectives (BHK).', 'fd', 2, 'intuitionistic', ['brouw']);
H('godel2', 1931, 'Kurt Gödel', 'the incompleteness theorems', 'A consistent, effectively axiomatized theory with enough arithmetic has true sentences it cannot prove, and cannot prove its own consistency.', 'fd', 3, 'godel', ['pm', 'hilb1', 'godel1']);
H('tarski1', 1933, 'Alfred Tarski', 'The concept of truth in formalized languages', 'Defines truth for a formal language (Convention T) and shows that arithmetical truth is not definable in arithmetic.', 'fd', 3, 'liar', ['eubul', 'godel2']);
H('gentz1', 1934, 'Gerhard Gentzen', 'Investigations into logical deduction', 'Natural deduction and the sequent calculus; the Hauptsatz: cuts can be eliminated from proofs.', 'fd', 3, 'sequent', ['hilb2']);
H('jask', 1934, 'Stanisław Jaśkowski', 'On the rules of suppositions', 'Natural deduction with nested boxes of suppositions, the ancestor of Fitch-style proofs.', 'fd', 1, 'natded', ['pm']);
H('gentz2', 1936, 'Gentzen', 'consistency of arithmetic', 'Proves Peano arithmetic consistent by transfinite induction up to the ordinal ε₀.', 'fd', 2, 'ordinals', ['gentz1', 'godel2']);
H('tarski2', 1936, 'Tarski', 'On the concept of logical consequence', 'A conclusion follows when it is true in every model of the premises: the model-theoretic definition of validity.', 'fd', 2, 'structures', ['tarski1']);
H('godel3', 1938, 'Gödel', 'the constructible universe L', 'The axiom of choice and the continuum hypothesis are consistent with ZF.', 'fd', 2, 'hierarchy', ['zerm', 'godel2']);
H('goodst', 1944, 'Reuben Goodstein', 'Goodstein sequences', 'Sequences in hereditary base notation that always return to 0, a fact later shown to be unprovable in Peano arithmetic.', 'fd', 1, 'ordinals', ['gentz2']);
H('beth', 1955, 'Evert Beth', 'semantic tableaux', 'Search for a counter-model systematically: if every branch closes, the formula is valid (Hintikka independently; Smullyan 1968).', 'fd', 1, 'sequent', ['gentz1']);
H('ehren', 1961, 'Andrzej Ehrenfeucht', 'Ehrenfeucht–Fraïssé games', 'Two structures agree on all sentences of quantifier depth k exactly when the Duplicator survives k rounds (after Fraïssé, 1954).', 'fd', 2, 'ef', ['tarski2']);
H('arob', 1961, 'Abraham Robinson', 'nonstandard analysis', 'Uses compactness to add infinitesimals to the real numbers rigorously.', 'fd', 2, 'nonstandard', ['skol']);
H('cohen', 1963, 'Paul Cohen', 'forcing', 'The continuum hypothesis is independent of ZFC: neither provable nor refutable.', 'fd', 3, 'hierarchy', ['godel3']);
H('parisH', 1977, 'Paris & Harrington', 'the Paris–Harrington theorem', 'A natural combinatorial statement that is true but unprovable in Peano arithmetic.', 'fd', 2, 'ordinals', ['godel2']);
H('kirby', 1982, 'Kirby & Paris', 'Goodstein’s theorem is unprovable in PA', 'Goodstein’s theorem needs induction up to ε₀.', 'fd', 1, 'ordinals', ['goodst', 'gentz2', 'parisH']);
H('girard', 1987, 'Jean-Yves Girard', 'linear logic', 'A resource-conscious logic in which every hypothesis is used exactly once.', 'fd', 2, 'sequent', ['gentz1']);
H('hott', 2013, 'Voevodsky and the Univalent Foundations Program', 'Homotopy Type Theory', 'Univalent foundations: types as spaces and equality as paths.', 'fd', 2, 'curry', ['mltt']);
H('post1', 1921, 'Emil Post', 'truth tables and completeness', 'Truth tables as a decision method, completeness of propositional logic and many-valued logics; a machine model of computation in 1936.', 'cp', 2, 'truthtable', ['pm']);
H('schon', 1924, 'Moses Schönfinkel', 'combinatory logic', 'Bound variables can be eliminated with the combinators S and K.', 'cp', 1, 'lambda');
H('curry', 1934, 'Haskell Curry', 'functionality in combinatory logic', 'The types of combinators match the axioms of implicational logic: the start of the Curry–Howard correspondence.', 'cp', 1, 'curry', ['schon']);
H('church', 1936, 'Alonzo Church', 'An unsolvable problem of elementary number theory', 'The λ-calculus, and with Turing the negative answer to the Entscheidungsproblem: first-order validity is undecidable.', 'cp', 3, 'lambda', ['hilb2', 'schon']);
H('turing', 1936, 'Alan Turing', 'On Computable Numbers', 'Machines that compute, a universal machine, and the undecidability of the halting problem.', 'cp', 3, 'turing', ['hilb2', 'godel2', 'cantor1']);
H('shannon', 1937, 'Claude Shannon', 'A Symbolic Analysis of Relay and Switching Circuits', 'Boolean algebra designs relay circuits: the logic of digital hardware.', 'cp', 3, 'circuits', ['boole']);
H('kleene', 1938, 'Stephen Kleene', 'strong three-valued logic', 'A third value, “undefined”, for partial computations; Introduction to Metamathematics (1952).', 'cp', 2, 'manyvalued', ['church']);
H('quine', 1952, 'W. V. O. Quine', 'simplifying truth functions', 'Prime implicants; with McCluskey (1956), an algorithm for minimal formulas.', 'cp', 1, 'kmap', ['shannon']);
H('karn', 1953, 'Maurice Karnaugh', 'the Karnaugh map', 'A diagram that minimizes switching functions by grouping adjacent cells in Gray-code order.', 'cp', 1, 'kmap', ['shannon', 'venn']);
H('lt', 1956, 'Newell, Shaw & Simon', 'the Logic Theorist', 'A program that proves theorems of Principia Mathematica, one of the first AI programs.', 'cp', 2, 'natded', ['pm']);
H('dp', 1960, 'Davis & Putnam', 'a computing procedure for quantification theory', 'Then DPLL (with Logemann and Loveland, 1962): the backtracking core of every SAT solver.', 'cp', 2, 'sat', ['turing']);
H('jrob', 1965, 'J. Alan Robinson', 'resolution', 'One inference rule plus unification refutes any unsatisfiable set of clauses: the engine of automated reasoning.', 'cp', 3, 'sat', ['dp']);
H('howard', 1969, 'William Howard', 'formulae-as-types', 'Proofs are programs and propositions are types: normalizing a proof is running a program.', 'cp', 3, 'curry', ['curry', 'gentz1', 'church']);
H('mati', 1970, 'Yuri Matiyasevich', 'Hilbert’s tenth problem', 'No algorithm decides whether a polynomial equation has integer solutions (with Davis, Putnam and Robinson).', 'cp', 2, 'diagonal', ['turing', 'hilb1']);
H('cook', 1971, 'Stephen Cook', 'The complexity of theorem-proving procedures', 'Satisfiability is NP-complete (Levin independently): the P versus NP question.', 'cp', 3, 'sat', ['turing', 'dp']);
H('prolog', 1972, 'Colmerauer & Kowalski', 'Prolog', 'Programming in logic: a program is a set of Horn clauses, and running it is resolution.', 'cp', 2, 'sat', ['jrob']);
H('mltt', 1972, 'Per Martin-Löf', 'intuitionistic type theory', 'Dependent types: a foundation for constructive mathematics and for proof assistants.', 'cp', 2, 'curry', ['howard', 'heyt']);
H('pnueli', 1977, 'Amir Pnueli', 'The temporal logic of programs', 'Linear temporal logic for specifying and verifying concurrent programs.', 'cp', 3, 'temporal', ['prior']);
H('mc', 1981, 'Clarke & Emerson; Queille & Sifakis', 'model checking', 'Algorithms that check temporal formulas on state machines automatically.', 'cp', 2, 'temporal', ['pnueli']);
H('coq', 1989, 'Coquand & Huet', 'the Calculus of Constructions; Coq', 'A proof assistant in which proofs are typed programs; later used to verify the four colour theorem and a C compiler.', 'cp', 2, 'curry', ['mltt']);
H('lean', 2013, 'Leonardo de Moura', 'Lean', 'A proof assistant behind large, community-built libraries of formal mathematics.', 'cp', 1, 'curry', ['coq']);
H('bpt', 2016, 'Heule, Kullmann & Marek', 'Boolean Pythagorean triples', 'A SAT solver settles a Ramsey-type problem with a 200-terabyte proof.', 'cp', 1, 'sat', ['cook']);
H('lewis1', 1918, 'C. I. Lewis', 'A Survey of Symbolic Logic', 'Strict implication: p strictly implies q when it is impossible that p and not q. The systems S1–S5 follow in 1932.', 'ph', 3, 'modalcube', ['pm']);
H('luk', 1920, 'Jan Łukasiewicz', 'three-valued logic', 'A third value, “possible”, for future contingents such as Aristotle’s sea battle; later Polish notation.', 'ph', 3, 'manyvalued', ['aris2']);
H('witt', 1921, 'Ludwig Wittgenstein', 'Tractatus Logico-Philosophicus', 'Truth tables, and tautologies as propositions that say nothing.', 'ph', 2, 'truthtable', ['frege1', 'russ2']);
H('birk', 1936, 'Birkhoff & von Neumann', 'The logic of quantum mechanics', 'Propositions about a quantum system form a lattice of subspaces in which the distributive law fails.', 'ph', 2, 'quantum');
H('carnap', 1947, 'Rudolf Carnap', 'Meaning and Necessity', 'Necessity as truth in all state descriptions: possible worlds before Kripke.', 'ph', 1, 'kripke', ['lewis1']);
H('vwright', 1951, 'Georg Henrik von Wright', 'Deontic Logic', 'Obligation and permission as modal operators; An Essay in Modal Logic the same year.', 'ph', 2, 'kripke', ['lewis1']);
H('prior', 1957, 'Arthur Prior', 'Time and Modality', 'Tense logic: “it will be the case that” and “it was the case that” as operators, inspired by Diodorus.', 'ph', 3, 'temporal', ['diod']);
H('kripke1', 1959, 'Saul Kripke', 'A completeness theorem in modal logic', 'Possible worlds with an accessibility relation (1963): T, S4 and S5 are the logics of reflexive, preordered and equivalence frames.', 'ph', 3, 'kripke', ['lewis1', 'carnap']);
H('hint', 1962, 'Jaakko Hintikka', 'Knowledge and Belief', 'Epistemic logic: “a knows that p” means p holds in every world compatible with what a knows.', 'ph', 3, 'muddy', ['vwright']);
H('kripke2', 1965, 'Saul Kripke', 'semantics for intuitionistic logic', 'Intuitionistic truth as the growth of knowledge over a tree of stages.', 'ph', 2, 'intuitionistic', ['kripke1', 'heyt']);
H('zadeh', 1965, 'Lotfi Zadeh', 'Fuzzy sets', 'Membership comes in degrees between 0 and 1; fuzzy logic follows.', 'ph', 2, 'manyvalued', ['luk']);
H('stal', 1968, 'Robert Stalnaker', 'A theory of conditionals', '“If A then C” is true when C holds in the most similar world where A holds.', 'ph', 2, 'conditionals', ['kripke1']);
H('montague', 1970, 'Richard Montague', 'English as a formal language', 'The semantics of natural language with the tools of intensional logic.', 'ph', 2, null, ['kripke1', 'tarski1']);
H('dlewis', 1973, 'David Lewis', 'Counterfactuals', 'Nested spheres of similar worlds give the logic of “if it had been…”.', 'ph', 3, 'conditionals', ['stal']);
H('kripke3', 1975, 'Saul Kripke', 'Outline of a theory of truth', 'A language can contain its own truth predicate: grounded sentences get values at a fixed point, the liar never does.', 'ph', 3, 'liar', ['tarski1', 'kleene']);
H('fine', 1975, 'Kit Fine', 'Vagueness, truth and logic', 'Supervaluationism: a vague sentence is true if it is true on every admissible sharpening.', 'ph', 1, 'sorites', ['eubul']);
H('belnap', 1977, 'Nuel Belnap and Michael Dunn', 'How a computer should think', 'Four values, told true, told false, both and neither, for reasoning with inconsistent databases.', 'ph', 2, 'manyvalued', ['kleene', 'naga']);
H('priest', 1979, 'Graham Priest', 'The Logic of Paradox', 'LP: some contradictions are true (dialetheism), yet not everything follows.', 'ph', 2, 'manyvalued', ['kleene']);
H('gupta', 1982, 'Gupta, Herzberger & Belnap', 'the revision theory of truth', 'Revise the extension of “true” again and again: the liar oscillates forever.', 'ph', 1, 'liar', ['kripke3']);
H('agm', 1985, 'Alchourrón, Gärdenfors & Makinson', 'AGM belief revision', 'Postulates for rational change of belief; Grove’s spheres (1988) tie them to Lewis’s semantics.', 'ph', 2, 'conditionals', ['dlewis']);
H('plaza', 1989, 'Jan Plaza', 'Logics of public communications', 'Public announcement logic: what changes when everyone hears the same news (the muddy children).', 'ph', 1, 'muddy', ['hint']);
H('yablo', 1993, 'Stephen Yablo', 'Paradox without self-reference', 'Infinitely many sentences, each saying all the later ones are false: a liar-like paradox with no sentence referring to itself.', 'ph', 1, 'liar', ['kripke3']);
H('willi', 1994, 'Timothy Williamson', 'Vagueness', 'Epistemicism: vague words have sharp boundaries that we cannot know.', 'ph', 1, 'sorites', ['eubul']);
H('dung', 1995, 'Phan Minh Dung', 'The acceptability of arguments', 'Abstract argumentation: arguments and attacks alone decide which arguments survive.', 'ph', 2, 'argumentation');
HIST.sort((a, b) => a.y - b.y || TRD[a.tr].i - TRD[b.tr].i);
const HI = Object.fromEntries(HIST.map((m, i) => [m.id, i]));
const yrS = (y) => (y < 0 ? `${-y} BCE` : y < 1000 ? `${y} CE` : String(y));
const ERAS = [[-600, 500, 'Antiquity'], [500, 1450, 'Middle Ages'], [1450, 1847, 'Early modern'], [1847, 1879, 'Algebra of logic'], [1879, 1936, 'Foundations'], [1936, 2030, 'Computation & philosophical logic']];
function tlInv(x, sc) { return sc === 'lin' ? 1000 + 40 * x : x < 0 ? 1800 + 80 * x : 1800 + 6 * x; }
function tlX(y, sc) { return sc === 'lin' ? (y - 1000) / 40 : y < 1800 ? (y - 1800) / 80 : (y - 1800) / 6; }
const tlY = (tr) => (TRD[tr].i - 4.5) * 1.6;
function tlLayout(p) {
  const cnt = {}, P = HIST.map((m) => { const k = (cnt[m.tr] = (cnt[m.tr] || 0) + 1); return [tlX(m.y, p.scale), tlY(m.tr), 0.45 + 0.5 * (k % 4) + 0.06 * m.imp]; });
  return P;
}
const tlVisible = (m, p) => p.trad === 'all' || m.tr === p.trad;
scene({
  ax3: null,
  id: 'timeline', fam: 'his', name: 'The timeline of logic: 2,400 years in 3-D', title: 'The history of logic as a landscape',
  blurb: 'Every sphere is a milestone, standing in the lane of its tradition, from Zeno and Aristotle to Kripke and Lean. Arcs show who built on whom. Press <b>Play</b> to travel through time; click a sphere to read its story and open the topic it started.',
  params: [
    { k: 'trad', l: 'Tradition', t: 'sel', o: [['all', 'All traditions'], ...TRAD.map((t) => [t[0], t[1]])], def: 'all', live: true, rebuild: true },
    { k: 'scale', l: 'Time axis', t: 'sel', o: [['cmp', 'Compressed before 1800'], ['lin', 'Linear in years']], def: 'cmp', g: 'disp', live: true },
    { k: 'labels', l: 'Labels', t: 'sel', o: [['major', 'Major milestones'], ['all', 'All milestones'], ['none', 'None (hover to read)']], def: 'major', g: 'disp', live: true },
    { k: 'arcs', l: 'Show influence arcs', t: 'bool', def: true, g: 'disp', live: true },
    { k: 'follow', l: 'Camera follows the present while playing', t: 'bool', def: true, g: 'disp', live: true },
  ],
  anim: 'time', rate: 1,
  howto: 'Drag to turn the landscape, Shift-drag (or right-drag) to slide along it, Ctrl + scroll to zoom. Click a sphere to select it: the side panel tells its story and the arcs show what it built on (incoming) and what it led to (outgoing). <b>Play</b> sweeps the present from 500 BCE to today.',
  hint: 'Click a sphere · Play travels through time · Shift-drag to slide along the timeline',
  init(p, prev) { return { year: -560, x: tlX(-560, p.scale), t: 0, sel: prev && prev.sel !== undefined ? prev.sel : HI.godel2, lastHit: -1 }; },
  keep: ['sel'],
  tick(st, p, dt) {
    st.t += dt; st.x += dt * 1.6; st.year = tlInv(st.x, p.scale);
    let hit = -1; HIST.forEach((m, i) => { if (m.y <= st.year && tlVisible(m, p)) hit = i; });
    if (hit !== st.lastHit && hit >= 0) { st.lastHit = hit; st.sel = hit; }
    if (st.year > 2026) { st.year = 2026; return false; }
    return true;
  },
  status: (st) => (st.t > 0 ? `the present: ${yrS(Math.round(st.year))}` : `${HIST.length} milestones`),
  statement: (p, st) => { const m = HIST[st && st.sel !== null && st.sel !== undefined ? st.sel : 0]; return `${HIST.filter((x) => tlVisible(x, p)).length} milestones in ${p.trad === 'all' ? 'ten traditions' : TRD[p.trad].name} &nbsp;<span class="k">selected</span> ${esc(yrS(m.y))}: ${esc(m.who)}, <i>${esc(m.work)}</i>`; },
  layout: () => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: 'Traditions run front to back, time runs left to right', html: 'Milestone' },
    html: {
      render(st, p) {
        const m = HIST[st.sel ?? 0], tr = TRD[m.tr];
        const inn = m.infl.filter((id) => HI[id] !== undefined).map((id) => HIST[HI[id]]), out = HIST.filter((x) => x.infl.includes(m.id));
        const li = (x) => `<li data-m="${HI[x.id]}" class="${HI[x.id] === st.sel ? 'on' : ''}"><b>${esc(yrS(x.y))}</b><span><i style="background:${TRD[x.tr].col}"></i>${esc(x.who)}: ${esc(x.work)}</span></li>`;
        const near = HIST.map((x, i) => [Math.abs(x.y - m.y), i]).filter(([, i]) => i !== st.sel && tlVisible(HIST[i], p)).sort((a, b) => a[0] - b[0]).slice(0, 6).map(([, i]) => HIST[i]).sort((a, b) => a.y - b.y);
        return `<div class="mcard" style="border-left-color:${tr.col}"><div class="yr">${esc(yrS(m.y))}</div><div class="who">${esc(m.who)}</div><div class="wk">${esc(m.work)}</div><p>${esc(m.idea)}</p><div class="row"><span class="trad"><i style="background:${tr.col}"></i>${esc(tr.name)}</span>${m.topic && SCN[m.topic] ? `<button class="btn sm primary" data-open="${m.topic}" style="margin-left:auto">Open: ${esc(SCN[m.topic].name.split(':')[0])} →</button>` : ''}</div></div>
        <div class="row" style="margin:-2px 0 10px"><button class="btn sm" data-step="-1">← Earlier</button><button class="btn sm" data-step="1">Later →</button></div>
        ${inn.length ? `<h4>Built on</h4><ul class="mlist">${inn.map(li).join('')}</ul>` : ''}${out.length ? `<h4 class="sec">Led to</h4><ul class="mlist">${out.map(li).join('')}</ul>` : ''}<h4 class="sec">At about the same time</h4><ul class="mlist">${near.map(li).join('')}</ul>`;
      },
      click(st, p, el) {
        const o = el.closest('[data-open]'); if (o) { CUR.note = null; $('caseSel').value = ''; loadScene(o.dataset.open); $('fig1').scrollIntoView({ behavior: 'smooth' }); return false; }
        const s = el.closest('[data-step]'); if (s) { const vis = HIST.map((x, i) => i).filter((i) => tlVisible(HIST[i], p)), k = vis.indexOf(st.sel); st.sel = vis[clamp((k < 0 ? 0 : k) + +s.dataset.step, 0, vis.length - 1)]; tlFocus(st, p); return true; }
        const li = el.closest('[data-m]'); if (li) { st.sel = +li.dataset.m; tlFocus(st, p); return true; }
        return false;
      },
    } }),
  cam: (p) => ({ th: -1.42, ph: 0.62, r: 18.5, tx: tlX(1935, p.scale), ty: 5.1, tz: 0.9 }),
  pick(st, p, id) { if (typeof id === 'string' && id.startsWith('m')) { st.sel = +id.slice(1); tlFocus(st, p); } },
  hover3(st, p, id) { const m = HIST[+String(id).slice(1)]; return m ? `<b>${esc(yrS(m.y))}</b> ${esc(m.who)}: ${esc(m.work)}` : ''; },
  d3(V, st, p, T) {
    const P = tlLayout(p), dark = isDark();
    if (V.setKey('tl' + p.trad + p.scale + p.labels + p.arcs + dark)) {
      const g = V.stat, x0 = tlX(-600, p.scale), x1 = tlX(2030, p.scale), y0 = tlY('gr') - 0.9, y1 = tlY('ph') + 0.9;
      V.setFog(19, 60);
      ERAS.forEach(([a, b, name], i) => {
        const xa = tlX(a, p.scale), xb = tlX(b, p.scale);
        V.box(g, [(xa + xb) / 2, (y0 + y1) / 2, -0.02], [xb - xa - 0.04, y1 - y0, 0.02], i % 2 ? (dark ? 0x12325c : 0xdfe8d8) : (dark ? 0x0e2a4f : 0xe9efe3), { opacity: 0.85, shine: 5 });
        V.flatText(g, name.toUpperCase(), [(xa + xb) / 2, y0 - 0.7, 0.001], { normal: [0, 0, 1], up: [0, 1, 0], h: 0.36, color: dark ? '#8aa1c6' : '#66726a', weight: 700 });
      });
      const ticks = p.scale === 'lin' ? [-500, 0, 500, 1000, 1500, 2000] : [-500, 0, 500, 1000, 1500, 1800, 1850, 1900, 1950, 2000];
      const L = [];
      for (const y of ticks) { const x = tlX(y, p.scale); L.push(x, y0, 0.002, x, y1, 0.002); V.flatText(g, y < 0 ? `${-y} BCE` : String(y), [x, y0 - 0.2, 0.003], { normal: [0, 0, 1], up: [0, 1, 0], h: 0.3, color: dark ? '#b9cbe8' : '#445047' }); }
      V.segs(g, L, dark ? 0x3a5f92 : 0x9eae98, 0.5);
      TRAD.forEach(([id, name, col]) => {
        const y = tlY(id), on = p.trad === 'all' || p.trad === id;
        V.segs(g, [x0, y, 0.004, x1, y, 0.004], col, on ? 0.55 : 0.15);
        V.flatText(g, name, [x0 - 0.2, y, 0.01], { normal: [0, 0, 1], up: [0, 1, 0], h: 0.36, color: col });
        V.flatText(g, name, [x1 + 0.2, y, 0.01], { normal: [0, 0, 1], up: [0, 1, 0], h: 0.36, color: col });
      });
      const nodes = [];
      HIST.forEach((m, i) => {
        const on = tlVisible(m, p), col = TRD[m.tr].col, q = P[i], r = 0.055 + 0.03 * m.imp;
        const stem = V.cyl(g, [q[0], q[1], 0], [q[0], q[1], q[2] - r], 0.008, col, { opacity: on ? 0.55 : 0.1 });
        const ball = V.ball(g, q, r, col, { opacity: on ? 0.999 : 0.18, depthWrite: true, shine: 80, emissive: dark ? new THREE.Color(col).multiplyScalar(0.25).getHex() : 0x000000 }); ball.userData.pick = 'm' + i;
        let card = null;
        if (on && (p.labels === 'all' || (p.labels === 'major' && m.imp >= 2))) card = V.card(g, [m.who.length > 26 ? m.who.slice(0, 25) + '…' : m.who, `${yrS(m.y)} · ${m.work.length > 30 ? m.work.slice(0, 29) + '…' : m.work}`], [q[0], q[1], q[2] + r + 0.07], { size: m.imp === 3 ? 1.25 : m.imp === 2 ? 1 : 0.8, stripe: col, align: 'left', center: [0.5, 0], depth: true, pick: 'm' + i, fs: 38 });
        nodes.push({ ball, card, stem, on });
      });
      if (p.arcs) HIST.forEach((m, i) => m.infl.forEach((id) => { const j = HI[id]; if (j === undefined) return; const on = tlVisible(m, p) || tlVisible(HIST[j], p); if (!on) return; V.arc(g, P[j], P[i], TRD[HIST[j].tr].col, { lift: 0.18 * dist(P[i], P[j]) + 0.2, opacity: p.trad === 'all' ? 0.22 : 0.4, head: false, n: 24 }); }));
      V._tl = { nodes };
    }
    /* dynamic: the present, the selection, its arcs */
    V.clear(V.dyn); const g = V.dyn, nodes = (V._tl && V._tl.nodes) || [];
    const playing = st.t > 0 && st.year < 2026;
    nodes.forEach((nd, i) => { const past = !playing || HIST[i].y <= st.year, k = nd.on ? (past ? 1 : 0.13) : 0.14; nd.ball.material.opacity = k; if (nd.card) nd.card.material.opacity = past ? 1 : 0.08; nd.stem.material.opacity = k * 0.55; });
    if (playing) {
      const x = tlX(st.year, p.scale), y0 = tlY('gr') - 0.9, y1 = tlY('ph') + 0.9;
      V.surface(g, (u, v) => [x, y0 + (y1 - y0) * u, 2.4 * v], { nu: 2, nv: 2, color: dark ? 0xffcf5c : 0xc48400, opacity: 0.1 });
      V.segs(g, [x, y0, 0, x, y1, 0, x, y0, 2.4, x, y1, 2.4], dark ? 0xffcf5c : 0xc48400, 0.8);
      V.card(g, [yrS(Math.round(st.year))], [x, y1 + 0.3, 2.45], { size: 1.4, color: dark ? '#ffcf5c' : '#8a5d00', center: [0.5, 0] });
      if (p.follow) { const o = V.orb; if (Math.abs(o.tx - x) > 0.05) V.flyTo({ tx: x, ty: 0, rate: 3 }); }
    }
    const s = st.sel;
    if (s !== null && s !== undefined && P[s]) {
      const m = HIST[s], col = TRD[m.tr].col, q = P[s], r = 0.055 + 0.03 * m.imp;
      V.glow(g, q, r * 4.2, col, { opacity: dark ? 0.9 : 0.5 });
      V.torus(g, q, r * 1.7, 0.012, dark ? 0xffcf5c : 0xc48400, { normal: [0, 0, 1] });
      m.infl.forEach((id) => { const j = HI[id]; if (j !== undefined) V.arc(g, P[j], q, TRD[HIST[j].tr].col, { lift: 0.18 * dist(q, P[j]) + 0.2, r: 0.012, trimB: r + 0.03, trimA: 0.08 }); });
      HIST.forEach((x, j) => { if (x.infl.includes(m.id)) V.arc(g, q, P[j], col, { lift: 0.18 * dist(q, P[j]) + 0.2, r: 0.012, trimA: r + 0.03, trimB: 0.1 }); });
      if (p.labels === 'none' || (p.labels === 'major' && m.imp < 2)) V.card(g, [m.who, `${yrS(m.y)} · ${m.work}`], [q[0], q[1], q[2] + r + 0.07], { size: 1.1, stripe: col, align: 'left', center: [0.5, 0] });
    }
  },
  legend: () => TRAD.map(([, n, c]) => `<span><i class="lg-dot" style="background:${c}"></i>${esc(n)}</span>`).join('') + '<span><i class="lg-sw" style="border-color:var(--ink-3)"></i>influence (who built on whom)</span>',
  tiles(st, p) {
    const vis = HIST.filter((m) => tlVisible(m, p)), m = HIST[st.sel ?? 0], arcs = HIST.reduce((s, x) => s + x.infl.length, 0);
    return [{ l: 'Milestones shown', v: fmtInt(vis.length), s: `of ${HIST.length} in ${TRAD.length} traditions` }, { l: 'Span', v: `${yrS(Math.min(...vis.map((x) => x.y)))} – ${Math.max(...vis.map((x) => x.y))}`, s: `${fmtInt(Math.max(...vis.map((x) => x.y)) - Math.min(...vis.map((x) => x.y)))} years` },
      { l: 'Influence arcs', v: fmtInt(arcs), s: 'documented lines of influence' }, { l: 'Selected', v: `<span style="font-size:15px">${esc(yrS(m.y))}</span>`, s: `${esc(m.who)} · ${fmtInt(2026 - m.y)} years ago` }];
  },
  charts(st, p) {
    const bins = range(26).map((i) => -500 + i * 100), per = (tr) => bins.map((b) => [b + 50, HIST.filter((m) => m.y >= b && m.y < b + 100 && (!tr || m.tr === tr)).length]);
    const yrs = range(23).map((i) => 1800 + i * 10);
    return { c1: { title: 'Milestones per century, all traditions', series: [{ name: 'milestones per century', color: COL.blue, data: per(null), marks: true }], xlab: 'year', ylab: 'milestones', y0: 0 },
      c2: { title: 'The modern traditions since 1800 (cumulative)', series: ['al', 'fd', 'cp', 'ph'].map((tr) => ({ name: TRD[tr].name, color: TRD[tr].col, data: yrs.map((y) => [y, HIST.filter((m) => m.tr === tr && m.y <= y).length]) })), xlab: 'year', ylab: 'milestones', y0: 0 } };
  },
  notes(st, p) {
    const c = (a, b) => HIST.filter((m) => m.y >= a && m.y < b).length;
    return `<p>For two thousand years logic moved slowly: ${c(-600, 1800)} of the milestones here fall before 1800, ${c(1800, 1900)} in the nineteenth century and <b>${c(1900, 2000)}</b> in the twentieth. The burst begins when Boole (1847) and Frege (1879) turned logic into mathematics, and peaks in the 1930s, when Gödel, Tarski, Gentzen, Church and Turing found its limits.</p><p>Three ancient traditions grew independently: Greek (syllogism and Stoic propositional logic), Indian (Nyāya and Buddhist theories of inference) and Chinese (the Mohist canons). The Arabic, Latin and early-modern lines continue the Greek one.</p>`;
  },
  theory(st, p) {
    const m = HIST[st.sel ?? 0];
    return { def: 'Logic studies <b>valid inference</b>: an argument is valid when there is no way of making all its premises true and its conclusion false. Formal logic replaces “no way” by something exact: no model (semantics) or a derivation by fixed rules (proof). Its history is the story of making “no way” precise for ever richer languages.',
      axTitle: 'Landmark theorems of mathematical logic',
      ax: [['Completeness (Gödel 1929)', 'Γ ⊨ φ ⇒ Γ ⊢ φ for first-order logic', 'what is true in every model is provable', true], ['Compactness (Gödel 1930; Mal’cev 1936)', 'Γ has a model ⇔ every finite Γ₀ ⊆ Γ has one', 'leads to nonstandard models', true], ['First incompleteness (Gödel 1931)', 'PA ⊬ G and PA ⊬ ¬G', 'consistent, effectively axiomatized, enough arithmetic', true], ['Undefinability of truth (Tarski 1933)', 'no formula True(x) of arithmetic defines arithmetical truth', 'the liar, made into a theorem', true], ['Cut elimination (Gentzen 1934)', 'every LK proof can be made cut-free', 'subformula property', true], ['Undecidability (Church, Turing 1936)', 'first-order validity is not decidable', 'the Entscheidungsproblem has no algorithm', true], ['Independence of CH (Gödel 1938, Cohen 1963)', 'ZFC ⊬ CH and ZFC ⊬ ¬CH', 'if ZFC is consistent', true], ['NP-completeness of SAT (Cook 1971)', 'every NP problem reduces to SAT', 'P = NP? is open', 'open']],
      der: [{ h: `The milestone you selected: ${esc(yrS(m.y))}`, li: [`<b>${esc(m.who)}</b>, <i>${esc(m.work)}</i>.`, esc(m.idea), m.infl.length ? `It builds on ${m.infl.filter((id) => HI[id] !== undefined).map((id) => esc(HIST[HI[id]].who) + ' (' + esc(yrS(HIST[HI[id]].y)) + ')').join(', ')}.` : 'It starts a line of its own in this landscape.', `${HIST.filter((x) => x.infl.includes(m.id)).length} later milestones build on it directly.`] },
        { h: 'Four turning points', li: ['<b>Form, not content</b> (Aristotle, c. 350 BCE): validity depends on the pattern “all A are B, all B are C, so all A are C”, whatever A, B and C are.', '<b>Logic as algebra</b> (Boole 1847): reasoning is calculation with symbols obeying laws such as x·x = x.', '<b>Logic as a formal language</b> (Frege 1879): quantifiers and variables make mathematics expressible and proofs checkable.', '<b>Logic about logic</b> (1929–1936): completeness, incompleteness, undefinability and undecidability measure exactly what formal reasoning can and cannot do.'] },
        { h: 'From logic to computers', li: ['Leibniz dreamed of settling arguments by calculation (1666).', 'Boole’s algebra became Shannon’s switching circuits (1937): every chip is built from it.', 'Turing’s machines (1936) came from a question in logic, Hilbert’s Entscheidungsproblem.', 'Today SAT solvers, model checkers and proof assistants apply logic in industry and in mathematics.'] }] };
  },
});
function tlFocus(st, p) { const P = tlLayout(p), q = P[st.sel]; if (VW.v3 && q) VW.v3.flyTo({ tx: q[0], ty: q[1], tz: q[2], r: Math.min(VW.v3.orb.r, 9) }); }

/* ---------- Llull's wheels and Leibniz's characteristic numbers ---------- */
const LL_LET = ['B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'K'];
const LL_RING = [
  { name: 'Absolute principles (Figure A)', w: ['goodness', 'greatness', 'eternity', 'power', 'wisdom', 'will', 'virtue', 'truth', 'glory'], col: '#c9a227' },
  { name: 'Relative principles (Figure T)', w: ['difference', 'concordance', 'contrariety', 'beginning', 'middle', 'end', 'majority', 'equality', 'minority'], col: '#3d7dd8' },
  { name: 'Questions', w: ['whether?', 'what?', 'of what?', 'why?', 'how much?', 'of what kind?', 'when?', 'where?', 'how, and with what?'], col: '#d24a3c' },
];
const LB_PRIMES = [2, 3, 5, 7, 11, 13];
const LB_CON = [['animal', 2], ['rational', 3], ['mortal', 5], ['winged', 7], ['two-legged', 11], ['feathered', 13]];
function lbNames(n) { const out = []; for (const [w, q] of LB_CON) if (n % q === 0) out.push(w); return out.length ? out.join(' & ') : 'being (no marks)'; }
scene({
  ax3: null,
  id: 'llull', fam: 'his', name: 'Llull’s wheels and Leibniz’s numbers', title: 'Reasoning by combination',
  blurb: 'Ramon Llull (c. 1305) put the basic concepts on rotating wheels so that every combination could be produced mechanically. Leibniz (1666, 1679) turned the dream into arithmetic: give each simple concept a prime, multiply for compounds, and “every S is P” becomes “the number of P divides the number of S”.',
  params: [
    { k: 'view', l: 'Show', t: 'sel', o: [['wheels', 'Llull’s three wheels (Figure Four)'], ['numbers', 'Leibniz’s characteristic numbers']], def: 'wheels', relayout: true },
    { k: 'a', l: 'Wheel 2 offset', t: 'int', min: 0, max: 8, def: 0, g: 'obj', live: true, vis: (p) => p.view === 'wheels' },
    { k: 'b', l: 'Wheel 3 offset', t: 'int', min: 0, max: 8, def: 0, g: 'obj', live: true, vis: (p) => p.view === 'wheels' },
    { k: 'S', l: 'Subject S (a product of primes)', t: 'int', min: 1, max: 30030, def: 66, g: 'obj', live: true, vis: (p) => p.view === 'numbers' },
    { k: 'P', l: 'Predicate P', t: 'int', min: 1, max: 30030, def: 6, g: 'obj', live: true, vis: (p) => p.view === 'numbers' },
    { k: 'N', l: 'Universe of concepts (divisors of)', t: 'sel', o: [['30', '30 = 2·3·5'], ['210', '210 = 2·3·5·7'], ['2310', '2310 = 2·3·5·7·11']], def: '210', g: 'obj', live: true, vis: (p) => p.view === 'numbers' },
  ],
  anim: 'step', rate: 0.6,
  howto: 'In the wheels view, <b>Play</b> turns the inner wheels like an odometer through all 9 × 9 = 81 alignments; each column of three letters is one question Llull’s art can pose and answer. In the numbers view, pick a subject and predicate number and read off the four categorical statements; click a node of the lattice to make it the subject.',
  hint: 'Play turns the wheels · click a concept in the lattice',
  init(p) { return { k: 0, a: p.a, b: p.b, a0: p.a, b0: p.b }; },
  update(st, p) { Object.assign(st, { k: 0, a: p.a, b: p.b, a0: p.a, b0: p.b }); },
  step(st, p) { if (p.view !== 'wheels') return false; st.k++; st.b = (st.b0 + st.k) % 9; st.a = (st.a0 + Math.floor((st.b0 + st.k) / 9)) % 9; return st.k < 80; },
  status: (st, p) => (p.view === 'wheels' ? `alignment ${st.k + 1} of 81` : ''),
  statement: (p) => (p.view === 'wheels' ? `Figure Four: three concentric wheels of nine letters B C D E F G H I K, ${9 * 9 * 9} triples, 84 unordered combinations of three letters` : `“Every S is P” ⇔ P | S &nbsp;<span class="k">with</span> S = ${p.S}, P = ${p.P}`),
  layout: (p) => ({ panes: ['3d', 'html'], cls: 'c2w', caps: { v3: p.view === 'wheels' ? 'Three wheels turning on one axis' : 'Divisors of N: the lattice of compound concepts', html: p.view === 'wheels' ? 'What the alignment says' : 'Categorical statements as divisibility' },
    html: { render(st, p) {
      if (p.view === 'wheels') {
        const rows = range(9).map((i) => { const a = LL_LET[i], b = LL_LET[(i + st.a) % 9], c = LL_LET[(i + st.b) % 9]; return `<tr${i === 0 ? ' class="on"' : ''}><td class="m">${a}${b}${c}</td><td>${LL_RING[2].w[(i + st.b) % 9]} — ${LL_RING[0].w[i]} by ${LL_RING[1].w[(i + st.a) % 9]}</td></tr>`; }).join('');
        return `<h4>Reading the top column</h4><p class="fbig">${LL_LET[0]}${LL_LET[st.a % 9]}${LL_LET[st.b % 9]}</p><p><b>${esc(LL_RING[2].w[st.b % 9])}</b> Is goodness (B) related to <b>${esc(LL_RING[1].w[st.a % 9])}</b>, and how? Llull answered each such question with fixed rules, so that a Muslim, a Jew and a Christian could reason to the same conclusions.</p><h4 class="sec">All nine columns at this alignment</h4><table class="st"><tr><th>Letters</th><th>Question — principle by relation</th></tr>${rows}</table><p class="hint">Combinations of 3 letters out of 9: ${binom(9, 3)} (Llull’s Tabula generalis lists them). Ordered triples: 729.</p>`;
      }
      const S = p.S, P = p.P, A = S % P === 0, E = gcdN(S, P) === 1, I = !E, O = !A;
      return `<h4>Concepts</h4><dl class="kv"><dt>S = ${S}</dt><dd>${esc(lbNames(S))}</dd><dt>P = ${P}</dt><dd>${esc(lbNames(P))}</dd><dt>gcd(S, P)</dt><dd>${gcdN(S, P)} (marks in common)</dd></dl><h4 class="sec">The four forms, computed</h4><table class="st"><tr><th>Form</th><th>Leibniz’s test</th><th></th></tr><tr><td>A: every S is P</td><td class="m">P | S: ${S} mod ${P} = ${S % P}</td><td>${pill(A)}</td></tr><tr><td>E: no S is P</td><td class="m">S, P share no prime: gcd = ${gcdN(S, P)}</td><td>${pill(E)}</td></tr><tr><td>I: some S is P</td><td class="m">not E</td><td>${pill(I)}</td></tr><tr><td>O: some S is not P</td><td class="m">not A</td><td>${pill(O)}</td></tr></table><p>Primes: ${LB_CON.map(([w, q]) => `${q} = ${w}`).join(', ')}. So man = rational animal = 2 × 3 = 6, bird = animal, winged, feathered, two-legged = 2·7·11·13 = 2002.</p><p class="hint">Leibniz’s E test is too strong (he later used pairs of numbers), but the A test works, and the divisors of a square-free number form a Boolean algebra: Boole’s algebra of classes, 170 years early.</p>`;
    } } }),
  camKey: (p) => p.view,
  cam: (p) => (p.view === 'wheels' ? { th: -1.57, ph: 0.75, r: 7.2, tz: 0.2 } : { th: -1.2, ph: 0.25, r: 7, tz: 0 }),
  spin: false,
  pick(st, p, id) { if (p.view === 'numbers' && String(id).startsWith('d')) { syncParam('S', +String(id).slice(1)); buildSetup(); } },
  hover3(st, p, id) { if (String(id).startsWith('d')) { const n = +String(id).slice(1); return `<b>${n}</b> ${esc(lbNames(n))}`; } return ''; },
  d3(V, st, p, T) {
    const dark = isDark();
    if (p.view === 'wheels') {
      if (V.setKey('ll' + dark)) {
        const g = V.stat;
        LL_RING.forEach((R, k) => {
          const r0 = 0.55 + k * 0.85, r1 = r0 + 0.8, z = -k * 0.12;
          V.disc(g, [0, 0, z], r1, R.col, { r0, opacity: 0.16, seg: 72 });
          V.curve(g, range(101).map((i) => [r1 * Math.cos((i / 100) * TAU), r1 * Math.sin((i / 100) * TAU), z]), R.col, { opacity: 0.8 });
        });
      }
      V.clear(V.dyn); const g = V.dyn, off = [0, st.a, st.b];
      LL_RING.forEach((R, k) => {
        const r0 = 0.55 + k * 0.85, rm = r0 + 0.4, z = -k * 0.12 + 0.01, rot = (-off[k] * TAU) / 9;
        for (let i = 0; i < 9; i++) {
          const a = Math.PI / 2 + (i * TAU) / 9 + rot, c = [rm * Math.cos(a), rm * Math.sin(a), z + 0.01], top = Math.abs(wrapPi(a - Math.PI / 2)) < 0.05;
          V.flatText(g, LL_LET[i], c, { normal: [0, 0, 1], up: [Math.cos(a), Math.sin(a), 0], h: 0.34, color: top ? (dark ? '#ffcf5c' : '#8a5d00') : R.col, weight: 800 });
          if (k === 2 || top) V.flatText(g, R.w[i], vadd(c, [Math.cos(a) * -0.28, Math.sin(a) * -0.28, 0]), { normal: [0, 0, 1], up: [Math.cos(a), Math.sin(a), 0], h: 0.1, color: dark ? '#b9cbe8' : '#445047', weight: 500 });
          const L = [r0 * Math.cos(a + Math.PI / 9), r0 * Math.sin(a + Math.PI / 9), z, (r0 + 0.8) * Math.cos(a + Math.PI / 9), (r0 + 0.8) * Math.sin(a + Math.PI / 9), z]; V.segs(g, L, R.col, 0.5);
        }
      });
      V.box(g, [0, 1.75, 0.05], [0.42, 2.6, 0.02], dark ? 0xffcf5c : 0xc48400, { opacity: 0.18 });
      V.card(g, ['the column read off'], [0, 3.35, 0.25], { size: 0.7 });
    } else {
      const N = +p.N, D = range(N).map((i) => i + 1).filter((d) => N % d === 0), ps = LB_PRIMES.filter((q) => N % q === 0), n = ps.length;
      const pos = (d) => { const v = ps.map((q) => (d % q === 0 ? 1 : 0)), k = v.reduce((a, b) => a + b, 0); let x = 0, y = 0; v.forEach((b, i) => { if (b) { const R = 1.05 + 0.16 * i; x += Math.cos((i * TAU) / n + 0.3) * R; y += Math.sin((i * TAU) / n + 0.3) * R; } }); return [x, y, (k - n / 2) * 0.95]; };
      if (V.setKey('lb' + N + dark)) {
        const g = V.stat, L = [];
        for (const d of D) for (const q of ps) if (d % q !== 0 && N % (d * q) === 0) { const a = pos(d), b = pos(d * q); L.push(...a, ...b); }
        V.segs(g, L, dark ? 0x8aa1c6 : 0x66726a, 0.55);
        for (const d of D) { const b = V.ball(g, pos(d), 0.11, dark ? 0x8fc4ff : 0x3d7dd8, { shine: 60 }); b.userData.pick = 'd' + d; V.card(g, [String(d), lbNames(d)], vadd(pos(d), [0, 0, 0.17]), { size: 0.5, center: [0.5, 0], pick: 'd' + d }); }
      }
      V.clear(V.dyn); const g = V.dyn;
      const S = p.S, P = p.P;
      if (N % S === 0) V.glow(g, pos(S), 0.6, COL.blue);
      if (N % P === 0) V.glow(g, pos(P), 0.6, COL.orange);
      if (N % S === 0 && N % P === 0) { V.torus(g, pos(S), 0.2, 0.02, COL.blue, { normal: [0, 0, 1] }); V.torus(g, pos(P), 0.2, 0.02, COL.orange, { normal: [0, 0, 1] }); if (S % P === 0 && S !== P) V.arc(g, pos(S), pos(P), COL.t, { r: 0.018, lift: 0.4, trim: 0.15 }); }
    }
  },
  legend: (st, p) => (p.view === 'wheels' ? LL_RING.map((R) => `<span><i class="lg-dot" style="background:${R.col}"></i>${esc(R.name)}</span>`).join('') : `<span><i class="lg-dot" style="background:${COL.blue}"></i>subject S</span><span><i class="lg-dot" style="background:${COL.orange}"></i>predicate P</span><span><i class="lg-sw" style="border-color:${COL.t}"></i>every S is P (P divides S)</span><span>Lines join d to d·q for a prime q: each step up adds one mark</span>`),
  tiles(st, p) {
    if (p.view === 'wheels') return [{ l: 'Letters per wheel', v: '9', s: 'B C D E F G H I K' }, { l: 'Ordered triples', v: '729', s: '9³ positions of three wheels' }, { l: 'Combinations of 3', v: String(binom(9, 3)), s: 'unordered, distinct letters' }, { l: 'Alignment', v: `${st.k + 1} / 81`, s: `wheel offsets ${st.a}, ${st.b}` }];
    const N = +p.N, D = range(N).map((i) => i + 1).filter((d) => N % d === 0).length;
    return [{ l: 'Concepts (divisors of N)', v: String(D), s: `2^${Math.log2(D)} = a Boolean algebra` }, { l: 'S, P', v: `${p.S}, ${p.P}`, s: 'subject and predicate numbers' }, { l: 'Every S is P', v: pill(p.S % p.P === 0), s: `${p.P} | ${p.S}?` }, { l: 'gcd(S, P)', v: String(gcdN(p.S, p.P)), s: 'shared marks' }];
  },
  charts(st, p) { return { c1: { title: 'How fast combinations grow: triples from n letters, C(n, 3)', series: [{ name: 'C(n, 3)', color: COL.gold, data: range(14).map((k) => [k + 3, binom(k + 3, 3)]), marks: true }, { name: 'ordered triples n³', color: COL.blue, data: range(14).map((k) => [k + 3, (k + 3) ** 3]) }], xlab: 'letters n', ylab: 'combinations', ylog: true } }; },
  notes: (st, p) => (p.view === 'wheels' ? '<p>Llull wanted a method that anyone, of any faith, could apply mechanically to reach the truth. The combinatorics explode quickly: with three wheels of nine letters there are 729 ordered triples. Leibniz read Llull as a teenager and in 1666 asked for a <b>characteristica universalis</b>, a language in which reasoning is calculation.</p>' : '<p>In Leibniz’s model each concept is a set of primitive marks. Divisibility is set inclusion, gcd is intersection and lcm is union, so the concepts form a <b>Boolean algebra</b>, the structure Boole would rediscover in 1847.</p>'),
  theory(st, p) {
    return { def: 'Leibniz’s calculus: concepts are numbers, compounds are products of primes, and a universal affirmative is a divisibility test. <b>Every S is P</b> ⇔ <i>P</i> | <i>S</i>. The divisors of a square-free number <i>N</i> = <i>p</i>₁⋯<i>p<sub>k</sub></i>, ordered by divisibility, form the Boolean algebra 2<sup><i>k</i></sup>.',
      ax: [['Reflexive', 'P | P', `${p.P} | ${p.P}`, true], ['Transitive (Barbara)', 'P | M and M | S ⇒ P | S', `e.g. 2 | 6 and 6 | 66 ⇒ 2 | 66`, 66 % 6 === 0 && 6 % 2 === 0 && 66 % 2 === 0], ['Meet = gcd, join = lcm', 'gcd(a, lcm(a, b)) = a', `gcd(${p.P}, lcm(${p.P}, ${p.S})) = ${gcdN(p.P, lcmN(p.P, p.S))}`, gcdN(p.P, lcmN(p.P, p.S)) === p.P], ['Distributive', 'gcd(a, lcm(b, c)) = lcm(gcd(a, b), gcd(a, c))', 'checked on 2, 3, 5', gcdN(30, lcmN(2, 15)) === lcmN(gcdN(30, 2), gcdN(30, 15))]],
      der: [{ h: 'Why the wheels matter', li: ['Llull mechanized the generation of combinations: a finite set of principles, all their pairings and triples, answered by fixed rules.', 'Leibniz (De Arte Combinatoria, 1666) took the idea seriously and asked for a calculus of reasoning (calculus ratiocinator).', 'Three centuries later, Boole’s algebra, Frege’s formal language and Turing’s machines realized parts of the dream.'] },
        { h: 'Barbara by arithmetic', li: ['All men are rational: 3 | 6. All Greeks are men: 6 | 66 (Greek = man × 11).', 'So all Greeks are rational: 3 | 66, because divisibility is transitive.', `Your numbers: S = ${p.S}, P = ${p.P}: ${p.S % p.P === 0 ? `${p.P} divides ${p.S}, so every S is P.` : `${p.P} does not divide ${p.S}, so not every S is P.`}`] }] };
  },
});
function gcdN(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; }
function lcmN(a, b) { return (a / gcdN(a, b)) * b; }
addCases(
  { id: 'tl-all', sid: 'timeline', p: {}, keep: { sel: HI.godel2 }, xp: true, title: '2,400 years of logic', note: 'Ten traditions, a hundred milestones and the arcs of influence between them. Press Play to sweep the present from antiquity to today, or click any sphere.' },
  { id: 'tl-play', sid: 'timeline', p: {}, play: true, speed: 45, title: 'Travel through time', note: 'The present sweeps from 560 BCE to today; milestones light up as they happen and the camera follows.' },
  { id: 'tl-1930s', sid: 'timeline', p: { trad: 'fd' }, keep: { sel: HI.godel2 }, title: 'The foundations crisis and the 1930s', note: 'Cantor, Frege, Russell, Hilbert, Brouwer, Gödel, Tarski, Gentzen: from paradox to the great limitative theorems.' },
  { id: 'tl-comp', sid: 'timeline', p: { trad: 'cp' }, keep: { sel: HI.turing }, xp: true, title: 'From logic to computers', note: 'Turing’s machines answered a question in logic; Shannon turned Boole’s algebra into circuits; SAT solvers and proof assistants followed.' },
  { id: 'tl-india', sid: 'timeline', p: { trad: 'in' }, keep: { sel: HI.dign }, title: 'Indian logic', note: 'Nyāya, Nāgārjuna’s tetralemma, Dignāga and Dharmakīrti, and Gaṅgeśa’s Navya-Nyāya: an independent tradition of inference.' },
  { id: 'tl-phil', sid: 'timeline', p: { trad: 'ph' }, keep: { sel: HI.kripke1 }, title: 'Philosophical logic in the 20th century', note: 'Strict implication, many values, tense, knowledge, conditionals, truth and vagueness.' },
  { id: 'll-wheels', sid: 'llull', p: { view: 'wheels' }, play: true, speed: 40, xp: true, title: 'Llull’s combinatorial wheels', note: 'Three concentric wheels of nine letters: turning them generates every question of Llull’s art mechanically.' },
  { id: 'll-leib', sid: 'llull', p: { view: 'numbers', S: 66, P: 6, N: '2310' }, title: 'Leibniz: every Greek is a man', note: 'Greek = man × 11 = 2 · 3 · 11 = 66; man = rational animal = 6. Since 6 divides 66, every Greek is a man.' },
);
