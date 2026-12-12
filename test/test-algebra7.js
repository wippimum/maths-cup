/* test-algebra7.js — Year 7 Topic 2, algebra (algebra7.js) and its exam.

   What has to hold:
     · every answer is TRUE, checked here by putting random numbers in for the letters:
       a simplified expression must have the value of the one it came from, and a
       substitution must give the number the formula gives
     · every step offers at least three options, exactly one is accepted, and no wrong
       option is secretly equal to the right one (8h + 18 against 18 + 8h)
     · an exam is 20 + 2, one step each, and the lessons climb in order

   Run: node test/test-algebra7.js */
const W = {};
for (const f of ['numbers', 'format', 'fraction', 'mathfmt', 'unaided', 'parser', 'explanations', 'figures', 'steps', 'topics',
  'topics2', 'topics3', 'topics4', 'topics5', 'primes', 'coords', 'numeracy1', 'algebra1', 'curriculum1', 'curriculum2', 'year7', 'fracexam7', 'algebra7', 'sequences7', 'equations7', 'number7', 'estimation7', 'computing7', 'geometry7',
  'harder', 'harder2', 'bidmas', 'solving', 'problems']) Object.assign(W, require('../src/' + f + '.js'));
const REPS = Number(process.env.REPS || 200);
let checks = 0, fails = 0; const seen = new Set();
const ok = (c, m) => { checks++; if (!c) { fails++; if (!seen.has(m) && seen.size < 30) { seen.add(m); console.log('  ✗ ' + m); } } };

// the value of an algebra expression with numbers put in for its letters; NaN if it is not one
function ev(s, env) {
  let t = String(s).replace(/^[A-Za-z] = /, '').replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/½/g, '(1/2)').replace(/²/g, '**2').replace(/³/g, '**3');
  if (/[^0-9a-z+\-*/(). ]/.test(t)) return NaN;
  t = t.replace(/([0-9a-z)])\s*(?=[a-z(])/g, '$1*').replace(/[a-z]/g, (l) => (l in env ? `(${env[l]})` : 'NaN'));
  try { return Function(`"use strict"; return (${t});`)(); } catch (e) { return NaN; }
}
const ENVS = [0, 1, 2].map((i) => Object.fromEntries('abcdefghijklmnopqrstuvwxyz'.split('').map((l, j) => [l, 2 + j * 0.37 + i * 1.13])));
const sameExpr = (a, b) => ENVS.every((e) => Math.abs(ev(a, e) - ev(b, e)) < 1e-9);
const near = (a, b) => Math.abs(a - b) < 1e-9;

// every step: options sound, one right, none equivalent to the right one
function steps(p, name) {
  ok(p && p.steps && p.steps.length >= 1 && p.answer != null, `${name}: not a question`);
  p.steps.forEach((st, i) => {
    ok((st.hint || '').length > 3 && (st.why || '').length > 20, `${name}/${st.key}: no hint or why`);
    ok(!!st.isAnswer === (i === p.steps.length - 1), `${name}/${st.key}: isAnswer on the wrong step`);
    if (!st.pool || st.multi) return;
    ok(st.pool.length >= 3, `${name}/${st.key}: only ${st.pool.length} options`);
    ok(new Set(st.pool.map(String)).size === st.pool.length, `${name}/${st.key}: repeated option [${st.pool.join(' | ')}]`);
    const right = st.pool.filter((v) => st.check(v).correct);
    ok(right.length === 1, `${name}/${st.key}: ${right.length} right options in [${st.pool.join(' | ')}]`);
    if (right.length === 1 && Number.isFinite(ev(right[0], ENVS[0]))) for (const w of st.pool) if (w !== right[0]) ok(!sameExpr(w, right[0]), `${name}/${st.key}: wrong option ${w} equals the right one ${right[0]}`);
  });
  const last = p.steps[p.steps.length - 1];
  ok(last.check(last.pool ? (typeof last.pool[0] === 'number' ? Number(p.answer) : String(p.answer)) : String(p.answer)).correct, `${name}: the last step rejects ${p.answer} ("${p.given}")`);
  ok((last.longWay || '').includes('='), `${name}: no worked chain`);
}
const num = (s) => { const t = String(s).replace('−', '-'), f = t.match(/^(-?\d+)\/(\d+)$/); return f ? f[1] / f[2] : Number(t); };
const assign = (g) => Object.fromEntries([...g.matchAll(/\b([a-z]) = (−?[\d.]+(?:\/\d+)?)/g)].map((m) => [m[1], num(m[2])]));

