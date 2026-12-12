/* test-sequences7.js — Year 7 Topic 4, sequences (sequences7.js) and its exam.

   What has to hold:
     · every answer is TRUE, worked out here a second way from the words of the question:
       a next term from the terms shown, an nth term by putting n = 1, 2, 3, 4 into it,
       a stick pattern by counting the sticks the drawing code actually draws
     · every step offers at least three options and exactly one is accepted
     · an nth term built from cards is accepted in every correct order (5n + 1, 1 + 5n,
       13 − 3n) and refused with the sign the wrong way round
     · an exam is 20 + 2, one step each, and the lessons climb in order

   Run: node test/test-sequences7.js */
const W = {};
for (const f of ['numbers', 'format', 'fraction', 'mathfmt', 'unaided', 'parser', 'explanations', 'figures', 'steps', 'topics',
  'topics2', 'topics3', 'topics4', 'topics5', 'primes', 'coords', 'numeracy1', 'algebra1', 'curriculum1', 'curriculum2', 'year7', 'fracexam7', 'algebra7', 'sequences7', 'equations7', 'number7', 'estimation7', 'computing7', 'geometry7',
  'harder', 'harder2', 'bidmas', 'solving', 'problems']) Object.assign(W, require('../src/' + f + '.js'));
const REPS = Number(process.env.REPS || 200);
let checks = 0, fails = 0; const seen = new Set();
const ok = (c, m) => { checks++; if (!c) { fails++; if (!seen.has(m) && seen.size < 30) { seen.add(m); console.log('  ✗ ' + m); } } };
const num = (s) => Number(String(s).replace(/−/g, '-'));
const near = (a, b) => Math.abs(a - b) < 1e-9;
const nums = (s) => (String(s).match(/−?\d+(\.\d+)?/g) || []).map(num);
const ordOf = (s) => Number(String(s).match(/(\d+)(?:st|nd|rd|th)/)[1]);

// the value of a rule with a number put in for n
function ev(s, n) {
  let t = String(s).replace(/−/g, '-').replace(/×/g, '*').replace(/²/g, '**2');
  if (/[^0-9n+\-*/(). ]/.test(t)) return NaN;
  t = t.replace(/([0-9n)])\s*(?=[n(])/g, '$1*').replace(/n/g, `(${n})`);
  try { return Function(`"use strict"; return (${t});`)(); } catch (e) { return NaN; }
}
// what kind of sequence a list of numbers is, and its next term, from the numbers alone
function read(t) {
  const g = t.slice(1).map((v, i) => v - t[i]), last = t[t.length - 1];
  if (g.every((v) => near(v, g[0]))) return { type: 'Linear (arithmetic)', next: last + g[0] };
  if (t.every((v, i) => i === 0 || near(v / t[i - 1], t[1] / t[0]))) return { type: 'Geometric', next: last * t[1] / t[0] };
  if (t.every((v, i) => i < 2 || v === t[i - 1] + t[i - 2])) return { type: 'Fibonacci-type', next: last + t[t.length - 2] };
  const g2 = g.slice(1).map((v, i) => v - g[i]);
  if (g2.every((v) => v === g2[0])) return { type: 'Quadratic', next: last + g[g.length - 1] + g2[0] };
  if (t.every((v, i) => v === Math.pow(i + 1, 3))) return { type: 'cubes', next: Math.pow(t.length + 1, 3) };
  return { type: '?', next: NaN };
}
const seqOf = (g) => nums(g.split(':').pop());
const ruleIn = (g) => g.match(/nth term of a sequence is (.+?)\. /)[1];
const edges = (key, n) => W._seqShapes[key].edges(n).length;

