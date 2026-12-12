/* test-equations7.js — Year 7 Topic 7, linear equations (equations7.js) and its exam.

   What has to hold:
     · every answer is TRUE, checked here a second way: an equation by putting the answer
       back into both sides exactly as printed, a story by acting it out on the answer, an
       angle question from the drawing's own geometry
     · every step offers at least three options and exactly one is accepted
     · the slips the module is built against are on offer, so they can be met and corrected
     · an exam is 20 + 2, one step each, and the lessons climb in order

   Run: node test/test-equations7.js */
const W = {};
for (const f of ['numbers', 'format', 'fraction', 'mathfmt', 'unaided', 'parser', 'explanations', 'figures', 'steps', 'topics',
  'topics2', 'topics3', 'topics4', 'topics5', 'primes', 'coords', 'numeracy1', 'algebra1', 'curriculum1', 'curriculum2', 'year7', 'fracexam7', 'algebra7', 'sequences7', 'equations7', 'number7', 'estimation7', 'computing7', 'geometry7',
  'harder', 'harder2', 'bidmas', 'solving', 'problems']) Object.assign(W, require('../src/' + f + '.js'));
const REPS = Number(process.env.REPS || 200);
let checks = 0, fails = 0; const seen = new Set();
const ok = (c, m) => { checks++; if (!c) { fails++; if (!seen.has(m) && seen.size < 30) { seen.add(m); console.log('  ✗ ' + m); } } };
const num = (s) => Number(String(s).replace(/−/g, '-'));
const near = (a, b) => Math.abs(a - b) < 1e-9;
const nums = (s) => (String(s).match(/\d+(\.\d+)?/g) || []).map(Number);

// the value of one side of an equation with a number put in for its letter
function ev(side, L, v) {
  let t = String(side).replace(/−/g, '-').replace(/×/g, '*');
  if (new RegExp(`[^0-9${L}+\\-*/(). ]`).test(t)) return NaN;
  t = t.replace(new RegExp(`([0-9${L})])\\s*(?=[${L}(])`, 'g'), '$1*').replace(new RegExp(L, 'g'), `(${v})`);
  try { return Function(`"use strict"; return (${t});`)(); } catch (e) { return NaN; }
}
const letterOf = (eq) => (eq.match(/[a-z]/) || ['x'])[0];
const holds = (eq, v) => { const [l, r] = eq.split('='), L = letterOf(eq); return eq.split('=').length === 2 && near(ev(l, L, v), ev(r, L, v)); };
const G = W._g7;

function steps(p, name) {
  ok(p && p.subject === 'y7eq' && p.steps && p.steps.length >= 2 && p.answer != null, `${name}: not a question`);
  p.steps.forEach((st, i) => {
    ok((st.hint || '').length > 3 && (st.why || '').length > 10, `${name}/${st.key}: no hint or why`);
    ok(!/undefined|NaN|null/.test(`${st.prompt} ${st.hint} ${st.why} ${st.resultText || ''} ${(st.pool || []).join(' ')}`), `${name}/${st.key}: undefined or NaN in the text`);
    ok(!!st.isAnswer === (i === p.steps.length - 1), `${name}/${st.key}: isAnswer on the wrong step`);
    ok(st.pool.length >= 3, `${name}/${st.key}: only ${st.pool.length} options [${st.pool.join(' | ')}]`);
    ok(new Set(st.pool).size === st.pool.length, `${name}/${st.key}: repeated option [${st.pool.join(' | ')}]`);
    ok(st.pool.filter((v) => st.check(v).correct).length === 1, `${name}/${st.key}: not exactly one right option in [${st.pool.join(' | ')}]`);
    // an option that is an equation must not be a second TRUE way of writing the right one
    if (/=/.test(st.pool[0]) && p.steps.length > 1 && /^-?\d+(\.\d+)?$/.test(String(num(p.answer)))) {
      const right = st.pool.filter((v) => /^[^=]+=[^=]+$/.test(v) && /[a-z]/.test(v) && holds(v, num(p.answer)));
      ok(right.length <= 1, `${name}/${st.key}: two options are both true equations [${right.join(' | ')}]`);
    }
  });
  const last = p.steps[p.steps.length - 1];
  ok(last.check(String(p.answer)).correct, `${name}: the last step rejects ${p.answer} ("${p.given}")`);
  ok((last.longWay || '').includes('=') && !/undefined|NaN/.test(last.longWay), `${name}: no worked chain`);
  ok(!/undefined|NaN/.test(p.given + p.answer), `${name}: undefined in the question`);
}

