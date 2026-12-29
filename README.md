<h1 align="center">Logic Explorer</h1>

<p align="center">
  <a href="https://hossbh.github.io/Logic-Explorer/"><img src="assets/open-explorer.svg" alt="Try the Explorer in your browser" width="480"></a>
</p>

<p align="center">
  <b>Live:</b> <a href="https://hossbh.github.io/Logic-Explorer/"><b>hossbh.github.io/Logic-Explorer</b></a><br>
  Runs in your browser. Nothing to install or download.
</p>

<p align="center">
  <a href="https://hossbh.github.io/Logic-Explorer/"><img src="assets/explorer-banner.jpg" alt="Six views from the Explorer: a Karnaugh map folded onto a torus, a valid syllogism decided on 3-D Venn spheres, Kripke’s stages of truth for the liar and its relatives, the cube of fifteen modal logics, the cumulative hierarchy of sets as a cone, and a CTL model checker unrolling the futures of a mutual-exclusion protocol" width="100%"></a>
  <br><sub>Click the picture or the button to open the live Explorer.</sub>
</p>

An interactive explorer of philosophical and mathematical logic, built for learning. Decide syllogisms on 3-D Venn diagrams; colour the Boolean cube with truth tables; build proofs as trees and search for them; play the evaluation and Ehrenfeucht–Fraïssé games on structures; walk through possible worlds; leave classical logic behind with many values, intuitionism and quantum lattices; run Turing machines and automata; climb the cumulative hierarchy of sets and the ordinals; and face the liar, the heap, counterfactuals and conflicting arguments. Every topic has a 3-D picture you can rotate and animate, its semantics or proofs computed on your own formulas, and its history and applications. A family tree of logics ties the topics together and tells 2,400 years of history box by box, from Aristotle, the Stoics, Nyāya and the Mohists to Gödel, Turing and Kripke.