function steps(p, name) {
  ok(p && p.subject === 'y7seq' && p.steps && p.steps.length >= 1 && p.answer != null, `${name}: not a question`);
  p.steps.forEach((st, i) => {
    ok((st.hint || '').length > 3 && (st.why || '').length > 20, `${name}/${st.key}: no hint or why`);
    ok(!/undefined|NaN|null/.test(`${st.prompt} ${st.hint} ${st.why} ${st.resultText || ''} ${(st.pool || []).join(' ')}`), `${name}/${st.key}: undefined or NaN in the text`);
    ok(!!st.isAnswer === (i === p.steps.length - 1), `${name}/${st.key}: isAnswer on the wrong step`);
    if (st.pieces) {
      ok(st.check(st.solution).correct, `${name}/${st.key}: the cards' own solution is refused`);
      ok(new Set([...st.pieces, ...st.distractors]).size === st.pieces.length + st.distractors.length && st.distractors.length >= 3, `${name}/${st.key}: cards repeat or too few spares [${st.pieces.join(' ')} | ${st.distractors.join(' ')}]`);
      return;
    }
    ok(st.pool.length >= 3, `${name}/${st.key}: only ${st.pool.length} options [${st.pool.join(' | ')}]`);
    ok(new Set(st.pool).size === st.pool.length, `${name}/${st.key}: repeated option [${st.pool.join(' | ')}]`);
    ok(st.pool.filter((v) => st.check(v).correct).length === 1, `${name}/${st.key}: not exactly one right option in [${st.pool.join(' | ')}]`);
  });
  const last = p.steps[p.steps.length - 1];
  ok(last.check(String(p.answer)).correct, `${name}: the last step rejects ${p.answer} ("${p.given}")`);
  ok((last.longWay || '').includes('=') && !/undefined|NaN/.test(last.longWay), `${name}: no worked chain`);
  ok(!/undefined|NaN/.test(p.given + p.answer), `${name}: undefined in the question`);
}

// ---- the truth of a question from its own words
function truth(p) {
  const g = p.given, sig = String(p.sig).replace(/^un:/, ''), A = p.answer, n = nums(g); let m;
  const claim = (c) => ok(c, `"${g}" claims ${A}`);
  if (/^gen:/.test(sig)) {
    m = g.match(/^The first term of a sequence is (−?[\d.]+)\. The term-to-term rule is “(add|subtract|multiply by) ([\d.]+)”/);
    const t = [num(m[1])], v = num(m[3]); while (t.length < 5) { const l = t[t.length - 1]; t.push(Math.round((m[2] === 'add' ? l + v : m[2] === 'subtract' ? l - v : l * v) * 10) / 10); }
    const got = String(A).split(', ').map(num);
    return claim(got.length === 5 && got.every((q, i) => near(q, t[i])) && p.steps[p.steps.length - 1].pool.length === 4);
  }
  if (/^nx:/.test(sig)) return claim(near(read(seqOf(g)).next, num(A)));
  if (/^ms:/.test(sig)) {
    const cells = g.split(':').pop().split(',').map((x) => x.trim()), known = cells.map((c, i) => [i, c]).filter(([, c]) => /\d/.test(c)).map(([i, c]) => [i, num(c)]);
    const d = (known[1][1] - known[0][1]) / (known[1][0] - known[0][0]), q = cells.indexOf('?');
    ok(known.length === 2 && q >= 0 && cells.length === 5, `"${g}": not two given terms and one ?`);
    return claim(near(known[0][1] + (q - known[0][0]) * d, num(A)));
  }
  if (/^ty:/.test(sig)) return claim(read(seqOf(g)).type === A);
  if (/^sp:sqn/.test(sig)) return claim(ordOf(g) ** 2 === num(A));
  if (/^sp:cbn/.test(sig)) return claim(ordOf(g) ** 3 === num(A));
  if (/^sp:trn/.test(sig)) { let s = 0; for (let i = 1; i <= ordOf(g); i++) s += i; return claim(s === num(A)); }
  if (/^sp:name/.test(sig)) { const t = seqOf(g); return claim(A === (t[1] === 4 ? 'Square numbers' : t[1] === 8 ? 'Cube numbers' : t[1] === 3 ? 'Triangular numbers' : '?')); }
  if (/^ff:/.test(sig)) { const r = ruleIn(g), want = nums(A), cnt = /five/.test(g) ? 5 : 3; return claim(want.length === cnt && want.every((v, i) => near(ev(r, i + 1), v))); }
  if (/^tm:/.test(sig)) return claim(near(ev(ruleIn(g), ordOf(g.split('Work out')[1])), num(A)));
  if (/^nt:/.test(sig)) return claim(seqOf(g).every((v, i) => near(ev(A, i + 1), v)));
  if (/^ps:/.test(sig)) return claim(near(ev(ruleIn(g), num(A)), num(g.match(/equal to (−?\d+)/)[1])));
  if (/^in:/.test(sig)) {
    const r = ruleIn(g), v = num(g.match(/Is (−?\d+) a term/)[1]); let at = 0;
    for (let k = 1; k <= 400; k++) if (near(ev(r, k), v)) at = k;
    return claim(at ? A === `Yes, it is the ${at}${String(A).match(/\d+(st|nd|rd|th)/)[1]} term` && ordOf(A) === at : A === 'No, n would not be a whole number');
  }
  if ((m = sig.match(/^pc:(count|big):(\w+):(\d+)/))) return claim(edges(m[2], +m[3]) === num(A) && new RegExp(`Pattern ${m[3]}\\?`).test(g));
  if ((m = sig.match(/^pc:nth:(\w+)/))) return claim([1, 2, 3, 4, 9].every((k) => ev(A, k) === edges(m[1], k)));
  if ((m = sig.match(/^pw:(\w+):/))) return claim(edges(m[1], num(A)) === n[0]);
  if ((m = sig.match(/^pi:(\w+):/))) { let at = 0; for (let k = 1; k <= 200; k++) if (edges(m[1], k) === n[0]) at = k; return claim(at ? A === `Yes, Pattern ${at}` : A === 'No, n would not be a whole number'); }
  if (/^cx:/.test(sig)) {
    const t = /Tables|bracelet/.test(g) ? [n[1], n[3], n[5]] : /sunflower/.test(g) ? [n[1], n[3], n[5]] : [n[1], n[3], n[5]], d = t[1] - t[0], last = n[n.length - 1];
    ok(t[2] - t[1] === d, `"${g}": the three numbers are not linear`);
    return claim(/^cx:term/.test(sig) ? t[0] + (last - 1) * d === num(A) : t[0] + (num(A) - 1) * d === last);
  }
  if (/^tt:/.test(sig)) { const o = [...g.matchAll(/(\d+)(?:st|nd|rd|th) term(?: is (−?\d+))?/g)].map((x) => [+x[1], x[2] == null ? null : num(x[2])]), d = (o[1][1] - o[0][1]) / (o[1][0] - o[0][0]); return claim(near(o[0][1] + (o[2][0] - o[0][0]) * d, num(A))); }
  if (/^fo:/.test(sig)) { const r = ruleIn(g), L = n[n.length - 1]; let k = 1; while (ev(r, k) <= L) k++; return claim(ev(r, k) === num(A) && ev(r, k - 1) < L); }
  if (/^fb:/.test(sig)) { const s = nums(g.match(/starts (.+?), …/)[1]), k = ordOf(g.split('Find')[1]); while (s.length < k) s.push(s[s.length - 1] + s[s.length - 2]); return claim(s[k - 1] === num(A)); }
  return ok(false, `no independent check for "${g}"`);
}