// ---- the truth of a question from its own words
function truth(p) {
  const g = p.given, sig = String(p.sig).replace(/^un:/, ''); let m;
  if ((m = g.match(/^Simplify\s+(.+)$/))) return ok(sameExpr(m[1], p.answer), `"${g}" does not equal ${p.answer}`);
  if ((m = g.match(/^y = (.+?)\.\s+Find the value of y when/))) return ok(near(ev(m[1], assign(g.split('Find')[1])), num(p.answer)), `"${g}" claims ${p.answer}`);
  if ((m = g.match(/find the value of\s+(.+)$/)) || (m = g.match(/work out\s+(.+)$/))) return ok(near(ev(m[1], assign(g)), num(p.answer)), `"${g}" claims ${p.answer}`);
  if ((m = g.match(/formula [A-Za-z] = (.+?) (?:to find|changes)/)) || (m = g.match(/formula [A-Za-z] = (.+?)\. Find/))) return ok(near(ev(m[1], assign(g)), num(p.answer)), `"${g}" claims ${p.answer}`);
  const n = (g.match(/\d+/g) || []).map(Number);
  if (/^wd:/.test(sig)) {
    const kd = sig.split(':')[1], l = g.match(/is ([a-z]) more| has ([a-z]) |owns ([a-z]) |spends ([a-z]) |holds ([a-z]) |plants ([a-z]) |for (h) hours/).slice(1).find(Boolean), k = n[0];
    const want = { more: `${l} + ${k}`, gets: `${l} + ${k}`, fewer: `${l} - ${k}`, loses: `${l} - ${k}`, twice: `${l} * 2`, half: `${l} / 2`, times: `${l} * ${k}`, revmore: `${k} - ${l}`, revhalf: `${l} * 2`, rule: `${n[0]} * ${l} + ${n[1]}`, pay: `${n[0]} + ${n[1]} * ${l}` }[kd];
    return ok(sameExpr(want, p.answer), `"${g}" should be ${want}, claims ${p.answer}`);
  }
  if (/^ap:tot:/.test(sig)) { const k = { twice: 2, three: 3, four: 4 }[g.match(/owns (twice|three|four)/)[1]], l = g.match(/owns ([a-z]) /)[1]; return ok(sameExpr(`${l} + ${k} * ${l}`, p.answer), `"${g}" claims ${p.answer}`); }
  if (/^ap:give:/.test(sig)) { const l = g.match(/owns ([a-z]) /)[1]; return ok(sameExpr(`(${l} - ${n[0]}) + (2 * ${l} - ${n[0]})`, p.answer), `"${g}" claims ${p.answer}`); }
  if (/^ap:fw:/.test(sig)) { const l = g.match(/for ([a-z]) \w+s\.$/)[1]; return ok(sameExpr(`${n[0]} * ${l} + ${n[1]}`, p.answer), `"${g}" claims ${p.answer}`); }
  if (/^ap:fu:/.test(sig)) return ok(n[0] * n[2] + n[1] === num(p.answer), `"${g}" claims ${p.answer}`);
  if (/^ap:tri:/.test(sig)) return ok(sameExpr(`x + (x + ${n[0]}) + ${n[1]} * x`, p.answer), `"${g}" claims ${p.answer}`);
  if (/^ap:ps:/.test(sig)) return ok(2 * n[1] + 2 * (n[1] + n[0]) === num(p.answer), `"${g}" claims ${p.answer}`);
  if (/^ap:rule:/.test(sig)) return ok(n[0] * n[2] + n[1] === num(p.answer), `"${g}" claims ${p.answer}`);
  if (/^ap:kart:/.test(sig)) return ok(near(n[0] * n[2] / 100 + n[1], num(p.answer)), `"${g}" claims ${p.answer}`);
  if (/^ap:three:/.test(sig)) return ok(n[1] + (n[1] + n[0]) + 2 * n[1] === num(p.answer), `"${g}" claims ${p.answer}`);
  if (/^pe:/.test(sig)) return ok(sameExpr(`2 * x + 2 * (x + ${n[0]})`, p.answer), `"${g}" claims ${p.answer}`);
  if (/^no:/.test(sig)) return true;                       // a fixed table of notation facts
  if (/^we:/.test(sig)) return true;                       // the Year 6 contexts, covered by test-truth
  if (/^Expand( and simplify)?  /.test(g)) return ok(sameAlg(g.replace(/^Expand( and simplify)?  /, ''), p.answer), `"${g}" claims ${p.answer}`);
  if (/Write an expression for its (area|perimeter)/.test(g)) { const m = g.match(/length \((.+?)\) metres and width (\d+) metres/); return ok(sameAlg(/area/.test(g) ? `${m[2]}(${m[1]})` : `2(${m[1]}) + ${2 * m[2]}`, p.answer), `"${g}" claims ${p.answer}`); }
  return ok(false, `no independent check for "${g}"`);
}

