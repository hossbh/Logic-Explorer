// Assembles index.html from the parts in this folder:  node src/build.mjs
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const R = (f) => readFileSync(join(here, f), 'utf8');
const js = ['core.js', 'v3x.js', 'logic.js', 'explain.js', 'refs.js', 'ctl.js', 'cat.js', 's-term.js', 's-prop.js', 's-proof.js', 's-fol.js', 's-modal.js', 's-ncl.js', 's-comp.js', 's-sets.js', 's-phil.js', 'story.js', 'hist.js', 'tree.js', 'learn.js', 'boot.js']
  .filter((f) => existsSync(join(here, f)));
const head = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<!-- Logic Explorer · Copyright (c) 2026 Hossein Basereh · All rights reserved -->
<title>Logic Explorer</title>
<meta name="description" content="Interactive 3-D explorer of philosophical and mathematical logic: a family tree of logics with 2,400 years of history, Aristotle's syllogistic and the square of opposition, truth tables and the Boolean cube, Frege's and Peirce's notations, circuits, Karnaugh maps, SAT solving, natural deduction, sequent calculus, Curry–Howard, first-order models and Ehrenfeucht–Fraïssé games, nonstandard arithmetic, Kripke semantics, epistemic and temporal logic, many-valued, fuzzy, intuitionistic and quantum logic, Turing machines, the λ-calculus, diagonal arguments, the cumulative hierarchy, ordinals, Gödel numbering, the liar, vagueness, counterfactuals and argumentation.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,100..900&family=STIX+Two+Text:ital,wght@0,400;0,600;1,400&display=swap">
<style>
${R('base.css')}
${R('app.css')}
</style>
</head>
`;
const body = R('body.html');
const script = `<script src="https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.min.js"></script>
<script>
(() => {
'use strict';
${js.map((f) => `/* ===== ${f} ===== */\n` + R(f)).join('\n')}
})();
</script>
</body>
</html>
`;
const out = head + body + script;
writeFileSync(join(here, '..', 'index.html'), out);
console.log('index.html', (out.length / 1024).toFixed(0) + ' KB from', js.length, 'scripts');