// ---- 1. the test's own tools
ok(ev('5n − 3', 2) === 7 && ev('−3n + 13', 4) === 1 && ev('n(n − 1)', 5) === 20 && ev('3n² + 5', 2) === 17 && ev('100 − 3n', 40) === -20 && ev('−n + 6', 1) === 5 && near(ev('0.5n + 1', 3), 2.5), 'the test evaluator is wrong');
ok(read([4, 9, 14, 19, 24]).type === 'Linear (arithmetic)' && read([2, 6, 18, 54, 162]).type === 'Geometric' && read([3, 4, 7, 11, 18]).type === 'Fibonacci-type' && read([3, 6, 10, 15, 21]).next === 28 && read([1, 8, 27, 64]).next === 125 && read([1, 1, 2, 3, 5, 8]).next === 13, 'read() is wrong');

// ---- 2. the drawings: the sticks drawn are the sticks counted
for (const [key, S] of Object.entries(W._seqShapes)) {
  for (let k = 1; k <= 12; k++) ok(edges(key, k) === S.a * k + S.b, `${key}: pattern ${k} draws ${edges(key, k)} sticks, the rule says ${S.a * k + S.b}`);
  const svg = W.seqPicture('count', key).diagram;
  ok((svg.match(/<line /g) || []).length === edges(key, 1) + edges(key, 2) + edges(key, 3) && /Pattern 3/.test(svg) && Number(svg.match(/width="(\d+)"/)[1]) <= 330, `${key}: the picture does not show patterns 1 to 3`);
}

// ---- 3. every generator
const GENS = { missing: W.seqMissing, type: () => W.seqType(), special: () => W.seqSpecial(), firstLin: () => W.seqFirst('lin'), firstNeg: () => W.seqFirst('neg'), firstSq: () => W.seqFirst('sq'),
  termLin: () => W.seqTerm('lin'), termNeg: () => W.seqTerm('neg'), termSq: () => W.seqTerm('sq'), position: W.seqPosition, isInYes: () => W.seqIsIn(true), isInNo: () => W.seqIsIn(false),
  picCount: () => W.seqPicture('count'), picNth: () => W.seqPicture('nth'), picBig: () => W.seqPicture('big'), ctxTerm: () => W.pCtxTerm(), ctxWhen: () => W.pCtxWhen() };