// ---- 1. the evaluator itself
ok(ev('3a + 2b', { a: 2, b: 5 }) === 16 && ev('mn²', { m: 2, n: 3 }) === 18 && ev('½n(n + 1)', { n: 10 }) === 55 && ev('a/4', { a: 8 }) === 2 && ev('−2x + 3', { x: 4 }) === -5, 'the test evaluator is wrong');
ok(sameExpr('8h + 18', '18 + 8h') && !sameExpr('3f', '2f²') && !sameExpr('a²', '2a'), 'sameExpr is wrong');

// ---- 2. the new generators
const GENS = { algProduct1: () => W.algProduct(1), algProduct2: () => W.algProduct(2), subOne: W.subOne, subPowers: W.subPowers, subFormula: W.subFormula,
  substitute: () => W.substitute(false), substituteNeg: () => W.substitute(true), substituteHarder: W.substituteHarder };
for (let i = 0; i < REPS; i++) {
  for (const [name, gen] of Object.entries(GENS)) { const p = gen(); if (!/^substitute/.test(name)) steps(p, name); truth(p); }
  for (const kd of W._algSubNegKinds) { const p = W.algSubNeg(kd); steps(p, `neg:${kd}`); truth(p); }
  for (const kd of W._algSubFracKinds) { const p = W.algSubFrac(kd); steps(p, `frac:${kd}`); truth(p); }
  for (const kd of W._algWordKinds) { const p = W.algWords(kd); steps(p, `words:${kd}`); truth(p); }
  for (const t of [1, 2, 3, 4, 5]) {
    const p = W.algCollect(t), last = p.steps[p.steps.length - 1]; truth(p); steps(p, `collect ${t}`);
    if (last.pieces) {                                    // cards: the other order of a sum is right too, a wrong sign is not
      const parts = String(p.answer).split(' ');
      if (parts.length === 3 && parts[1] === '+') { const other = parts[0].startsWith('−') ? `${parts[2]} − ${parts[0].slice(1)}` : `${parts[2]} + ${parts[0]}`; ok(last.check(other).correct, `collect ${t}: ${other} is marked wrong`); }
      if (parts.length === 3) ok(!last.check(`${parts[0]} ${parts[1] === '+' ? '−' : '+'} ${parts[2]}`).correct, `collect ${t}: accepts the wrong sign`);
      ok(!(last.distractors || []).includes(String(p.answer)), `collect ${t}: the answer is one of the spare cards`);
    } else ok(t <= 2, `collect ${t}: a two-term answer should be built, not chosen`);
  }
  W._algProblems.forEach((gen, k) => { const p = gen(); steps(p, `problem ${k + 1}`); truth(p); });
}
for (const kd of ['v', 'A', 'P', 'S', 'f', 's']) for (let i = 0; i < 40; i++) { const p = W.subFormula(kd); steps(p, `formula ${kd}`); truth(p); ok(Number.isInteger(num(p.answer)), `formula ${kd}: ${p.answer} is not whole`); }
ok(W._algProblems.length === 10, 'there should be ten guided problems');

// ---- 3. the menu: three lessons in order, the problems, six exams, drills after the main list
const subj = W.SUBJECTS.find((s) => s.id === 'y7alg');
ok(!!subj && subj.year === 7, 'no Year 7 algebra tile');
const LESSONS = { 'alg7-les1': [/What|How|Which/, /What|How|Which/, /^Simplify/, /^Simplify/, /^Simplify/, /more/, /fewer/, /box/, /^Simplify/, /^Simplify/],
  'alg7-les2': Array(10).fill(/^Simplify/), 'alg7-les3': [/^y = /, /^y = /, /work out/, /find the value/, /./, /work out/, /= −\d+, find the value of  [a-z]² [+−]/, /= −\d+, find the value of  \d/, /c = −\d, find the value of  \dabc/, /formula/] };