// ---- the truth of a question from its own words
function truth(p) {
  const g = p.given, sig = String(p.sig).replace(/^un:/, ''), A = p.answer, x = num(A), n = nums(g); let m;
  const claim = (c) => ok(c, `"${g}" claims ${A}`);
  if (/^(e1|e2|eb|bo):/.test(sig)) return claim(holds(g.replace(/^Solve:\s*/, ''), x));
  if (/^ck:/.test(sig)) {
    m = g.match(/says that ([a-z]) = (−?[\d.]+) is the solution of (.+?)\. Check/);
    const works = holds(m[3], num(m[2])), lhs = ev(m[3].split('=')[0], m[1], num(m[2])), rhs = num(m[3].split('=')[1]);
    return claim(works ? A === `Yes, both sides are ${String(rhs).replace('-', '−')}` : A === `No, the left side is ${String(lhs).replace('-', '−')}, not ${String(rhs).replace('-', '−')}`);
  }
  if (/^th:/.test(sig)) {
    let v = x;
    for (const s of g.split('. ').slice(1)) for (const part of s.split(', then ')) {
      const k = nums(part)[0];
      if (/multiply/.test(part)) v *= k; else if (/divide/.test(part)) v /= k; else if (/\badd/.test(part)) v += k; else if (/subtract/.test(part)) v -= k;
      else if (/The answer is/.test(part)) return claim(near(v, k));
    }
    return claim(false);
  }
  if (/^ag:/.test(sig)) {
    const M = p.eqMeta, rel = G.relation(M.g, M.xk), v1 = G.valueOf(M.theta, M.g), mine = M.a * x + M.b;
    ok(/<svg/.test(p.diagram) && p.diagram.includes(M.label) && p.diagram.includes(`${v1}°`) && sig.startsWith(`ag:${rel}:`), `"${sig}": the drawing does not show the two angles`);
    return claim(mine > 0 && mine < 180 && (rel === 'cointerior' ? mine + v1 === 180 : mine === v1) && mine === G.valueOf(M.theta, M.xk));
  }
  if (/^ab:/.test(sig)) { const a = p.algebra, rel = G.relation(a.g, a.x), v1 = a.a * x + a.b, v2 = a.c * x + a.d; return claim(/<svg/.test(p.diagram) && v1 === G.valueOf(a.theta, a.g) && v2 === G.valueOf(a.theta, a.x) && (['cointerior', 'straight'].includes(rel) ? v1 + v2 === 180 : v1 === v2)); }
  if (/^az:/.test(sig)) { const a = p.algebra, rel = G.relation(a.g, a.x), v1 = a.a * a.x0 + a.b, v2 = a.c * a.x0 + a.d; return claim(/<svg/.test(p.diagram) && x === v1 && v1 === G.valueOf(a.theta, a.g) && v2 === G.valueOf(a.theta, a.x) && (['cointerior', 'straight'].includes(rel) ? v1 + v2 === 180 : v1 === v2) && /size, in degrees, of the angle marked \(/.test(g) && p.steps[p.steps.length - 1].isAnswer); }
  if (/^as:/.test(sig)) { const a = p.algebra; return claim(/<svg/.test(p.diagram) && a.parts.reduce((s, q) => s + q[0] * x + q[1], 0) === a.total && [180, 360].includes(a.total)); }
  if (/^pm:/.test(sig)) {
    const M = p.eqMeta, P = n[n.length - 1], tot = M.sides.reduce((s, q) => s + q[0] * x + q[1], 0);
    ok((/^pm:regular/.test(sig) || /<svg/.test(p.diagram)) && M.sides.every((q) => q[0] * x + q[1] > 0) && new RegExp(`perimeter is ${P} cm`).test(g) && M.P === P, `"${g}": a side is not positive, or the perimeter is not the one printed`);
    if (/^pm:regular/.test(sig)) { m = g.match(/regular (\w+) is \((.+?)\) cm long/); const sidesOf = { pentagon: 5, hexagon: 6, octagon: 8, decagon: 10 }[m[1]]; return claim(near(sidesOf * ev(m[2], 'x', x), P) && tot === P && M.sides.length === sidesOf); }
    if (/^pm:rect2/.test(sig)) { m = g.match(/length \((.+?)\) cm and width \((.+?)\) cm/); return claim(near(2 * ev(m[1], 'x', x) + 2 * ev(m[2], 'x', x), P) && tot === P && ev(m[2], 'x', x) > 0); }
    if (/^pm:rect/.test(sig)) { m = g.match(/length \((.+?)\) cm and width (\d+) cm/); return claim(near(2 * ev(m[1], 'x', x) + 2 * Number(m[2]), P) && tot === P); }
    m = g.match(/triangle are (.+) cm\. Its/)[1].split(' cm, ').map((s) => ev(s, 'x', x));
    ok(2 * Math.max(...m) < P, `"${g}": the three lengths cannot make a triangle`);
    return claim(m.length === 3 && near(m[0] + m[1] + m[2], P) && tot === P);
  }
  if (/^es:/.test(sig)) { m = g.match(/top of this rectangle is \((.+?)\) cm and the bottom is \((.+?)\) cm/); const t = ev(m[1], 'x', x); return claim(/<svg/.test(p.diagram) && p.diagram.includes(m[1]) && p.diagram.includes(m[2]) && t > 0 && near(t, ev(m[2], 'x', x))); }
  if (/^wd:taxi/.test(sig)) return claim(n[0] + n[1] * x === n[2]);
  if (/^wd:ages/.test(sig)) return claim(x + (x + n[0]) === n[1]);
  if (/^wd:consec/.test(sig)) return claim(x + (x + 1) + (x + 2) === n[0]);
  if (/^wd:times/.test(sig)) return claim(x + n[0] * x === n[1]);
  if (/^wd:same/.test(sig)) return claim(n[0] * x + n[1] === n[2] * x + n[3] && Number.isInteger(x) && x > 0);
  return ok(false, `no independent check for "${g}"`);
}

// ---- 1. the test's own tools
ok(ev('3x + 5', 'x', 5) === 20 && ev('20 − 3x', 'x', 4) === 8 && ev('3(x − 4)', 'x', 6) === 6 && ev('n/4 + 3', 'n', 20) === 8 && ev('−2y', 'y', 3) === -6 && ev('2(x + 1)', 'x', -3) === -4, 'the test evaluator is wrong');
ok(holds('5x + 3 = 2x + 18', 5) && !holds('5x + 3 = 2x + 18', 4) && holds('17 = 3k − 4', 7) && holds('4(p − 2) = 2(p + 5)', 9), 'the test cannot check an equation');

// ---- 2. every generator, every kind
const GENS = { bracketPos: () => W.eqBracket('pos'), bracketNeg: () => W.eqBracket('neg'), checkYes: () => W.eqCheck(true), checkNo: () => W.eqCheck(false), angCorr: () => W.eqAngle('corresponding'), angAlt: () => W.eqAngle('alternate'),
  angCo: () => W.eqAngle('cointerior'), angBoth: W.eqAngleBoth, shapeAngles: W.eqShapeAngles, perTri: () => W.eqPerimeter('tri'), perRect: () => W.eqPerimeter('rect'), perRect2: () => W.eqPerimeter('rect2'), perRegular: () => W.eqPerimeter('regular'), equalSides: W.eqEqualSides };
for (let i = 0; i < REPS; i++) {
  for (const [name, gen] of Object.entries(GENS)) { const p = gen(); steps(p, name); truth(p); }
  for (const kd of W._eqOne) { const p = W.eqOne(kd); steps(p, `one:${kd}`); truth(p); ok(p.steps.length === 2, `one:${kd}: a one-step equation in ${p.steps.length} steps`); }
  for (const kd of W._eqTwo) { const p = W.eqTwo(kd); steps(p, `two:${kd}`); truth(p); ok(p.steps.length === 3, `two:${kd}: ${p.steps.length} steps`); }
  ok(W.eqBoth('frac').steps.length === 3 && /^Solve:\s+[a-z]\/\d = \d+ − \d*[a-z]$/.test(W.eqBoth('frac').given), 'frac: not of the form x/3 = 7 − 2x');
  ok(/^Solve:\s+\d+ − [a-z] = \d+$/.test(W.eqOne('minusx').given) && ((d) => /\./.test(d.given + d.answer))(W.eqOne('dec')) && /^Solve:\s+\d[a-z]\/\d = \d+$/.test(W.eqTwo('fracx').given), 'a CGP kind is not what it says');
  for (const kd of W._eqBoth) { const p = W.eqBoth(kd); steps(p, `both:${kd}`); truth(p); const e = p.given.replace(/^Solve:\s*/, '').split('='); ok(/[a-z]/.test(e[0]) && /[a-z]/.test(e[1]), `both:${kd}: no letter on each side in "${p.given}"`); }
  for (const kd of W._eqThink) { const p = W.eqThink(kd); steps(p, `think:${kd}`); truth(p); }
  for (const kd of W._eqWords) { const p = W.eqWord(kd); steps(p, `word:${kd}`); truth(p); }
  W._eqProblems.forEach((gen, k) => { const p = gen(); steps(p, `problem ${k + 1}`); truth(p); });
}
// the kinds are what they say they are
for (let i = 0; i < 300; i++) {
  ok(num(W.eqOne('neg').answer) < 0 && num(W.eqTwo('neg').answer) < 0, 'a "negative answer" question with a positive answer');
  ok(/\.5$/.test(W.eqTwo('half').answer), 'a "decimal answer" question with a whole answer');
  ok(/^Solve:\s+−?\d+ = /.test(W.eqOne('flip').given) && /^Solve:\s+−?\d+ = /.test(W.eqTwo('rev').given), 'the letter is not on the right');
  ok(/^Solve:\s+\d+ − \d*[a-z] = /.test(W.eqTwo('take').given), 'take: not of the form 20 − 3x = 8');
  const sm = W.eqBoth('small').given.replace(/^Solve:\s*/, '').split('=').map((s) => parseInt(s.match(/(\d*)[a-z]/)[1] || '1', 10));
  ok(sm[0] < sm[1], 'small: the left side should have fewer of the letter');
  ok(/ − \d*[a-z]$/.test(W.eqBoth('negx').given), 'negx: the letter is not subtracted on the right');
  ok((W.eqBoth('br2').given.match(/\(/g) || []).length === 2 && (W.eqBoth('br').given.match(/\(/g) || []).length === 1, 'the bracket kinds have the wrong number of brackets');
}
// the slips are on offer, so that they can be met and corrected
for (let i = 0; i < 300; i++) {
  let p = W.eqTwo('plus'); m = p.given.match(/(\d+)[a-z] \+ (\d+) = (\d+)/);
  ok(p.steps[0].pool.includes(`divide by ${m[1]}`) && p.steps[1].pool.includes(String(+m[3] + +m[2])), `plus: dividing first, or adding again, is not on offer in "${p.given}"`);
  p = W.eqBracket('pos'); m = p.given.match(/(\d+)\(([a-z]) \+ (\d+)\)/);
  ok(m[1] === '1' || m[3] === '0' || p.steps[0].pool.includes(`${m[1]}${m[2]} + ${m[3]}`), `bracket: multiplying only the first term is not on offer in "${p.given}"`);
  p = W.eqBoth('pos'); m = p.given.match(/(\d+)[a-z] \+ \d+ = (\d*)[a-z]/);
  ok(p.steps[0].pool.some((v) => v.startsWith(`${+m[1] + +(m[2] || 1)}`)), `both: adding the two x terms is not on offer in "${p.given}"`);
  p = W.eqPerimeter('rect'); const M = p.eqMeta, a = M.sides[0][0], b = M.sides[0][1], w = M.sides[1][1], c = b + w;
  ok(p.steps[0].pool.includes(`${a === 1 ? '' : a}x ${c < 0 ? '−' : '+'} ${Math.abs(c)}`), `rectangle: forgetting to double is not on offer in "${p.given}"`);
  p = W.eqTwo('take'); ok(p.steps.some((s) => /^−\d*[a-z] = −?\d+$/.test(s.resultText || '')), 'take: the minus on the letter is not kept');
}
var m;
ok(W._eqProblems.length === 10, 'there should be ten guided problems');

// ---- 3. the menu: five lessons in order, the problems, six exams, drills after the main list
const subj = W.SUBJECTS.find((s) => s.id === 'y7eq');
ok(!!subj && subj.year === 7, 'no Year 7 equations tile');
const SOLVE = /^Solve:/, BR = /^Solve:.*\(/, BOTHX = /^Solve:.*[a-z].*=.*[a-z]/, CK = /Check by substituting/, TH = /^I think of a number/, PAR = /arrowed lines are parallel/, PER = /perimeter/, WD = /taxi|years old|consecutive|stickers|times as many/;
const LESSONS = { 'eq7-les1': Array(10).fill(SOLVE), 'eq7-les2': Array(10).fill(SOLVE), 'eq7-les3': [BR, BR, BR, BR, BR, BR, CK, CK, CK, CK], 'eq7-les4': Array(10).fill(BOTHX), 'eq7-les5': [TH, TH, TH, TH, PAR, PAR, PAR, PER, WD, WD] };
for (const [id, kinds] of Object.entries(LESSONS)) for (let r = 0; r < 20; r++) {
  const mm = W.buildMatchFor('y7eq', id, 10);
  ok(mm.length === 10 && new Set(mm.map((p) => p.sig)).size === 10, `${id}: not ten different questions`);
  mm.forEach((p, i) => ok(kinds[i].test(p.given), `${id} Q${i + 1}: "${p.given}" is out of place`));
}
const ps = W.buildMatchFor('y7eq', 'eq7-ps', 10);
ok(ps.length === 10 && new Set(ps.map((p) => String(p.sig).split(':').slice(0, 2).join(':'))).size === 10, 'the ten problems are not ten different kinds');
const main = subj.levels.filter((l) => !l.drill), drills = subj.levels.filter((l) => l.drill);
ok(main.length === 12 && drills.length === 16 && subj.levels.findIndex((l) => l.drill) === main.length, `menu: ${main.length} main buttons, ${drills.length} drills`);
ok(new Set(subj.levels.map((l) => l.id)).size === subj.levels.length, 'a level id repeats');
for (const l of subj.levels) { const mm = W.buildMatchFor('y7eq', l.id, l.len || 10); ok(mm.length === (l.len || 10), `${l.id}: a match of ${mm.length}`); mm.forEach((p) => { ok(p.subject === 'y7eq', `${l.id}: a question from another tile`); truth(p); }); }
const appSrc = require('fs').readFileSync(require('path').join(__dirname, '../src/app.js'), 'utf8');
ok(/\by7eq: 'Equations'/.test(appSrc) && /\by7eq: 'SOLVE'/.test(appSrc), 'app.js has no short name for the equations tile');

// ---- 4. the six exams
const exams = subj.levels.filter((l) => l.exam);
ok(exams.length === 6, `${exams.length} exams: there should be six`);
const KIND = [SOLVE, SOLVE, /^Solve:\s+[a-z]\/\d+ = /, SOLVE, /^Solve:\s+−?\d+ = /, SOLVE, SOLVE, /^Solve:\s+−?\d+ = /, /^Solve:\s+[a-z]\/\d+ [+−]/, SOLVE,
  /^Solve:\s+\d+ − \d*[a-z] = /, SOLVE, BR, BR, CK, BOTHX, BOTHX, BOTHX, /^Solve:.*\(.*=.*[a-z]/, TH];
for (const l of exams) for (let r = 0; r < Math.max(5, REPS / 20); r++) {
  const paper = W.buildMatchFor('y7eq', l.id);
  ok(paper.length === 22 && l.len === 22 && paper.slice(20).every((p) => p.bonus) && paper.slice(0, 20).every((p) => !p.bonus), `${l.name}: not 20 + 2`);
  ok(new Set(paper.map((p) => p.sig)).size === 22, `${l.name}: a question repeats`);
  ok(paper.slice(20).filter((p) => /<svg/.test(p.diagram || '')).length >= 1, `${l.name}: no bonus question has a drawing`);
  paper.forEach((p, i) => {
    const q = `${l.name} Q${i + 1}`, st = p.steps[0];
    ok(p.steps.length === 1 && st.isAnswer && p.examNo === i + 1 && p.subject === 'y7eq', `${q}: not one numbered answer step`);
    ok(i >= 20 || KIND[i].test(p.given), `${q}: "${p.given}" is not what the blueprint puts there`);
    ok(i < 20 || p.given.length > 50, `${q}: a bonus question should be a problem, not a one-liner`);
    ok(!/arrowed lines|rectangle|triangle|straight line|around a point/i.test(p.given) || /<svg/.test(p.diagram || ''), `${q}: a shape question with no picture`);
    ok(st.pool.length >= 4 && st.pool.filter((v) => st.check(v).correct).length === 1, `${q}: not four options with exactly one right [${st.pool.join(' | ')}]`);
    ok(st.check(String(p.answer)).correct && (st.hint || '').includes(String(p.answer)), `${q}: the hint does not give the answer`);
    truth(p);
  });
}

// ---- typed answers: a plain number is typed, not chosen (test-typed.js covers the other kinds)
for (const l of exams) for (let r = 0; r < 5; r++) for (const p of W.buildMatchFor('y7eq', l.id)) {
  const st = p.steps[0], numeric = /^−?\d+(\.\d+)?$/.test(String(p.answer));
  ok(!numeric || st.mode === 'type', `${l.name}: "${p.given}" (answer ${p.answer}) is ${st.mode}`);
  if (!numeric) continue;
  const A = String(p.answer), n = Number(A.replace('−', '-'));
  ok(st.check(A).correct && st.check(A.replace('−', '-')).correct && st.check(` ${A} `).correct && st.check(n.toFixed(1)).correct, `typed: ${A} is refused in one of its spellings`);
  ok(!st.check(String(n + 1)).correct && !st.check('').correct && !st.check(`${A} cm`).correct && !st.check(String(-n || 7)).correct, `typed: a wrong entry is accepted for ${A}`);
  const miss = st.check(String(n + 1)); ok(miss.id === 'g7-say' && !new RegExp(`(^|[^\\d.−])${A.replace('.', '\\.')}([^\\d.]|$)`).test(miss.ctx.msg), `typed: the wrong-answer message gives ${A} away`);
  ok(/type the answer/.test(st.prompt), 'typed: the prompt still says choose');
}

console.log(`\n${checks} checks, ${fails} failure(s)`);
process.exit(fails ? 1 : 0);