for (let i = 0; i < REPS; i++) {
  for (const [name, gen] of Object.entries(GENS)) { const p = gen(); steps(p, name); truth(p); }
  for (const kd of W._seqNextKinds) { const p = W.seqNext(kd); steps(p, `next:${kd}`); truth(p); }
  for (const kd of ['lin', 'geo', 'fib', 'quad']) { const p = W.seqType(kd); steps(p, `type:${kd}`); truth(p); }
  for (const kd of ['sqn', 'cbn', 'trn', 'name']) { const p = W.seqSpecial(kd); steps(p, `special:${kd}`); truth(p); }
  for (let c = 0; c < W._seqCtx; c++) { let p = W.pCtxTerm(c); steps(p, `ctx term ${c}`); truth(p); p = W.pCtxWhen(c); steps(p, `ctx when ${c}`); truth(p); }
  W._seqProblems.forEach((gen, k) => { const p = gen(); steps(p, `problem ${k + 1}`); truth(p); });
  for (const kd of W._seqNthKinds) {
    const p = W.seqNth(kd), last = p.steps[p.steps.length - 1], t = seqOf(p.given); steps(p, `nth:${kd}`); truth(p);
    ok(t.length === 4 && !t.every((v) => v === t[0]), `nth:${kd}: not four different terms`);
    ok(!!last.pieces, `nth:${kd}: the answer should be built from cards`);
    if (kd === 'mult') { ok(!last.check(`${p.answer} + ${p.answer.replace('n', '')}`).correct, 'nth:mult accepts an added number'); continue; }
    const [an, sg, c] = String(p.answer).split(' '), cards = [...last.pieces, ...last.distractors];
    const built = (s) => s.split(' ').every((x) => cards.includes(x));
    ok(!last.check(`${an} ${sg === '+' ? '−' : '+'} ${c}`).correct && built(`${an} ${sg === '+' ? '−' : '+'} ${c}`), `nth:${kd}: the wrong sign is accepted, or cannot be tried`);
    ok(last.check(String(p.answer).replace(/−/g, '-').replace(/ /g, '')).correct, `nth:${kd}: the typed form with no spaces is marked wrong`);
    if (sg === '+') ok(last.check(`${c} + ${an}`).correct, `nth:${kd}: ${c} + ${an} is marked wrong`);
    if (sg === '+' && an.startsWith('−')) { const other = `${c} − ${an.slice(1)}`; ok(last.check(other).correct && built(other), `nth:${kd}: ${other} is marked wrong or cannot be built`); ok(t.every((v, k) => near(ev(other, k + 1), v)), `nth:${kd}: ${other} is not the sequence`); }
    for (const d of last.distractors) if (/n$/.test(d) && d !== an.replace('−', '')) ok(!last.check(`${d} ${sg} ${c}`).correct, `nth:${kd}: ${d} ${sg} ${c} is accepted`);
  }
}
// the slips in the exercise book are on offer, so that they can be met and corrected
{ let flip = 0, upneg = 0;
  for (let i = 0; i < 200; i++) { const p = W.seqNth('upneg'), adj = p.steps[1]; upneg++; if (adj.pool.some((v) => /^add /.test(v)) && adj.pool.some((v) => /^subtract /.test(v))) flip++; ok(/−/.test(p.answer) && seqOf(p.given)[0] > 0, `upneg: ${p.answer} for ${p.given}`); }
  ok(flip === upneg, 'the add/subtract step does not always offer both directions');
  for (let i = 0; i < 100; i++) { const p = W.seqFirst('lin'), r = ruleIn(p.given), a = ev(r, 1) - ev(r, 0), b = ev(r, 0), slip = [1, 2, 3, 4, 5].map((k) => a + b + (k - 1) * b).join(', ').replace(/-/g, '−'); ok(p.steps[2].pool.includes(slip), `first five of ${r}: the "went up by the wrong number" list is not offered`); }
}
ok(W._seqProblems.length === 10, 'there should be ten guided problems');