for (const [id, kinds] of Object.entries(LESSONS)) for (let r = 0; r < 20; r++) {
  const m = W.buildMatchFor('y7alg', id, 10);
  ok(m.length === 10 && new Set(m.map((p) => p.sig)).size === 10, `${id}: not ten different questions`);
  m.forEach((p, i) => ok(kinds[i].test(p.given), `${id} Q${i + 1}: "${p.given}" is out of place`));
}
const ps = W.buildMatchFor('y7alg', 'alg7-ps', 10);
ok(ps.length === 10 && new Set(ps.map((p) => String(p.sig).split(':').slice(0, 2).join(':'))).size >= 9, 'the ten problems are not ten different kinds');
const main = subj.levels.filter((l) => !l.drill), drills = subj.levels.filter((l) => l.drill);
ok(main.length <= 12 && drills.length === 13 && subj.levels.findIndex((l) => l.drill) === main.length, `menu: ${main.length} main buttons, ${drills.length} drills`);
for (const l of subj.levels) { const m = W.buildMatchFor('y7alg', l.id, l.len || 10); ok(m.length === (l.len || 10), `${l.id}: a match of ${m.length}`); }

// every Year 7 tile needs its short name in app.js, or the menu prints "undefined"
const appSrc = require('fs').readFileSync(require('path').join(__dirname, '../src/app.js'), 'utf8');
for (const sj of W.SUBJECTS) ok(new RegExp(`\\b${sj.id}: '`).test(appSrc), `app.js has no short name for the tile ${sj.id}`);