It is the companion to the [Mathematical Spaces Explorer](https://github.com/hossbh/Mathematical-Spaces-Explorer), the [Optimization Explorer](https://github.com/hossbh/Optimization-Explorer), the [Agent-Based Modeling Explorer](https://github.com/hossbh/Agent-Based-Modeling-Explorer) and the [Cellular Automata Explorer](https://github.com/hossbh/Cellular-Automata-Explorer), and uses the same layout.

## Nine branches, 31 topics

| Branch | Topics | What you see |
|---|---|---|
| **Term logic** | the square, hexagon and cube of opposition; the syllogism | Aristotle’s A, E, I, O and their relations inside Blanché’s hexagon and the cube of opposition, with a live model of individuals; all 256 moods tested on three Venn spheres filled with points, with existential import made explicit |
| **Propositional** | truth tables and the Karnaugh torus, formulas as trees, logic circuits, SAT | the Boolean n-cube coloured by a formula and the Karnaugh map wrapped onto a torus, with minimal DNF, prime implicants, CNF and the Zhegalkin polynomial; one formula in four notations (tree, Frege, Peirce, Polish); adders, multiplexers and NAND-only circuits with gate delays; the DPLL search tree and the random 3-SAT phase transition |
| **Proof theory** | natural deduction, the sequent calculus, Curry–Howard | Gentzen’s proof trees in 3-D next to Fitch’s boxes, every step checked; automatic proof search in classical LK and Dyckhoff’s contraction-free G4ip, with countermodels when a branch stays open; typed λ-terms as proofs and β-reduction as normalisation |
| **First-order · models** | structures and the evaluation game, Ehrenfeucht–Fraïssé games, compactness and nonstandard numbers | quantified sentences played as a game between Eloise and Abelard on a structure you edit; Spoiler against Duplicator on two linear orders (or you as Spoiler); a nonstandard model of arithmetic with copies of ℤ beyond the standard numbers |
| **Modal** | Kripke models, the cube of modal logics, the muddy children, temporal logic | worlds and arrows you edit, with each axiom (T, 4, B, 5, D) checked on the frame for every valuation; fifteen modal logics recomputed from frames; knowledge on a hypercube of possible worlds shrinking with each public announcement; CTL model checking on mutual exclusion, a microwave oven and a traffic light, with the computation tree unrolled |
| **Non-classical** | many-valued and fuzzy logic, intuitionistic logic, the sixteen connectives and Post’s theorem, quantum logic | truth-value surfaces over [0, 1]² for Łukasiewicz, Gödel and product logics, with a table of which classical laws survive in K3, LP, Ł3, G3, Ł, G and Π; Kripke models of growing knowledge that refute p ∨ ¬p and ¬¬p → p; the sixteen binary connectives with Post’s five classes and functional completeness; subspaces of ℝ³ where the distributive law fails |
| **Computability** | Turing machines and busy beavers, finite automata, the diagonal argument | a Turing machine’s run as a space-time tower of tape cells (busy beavers, an incrementer, an adder, your own rules); deterministic automata processing their input; one diagonal table that proves Cantor’s theorem, Russell’s paradox, the halting problem and Gödel’s theorem |
| **Sets · arithmetic** | the cumulative hierarchy, countable infinities, ordinals and Goodstein’s theorem, Gödel numbering | the hereditarily finite sets V₀ ⊂ V₁ ⊂ … ⊂ V₅ (65,536 sets) as a cone through Ackermann’s coding; Cantor’s pairing and the Calkin–Wilf tree listing every fraction; ordinals below ε₀ on a spiral and Goodstein sequences in hereditary base notation, exact with BigInt; formulas of arithmetic encoded as prime-power skylines and decoded again |
| **Philosophical** | truth and the liar, vagueness and the sorites, counterfactuals, abstract argumentation | nine self-referential sentences evaluated by Kripke’s fixed-point construction (stage by stage) and by revision sequences; a heap judged by degrees, supervaluation and epistemicism; Lewis’s spheres of similarity deciding counterfactuals; Dung’s frameworks with grounded, preferred and stable extensions (the Nixon diamond, reinstatement, odd cycles, your own) |

The case library has 89 ready-made cases; 53 of them are guided experiments in the Learn section. Each case is explained in three short parts (what it is, why it happens, what to keep in mind), and each topic gives its mathematics and its assumptions.

## What you can do

- **Explore:** rotate every 3-D view, click spheres, worlds, arguments and cells, and zoom with Ctrl (⌘) + scroll; *Reset view* brings the camera back. Type your own formulas in ASCII or Unicode (`[]p -> p`, `K_a p`, `AG ~(c1 & c2)`, `forall x. exists y. E(x, y)`); edit frames, structures, Turing machine rules and argument graphs.
- **Animate:** play, step or run to the end: DPLL search, proof search, Turing machines, announcements in the muddy children puzzle, Kripke’s stages of truth, revision sequences and Goodstein sequences.
- **Check the semantics and proofs:** Fig. 3 evaluates your formula in the model on screen, lists which axioms hold on the frame, checks every proof step, and shows the derivation or the countermodel.
- **See the big picture:** Fig. 4 is a family tree of logics (syllogistic → classical → first-order, modal, intuitionistic, many-valued, nonmonotonic, quantum, and on to arithmetic, set theory and computation) with the current logic and all its ancestors highlighted. Each box carries the year the logic took shape; click it for its history: 149 dated milestones in ten traditions (Greek, Indian, Chinese, Arabic and Persian, medieval Latin, early modern, algebra of logic, foundations, computation, philosophical logic), each linked to the work it built on and to the topic it started. Below the tree are tables of logics (decidable, complete, excluded middle, explosion, monotonic, complexity) and of theories (complete, decidable).
- **History and applications:** Fig. 5 tells the story of each topic: a dated timeline of who created it and why, the problems it solves, and where it is used today.
- **Learn:** Fig. 6 has short explanations of the essentials, a guide to which logic suits which job, a table of the symbols and how to type them, the guided experiments and further reading.
- **Share:** *Copy link* stores the topic and its settings in the URL. Cases also open directly, e.g. `…/Logic-Explorer/#case=lr-kripke` or `#case=md-3`.

Keyboard: <kbd>Space</kbd> play or pause · <kbd>→</kbd> one step · <kbd>R</kbd> restart · <kbd>E</kbd> run to the end.

## Run it locally

The Explorer is a single HTML file. Download `index.html` and open it in any modern browser with an internet connection (three.js and the fonts load from CDNs).

The page is built from the parts in `src/`: run `node src/build.mjs` (Node 18 or later) to rebuild `index.html` after editing them. The explanations are in `src/explain.js`, and the sources shown under each case are in `src/refs.js`.

## How it works

- Every topic is a scene object: its parameters, its state, its 3-D picture (three.js), a side pane, its measurements and a `theory` function that evaluates the semantics and derivations with the current settings. One controller drives all 31.
- One formula parser reads ASCII or Unicode syntax into trees for propositional, modal, epistemic, first-order and temporal (CTL) logic; the same trees are evaluated by truth tables, Kripke semantics, many-valued and fuzzy truth functions, Kripke models of intuitionistic logic and CTL model checking by fixed points.
- Proof search uses Gentzen’s sequent calculus LK for classical logic and Dyckhoff’s G4ip, which always terminates, for intuitionistic logic; an open branch is turned into a countermodel. SAT uses DPLL with unit propagation.
- Frame validity is decided by checking every valuation on the frame; the cube of modal logics is recomputed by testing each axiom on all frames with up to three worlds.
- Gödel numbers, Goodstein sequences and hereditary base notation use exact BigInt arithmetic; hereditarily finite sets use Ackermann’s coding (m ∈ n when bit m of n is 1).
- The liar and its relatives are evaluated by Kripke’s least fixed point in Strong Kleene logic and by Gupta–Herzberger revision; argumentation semantics are computed exactly by enumerating subsets of arguments.
- Random numbers are seeded, so the same settings always give the same picture. Light and dark themes follow the system setting or the toggle in the top bar.

## Further reading

- W. Kneale and M. Kneale, *The Development of Logic*. Oxford University Press, 1962.
- H. B. Enderton, *A Mathematical Introduction to Logic*, 2nd ed. Academic Press, 2001.
- D. van Dalen, *Logic and Structure*, 5th ed. Springer, 2013.
- A. S. Troelstra and H. Schwichtenberg, *Basic Proof Theory*, 2nd ed. Cambridge University Press, 2000.
- J.-Y. Girard, Y. Lafont and P. Taylor, *Proofs and Types*. Cambridge University Press, 1989.
- W. Hodges, *A Shorter Model Theory*. Cambridge University Press, 1997.
- P. Blackburn, M. de Rijke and Y. Venema, *Modal Logic*. Cambridge University Press, 2001.
- R. Fagin, J. Y. Halpern, Y. Moses and M. Y. Vardi, *Reasoning About Knowledge*. MIT Press, 1995.
- C. Baier and J.-P. Katoen, *Principles of Model Checking*. MIT Press, 2008.
- G. Priest, *An Introduction to Non-Classical Logic*, 2nd ed. Cambridge University Press, 2008.
- M. Sipser, *Introduction to the Theory of Computation*, 3rd ed. Cengage, 2012.
- G. S. Boolos, J. P. Burgess and R. C. Jeffrey, *Computability and Logic*, 5th ed. Cambridge University Press, 2007.
- P. Smith, *An Introduction to Gödel’s Theorems*, 2nd ed. Cambridge University Press, 2013.
- T. Jech, *Set Theory*, 3rd millennium ed. Springer, 2003.
- D. Lewis, *Counterfactuals*. Blackwell, 1973.
- S. Kripke, “Outline of a theory of truth”. *Journal of Philosophy* 72 (1975).
- P. M. Dung, “On the acceptability of arguments and its fundamental role in nonmonotonic reasoning, logic programming and n-person games”. *Artificial Intelligence* 77 (1995).

The full list of 26 references, each with a DOI or library link, is in the Learn section of the Explorer.

## Credits

3-D rendering by [three.js](https://threejs.org/) (MIT licence). Fonts: Archivo and STIX Two Text from Google Fonts. All constructions are independent implementations of the standard logic cited above.

© 2026 Hossein Basereh. All rights reserved.
