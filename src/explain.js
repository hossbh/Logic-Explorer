/* =====================================================================
   Explanations: every case answers three questions (what it is, why it
   happens, what to keep in mind) and every topic gives its mathematics and
   its assumptions. Text between backticks is mathematics: _ and ^ start a
   subscript or superscript, with {} around more than one character.
   ===================================================================== */
const XPL_ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
const xplEsc = (s) => String(s).replace(/[&<>"]/g, (c) => XPL_ESC[c]);
function xplMath(s) {
  let h = '';
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if ((c === '_' || c === '^') && i + 1 < s.length) {
      const tag = c === '_' ? 'sub' : 'sup';
      let body;
      if (s[i + 1] === '{') {
        let d = 1, j = i + 2;
        while (j < s.length && d) { if (s[j] === '{') d++; else if (s[j] === '}') d--; j++; }
        body = s.slice(i + 2, j - 1); i = j - 1;
      } else { body = s[i + 1]; i++; }
      h += `<${tag}>${xplMath(body)}</${tag}>`;
    } else if (/[A-Za-z]/.test(c)) {
      let j = i; while (j < s.length && /[A-Za-z]/.test(s[j])) j++;
      const w = s.slice(i, j); h += w.length === 1 ? `<i>${w}</i>` : w; i = j - 1;
    } else h += xplEsc(c);
  }
  return h;
}
const xplText = (s) => s.split('`').map((t, i) => (i % 2 ? `<span class="xpl-m">${xplMath(t)}</span>` : xplEsc(t))).join('');
const xplCols = (heads, texts) => `<div class="xpl">${heads.map((t, i) => `<div><b class="xpl-h">${t}</b><p>${xplText(texts[i])}</p></div>`).join('')}</div>`;
const xplTopicCols = (id, head = 'The math') => (XPL_TOPICS[id] ? xplCols([head, 'Assumptions and limits'], XPL_TOPICS[id]) : '');
// The background of a topic, folded away: name and blurb come from the page, the rest from XPL_TOPICS.
const xplFold = (id, title, blurb, head) => (XPL_TOPICS[id] ? `<details class="xpl-t"><summary>${xplEsc(title)}</summary>${blurb ? `<p>${blurb}</p>` : ''}${xplTopicCols(id, head)}</details>` : '');
const xplCase = (id) => (XPL_CASES[id] ? xplCols(['What it is', 'Why it happens', 'Keep in mind'], XPL_CASES[id]) : '');
const XPL_CASES = {
  'sq-cube': [
    'The 2³ = 8 subsets of {all, some but not all, none}, ordered by inclusion. One corner is the statement that is always false, the opposite corner the one that is always true.',
    'Looking along the diagonal from false to true hides those two corners behind the centre. The six that remain are A, E, I, O, U and Y, and a cube seen that way has a hexagonal outline.',
    'The hexagon is a projection, so distances and angles in it mean nothing. Only the inclusions do.',
  ],
  'sq-empty': [
    'A test of existential import: does “every S is P” imply that some S exists? Aristotle’s square says yes, modern predicate logic says no.',
    'Modern logic reads “every S is P” as “nothing is both S and not P”. With no S at all, nothing can violate it, so A and E are both true and stop being contraries.',
    'Neither reading is simply right. The modern one keeps algebra simple; the medieval one is closer to ordinary speech, where “all my children are asleep” suggests that there are some.',
  ],
  'sq-modal': [
    'The same hexagon with worlds instead of individuals. “Necessary” means true in all accessible worlds, “possible” means true in at least one.',
    '□ is a hidden “for all worlds” and ◇ a hidden “for some world”, so they are related exactly as A and I are. Contingent (true in some worlds, false in others) plays the part of Y.',
    'It needs at least one accessible world (axiom D). At a world that sees nothing, everything is “necessary” and nothing is “possible”.',
  ],
  'sy-barbara': [
    'Figure 1, mood AAA: all M are P, all S are M, so all S are P. It is the pattern of every chain of definitions or rules.',
    'Inclusion is transitive. `S ⊆ M` and `M ⊆ P` give `S ⊆ P`, so no individual can sit in S but outside P.',
    'Valid is not the same as sound. The form guarantees only that true premises give a true conclusion; it says nothing about whether the premises are true.',
  ],
  'sy-undist': [
    'A famous invalid form (figure 2, AAA): all P are M, all S are M, therefore all S are P. The middle term M is “undistributed”: neither premise says anything about all of M.',
    'Cats and mammals both lie inside the animals, but the premises do not say where they lie relative to each other. A cat outside the mammals would contradict neither premise.',
    'The conclusion here happens to be true, which is what makes the fallacy persuasive. Swap mammals for dogs and the same form gives “every cat is a dog”.',
  ],
  'sy-darapti': [
    'Figure 3, mood AAI: all M are P, all M are S, so some S is P. Two universal premises, one existential conclusion.',
    'Universal premises only empty regions; they never put anything in one. The conclusion needs an inhabitant, and only an M can supply it.',
    'Aristotle counted Darapti as valid because his terms are never empty. Modern logic rejects it unless “some M exists” is added as a third premise.',
  ],
  'sy-baroco': [
    'Figure 2, mood AOO: all P are M, some S is not M, so some S is not P.',
    'The S that lies outside M cannot be a P, because every P is inside M. That is contraposition applied to a single individual.',
    'With squares, rectangles and polygons the second premise (“some square is not a polygon”) is false. The form is still valid: validity never depends on the premises being true.',
  ],
  'tt-syll': [
    'The law that implications can be chained: if p gives q and q gives r, then p gives r. It is a tautology, meaning true in all 8 rows.',
    'To be false it would need p true and r false while both implications hold. But p forces q and q forces r, so that row cannot exist.',
    'The arrow is the material conditional, true whenever its left side is false. Everyday conditionals about what would happen do not always chain (see Counterfactuals).',
  ],
  'tt-maj': [
    'The majority vote of three inputs. It is also the carry bit of an adder and the vote taken in triple-redundant computers.',
    'The true corners are exactly those with two or more 1s, one half of the cube. Monotone: turning an input on never turns the output off. Self-dual: flipping all inputs flips the output.',
    'The halves are equal only because three is odd. With an even number of voters a tie-breaking rule is needed and self-duality is lost.',
  ],
  'tt-parity': [
    'Parity asks whether the number of true atoms is odd. It is the function behind checksums and the sum bit of an adder.',
    'Every single flip changes the answer, so every edge of the cube joins a true corner to a false one. No two true cells are neighbours, so nothing can be merged.',
    'Parity is expensive only for AND–OR formulas of depth two, which need `2^{n−1}` terms. With XOR gates it takes just `n − 1`.',
  ],
  'tt-wrap': [
    'A Karnaugh map in which one group of four seems to be split between the corners of the page.',
    'Rows and columns follow Gray code, so neighbours differ in one atom, and the last column is also a neighbour of the first. Gluing opposite edges gives a torus, where the four corners touch.',
    'The trick stops working on paper beyond about 6 atoms. Software then uses Quine–McCluskey or heuristics such as Espresso.',
  ],
  'tt-tess': [
    'A formula with four atoms, so its 16 rows are the corners of a 4-dimensional cube, drawn as a cube inside a cube.',
    '`p ↔ q` keeps the half where p and q agree; `r ∨ s` keeps three quarters of that. So 8 × ¾ = 6 of the 16 corners are true.',
    'The inner and outer cubes have the same size in four dimensions. The difference is perspective, a side effect of drawing in three.',
  ],
  'sx-frege': [
    'One of the axioms of Frege’s 1879 system: implication distributes over implication. Together with p → (q → p) and modus ponens it generates all of implicational intuitionistic logic.',
    'The three notations are walks through the same tree. Polish notation writes each connective before its parts, so no brackets are needed; Frege’s strokes draw the branching itself.',
    'The formula is also a program: it is the type of the combinator S. See S K K = I under Curry–Howard.',
  ],
  'sx-peirce': [
    'Peirce’s existential graphs: writing things side by side asserts them all, and drawing a closed curve (a cut) around something denies it.',
    '“If p then q” means “not (p and not q)”, so it is a cut containing p and a second cut around q. Nesting depth decides whether a part stands positively (even) or negatively (odd).',
    'Peirce’s law is classically valid but cannot be proved in intuitionistic logic, although it contains no negation sign at all.',
  ],
  'sx-lem': [
    '“p or not p” in a language that has only “and” and “not”. The “or” is rewritten as “not (not p and not not p)”.',
    'Peirce’s rules let you draw a double cut anywhere, copy a graph into deeper cuts, and insert anything inside an odd cut. Those steps build this graph from nothing, and that is a proof.',
    'Erasing a double cut is the classical step. Intuitionists reject exactly that move from ¬¬p to p.',
  ],
  'ci-full': [
    'The circuit that adds one column of a binary sum: two digits and the carry coming in give a sum digit and a carry going out.',
    'The column total is 0, 1, 2 or 3. Its low bit says whether the number of 1s is odd (XOR), its high bit whether there are at least two (majority).',
    'Sharing the first XOR is what separates a circuit from a formula. Written as formulas, the two outputs would each need their own copy.',
  ],
  'ci-add2': [
    'A ripple-carry adder: one full adder per digit, each passing its carry to the next.',
    'The high column cannot settle until the low column has produced its carry, so delay grows in proportion to the number of bits.',
    'Real processors use carry-lookahead or prefix adders, which cut the delay from about `n` to about `log n` at the price of more gates.',
  ],
  'ci-nand': [
    'NAND is “not both”. On its own it can express every Boolean function, so a whole chip can be made from one kind of gate.',
    '`¬a = a NAND a`, and `a ∧ b` is a NAND followed by that inverter; “or” follows by De Morgan’s law. Replacing each gate this way gives the circuit shown.',
    'In CMOS a NAND takes 4 transistors, while an AND is a NAND plus an inverter. So “more gates” does not necessarily mean more silicon.',
  ],
  'sat-thr': [
    'A random instance with 60 clauses on 14 variables (`α ≈ 4.3`), next to the point where large instances switch from solvable to unsolvable.',
    'Below the threshold solutions are plentiful and guesses succeed; well above it contradictions appear after few guesses. In between, long partial assignments look fine before they fail.',
    'With 14 variables the transition is blurred and shifted: about three quarters of such instances still have a solution, and the half-way point is near `α ≈ 4.7`. All are easy for a computer. The sharp jump exists only as n → ∞, and industrial instances behave quite unlike random ones.',
  ],
  'sat-php': [
    '“Four pigeons in three holes, never two in one hole”, written as clauses. A child sees that this is impossible; the solver has to grind through the cases.',
    'DPLL cannot count. Its run is a resolution proof, and Haken proved in 1985 that every resolution proof of this principle is exponentially long.',
    'The difficulty lies in the proof system, not in the fact. Systems with counting, such as cutting planes, refute it with short proofs, and symmetry breaking helps too.',
  ],
  'sat-noup': [
    'DPLL with its most important shortcut switched off. It now only guesses, checks and backtracks.',
    'When all literals of a clause but one are false, the last must be true. Ignoring such forced moves means guessing them, and every wrong guess grows a branch that fails later.',
    'Unit propagation saves a great deal of work but does not change the worst case, which is still exponential.',
  ],
  'nd-hs': [
    'A proof that implications chain: (p → q) → ((q → r) → (p → r)).',
    'Work backwards. The goal is an implication, so assume its left side; do that three times and p, p → q and q → r are all available. Two eliminations then give r.',
    'Assumptions are discharged in the reverse of the order they were made, like nested brackets. An assumption used outside its box is the commonest beginner’s error.',
  ],
  'nd-dist': [
    'A proof that “and” distributes over “or”: p ∧ (q ∨ r) gives (p ∧ q) ∨ (p ∧ r).',
    'From q ∨ r alone you cannot tell which side holds. So prove the goal once from q and once from r; as both routes reach it, the uncertainty does not matter.',
    'Both cases must reach exactly the same formula. Distributivity is not a universal law either: it fails in quantum logic, shown elsewhere in this Explorer.',
  ],
  'nd-peirce': [
    'Peirce’s law, ((p → q) → p) → p. It contains only implication, yet no proof using only the implication rules exists.',
    'Suppose ¬p. Then p → q holds, because p is refuted. The assumption (p → q) → p now gives p, a contradiction, so p follows by reductio.',
    'Adding Peirce’s law to intuitionistic logic gives back all of classical logic, just as adding excluded middle or double-negation elimination does.',
  ],
  'nd-bad': [
    'Affirming the consequent: from p → q and q, conclude p. “If it rains the street is wet; the street is wet; so it rained.”',
    'No rule matches line 3. →-elimination needs the left side of the implication as its input, and here only the right side is available.',
    'A failed proof shows that this route is wrong, not that the claim is false. The truth table settles that: p false, q true. As a guess the inference can still be reasonable; that is abduction.',
  ],
  'seq-peirce-lk': [
    'Peirce’s law ((p → q) → p) → p, attacked backwards in Gentzen’s classical calculus LK.',
    'After breaking the outer arrow, p stays on the right while the search also tries to prove p → q. That adds p on the left and q on the right, and the branch closes because p is now on both sides.',
    'The step that works keeps two candidate conclusions, p and p → q, open at once. That is the classical ingredient.',
  ],
  'seq-peirce-g4': [
    'The same formula in an intuitionistic calculus that allows only one formula on the right of ⊢.',
    'To use (p → q) → p, the search must commit to proving p → q, and so has to give up the goal p. What remains is p ⊢ q, which cannot close.',
    'Because this calculus (Dyckhoff’s G4ip) always terminates, a failed search really proves that the formula is unprovable. In many other calculi, failure could just mean “not found yet”.',
  ],
  'seq-cm': [
    'An invalid sequent: from p → q and q, conclude p. The interest is in what the failure leaves behind.',
    'When a branch can be broken down no further and is still open, make its left atoms true and its right atoms false. LK’s rules work in both directions, so this assignment refutes the original sequent too.',
    'That is the idea behind completeness: every sequent has either a proof or a countermodel. For first-order logic the search may run forever instead of stopping.',
  ],
  'seq-dist': [
    'A machine-found proof of distributivity, using only the rules for ∧ and ∨.',
    'The ∨ on the left means one of q and r holds, but not which. The rule therefore demands a proof for each, and the tree splits in two.',
    'The order of the rules matters for size, not for success, in classical propositional logic. Splitting late keeps the tree smaller.',
  ],
  'ch-skk': [
    'S = λxyz. x z (y z) and K = λxy. x. Applying S to K and K gives the identity function I.',
    'S K K z reduces to K z (K z), and K returns its first argument, which is z. Read as logic: Frege’s two axioms and modus ponens prove A → A.',
    'S and K alone can express every λ-term. Without types that makes them Turing-complete; with simple types they are exactly the implicational axioms of intuitionistic logic.',
  ],
  'ch-two': [
    'The Church numeral 2 is the program “do it twice”: λf x. f (f x). Here it is applied to itself.',
    'Applying the numeral m to the numeral n composes n with itself m times, which gives `n^m`. So 2 applied to 2 is 2² = 4.',
    'It would be the same for 2 × 2 and 2 + 2, so this example cannot tell the operations apart. Try 2 and 3: the order matters, giving 8 or 9.',
  ],
  'ch-detour': [
    'A pair is built and then immediately taken apart again. In a proof: showing “A and B” only to use A.',
    'The projection fst undoes the pairing, so fst ⟨t, u⟩ reduces to t. The work spent on u is never used, and normalisation deletes it.',
    'A proof without detours is not always shorter. When a lemma is used many times, removing it copies its proof each time, and the size can explode.',
  ],
  'ch-omega': [
    'The term λx. x x, a function that applies its argument to itself. The type checker rejects it.',
    'x would need type A as an argument and type A → B as a function at the same time. No finite type equals a longer type that contains it.',
    'Untyped, two copies of it reduce to themselves forever. Rejecting it is how simple types guarantee termination. System F does give it a type, using polymorphism, and still terminates.',
  ],
  'fo-game': [
    'A 5-cycle with P on dots 1 and 3 and Q on dot 2. The sentence says every P has an arrow to some Q.',
    '“For all” is Abelard’s move, so he chooses the witness against the claim. Dot 1 points to 2, which is a Q, but dot 3 points to 4, which is not. He picks 3 and wins, so the sentence is false.',
    'One bad choice by a player shows nothing. Truth is about having a winning strategy, and the players here always play perfectly.',
  ],
  'fo-trans': [
    'Five elements with an arrow from each to every later one: the order < on 1 to 5. The sentence says E is transitive.',
    'All three quantifiers are “for all”, so Abelard moves three times and Eloise only answers. x < y and y < z always give x < z, so he has no counterexample.',
    'Transitivity can be said in one first-order sentence. “y can be reached from x by some path” cannot, for any relation E: that takes a stronger logic.',
  ],
  'fo-def': [
    'A formula with a free variable x is not a claim but a query: which x satisfy it?',
    'Only the hub of the star has outgoing arrows, and one of them ends at a Q, so it is the only element selected.',
    'This is how databases work: by Codd’s theorem relational algebra, the core of SQL, can ask exactly the first-order questions whose answer depends only on the data. Counting and reachability go beyond it.',
  ],
  'ef-78': [
    'Two rows of beads, 7 and 8 long, and three rounds. Can Spoiler show that they differ?',
    'Each round can at best halve the gap Spoiler is working in. Three halvings exhaust a gap of up to 6 beads, so with `2³ − 1 = 7` or more in both rows Duplicator always has a reply.',
    'A fourth round lets Spoiler win. Every fixed pair of sizes can be separated by some sentence; what no single sentence can do is separate all even sizes from all odd ones.',
  ],
  'ef-34': [
    'Three beads against four, again with three rounds. Now Spoiler wins.',
    'Spoiler plays near the middle of the longer row. Whatever Duplicator answers, one side has fewer beads left than its partner, and two more rounds expose it.',
    'Two rounds would not be enough, because both sizes are at least `2² − 1 = 3`. The number of rounds needed is the quantifier rank needed to tell the rows apart.',
  ],
  'ef-you': [
    'The same game with you in Spoiler’s seat, on rows of 6 and 9.',
    'A good plan is to split the longer row in half. Duplicator must then lose ground on one side, and you attack there. You may switch rows between rounds.',
    'You have to play well: against a poor Spoiler, Duplicator can survive three rounds even though Spoiler has a winning strategy.',
  ],
  'ns-compact': [
    'A new number c, required to be larger than 0, than 1, than 2, and so on without end.',
    'Any proof of a contradiction is finite, so it could use only finitely many of these axioms. Those few are satisfied by an ordinary large number, so no contradiction can ever be derived.',
    'Such a c has infinitely many smaller elements, yet inside the model it behaves like any other number: it has a successor, a predecessor, and is even or odd.',
  ],
  'ns-order': [
    'Where some numbers built from one infinite number a sit relative to each other.',
    'Two numbers belong to the same block if they differ by an ordinary finite amount. a and 2a differ by a, which is infinite, so they lie in different blocks, and between any two blocks there is another.',
    'The picture shows the order only. By Tennenbaum’s theorem (1959), no countable nonstandard model has a computable + or ×, so nobody can write down its addition table.',
  ],
  'kr-t': [
    'Three worlds, each seeing itself, with arrows 1 → 2 → 3 but none from 1 to 3. The formula is axiom 4: what is necessary is necessarily necessary.',
    'World 1 sees worlds 1 and 2, where p is true, so □p holds there. World 2 also sees 3, where p is false, so □p fails at 2. Hence □□p fails at 1.',
    'If □ means “I know that”, axiom 4 says you know what you know. Whether real knowers satisfy it is disputed; the picture shows only what you accept if you do.',
  ],
  'kr-s5': [
    'Three worlds that all see each other. The formula is axiom 5: whatever is possible is necessarily possible.',
    'If some world has p, every world sees that world, so ◇p is true everywhere, and therefore □◇p is too.',
    'In S5, strings of □ and ◇ collapse to the last one. That is convenient for metaphysical necessity and for idealised knowledge, but too strong for belief, which can be false.',
  ],
  'kr-dead': [
    'A chain 1 → 2 → 3 in which world 3 sees nothing.',
    '“True at every world it sees” is satisfied trivially when there are none, so □p, and even □⊥, holds at world 3. ◇p needs a witness and finds none.',
    'Read □ as “ought”: at a dead end everything is obligatory and nothing is permitted. Deontic logic adds axiom D to exclude exactly this.',
  ],
  'mc-5': [
    'The formula ◇p → □◇p, tested in all fifteen logics. Green logics have it as a theorem.',
    'It is valid exactly when the relation is Euclidean: two worlds seen from the same place see each other. Logics that contain 5, or that imply it (B with 4), pass.',
    'Combinations matter. T with 5 already gives symmetry and transitivity, which is why KT5 is the same logic as S5 and the cube has 15 points, not 32.',
  ],
  'mc-g': [
    'The Geach axiom, ◇□p → □◇p: if p might be settled, then it can never be ruled out.',
    'It corresponds to convergence: if w sees u and v, some world is seen by both. Symmetric frames have this automatically, because w itself is that world. A transitive frame that forks for good does not.',
    'So the logics with B prove it as well as those with 5. It is not a point of the cube: adding it to S4 gives S4.2, a logic between S4 and S5.',
  ],
  'md-3': [
    'Three children, all muddy: eight possible worlds, and the actual one is the corner “all three”.',
    'With one muddy child she would know at once, because she sees no mud. Silence rules that out. With two, each would know after the first silence. A second silence rules that out as well, so all three are muddy.',
    'Everyone could already see mud, so what did the father add? Common knowledge: before he spoke, A was not sure that B knew that C could see mud.',
  ],
  'md-4': [
    'Four children, two of them muddy: 16 possible worlds, the corners of a 4-dimensional cube.',
    'Each muddy child sees one muddy face. If that were the only one, its owner would have spoken in the first round. She did not, so there must be a second: me.',
    'The two clean children see two muddy faces and need the next answer. They learn that they are clean only because the muddy ones now speak up.',
  ],
  'ct-mutex': [
    'Two processes share a resource. Each is neutral (n), trying (t) or critical (c). The formula says that whenever process 1 is trying, it will eventually enter.',
    'From “both trying” the system may always choose process 2, which leaves, tries again and is chosen again. That loop is an infinite path on which process 1 never enters.',
    'The cure is to remember whose turn it is, or to assume a fair scheduler. Plain CTL has no way to say “fair”; model checkers add it as a separate constraint.',
  ],
  'ct-oven': [
    'The textbook microwave oven: seven states recording whether the door is closed, start was pressed, heat is on, and there is an error.',
    'Pressing start with the door open leads to an error state. From there the oven can move between error states without ever heating, and that path is a counterexample.',
    'The second formula, which excludes starts made in error, asks a fairer question. A failed check can mean a badly stated requirement, not a faulty design.',
  ],
  'ct-safe': [
    'The safety property of the same protocol: at no reachable moment are both processes in the critical section.',
    '“Always, on every path” reduces to checking each reachable state once. There are 8, and none is (c1, c2), so the finite check settles infinitely many infinite runs.',
    'Safety alone is cheap. A system that never lets anyone in satisfies it perfectly, which is why the liveness formula in the previous case is needed too.',
  ],
  'mv-luk': [
    'Łukasiewicz’s implication, for statements that are true to some degree between 0 and 1.',
    'If q is at least as true as p, nothing is lost and the implication is fully true. Otherwise it loses exactly the drop in truth, p − q, which gives the ramp.',
    'It is the only one of the three basic fuzzy implications that is continuous. Gödel’s jumps all along the diagonal p = q, and the product’s jumps at the corner p = q = 0.',
  ],
  'mv-lem': [
    '“p or not p” when p may be neither true nor false. Kleene’s third value means “undefined”.',
    '“Or” takes the larger value and “not” flips around ½, so at p = ½ both sides equal ½. If every atom is ½, every formula built from them is ½, so nothing is valid in K3.',
    'K3 still has valid inferences, such as modus ponens. It has rules but no theorems, which shows that a logic is more than its list of tautologies.',
  ],
  'mv-lp': [
    'Priest’s Logic of Paradox. The middle value means “both true and false”, and it counts as acceptable.',
    'Give p the value “both” and q the value “false”. Then p and ¬p are both acceptable but q is not, so a contradiction does not yield everything.',
    'The price is modus ponens for this conditional: p “both”, q “false” makes p and p → q acceptable but not q. Paraconsistent logicians usually add a second, stronger conditional.',
  ],
  'mv-tnorm': [
    'A t-norm is a fuzzy “and”: commutative, associative, increasing, with 1 as neutral element. The product is one of the three basic ones.',
    'Multiplying degrees means that partial truths erode each other: ½ and ½ give ¼. Gödel’s minimum keeps ½, and Łukasiewicz’s `max(0, p + q − 1)` gives 0.',
    'Every continuous t-norm is assembled from these three pieces (Mostert and Shields). Which to use is a modelling choice; the logic does not tell you.',
  ],
  'in-lem': [
    '“p or not p” in a model with two stages: p is not established now, but is established later.',
    'Now does not force p, as it is not yet known. It does not force ¬p either, since that would promise that p never comes. So neither half holds.',
    'This is not a third truth value, and it does not say that “p or not p” is false. Its negation is a contradiction even here, as the case ¬¬(p ∨ ¬p) shows.',
  ],
  'in-lin': [
    '“p implies q, or q implies p”. Classically true for any two statements, related or not.',
    'On a fork, one branch establishes p without q and the other q without p. Seen from the root, neither implication is safe. If the stages form a line, one of the two atoms always comes first and the formula holds.',
    'Adding this formula to intuitionistic logic gives Gödel–Dummett logic, which is also one of the three basic fuzzy logics.',
  ],
  'in-dn': [
    'The double negation of excluded middle. It says that no one can ever refute “p or not p”.',
    'Suppose p ∨ ¬p were refuted. Then p would be refuted, which is ¬p, which gives p ∨ ¬p after all: a contradiction. No classical step is needed.',
    'Glivenko’s theorem makes this general for propositional logic. With quantifiers it fails: ¬¬∀x (P(x) ∨ ¬P(x)) is not provable.',
  ],
  'cn-nand': [
    'The Sheffer stroke, NAND: false only when both inputs are true. It is one of just two connectives that suffice alone; the other is NOR.',
    'On (1, 1) it gives 0 and on (0, 0) it gives 1, so it preserves neither value and is not monotone. It is not self-dual, nor a sum modulo 2. All five traps are avoided.',
    'Sufficient does not mean convenient. Formulas using only NAND are long, and practical systems keep several connectives.',
  ],
  'cn-mono': [
    'Which functions can be built when negation is missing? Only “and” and “or” are allowed.',
    'Both are monotone: turning an input from false to true never makes the output false. Combining monotone functions gives monotone functions, so “not” is out of reach however long the formula.',
    'The class M has six members of two variables. The other two are the constants ⊥ and ⊤, which ∧ and ∨ cannot produce either.',
  ],
  'cn-aff': [
    'XOR and the constant “true”. The functions they generate are the sums modulo 2.',
    'Every such function has the form `a ⊕ bp ⊕ cq` with bits `a, b, c`, hence `2³ = 8` of them. “And” multiplies its inputs, and no sum of single terms can do that.',
    'Affine functions are exactly those a linear cipher computes. That makes them easy to break, so cryptographic S-boxes are chosen to be far from affine.',
  ],
  'q-dist': [
    'A line A inside the plane spanned by two other lines B and C.',
    '“B or C” is the whole plane, not just the two lines, so it contains A. But A has only the origin in common with B and with C, so “(A and B) or (A and C)” is zero.',
    'Physically, a superposition of two states lies in neither of them. Distributivity returns whenever the propositions commute, that is, can be measured together.',
  ],
  'q-om': [
    'A subspace A inside a larger one, B′. The law says B′ can be rebuilt from A and the part of B′ at right angles to A.',
    'Any vector of B′ splits into a component along A and one perpendicular to it. As A lies in B′, the perpendicular part stays in B′ too, so the two parts span B′ again.',
    'The condition A ≤ B′ is essential. Without it the formula fails in general, because the perpendicular part can fall outside B′.',
  ],
  'tm-bb3': [
    'Three states, two symbols, a blank tape: this machine writes six 1s and stops.',
    'The head sweeps back and forth across the block it has written, and each sweep extends the block. The halting rule fires only when a particular state meets a particular symbol.',
    'Most 1s and most steps are separate records. This machine stops after 14 steps, while the longest-running 3-state machine takes 21 steps and leaves only five 1s.',
  ],
  'tm-bb4': [
    'The four-state champion, with 107 steps and thirteen 1s.',
    'Proving the record means showing that every other 4-state machine either stops sooner or never stops. Brady eliminated almost all of them by computer and settled the last 218 by hand.',
    'The next values show the growth: 47,176,870 steps for five states, while for six even a lower bound is too large to write out. A 745-state machine (2023; far smaller ones are known by now) halts only if the axioms of set theory are inconsistent.',
  ],
  'tm-inc': [
    'A machine that adds one to a binary number, using schoolbook carrying.',
    'It runs right to the last digit, then works back: each 1 becomes 0 and the carry goes on, until a 0 or a blank becomes 1. Then it halts.',
    'For an `n`-digit number that takes about `2n` steps in the worst case (all 1s). On average the carry stops after about two digits.',
  ],
  'tm-add': [
    'Addition where a number n is written as n strokes. 3 + 2 is “111+11”.',
    'Changing the + into a 1 joins the two blocks but leaves one stroke too many, so the machine erases the last one. No arithmetic happens, only editing of symbols.',
    'Unary makes the machine simple and the input long: a million needs a million squares, against 20 in binary. Complexity theory therefore insists on binary-style input.',
  ],
  'fa-div3': [
    'A machine that decides whether a binary number is divisible by 3 while reading it once, from left to right.',
    'Reading another digit d turns the number x into 2x + d. The new remainder depends only on the old remainder and d, so three states suffice, whatever the length.',
    'The same construction works for any divisor m with at most m states. “Is it prime?” cannot be done this way, because the primes are not a regular language.',
  ],
  'fa-no11': [
    'Accepts exactly the strings of 0s and 1s in which no two 1s are adjacent.',
    'An accepted string of length n ends in 0 (any accepted string before it) or in 01 (any accepted string of length n − 2). So the counts satisfy `F_n = F_{n−1} + F_{n−2}`.',
    'A linear recurrence like this exists for every regular language, because counting accepted strings means taking powers of the automaton’s transition matrix.',
  ],
  'dg-cantor': [
    'Suppose someone claims to have listed all infinite sequences of 0s and 1s. This builds one they missed.',
    'The new sequence differs from the first row in place 1, from the second in place 2, and so on. It cannot equal any row, however the list was made.',
    'Adding the new sequence to the list does not help, since the argument then produces another. The conclusion is about every possible list, not this one.',
  ],
  'dg-halt': [
    'Rows are programs, columns are inputs, and a cell records whether that program halts on that input.',
    'If a program H could fill in the table, another could consult H and do the opposite of the diagonal. Run on its own code, it would halt exactly when it does not halt. So H cannot exist.',
    'This rules out one method for all programs. Particular programs are proved to halt every day; and with bounded memory the problem is decidable in principle.',
  ],
  'dg-godel': [
    'Rows are formulas with one free variable, columns are code numbers, and cells ask whether the formula applied to that number is provable.',
    '“Not provable” along the diagonal is itself a formula of arithmetic, so it has a row. Where that row crosses the diagonal, it asserts its own unprovability.',
    'If arithmetic is consistent this sentence is unprovable, and therefore true. It is unprovable in that system only: a stronger one proves it, and has a new Gödel sentence of its own.',
  ],
  'hf-v4': [
    'All sixteen sets that can be built from the empty set in four steps. Nothing else is used: no numbers, no objects.',
    'V₃ has four members, and a member of V₄ is any subset of V₃, hence 2⁴ = 16. Numbers are sets here too: 0 = ∅ and n + 1 = n ∪ {n}, so 3 = {0, 1, 2}.',
    'That coding of numbers is a convention (von Neumann’s). Zermelo used {…{∅}…} instead, and arithmetic does not depend on the choice, although von Neumann’s version extends more easily to infinite numbers.',
  ],
  'hf-v5': [
    'One step further: every subset of the sixteen sets of V₄, that is 2¹⁶ = 65,536 sets.',
    'A power set is exponentially larger, and here the exponent is itself the result of the previous exponential. The next level has more sets than the observable universe has atoms.',
    'The cloud is a sample, not the whole level. And all finite levels together give only the hereditarily finite sets: ℕ itself first appears at `V_{ω+1}`.',
  ],
  'ct-pair': [
    'A way to number all pairs (x, y) of whole numbers, walking along one diagonal after another.',
    'Going row by row would never leave the first row. Each diagonal, where x + y is constant, is finite, so every pair is reached after finitely many steps.',
    'It works for any fixed number of coordinates. For infinitely long sequences it fails, and that is exactly Cantor’s diagonal argument.',
  ],
  'ct-cw': [
    'A binary tree in which every positive fraction appears exactly once, already in lowest terms.',
    'Going up from a/b subtracts the smaller number from the larger, which is Euclid’s algorithm. It ends at 1/1 only when a and b have no common factor, and the way up is unique, so no fraction repeats.',
    'Read level by level it gives a list with an explicit next-term formula, unlike the zig-zag through the grid, which has to skip duplicates such as 2/4.',
  ],
  'or-spiral': [
    'The ordinals below ω³ drawn on a spiral. An ordinal is a position in a well-ordered queue, including positions that come after infinitely many others.',
    'ω comes after every finite number; ω·2 after ω, ω + 1, ω + 2 and so on. Each limit has no immediate predecessor, so the ticks crowd towards it.',
    'Order matters: 1 + ω = ω, but ω + 1 is larger. And all of these are countable, so ordinals measure order, not size.',
  ],
  'or-good': [
    'The Goodstein sequence that starts from 4: 4, 26, 41, 60, 83, … It rises for an absurdly long time.',
    'Changing the base inflates the number, but the ordinal behind it falls. In the first step it goes from `ω^ω` to `2ω² + 2ω + 2`. As ordinals cannot fall forever, the sequence must end at 0.',
    'You will never see it end here, or anywhere. That gap between “it is true” and “you can check it by running it” is the point of the example.',
  ],
  'gd-one': [
    'The formula S0 + S0 = SS0 (S means “successor of”), turned into a single whole number.',
    'The nine symbols become the exponents of the first nine primes. Factorising the number returns the exponents in order, and with them the formula.',
    'The number says nothing about the truth of the formula. 1 + 1 = 3 has a code as well; what separates them is that only one is the end of a coded proof.',
  ],
  'gd-ind': [
    'The rule x + Sy = S(x + y), which together with x + 0 = x defines addition.',
    'A proof is a list of formulas, so it can be coded as a number too. Checking whether a number codes a correct proof is pure calculation.',
    'So “this formula is provable” means “there is a number that …”, a statement of arithmetic. For Gödel’s theorem that translation, not the size of the numbers, is what counts.',
  ],
  'lr-kripke': [
    'Nine sentences that talk about each other, including “this sentence is false” (L) and “this sentence is true” (T).',
    'Values start from the plain fact and spread to the sentences about it. L, T and the loop A–B depend only on themselves, so nothing ever reaches them. M gets a value from its other disjunct.',
    'L and T fail differently. T could consistently be made true or false; L can be neither. The least fixed point treats both as “no value”, while other fixed points tell them apart.',
  ],
  'lr-rev': [
    'The same sentences under revision theory: guess all values, recompute them, repeat.',
    'If L is guessed true, what it says is wrong, so it becomes false; then it is right, so it becomes true again. Grounded sentences reach the correct value whatever the first guess.',
    'Being paradoxical here means never settling, for any first guess. Truth becomes a rule for revising rather than a fixed set of true sentences.',
  ],
  'so-fuzzy': [
    'The heap paradox answered with degrees of truth: “heap” is fully true from 600 grains, fully false below 60, and falls steadily in between.',
    'Each single step is true to degree `1 − 1/540 ≈ 0.998`, so it looks harmless. The tiny losses add up, and a long chain of almost-true steps can lead from truth to falsehood.',
    'The linear ramp is a choice, and so is the exactness: is a pile of 330 grains a heap to degree exactly 0.5? Critics say this swaps one sharp line for infinitely many.',
  ],
  'so-super': [
    'The same heap under supervaluation. A sharpening is any acceptable exact cut-off, and a claim is super-true if it holds for all of them.',
    'Every sharpening has some last heap, so “there is a last heap” is super-true. But each sharpening puts it elsewhere, so no particular number makes “this is the last heap” super-true.',
    'Classical tautologies survive, at a price: “or” and “there is” can be super-true with no super-true part or example. Critics find that as strange as the paradox.',
  ],
  'cf-match': [
    '“If I had struck the match, it would have lit”, judged from a world where the match was never struck.',
    'Look outward from @ to the nearest worlds where it is struck. These differ as little as possible from ours, so the match is still dry, and there it lights.',
    'A material conditional would be true here merely because its first part is false. So would “if I had struck it, it would have exploded”, which is why counterfactuals need worlds.',
  ],
  'cf-wet': [
    'The same conditional with an extra condition: “if I had struck it and it had been wet”.',
    'Adding a condition removes the nearest worlds from consideration and forces a longer trip outward. In the nearest worlds that remain the match is wet, and it stays unlit.',
    'The first conditional can be true while this one is false, without contradiction. That failure of monotonicity separates counterfactuals from strict implication, where strengthening is always allowed.',
  ],
  'af-nixon': [
    'Nixon was a Quaker (typically pacifists) and a Republican (typically not). Two default rules, two opposite conclusions.',
    'The arguments for “pacifist” and “not a pacifist” attack each other and nothing breaks the tie. Each can be accepted if the other is rejected, which gives two preferred extensions.',
    'The choice of semantics is a choice of attitude. A judge who must be cautious uses the grounded one and concludes nothing; a planner who has to act picks one of the two.',
  ],
  'af-reinst': [
    'Five arguments. a attacks b, b attacks c and e, c attacks d, and d and e attack each other.',
    'Nothing attacks a, so it is accepted and b falls. With b gone, c is safe again (it is “reinstated”) and defeats d. Then both attackers of e are out, so e is accepted: {a, c, e}.',
    'Reinstatement is debatable. If b was defeated only by a narrow technicality, is c really as good as before? Abstract frameworks cannot register that.',
  ],
  'af-odd': [
    'Three arguments attacking each other in a circle, like rock, paper, scissors.',
    'Accept a, and b is out, so c is in, but c attacks a. Every choice undermines itself. A cycle of even length has no such trouble, as every other argument can be accepted.',
    'It is the liar in graph form: a single argument that attacks itself is the shortest odd cycle. Stable semantics then has no answer at all, which is why weaker semantics exist.',
  ],
};
const XPL_TOPICS = {
  'square': [
    'With three exhaustive cases (all, some but not all, none), each statement is the set of cases that make it true. Contradictories are complements, contraries are disjoint sets, subcontraries together cover everything, and a subaltern is a superset. So the whole figure is the inclusion order on subsets of a 3-element set.',
    'The classical square assumes that S is not empty. Drop that and only the two diagonals (the contradictions) survive.',
  ],
  'syllogism': [
    'Write the premises as facts about regions: “every X is Y” says `X ∖ Y = ∅`, “some X is Y” says `X ∩ Y ≠ ∅`. A form is valid when every way of filling the 7 regions that satisfies the premises also satisfies the conclusion.',
    '15 of the 256 forms are valid as they stand; 9 more become valid if the terms are assumed to be non-empty.',
  ],
  'truthtable': [
    'A formula with `n` atoms is a function `f: {0,1}^n → {0,1}`, so there are `2^{2^n}` different ones. A minimal DNF covers the true corners with as few and as large sub-cubes as possible: fixing `k` atoms leaves a sub-cube with `2^{n−k}` corners.',
    'Truth-functionality is assumed: the value of the whole depends only on the values of the parts. “Because”, “believes” and “necessarily” break this, which is where modal logic starts.',
  ],
  'syntax': [
    'Formulas are defined by recursion: atoms are formulas, and if φ and ψ are formulas so are ¬φ, (φ ∧ ψ), (φ ∨ ψ) and (φ → ψ). Because each one can be built in only one way, functions and proofs can also run by recursion on the tree.',
    'This is syntax only. Two formulas with different trees, such as p → q and ¬p ∨ q, can mean exactly the same thing.',
  ],
  'circuits': [
    'A circuit is a graph without loops whose nodes are gates. Size = number of gates (cost); depth = longest path from input to output (delay). Full adder: `sum = a ⊕ b ⊕ c`, `carry = ab ∨ c(a ⊕ b)`, where `c` is the carry coming in.',
    'Gates here are ideal, each with one unit of delay. Real chips also pay for wire length, fan-out and clock timing, so the circuit with the fewest gates is often not the fastest.',
  ],
  'sat': [
    'A formula in CNF is a list of clauses that must all hold, each an “or” of literals. For random 3-SAT with `n` variables and `m` clauses the control parameter is `α = m/n`. Each clause excludes ⅛ of the assignments, so the expected number of solutions is `2^n(7/8)^m`.',
    'That average puts the threshold at α ≈ 5.19. The true value is near 4.27, because a few formulas with very many solutions inflate the mean.',
  ],
  'natded': [
    '→-introduction: from a derivation of ψ that uses assumption φ, conclude φ → ψ and discharge φ. →-elimination: from φ → ψ and φ conclude ψ. A finished proof has no undischarged assumptions left except its premises.',
    'Intuitionistic logic uses only the introduction and elimination rules plus “anything follows from ⊥”. Classical logic adds one more rule, proof by contradiction.',
  ],
  'sequent': [
    'Γ ⊢ Δ means `⋀Γ → ⋁Δ`: all of Γ together imply at least one of Δ. Each rule replaces a sequent by simpler ones that together suffice, and a branch closes when the same atom appears on both sides.',
    'The search needs no cut rule (no lemmas). Gentzen’s cut-elimination theorem says nothing provable is lost, but proofs without cut can be enormously longer.',
  ],
  'curry': [
    'Types are formulas and terms are proofs. `λx.t : A → B` is →-introduction, `t u` is →-elimination, `⟨t, u⟩ : A ∧ B` is ∧-introduction. β-reduction, `(λx.t) u → t[x := u]`, removes an introduction followed at once by its elimination.',
    'The match shown is for simple types and intuitionistic logic. Every typed term here stops reducing, so this language is not Turing-complete; general recursion would break its reading as logic.',
  ],
  'structures': [
    '`M ⊨ ∀x φ(x)` holds when φ holds for every element of the domain, `M ⊨ ∃x φ(x)` when it holds for at least one. Evaluating a sentence takes at most about `n^q` checks, for `n` elements and `q` nested quantifiers.',
    'The domains here are finite, so truth can always be computed. Over infinite structures it may not be: truth in ⟨ℕ, +, ×⟩ is undecidable.',
  ],
  'ef': [
    'Quantifier rank = the deepest nesting of quantifiers. Duplicator survives `k` rounds on A and B exactly when A and B agree on all sentences of rank up to `k`. For linear orders of sizes `m ≠ n` that means `m, n ≥ 2^k − 1`.',
    'The game limits nesting depth, not the length of a sentence or the number of its variables. Different limits need different games (pebble games, for example).',
  ],
  'nonstandard': [
    'Compactness: a set of first-order sentences has a model if every finite subset has one. Apply it to all the truths of arithmetic plus `c > 0, c > 1, c > 2, …`: each finite subset holds in ℕ if `c` is chosen large enough.',
    'This is a feature of first-order logic. Second-order induction rules such models out and describes ℕ uniquely, but second-order logic has neither compactness nor a complete proof system.',
  ],
  'kripke': [
    'A model is `(W, R, V)`: worlds, an accessibility relation, and a valuation saying where each atom is true. `w ⊨ □φ` when φ holds at every `v` with `wRv`; `w ⊨ ◇φ` when it holds at some such `v`.',
    'A formula can hold in one model by luck. Correspondence is about frames `(W, R)`: the formula must hold at every world under every valuation.',
  ],
  'modalcube': [
    'Each axiom matches a property of the relation: D serial, T reflexive, B symmetric, 4 transitive, 5 Euclidean (if w sees u and v, then u sees v). A logic proves a formula exactly when it is valid on every frame with that logic’s properties.',
    'The search covers frames with at most 3 worlds. A countermodel found is conclusive; “none found” is not a proof, because some formulas need larger ones.',
  ],
  'muddy': [
    'Child i knows φ when φ holds in every world she cannot tell apart from the actual one. A truthful public announcement of φ deletes all worlds where φ is false. After round `r` of “nobody knows”, all worlds with at most `r` muddy children are gone.',
    'The children are assumed to be perfect reasoners, honest and simultaneous, and all this must be common knowledge. One child who might be inattentive destroys the argument.',
  ],
  'temporal': [
    'A quantifies over all paths and E over some path; G means always, F eventually, X next, U until. The checker solves fixed-point equations on the states: `EF φ` is the least set `Z = φ ∪ EX Z`, `AG φ` the greatest `Z = φ ∩ AX Z`. It takes time proportional to (states + transitions) × formula length.',
    'What gets checked is the model, not the machine itself. The usual bottleneck is size: `n` components with `s` states each give `s^n` global states.',
  ],
  'manyvalued': [
    'A valuation assigns values in [0, 1]. Łukasiewicz: `p → q = min(1, 1 − p + q)`; Gödel: 1 if `p ≤ q`, otherwise `q`; product: 1 if `p ≤ q`, otherwise `q/p`. “Valid” means always designated: 1 in most systems, ½ or more in LP.',
    'A degree of truth is not a probability. The value of p ∧ q is computed from the values of p and q alone, whereas `P(A ∩ B)` also depends on how A and B are related.',
  ],
  'intuitionistic': [
    'A model is a set of stages ordered by ≤. Atoms persist upward. A stage `w` forces φ → ψ when every later stage that forces φ also forces ψ; ¬φ is φ → ⊥; φ ∨ ψ needs one of them forced at `w` itself.',
    'Classical logic is the case with a single stage. So intuitionistic logic proves less, but its proofs carry more: a proof of “φ or ψ” contains a proof of one of them.',
  ],
  'algebras': [
    'A two-place connective is a column of 4 bits, so there are `2^4 = 16`. Post’s test: a set of connectives can define every Boolean function exactly when, for each of the classes T₀, T₁, S (self-dual), M (monotone) and L (affine), some connective in the set lies outside it.',
    '“Everything” means every function of the atoms. Constants must be built as well: from {∧, ¬} you get ⊥ only as p ∧ ¬p, which already uses an atom.',
  ],
  'quantum': [
    'Propositions are subspaces: `A ∧ B = A ∩ B`, `A ∨ B = span(A ∪ B)`, `¬A = A^⊥`. The distributive law is replaced by the orthomodular law: if `A ≤ B` then `B = A ∨ (B ∧ A^⊥)`.',
    'Real 3-D space stands in for a complex Hilbert space. Also, this lattice describes yes–no measurements; whether it is a logic to reason with is disputed.',
  ],
  'turing': [
    'A machine is a finite table (state, symbol) → (write, move, next state). `S(n)` is the longest run, and `Σ(n)` the most 1s left, by an `n`-state machine that halts from a blank tape. Computing `S` would solve the halting problem, so `S` outgrows every computable function.',
    'The tape is unlimited and time is free. The machine captures what can be computed at all, not what is fast or practical.',
  ],
  'automata': [
    'A deterministic automaton is `(Q, Σ, δ, q₀, F)`: states, alphabet, transition function, start state, accepting states. Myhill–Nerode: the smallest one has as many states as there are classes of prefixes that no continuation can tell apart.',
    'Memory is fixed before the input arrives. So no finite automaton can match brackets or recognise `0^n1^n`, since both need unbounded counting.',
  ],
  'diagonal': [
    'Given a table `T(i, j)`, define `d(j) = opposite of T(j, j)`. Then `d` differs from row `i` in column `i`, so it is no row at all. Lawvere (1969) showed that Cantor, Russell, Gödel and Tarski are all instances of this one argument; Yanofsky (2003) put Turing’s halting problem into the same scheme.',
    'The table must have a row for each column index, and “opposite” must have no fixed point. Allow a third value that is its own opposite and the argument stops, which is Kripke’s way out for the liar.',
  ],
  'hierarchy': [
    '`V_0 = ∅`, `V_{α+1} = P(V_α)`, and at limit stages take the union. The sizes are 0, 1, 2, 4, 16, 65,536, then `2^{65,536}`. The rank of a set is the first stage at which all its members are available.',
    'Every set appears at some stage because of the axiom of foundation. Set theories without it allow sets that contain themselves, and those have no place in this picture.',
  ],
  'countable': [
    'Cantor’s pairing: `π(x, y) = (x + y)(x + y + 1)/2 + y`, a bijection from ℕ × ℕ to ℕ. The first term counts all pairs on earlier diagonals. In the Calkin–Wilf tree the node `a/b` has children `a/(a + b)` and `(a + b)/b`.',
    'Countable means that some list exists. Many natural orders are not lists: in order of size the fractions have no first one and no next one.',
  ],
  'ordinals': [
    'Goodstein: write `n` in hereditary base `b` (exponents in base `b` as well), replace every `b` by `b + 1`, subtract 1, repeat. Replacing `b` by ω gives an ordinal that strictly decreases at each step, and a decreasing sequence of ordinals is finite.',
    'The proof uses induction up to `ε₀ = ω^{ω^{ω^…}}`. Peano arithmetic proves induction for each ordinal below ε₀, but not up to ε₀ itself.',
  ],
  'godel': [
    'The code of a string of symbols `s₁…s_n` is `2^{c(s₁)} · 3^{c(s₂)} · … · p_n^{c(s_n)}`, with `p_n` the n-th prime and `c` the symbol’s code. “x is a proof of y” becomes a computable relation between numbers, so it can be expressed in arithmetic.',
    'Any computable, reversible coding would do. Prime powers are used because decoding is obvious, not because they are short.',
  ],
  'liar': [
    'Kripke: start with no truth values, and at each stage declare `T⌜φ⌝` true if φ was true at the stage before, false if φ was false. The stages only grow, so they reach a fixed point. Revision: `h_{n+1}(φ)` is the classical value of φ computed under the guess `h_n`.',
    'Kripke uses Strong Kleene logic with truth-value gaps. The word “ungrounded” itself cannot be expressed in that language: “this sentence is not true” said from outside brings the paradox back (the revenge problem).',
  ],
  'sorites': [
    'With degrees rising linearly from 0 at `a` grains to 1 at `b`, each conditional “if n is a heap, so is n − 1” has degree at least `1 − ε` with `ε = 1/(b − a)`. In Łukasiewicz logic every use of modus ponens can cost ε, so after `b − a` steps nothing is guaranteed.',
    'The limits `a` and `b` are assumed to be sharp, which only moves the problem: where exactly does “definitely a heap” stop? This is called higher-order vagueness.',
  ],
  'conditionals': [
    '`A □→ C` is true at @ when some world with A and C is closer to @ than every world with A and not C (or when no A-world exists). So only the nearest A-worlds matter.',
    'Closeness is given here as a distance. In Lewis’s theory it stands for overall similarity, which depends on context and which the logic itself does not supply.',
  ],
  'argumentation': [
    'A framework is a graph `(A, →)` of arguments and attacks. The function `F(S)` collects the arguments that `S` defends; the grounded extension is its least fixed point, reached by iterating from ∅. A stable extension attacks everything outside itself.',
    'Arguments are black boxes: their content, their strength and any support between them are ignored. Extensions of the theory put these back.',
  ],
};
