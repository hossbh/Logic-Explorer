/* =====================================================================
   The logic engine: one parser for what you type (propositional, modal,
   epistemic, temporal and first-order formulas), printers (infix, Polish,
   reverse Polish) and the semantics used across the Explorer
   ===================================================================== */
class LogicError extends Error {}
const BIN = { and: '∧', or: '∨', imp: '→', iff: '↔', xor: '⊕', nand: '↑', nor: '↓', U: 'U' };
const PREC = { iff: 1, imp: 2, or: 3, xor: 3, nor: 3, and: 4, nand: 4, U: 5 };
const WORDOPS = { not: 'not', and: 'and', or: 'or', implies: 'imp', iff: 'iff', xor: 'xor', nand: 'nand', nor: 'nor', forall: 'all', exists: 'ex' };
const TMP2 = new Set(['AG', 'AF', 'AX', 'EG', 'EF', 'EX']);

function ltok(src, o) {
  const t = []; let i = 0; const s = String(src);
  const push = (k, v, x) => t.push(Object.assign({ k, v, i }, x || {}));
  while (i < s.length) {
    const c = s[i], two = s.slice(i, i + 2), three = s.slice(i, i + 3);
    if (/\s/.test(c)) { i++; continue; }
    if (three === '<->' || three === '<=>') { push('bin', 'iff'); i += 3; continue; }
    if (two === '->' || two === '=>') { push('bin', 'imp'); i += 2; continue; }
    if (two === '/\\') { push('bin', 'and'); i += 2; continue; }
    if (two === '\\/') { push('bin', 'or'); i += 2; continue; }
    if (two === '[]') { push('un', 'box'); i += 2; continue; }
    if (two === '<>') { push('un', 'dia'); i += 2; continue; }
    if (two === '!=' || c === '≠') { push('rel', '≠'); i += c === '≠' ? 1 : 2; continue; }
    if (two === '<=' || c === '≤') { push('rel', '≤'); i += c === '≤' ? 1 : 2; continue; }
    if (c === '¬' || c === '~' || c === '!' || c === '-' || c === '−') { push('un', 'not'); i++; continue; }
    if (c === '∧' || c === '&' || c === '^' || c === '·') { push('bin', 'and'); i++; continue; }
    if (c === '∨' || c === '|' || c === '+') { push('bin', 'or'); i++; continue; }
    if (c === '→' || c === '⊃' || c === '⇒') { push('bin', 'imp'); i++; continue; }
    if (c === '↔' || c === '≡' || c === '⇔') { push('bin', 'iff'); i++; continue; }
    if (c === '⊕') { push('bin', 'xor'); i++; continue; }
    if (c === '↑') { push('bin', 'nand'); i++; continue; }
    if (c === '↓') { push('bin', 'nor'); i++; continue; }
    if (c === '□' || c === '■') { push('un', 'box'); i++; continue; }
    if (c === '◇' || c === '◊' || c === '♢') { push('un', 'dia'); i++; continue; }
    if (c === '⊤') { push('c', 1); i++; continue; }
    if (c === '⊥') { push('c', 0); i++; continue; }
    if (c === '∀') { push('q', 'all'); i++; continue; }
    if (c === '∃') { push('q', 'ex'); i++; continue; }
    if (c === '=' || c === '<') { push('rel', c); i++; continue; }
    if (c === '(' || c === ')' || c === '[' || c === ']' || c === ',' || c === '.') { push(c, c); i++; continue; }
    if (c === '0' || c === '1') { if (!/[\w]/.test(s[i + 1] || '')) { push('c', +c); i++; continue; } }
    if (/[A-Za-z_\d]/.test(c)) {
      let j = i; while (j < s.length && /[\w']/.test(s[j])) j++;
      const w = s.slice(i, j), lw = w.toLowerCase();
      if (w === 'true' || w === 'top') { push('c', 1); i = j; continue; }
      if (w === 'false' || w === 'bot') { push('c', 0); i = j; continue; }
      if (WORDOPS[lw] && lw === w) { const v = WORDOPS[lw]; push(v === 'not' ? 'un' : v === 'all' || v === 'ex' ? 'q' : 'bin', v); i = j; continue; }
      if (o.ctl && TMP2.has(w)) { push('tmp', w); i = j; continue; }
      if (o.ctl && (w === 'A' || w === 'E') && s[j] === '[') { push('path', w); i = j; continue; }
      if (o.ltl && (w === 'G' || w === 'F' || w === 'X')) { push('tmp', w); i = j; continue; }
      if ((o.ltl || o.ctl) && w === 'U') { push('bin', 'U'); i = j; continue; }
      if (o.modal && /^K_?([a-z\d])$/.test(w)) { push('un', 'box', { ag: /^K_?([a-z\d])$/.exec(w)[1] }); i = j; continue; }
      if (o.modal && /^M_?([a-z\d])$/.test(w)) { push('un', 'dia', { ag: /^M_?([a-z\d])$/.exec(w)[1] }); i = j; continue; }
      push('id', w); i = j; continue;
    }
    throw new LogicError(`Unexpected “${c}” at position ${i + 1}`);
  }
  return t;
}
/* opts: { modal, ltl, ctl, fo } */
function parseF(src, opts = {}) {
  const T = ltok(src, opts); let k = 0;
  if (!T.length) throw new LogicError('Type a formula');
  const peek = () => T[k], eat = (kind, v) => { const t = T[k]; if (!t || t.k !== kind || (v !== undefined && t.v !== v)) throw new LogicError(t ? `Expected ${v || kind} near position ${t.i + 1}` : `Formula ends too early: expected ${v || kind}`); k++; return t; };
  const level = (p) => {
    let a = unary();
    for (;;) {
      const t = peek(); if (!t || t.k !== 'bin' || PREC[t.v] < p) break;
      const op = t.v; k++;
      const right = op === 'imp' || op === 'iff' ? level(PREC[op]) : level(PREC[op] + 1);
      a = { t: op, a, b: right };
    }
    return a;
  };
  const term = () => { const t = eat('id'); if (peek() && peek().k === '(') { k++; const args = [term()]; while (peek() && peek().k === ',') { k++; args.push(term()); } eat(')'); return { t: 'fn', n: t.v, args }; } return { t: 'var', n: t.v }; };
  const unary = () => {
    const t = peek(); if (!t) throw new LogicError('Formula ends too early');
    if (t.k === 'un') { k++; const a = unary(); return t.v === 'not' ? { t: 'not', a } : { t: t.v, a, ag: t.ag }; }
    if (t.k === 'tmp') { k++; const a = unary(); return { t: 'T' + t.v, a }; }
    if (t.k === 'path') { k++; eat('['); const a = level(1); eat(']'); if (a.t !== 'U') throw new LogicError(`${t.v}[…] needs an until formula: ${t.v}[φ U ψ]`); return { t: t.v + 'U', a: a.a, b: a.b }; }
    if (t.k === 'q') {
      k++; const v = eat('id').v; if (!opts.fo) throw new LogicError('Quantifiers belong to first-order logic: open a first-order topic');
      if (peek() && peek().k === '.') { k++; return { t: t.v, v, a: level(1) }; }
      return { t: t.v, v, a: unary() };
    }
    if (t.k === '(' || t.k === '[') { k++; const a = level(1); eat(t.k === '(' ? ')' : ']'); return a; }
    if (t.k === 'c') { k++; return { t: 'c', v: t.v }; }
    if (t.k === 'id') {
      if (opts.fo) {
        const nx = T[k + 1];
        if (/^[A-Z]/.test(t.v) && (!nx || nx.k !== 'rel')) { k++; if (peek() && peek().k === '(') { k++; const args = [term()]; while (peek() && peek().k === ',') { k++; args.push(term()); } eat(')'); return { t: 'pred', n: t.v, args }; } return { t: 'pred', n: t.v, args: [] }; }
        const a = term(), r = peek(); if (!r || r.k !== 'rel') throw new LogicError(`“${t.v}” is a term: compare it, e.g. ${t.v} = y, or use a predicate such as P(${t.v})`);
        k++; const b = term(); return r.v === '≠' ? { t: 'not', a: { t: 'rel', r: '=', a, b } } : { t: 'rel', r: r.v, a, b };
      }
      k++; return { t: 'v', n: t.v };
    }
    throw new LogicError(`Unexpected “${t.v}” near position ${t.i + 1}`);
  };
  const f = level(1);
  if (k < T.length) throw new LogicError(`Unexpected “${T[k].v}” near position ${T[k].i + 1}`);
  return f;
}
function tryParse(src, opts) { try { return { f: parseF(src, opts), err: null }; } catch (e) { return { f: null, err: e.message }; } }

/* ---------- printing ---------- */
function prec(f) { return f.t in PREC ? PREC[f.t] : 9; }
function showTerm(x) { return x.t === 'fn' ? `${x.n}(${x.args.map(showTerm).join(', ')})` : x.n; }
function showF(f, o = {}) {
  const S = (g, p) => { const s = showF(g, o); return prec(g) < p ? '(' + s + ')' : s; };
  switch (f.t) {
    case 'v': return f.n;
    case 'c': return f.v ? '⊤' : '⊥';
    case 'not': return f.a.t === 'rel' && f.a.r === '=' ? `${showTerm(f.a.a)} ≠ ${showTerm(f.a.b)}` : '¬' + S(f.a, 9);
    case 'box': return (f.ag ? `K${o.html ? `<sub>${f.ag}</sub>` : f.ag}` : '□') + (f.ag ? ' ' : '') + S(f.a, 9);
    case 'dia': return (f.ag ? `M${f.ag} ` : '◇') + S(f.a, 9);
    case 'all': return `∀${f.v} ` + S(f.a, 9);
    case 'ex': return `∃${f.v} ` + S(f.a, 9);
    case 'pred': return f.args.length ? `${f.n}(${f.args.map(showTerm).join(', ')})` : f.n;
    case 'rel': return `${showTerm(f.a)} ${f.r} ${showTerm(f.b)}`;
    case 'AU': case 'EU': return `${f.t[0]}[${showF(f.a, o)} U ${showF(f.b, o)}]`;
    default:
      if (f.t[0] === 'T') return f.t.slice(1) + ' ' + S(f.a, 9);
      { const p = PREC[f.t], l = S(f.a, p + (f.t === 'imp' || f.t === 'iff' ? 1 : 0)), r = S(f.b, f.t === 'imp' || f.t === 'iff' ? p : p + 1); return `${l} ${BIN[f.t]} ${r}`; }
  }
}
const POL = { not: 'N', and: 'K', or: 'A', imp: 'C', iff: 'E', xor: 'J', nand: 'D', nor: 'X', box: 'L', dia: 'M' };
function polishF(f) { if (f.t === 'v') return f.n; if (f.t === 'c') return f.v ? '1' : '0'; if (f.a && f.b) return POL[f.t] + polishF(f.a) + polishF(f.b); return (POL[f.t] || '?') + polishF(f.a); }
function rpnF(f) { if (f.t === 'v') return f.n; if (f.t === 'c') return f.v ? '⊤' : '⊥'; if (f.a && f.b) return rpnF(f.a) + ' ' + rpnF(f.b) + ' ' + BIN[f.t]; return rpnF(f.a) + ' ' + (f.t === 'not' ? '¬' : f.t === 'box' ? '□' : '◇'); }
const kidsF = (f) => (f.t === 'v' || f.t === 'c' || f.t === 'pred' || f.t === 'rel' ? [] : f.b ? [f.a, f.b] : [f.a]);
const opSym = (f) => (f.t === 'v' ? f.n : f.t === 'c' ? (f.v ? '⊤' : '⊥') : f.t === 'not' ? '¬' : f.t === 'box' ? (f.ag ? 'K' + f.ag : '□') : f.t === 'dia' ? '◇' : f.t === 'all' ? '∀' + f.v : f.t === 'ex' ? '∃' + f.v : f.t === 'pred' || f.t === 'rel' ? showF(f) : f.t === 'AU' || f.t === 'EU' ? f.t[0] + 'U' : f.t[0] === 'T' ? f.t.slice(1) : BIN[f.t]);
function atomsF(f, out = new Set()) { if (f.t === 'v') out.add(f.n); for (const g of kidsF(f)) atomsF(g, out); return out; }
const atomList = (f) => Array.from(atomsF(f)).sort((a, b) => (a.length - b.length) || (a < b ? -1 : 1));
function sizeF(f) { return 1 + kidsF(f).reduce((s, g) => s + sizeF(g), 0); }
function depthF(f) { const k = kidsF(f); return k.length ? 1 + Math.max(...k.map(depthF)) : 0; }
function modalDepth(f) { const k = kidsF(f).map(modalDepth), m = k.length ? Math.max(...k) : 0; return m + (f.t === 'box' || f.t === 'dia' ? 1 : 0); }
/* subformulas in evaluation order (children first), without duplicates */
function subsF(f, out = [], seen = new Set()) { for (const g of kidsF(f)) subsF(g, out, seen); const s = showF(f); if (!seen.has(s)) { seen.add(s); out.push(f); } return out; }
const eqF = (a, b) => showF(a) === showF(b);
const NOT = (a) => ({ t: 'not', a }), AND = (a, b) => ({ t: 'and', a, b }), OR = (a, b) => ({ t: 'or', a, b }), IMP = (a, b) => ({ t: 'imp', a, b }), V = (n) => ({ t: 'v', n });

/* ---------- classical truth ---------- */
function evalB(f, v) {
  switch (f.t) {
    case 'v': return !!v[f.n];
    case 'c': return !!f.v;
    case 'not': return !evalB(f.a, v);
    case 'and': return evalB(f.a, v) && evalB(f.b, v);
    case 'or': return evalB(f.a, v) || evalB(f.b, v);
    case 'imp': return !evalB(f.a, v) || evalB(f.b, v);
    case 'iff': return evalB(f.a, v) === evalB(f.b, v);
    case 'xor': return evalB(f.a, v) !== evalB(f.b, v);
    case 'nand': return !(evalB(f.a, v) && evalB(f.b, v));
    case 'nor': return !(evalB(f.a, v) || evalB(f.b, v));
    default: throw new LogicError(`“${opSym(f)}” has no classical truth table: use the modal or first-order topics`);
  }
}
/* truth table as a bitmask over the 2ⁿ valuations (row r: atom i is true iff bit (n−1−i) of r is set) */
function ttable(f, at) { const n = at.length, rows = []; for (let r = 0; r < 1 << n; r++) { const v = {}; at.forEach((a, i) => (v[a] = !!((r >> (n - 1 - i)) & 1))); rows.push(evalB(f, v)); } return rows; }
function classify(f) { const at = atomList(f), tt = ttable(f, at), m = tt.filter(Boolean).length; return { at, tt, models: m, taut: m === tt.length, sat: m > 0 }; }

/* ---------- Kripke semantics on bitmasks (worlds 0..n−1, n ≤ 30) ----------
   M = { n, R: [succ bitmask per world] or { agent: [...] }, val: { p: bitmask } } */
function evalK(f, M) {
  const all = (1 << M.n) - 1, R = (ag) => (Array.isArray(M.R) ? M.R : M.R[ag || Object.keys(M.R)[0]]);
  const go = (g) => {
    switch (g.t) {
      case 'v': return (M.val[g.n] || 0) & all;
      case 'c': return g.v ? all : 0;
      case 'not': return all & ~go(g.a);
      case 'and': return go(g.a) & go(g.b);
      case 'or': return go(g.a) | go(g.b);
      case 'imp': return (all & ~go(g.a)) | go(g.b);
      case 'iff': { const a = go(g.a), b = go(g.b); return all & ~(a ^ b); }
      case 'xor': return go(g.a) ^ go(g.b);
      case 'nand': return all & ~(go(g.a) & go(g.b));
      case 'nor': return all & ~(go(g.a) | go(g.b));
      case 'box': { const S = go(g.a), Rr = R(g.ag); let o = 0; for (let w = 0; w < M.n; w++) if ((Rr[w] & ~S) === 0) o |= 1 << w; return o; }
      case 'dia': { const S = go(g.a), Rr = R(g.ag); let o = 0; for (let w = 0; w < M.n; w++) if (Rr[w] & S) o |= 1 << w; return o; }
      default: throw new LogicError(`“${opSym(g)}” is not a modal operator`);
    }
  };
  return go(f);
}
/* intuitionistic forcing on a finite preorder: up[w] = bitmask of worlds ≥ w (including w); valuations must be upward closed */
function evalI(f, M) {
  const all = (1 << M.n) - 1, up = M.up;
  const go = (g) => {
    switch (g.t) {
      case 'v': return (M.val[g.n] || 0) & all;
      case 'c': return g.v ? all : 0;
      case 'and': return go(g.a) & go(g.b);
      case 'or': return go(g.a) | go(g.b);
      case 'imp': case 'not': case 'iff': {
        if (g.t === 'iff') return go({ t: 'and', a: { t: 'imp', a: g.a, b: g.b }, b: { t: 'imp', a: g.b, b: g.a } });
        const A = go(g.a), B = g.t === 'not' ? 0 : go(g.b); let o = 0;
        for (let w = 0; w < M.n; w++) if ((up[w] & A & ~B) === 0) o |= 1 << w; return o;
      }
      default: throw new LogicError(`“${opSym(g)}” is not part of intuitionistic propositional logic here (use ¬ ∧ ∨ → ↔)`);
    }
  };
  return go(f);
}
const bits = (m, n) => range(n).filter((i) => (m >> i) & 1);
const popcount = (m) => { let c = 0; while (m) { c += m & 1; m >>>= 1; } return c; };

/* ---------- many-valued semantics: values in [0, 1] ---------- */
const MVL = {
  bool: { name: 'Classical (2 values)', vals: [0, 1], des: [1], not: (a) => 1 - a, and: Math.min, or: Math.max, imp: (a, b) => (a <= b ? 1 : 0) },
  k3: { name: 'Strong Kleene K3', vals: [0, 0.5, 1], des: [1], not: (a) => 1 - a, and: Math.min, or: Math.max, imp: (a, b) => Math.max(1 - a, b) },
  l3: { name: 'Łukasiewicz Ł3', vals: [0, 0.5, 1], des: [1], not: (a) => 1 - a, and: Math.min, or: Math.max, imp: (a, b) => Math.min(1, 1 - a + b) },
  lp: { name: 'Priest’s LP', vals: [0, 0.5, 1], des: [0.5, 1], not: (a) => 1 - a, and: Math.min, or: Math.max, imp: (a, b) => Math.max(1 - a, b) },
  g3: { name: 'Gödel G3', vals: [0, 0.5, 1], des: [1], not: (a) => (a === 0 ? 1 : 0), and: Math.min, or: Math.max, imp: (a, b) => (a <= b ? 1 : b) },
  luk: { name: 'Łukasiewicz [0, 1]', cont: true, des: [1], not: (a) => 1 - a, and: (a, b) => Math.max(0, a + b - 1), or: (a, b) => Math.min(1, a + b), imp: (a, b) => Math.min(1, 1 - a + b), wand: Math.min, wor: Math.max },
  god: { name: 'Gödel [0, 1]', cont: true, des: [1], not: (a) => (a === 0 ? 1 : 0), and: Math.min, or: Math.max, imp: (a, b) => (a <= b ? 1 : b) },
  prod: { name: 'Product [0, 1]', cont: true, des: [1], not: (a) => (a === 0 ? 1 : 0), and: (a, b) => a * b, or: (a, b) => a + b - a * b, imp: (a, b) => (a <= b ? 1 : b / a) },
};
function evalMV(f, v, L) {
  const go = (g) => {
    switch (g.t) {
      case 'v': return v[g.n] ?? 0;
      case 'c': return g.v ? 1 : 0;
      case 'not': return L.not(go(g.a));
      case 'and': return L.and(go(g.a), go(g.b));
      case 'or': return L.or(go(g.a), go(g.b));
      case 'imp': return L.imp(go(g.a), go(g.b));
      case 'iff': { const a = go(g.a), b = go(g.b); return L.and(L.imp(a, b), L.imp(b, a)); }
      case 'xor': { const a = go(g.a), b = go(g.b); return L.not(L.and(L.imp(a, b), L.imp(b, a))); }
      case 'nand': return L.not(L.and(go(g.a), go(g.b)));
      case 'nor': return L.not(L.or(go(g.a), go(g.b)));
      default: throw new LogicError(`“${opSym(g)}” has no many-valued table here`);
    }
  };
  return go(f);
}
/* Belnap–Dunn FOUR as pairs [told true, told false] */
const FOUR = { T: [1, 0], F: [0, 1], B: [1, 1], N: [0, 0] };
function eval4(f, v) {
  const go = (g) => {
    switch (g.t) {
      case 'v': return v[g.n] || FOUR.N;
      case 'c': return g.v ? FOUR.T : FOUR.F;
      case 'not': { const a = go(g.a); return [a[1], a[0]]; }
      case 'and': { const a = go(g.a), b = go(g.b); return [a[0] & b[0], a[1] | b[1]]; }
      case 'or': { const a = go(g.a), b = go(g.b); return [a[0] | b[0], a[1] & b[1]]; }
      case 'imp': { const a = go(g.a), b = go(g.b); return [a[1] | b[0], a[0] & b[1]]; }
      case 'iff': return go({ t: 'and', a: { t: 'imp', a: g.a, b: g.b }, b: { t: 'imp', a: g.b, b: g.a } });
      default: throw new LogicError(`“${opSym(g)}” is not in FDE`);
    }
  };
  return go(f);
}
const name4 = (x) => (x[0] && x[1] ? 'B' : x[0] ? 'T' : x[1] ? 'F' : 'N');

/* ---------- first-order structures ----------
   S = { n, names: [...], pred: { P: Set of 'i' or 'i,j' keys }, consts: { a: i } } */
function evalFO(f, S, env = {}) {
  const term = (x, e) => {
    if (x.t === 'var') { if (x.n in e) return e[x.n]; if (S.consts && x.n in S.consts) return S.consts[x.n]; throw new LogicError(`“${x.n}” is free: bind it with ∀${x.n} or ∃${x.n}`); }
    throw new LogicError('Function symbols are not used in these structures');
  };
  const go = (g, e) => {
    switch (g.t) {
      case 'c': return !!g.v;
      case 'pred': {
        const tab = S.pred[g.n]; if (!tab) throw new LogicError(`The structure has no relation “${g.n}”. It has: ${Object.keys(S.pred).join(', ')}`);
        if (tab.arity !== undefined && tab.arity !== g.args.length) throw new LogicError(`${g.n} takes ${tab.arity} argument${tab.arity === 1 ? '' : 's'}`);
        return tab.has(g.args.map((x) => term(x, e)).join(','));
      }
      case 'rel': { const a = term(g.a, e), b = term(g.b, e); return g.r === '=' ? a === b : g.r === '<' ? (S.lt ? S.lt(a, b) : a < b) : g.r === '≤' ? (S.lt ? a === b || S.lt(a, b) : a <= b) : false; }
      case 'not': return !go(g.a, e);
      case 'and': return go(g.a, e) && go(g.b, e);
      case 'or': return go(g.a, e) || go(g.b, e);
      case 'imp': return !go(g.a, e) || go(g.b, e);
      case 'iff': return go(g.a, e) === go(g.b, e);
      case 'xor': return go(g.a, e) !== go(g.b, e);
      case 'all': for (let d = 0; d < S.n; d++) if (!go(g.a, Object.assign({}, e, { [g.v]: d }))) return false; return true;
      case 'ex': for (let d = 0; d < S.n; d++) if (go(g.a, Object.assign({}, e, { [g.v]: d }))) return true; return false;
      case 'v': throw new LogicError(`“${g.n}”: write predicates with capitals, e.g. P(x), R(x, y)`);
      default: throw new LogicError(`“${opSym(g)}” is not first-order`);
    }
  };
  return go(f, env);
}
function freeVars(f, bound = new Set(), out = new Set()) {
  const tv = (x) => { if (x.t === 'var' && !bound.has(x.n)) out.add(x.n); if (x.args) x.args.forEach(tv); };
  if (f.t === 'pred') f.args.forEach(tv); else if (f.t === 'rel') { tv(f.a); tv(f.b); }
  else if (f.t === 'all' || f.t === 'ex') { const b = new Set(bound); b.add(f.v); freeVars(f.a, b, out); }
  else for (const g of kidsF(f)) freeVars(g, bound, out);
  return out;
}
function qRank(f) { const k = kidsF(f).map(qRank), m = k.length ? Math.max(...k) : 0; return m + (f.t === 'all' || f.t === 'ex' ? 1 : 0); }

/* ---------- CTL model checking on bitmasks: K = { n, succ: [bitmask], val: { p: bitmask } } ---------- */
function evalCTL(f, K) {
  const all = (1 << K.n) - 1, pre = (S) => { let o = 0; for (let w = 0; w < K.n; w++) if (K.succ[w] & S) o |= 1 << w; return o; }, apre = (S) => { let o = 0; for (let w = 0; w < K.n; w++) if (K.succ[w] && (K.succ[w] & ~S) === 0) o |= 1 << w; return o; };
  const go = (g) => {
    switch (g.t) {
      case 'v': return (K.val[g.n] || 0) & all;
      case 'c': return g.v ? all : 0;
      case 'not': return all & ~go(g.a);
      case 'and': return go(g.a) & go(g.b);
      case 'or': return go(g.a) | go(g.b);
      case 'imp': return (all & ~go(g.a)) | go(g.b);
      case 'iff': { const a = go(g.a), b = go(g.b); return all & ~(a ^ b); }
      case 'TEX': return pre(go(g.a));
      case 'TAX': return apre(go(g.a));
      case 'EU': { const A = go(g.a), B = go(g.b); let Z = B; for (;;) { const N = B | (A & pre(Z)); if (N === Z) return Z; Z = N; } }
      case 'AU': { const A = go(g.a), B = go(g.b); let Z = B; for (;;) { const N = B | (A & apre(Z)); if (N === Z) return Z; Z = N; } }
      case 'TEF': return go({ t: 'EU', a: { t: 'c', v: 1 }, b: g.a });
      case 'TAF': return go({ t: 'AU', a: { t: 'c', v: 1 }, b: g.a });
      case 'TEG': { const A = go(g.a); let Z = A; for (;;) { const N = A & pre(Z); if (N === Z) return Z; Z = N; } }
      case 'TAG': return all & ~go({ t: 'TEF', a: { t: 'not', a: g.a } });
      default: throw new LogicError(`“${opSym(g)}” is not a CTL operator (use AX EX AF EF AG EG A[φ U ψ] E[φ U ψ])`);
    }
  };
  return go(f);
}

/* ---------- classical sequent calculus (G3, invertible rules): proof or countermodel ---------- */
function seqKey(G, D) { return G.map((f) => showF(f)).join(', ') + ' ⊢ ' + D.map((f) => showF(f)).join(', '); }
function proveLK(G0, D0, cap = 600) {
  let count = 0;
  const atomic = (f) => f.t === 'v' || f.t === 'c';
  const go = (G, D) => {
    const node = { G, D, kids: [], rule: '', ok: false };
    if (++count > cap) { node.rule = 'search stopped'; node.cut = true; return node; }
    const gs = new Set(G.filter((f) => f.t === 'v').map((f) => f.n));
    if (D.some((f) => f.t === 'v' && gs.has(f.n))) { node.rule = 'Ax'; node.ok = true; return node; }
    if (G.some((f) => f.t === 'c' && !f.v)) { node.rule = 'L⊥'; node.ok = true; return node; }
    if (D.some((f) => f.t === 'c' && f.v)) { node.rule = 'R⊤'; node.ok = true; return node; }
    const i = G.findIndex((f) => !atomic(f)), j = i < 0 ? D.findIndex((f) => !atomic(f)) : -1;
    if (i < 0 && j < 0) { node.rule = '✗'; node.cm = { t: Array.from(gs), f: D.filter((f) => f.t === 'v').map((f) => f.n) }; return node; }
    const rest = (arr, k) => arr.filter((_, q) => q !== k);
    if (i >= 0) {
      const f = G[i], g = rest(G, i);
      const L = { not: () => ['L¬', [[g, [f.a, ...D]]]], and: () => ['L∧', [[[f.a, f.b, ...g], D]]], or: () => ['L∨', [[[f.a, ...g], D], [[f.b, ...g], D]]], imp: () => ['L→', [[g, [f.a, ...D]], [[f.b, ...g], D]]],
        iff: () => ['L↔', [[[f.a, f.b, ...g], D], [g, [f.a, f.b, ...D]]]], xor: () => ['L⊕', [[[f.a, ...g], [f.b, ...D]], [[f.b, ...g], [f.a, ...D]]]], nand: () => ['L↑', [[g, [f.a, ...D]], [g, [f.b, ...D]]]], nor: () => ['L↓', [[g, [f.a, f.b, ...D]]]] }[f.t];
      if (!L) throw new LogicError(`“${opSym(f)}” is not propositional`);
      const [r, ps] = L(); node.rule = r; node.main = f; node.side = 'L';
      node.kids = ps.map(([a, b]) => go(a, b)); node.ok = node.kids.every((x) => x.ok); return node;
    }
    const f = D[j], d = rest(D, j);
    const R = { not: () => ['R¬', [[[f.a, ...G], d]]], and: () => ['R∧', [[G, [f.a, ...d]], [G, [f.b, ...d]]]], or: () => ['R∨', [[G, [f.a, f.b, ...d]]]], imp: () => ['R→', [[[f.a, ...G], [f.b, ...d]]]],
      iff: () => ['R↔', [[[f.a, ...G], [f.b, ...d]], [[f.b, ...G], [f.a, ...d]]]], xor: () => ['R⊕', [[G, [f.a, f.b, ...d]], [[f.a, f.b, ...G], d]]], nand: () => ['R↑', [[[f.a, f.b, ...G], d]]], nor: () => ['R↓', [[[f.a, ...G], d], [[f.b, ...G], d]]] }[f.t];
    if (!R) throw new LogicError(`“${opSym(f)}” is not propositional`);
    const [r, ps] = R(); node.rule = r; node.main = f; node.side = 'R';
    node.kids = ps.map(([a, b]) => go(a, b)); node.ok = node.kids.every((x) => x.ok); return node;
  };
  const t = go(G0, D0); t.count = count; return t;
}
/* intuitionistic: Dyckhoff’s contraction-free calculus G4ip (terminating); single conclusion */
function proveG4(G0, C0, cap = 4000) {
  let count = 0; const BOT = { t: 'c', v: 0 };
  const norm1 = (f) => { if (f.t === 'not') return { t: 'imp', a: norm1(f.a), b: BOT }; if (f.t === 'iff') return { t: 'and', a: { t: 'imp', a: norm1(f.a), b: norm1(f.b) }, b: { t: 'imp', a: norm1(f.b), b: norm1(f.a) } }; if (f.t === 'c' && f.v) return { t: 'imp', a: BOT, b: BOT }; if (f.a && f.b) { if (!['and', 'or', 'imp'].includes(f.t)) throw new LogicError(`“${opSym(f)}” is not used in intuitionistic logic here`); return { t: f.t, a: norm1(f.a), b: norm1(f.b) }; } if (f.t === 'v' || f.t === 'c') return f; throw new LogicError(`“${opSym(f)}” is not propositional`); };
  const isA = (f) => f.t === 'v', isBot = (f) => f.t === 'c' && !f.v;
  const memo = new Map();
  const go = (G, C, depth) => {
    if (++count > cap || depth > 60) return { G, C, rule: 'search stopped', kids: [], ok: false, cut: true };
    const key = G.map((f) => showF(f)).sort().join(';') + '⊢' + showF(C);
    if (memo.has(key)) { const m = memo.get(key); if (!m.ok) return m; }
    const node = (rule, kids, ok) => { const n = { G, C, rule, kids, ok }; memo.set(key, n); return n; };
    if (G.some(isBot)) return node('L⊥', [], true);
    if (isA(C) && G.some((f) => isA(f) && f.n === C.n)) return node('Ax', [], true);
    const rm = (k) => G.filter((_, q) => q !== k);
    /* invertible left rules */
    for (let k = 0; k < G.length; k++) {
      const f = G[k];
      if (f.t === 'and') { const s = go([f.a, f.b, ...rm(k)], C, depth + 1); return node('L∧', [s], s.ok); }
      if (f.t === 'or') { const a = go([f.a, ...rm(k)], C, depth + 1), b = a.ok ? go([f.b, ...rm(k)], C, depth + 1) : null; return node('L∨', b ? [a, b] : [a], a.ok && b && b.ok); }
      if (f.t === 'imp' && isBot(f.a)) { const s = go(rm(k), C, depth + 1); return node('L⊥→', [s], s.ok); }
      if (f.t === 'imp' && isA(f.a) && G.some((h) => isA(h) && h.n === f.a.n)) { const s = go([f.b, ...rm(k)], C, depth + 1); return node('L0→', [s], s.ok); }
      if (f.t === 'imp' && f.a.t === 'and') { const s = go([{ t: 'imp', a: f.a.a, b: { t: 'imp', a: f.a.b, b: f.b } }, ...rm(k)], C, depth + 1); return node('L∧→', [s], s.ok); }
      if (f.t === 'imp' && f.a.t === 'or') { const s = go([{ t: 'imp', a: f.a.a, b: f.b }, { t: 'imp', a: f.a.b, b: f.b }, ...rm(k)], C, depth + 1); return node('L∨→', [s], s.ok); }
    }
    if (C.t === 'imp') { const s = go([C.a, ...G], C.b, depth + 1); return node('R→', [s], s.ok); }
    if (C.t === 'and') { const a = go(G, C.a, depth + 1), b = a.ok ? go(G, C.b, depth + 1) : null; return node('R∧', b ? [a, b] : [a], a.ok && b && b.ok); }
    /* non-invertible: try each option */
    const tries = [];
    if (C.t === 'or') { for (const [r, x] of [['R∨₁', C.a], ['R∨₂', C.b]]) { const s = go(G, x, depth + 1); if (s.ok) return node(r, [s], true); tries.push(s); } }
    for (let k = 0; k < G.length; k++) {
      const f = G[k]; if (!(f.t === 'imp' && f.a.t === 'imp')) continue;
      const a = go([{ t: 'imp', a: f.a.b, b: f.b }, ...rm(k)], f.a, depth + 1);
      if (a.ok) { const b = go([f.b, ...rm(k)], C, depth + 1); if (b.ok) return node('L→→', [a, b], true); tries.push(b); } else tries.push(a);
    }
    return node('✗', tries.slice(0, 2), false);
  };
  const G = G0.map(norm1), C = norm1(C0), t = go(G, C, 0); t.count = count; return t;
}
function treeSize(t) { return 1 + (t.kids || []).reduce((s, k) => s + treeSize(k), 0); }
function treeDepth(t) { return 1 + Math.max(0, ...(t.kids || []).map(treeDepth)); }