// ---- 3b. expanding brackets: the answer equals the question for any value of the letters
const evalAlg = (s, v) => { const js = String(s).replace(/−/g, '-').replace(/²/g, '**2').replace(/(\d)([a-z(])/g, '$1*$2').replace(/([a-z])\(/g, '$1*(').replace(/([a-z])([a-z])/g, '$1*$2').replace(/[a-z]/g, (L) => `(${v[L]})`); return Function(`"use strict"; return (${js});`)(); };
const VALS = [{}, {}, {}].map(() => Object.fromEntries('abcdefghijklmnopqrstuvwxyz'.split('').map((L) => [L, Math.floor(Math.random() * 19) - 9 || 4])));
const sameAlg = (q, a) => VALS.every((v) => Math.abs(evalAlg(q, v) - evalAlg(a, v)) < 1e-9);
const EK = W._algExpandKinds;
ok(sameAlg('3x(2x + 5)', '6x² + 15x') && !sameAlg('3x(2x + 5)', '6x² + 8x') && sameAlg('3 − 2(x − 1)', '−2x + 5'), 'the test evaluator is wrong');
for (let r = 0; r < REPS * 3; r++) {
  for (const kd of EK.EXPANDS) {
    const p = W.algExpand(kd), last = p.steps[p.steps.length - 1], name = `expand:${kd}`;
    ok(p.subject === 'y7alg' && p.steps.length >= 2 && last.isAnswer && last.check(p.answer).correct && last.longWay, `${name}: the last step is not the answer`);
    p.steps.forEach((st, i) => { ok(st.pool.length >= 3 && new Set(st.pool).size === st.pool.length && st.pool.filter((v) => st.check(v).correct).length === 1, `${name} step ${i + 1}: options [${st.pool.join(' | ')}]`); ok(st.prompt && st.hint && st.why && !/undefined|NaN|null| 0[a-z]|\+ −|− −/.test(st.prompt + st.hint + st.why + st.pool.join(' | ') + (st.longWay || '')), `${name} step ${i + 1}: a hole in the text: ${st.prompt} ${st.hint} [${st.pool.join(' | ')}] ${st.longWay || ''}`); });
    if (/^Expand  /.test(p.given)) {
      const q = p.given.replace(/^Expand  /, '');
      ok(sameAlg(q, p.answer), `${name}: ${q} is not ${p.answer}`);
      ok(last.pool.every((v) => v === p.answer || !sameAlg(q, v)), `${name}: a wrong option equals the answer [${last.pool.join(' | ')}]`);
      ok(p.answer.split(/ [+−] /).length === 2, `${name}: ${p.answer} should have two terms`);
    } else {
      const m = p.given.match(/length \((.+?)\) metres and width (\d+) metres/), w = Number(m[2]);
      ok(/area/.test(p.given) ? sameAlg(`${w}(${m[1]})`, p.answer) : sameAlg(`2(${m[1]}) + ${2 * w}`, p.answer), `${name}: ${p.given} → ${p.answer}`);
      ok(p.given.length > 70, `${name}: too short for a bonus question`);
    }
  }
  for (const kd of EK.SIMPS) {
    const p = W.algExpandSimplify(kd), last = p.steps[p.steps.length - 1], name = `expand and simplify:${kd}`, q = p.given.replace(/^Expand and simplify  /, '');
    ok(sameAlg(q, p.answer) && last.isAnswer && last.check(p.answer).correct, `${name}: ${q} is not ${p.answer}`);
    ok(p.answer.split(/ [+−] /).length === 2, `${name}: ${p.answer} should have two terms`);
    p.steps.forEach((st, i) => { ok(st.pool.length >= 3 && new Set(st.pool).size === st.pool.length && st.pool.filter((v) => st.check(v).correct).length === 1, `${name} step ${i + 1}: options [${st.pool.join(' | ')}]`); ok(!/undefined|NaN|null| 0[a-z]|\+ −|− −/.test(st.prompt + st.hint + st.why + st.pool.join(' | ') + (st.longWay || '')), `${name} step ${i + 1}: a hole in the text: ${st.prompt} / ${st.hint} [${st.pool.join(' | ')}] ${st.longWay || ''}`); });
    ok(last.pool.every((v) => v === p.answer || !sameAlg(q, v)), `${name}: a wrong option equals the answer [${last.pool.join(' | ')}]`);
    // the slip from the class book is on offer: the minus reaching only the first term
    if (kd === 'minus') { const pl = p.steps[1].pool, right = pl.find((x) => p.steps[1].check(x).correct), flipped = right.replace(/ ([+−]) ([^+−]*)$/, (m0, s, rest) => ` ${s === '+' ? '−' : '+'} ${rest}`); ok(pl.includes(flipped), `${name}: the half-applied minus sign (${flipped}) is not offered [${pl.join(' | ')}]`); }
    const typed = W.typedFrom(W.unaidedFrom(p)).steps[0];
    ok(typed.typed === 'expr' && typed.check(p.answer).correct && typed.check(p.answer.split(/ (?=[+−] )/).reverse().join(' ').replace(/^\+ /, '')).correct !== undefined && !typed.check(q).correct, `${name}: typed marking of ${p.answer}`);
  }
}

// ---- 4. the six exams
const exams = subj.levels.filter((l) => l.exam);
ok(exams.length === 6, `${exams.length} exams: there should be six`);
const KIND = [/What|How|Which/, /What|How|Which/, /^Simplify/, /^Simplify/, /Write an expression/, /^Simplify/, /^Simplify/, /^Simplify/, /^Simplify/, /^Expand  /, /^Simplify/, /^Simplify/,
  /^Expand  /, /work out/, /find the value/, /./, /work out|= −\d+, find the value/, /formula/, /formula/, /^Expand and simplify/];
for (const l of exams) for (let r = 0; r < Math.max(5, REPS / 20); r++) {
  const paper = W.buildMatchFor('y7alg', l.id);
  ok(paper.length === 22 && l.len === 22 && paper.slice(20).every((p) => p.bonus) && paper.slice(0, 20).every((p) => !p.bonus), `${l.name}: not 20 + 2`);
  ok(new Set(paper.map((p) => p.sig)).size === 22, `${l.name}: a question repeats`);
  paper.forEach((p, i) => {
    const q = `${l.name} Q${i + 1}`, st = p.steps[0];
    ok(p.steps.length === 1 && st.isAnswer && p.examNo === i + 1, `${q}: not one numbered answer step`);
    ok(i >= 20 || KIND[i].test(p.given), `${q}: "${p.given}" is not what the blueprint puts there`);
    ok(i < 20 || p.given.length > 70, `${q}: a bonus question should be a word problem`);
    if (st.pool) ok(st.pool.length >= 3 && st.pool.filter((v) => st.check(v).correct).length === 1, `${q}: not exactly one right option`);
    else ok(st.mode === 'type' && !st.pieces && st.check(String(p.answer)).correct, `${q}: the typed answer ${p.answer} is refused, or cards are still shown`);
    ok((st.hint || '').includes(String(p.answer)), `${q}: the hint does not give the answer`);
    truth(p);
  });
}

console.log(`\n${checks} checks, ${fails} failure(s)`);
process.exit(fails ? 1 : 0);