// ---- 4. the menu: five lessons in order, the problems, six exams, drills after the main list
const subj = W.SUBJECTS.find((s) => s.id === 'y7seq');
ok(!!subj && subj.year === 7, 'no Year 7 sequences tile');
const GN = /^The first term of a sequence is .* Write down the first five terms\.$/, NX = /^Write down the next/, FF = /Find the first/, TM = /Work out the \d+/, NT = /^Find the nth term/, PS = /Which term/, IN = /Is −?\d+ a term/, PIC = /made from sticks/;
const LESSONS = { 'seq7-les1': [GN, GN, GN, NX, NX, NX, NX, NX, /marked \?/, /marked \?/], 'seq7-les2': [NX, NX, NX, NX, NX, /square number/, /cube number/, /triangular number/, /^Is this sequence/, /^Is this sequence/],
  'seq7-les3': [FF, FF, FF, TM, TM, TM, TM, FF, FF, TM], 'seq7-les4': Array(10).fill(NT), 'seq7-les5': [PS, PS, PS, IN, IN, IN, PIC, PIC, PIC, PIC] };
for (const [id, kinds] of Object.entries(LESSONS)) for (let r = 0; r < 20; r++) {
  const m = W.buildMatchFor('y7seq', id, 10);
  ok(m.length === 10 && new Set(m.map((p) => p.sig)).size === 10, `${id}: not ten different questions`);
  m.forEach((p, i) => ok(kinds[i].test(p.given), `${id} Q${i + 1}: "${p.given}" is out of place`));
}
const ps = W.buildMatchFor('y7seq', 'seq7-ps', 10);
ok(ps.length === 10 && new Set(ps.map((p) => String(p.sig).split(':').slice(0, 2).join(':'))).size === 10, 'the ten problems are not ten different kinds');
const main = subj.levels.filter((l) => !l.drill), drills = subj.levels.filter((l) => l.drill);
ok(main.length === 12 && drills.length === 16 && subj.levels.findIndex((l) => l.drill) === main.length, `menu: ${main.length} main buttons, ${drills.length} drills`);
ok(new Set(subj.levels.map((l) => l.id)).size === subj.levels.length, 'a level id repeats');
for (const l of subj.levels) { const m = W.buildMatchFor('y7seq', l.id, l.len || 10); ok(m.length === (l.len || 10), `${l.id}: a match of ${m.length}`); m.forEach((p) => truth(p)); }
const appSrc = require('fs').readFileSync(require('path').join(__dirname, '../src/app.js'), 'utf8');
ok(/\by7seq: '/.test(appSrc), 'app.js has no short name for the sequences tile');

// ---- 5. the six exams
const exams = subj.levels.filter((l) => l.exam);
ok(exams.length === 6, `${exams.length} exams: there should be six`);
const KIND = [GN, NX, NX, /marked \?/, NX, NX, /number\?|called/, /^Is this sequence/, /^Is this sequence/, FF, TM, TM, /n²|n\(n/, NT, NT, NT, NT, PS, IN, PIC];
for (const l of exams) for (let r = 0; r < Math.max(5, REPS / 20); r++) {
  const paper = W.buildMatchFor('y7seq', l.id);
  ok(paper.length === 22 && l.len === 22 && paper.slice(20).every((p) => p.bonus) && paper.slice(0, 20).every((p) => !p.bonus), `${l.name}: not 20 + 2`);
  ok(new Set(paper.map((p) => p.sig)).size === 22, `${l.name}: a question repeats`);
  ok(paper.filter((p) => p.steps[0].typed === 'expr').length >= 4 && !paper.some((p) => p.steps[0].pieces), `${l.name}: fewer than four nth terms are typed, or cards are still shown`);
  paper.forEach((p, i) => {
    const q = `${l.name} Q${i + 1}`, st = p.steps[0];
    ok(p.steps.length === 1 && st.isAnswer && p.examNo === i + 1, `${q}: not one numbered answer step`);
    ok(i >= 20 || KIND[i].test(p.given), `${q}: "${p.given}" is not what the blueprint puts there`);
    ok(i < 20 || p.given.length > 70, `${q}: a bonus question should be a problem, not a one-liner`);
    ok(!PIC.test(p.given) || /<svg/.test(p.diagram || ''), `${q}: a stick question with no picture`);
    if (st.pool) ok(st.pool.length >= 4 && st.pool.filter((v) => st.check(v).correct).length === 1, `${q}: not four options with exactly one right [${st.pool.join(' | ')}]`);
    else ok(st.mode === 'type' && st.check(String(p.answer)).correct, `${q}: the typed answer ${p.answer} is refused`);
    ok((st.hint || '').includes(String(p.answer)), `${q}: the hint does not give the answer`);
    truth(p);
  });
}

// ---- typed answers: a plain number is typed, not chosen (test-typed.js covers the other kinds)
for (const l of exams) for (let r = 0; r < 5; r++) for (const p of W.buildMatchFor('y7seq', l.id)) {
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
