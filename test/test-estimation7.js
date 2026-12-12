/* test-estimation7.js — Year 7 Topic 3, Estimation (estimation7.js) and its exam.

   What has to hold:
     · every answer is TRUE, worked out here a second way: rounding is redone with whole
       numbers (BigInt), each estimate by rounding the printed numbers again and doing the
       sum, each over/under and true/false verdict against the exact value
     · a rounded answer is WRITTEN properly: the zeros that keep the size of a whole number,
       exactly n significant figures after a decimal point (4.96 → 5.0)
     · every step offers at least three options and exactly one is accepted
     · the slips seen in the class book are on offer (front zeros counted, place-value zeros
       thrown away, decimal places for significant figures)
     · an exam is 20 + 2, one step each, and the lessons run in order

   Run: node test/test-estimation7.js */
const W = {};
for (const f of ['numbers', 'format', 'fraction', 'mathfmt', 'unaided', 'parser', 'explanations', 'figures', 'steps', 'topics',
  'topics2', 'topics3', 'topics4', 'topics5', 'primes', 'coords', 'numeracy1', 'algebra1', 'curriculum1', 'curriculum2', 'year7', 'fracexam7', 'algebra7', 'sequences7', 'equations7', 'number7', 'estimation7', 'computing7', 'geometry7',
  'harder', 'harder2', 'bidmas', 'solving', 'problems']) Object.assign(W, require('../src/' + f + '.js'));
const REPS = Number(process.env.REPS || 200);
let checks = 0, fails = 0; const seen = new Set();
const ok = (c, m) => { checks++; if (!c) { fails++; if (!seen.has(m) && seen.size < 30) { seen.add(m); console.log('  ✗ ' + m); } } };
const NUM = /\d+(?:\.\d+)?/g;
const nums = (s) => (String(s).match(NUM) || []);
const close = (a, b) => Math.abs(Number(a) - Number(b)) < 1e-9;

// ---- rounding to n significant figures again, as a fraction of whole numbers: [numerator, denominator]
function sfExact(x, n) {
  const dec = x.includes('.') ? x.length - x.indexOf('.') - 1 : 0, digits = x.replace('.', '').replace(/^0+/, '');
  const N = BigInt(digits), drop = digits.length - n;
  if (drop <= 0) return [N, 10n ** BigInt(dec)];
  const p = 10n ** BigInt(drop); let q = N / p; if ((N % p) * 2n >= p) q += 1n;
  return [q * p, 10n ** BigInt(dec)];
}
const equalsFrac = (s, [num, den]) => { const dec = s.includes('.') ? s.length - s.indexOf('.') - 1 : 0; return BigInt(s.replace('.', '')) * den === num * 10n ** BigInt(dec); };
const sf1 = (x) => { const [n, d] = sfExact(String(x), 1); return Number(n) / Number(d); };
const sigCount = (s) => s.replace('.', '').replace(/^0+/, '').length;
// is a rounded number written the way the mark scheme wants it?
function wellWritten(A, n) {
  if (!/^\d+(\.\d+)?$/.test(A) || /^0\d/.test(A)) return false;
  if (A.includes('.')) return sigCount(A) === n;                       // 5.0, 0.050: exactly n figures, the end zero kept
  return sigCount(A.replace(/0+$/, '')) <= n;                           // 7000, 80000: the rest is place-holding zeros
}
const asked = (g) => { const m = g.match(/to (\d) significant figure/); return m ? Number(m[1]) : null; };
const calc = (a, op, b) => (op === '+' ? a + b : op === '−' ? a - b : op === '×' ? a * b : a / b);

// ---- 1. is the stated answer true?
function truth(p) {
  const g = p.given, sig = String(p.sig).replace(/^un:/, ''), A = String(p.answer), n = nums(g);
  const claim = (c) => ok(c, `not true: ${g} → ${A}  [${sig}]`);
  if (/^(rd|cx):/.test(sig)) { const x = /^rd/.test(sig) ? n[0] : sig.slice(3).split(',')[0], k = asked(g); return claim(g.includes(x) && equalsFrac(A, sfExact(x, k)) && wellWritten(A, k) && !close(A, x)); }
  if (/^sd:/.test(sig)) { const k = Number(g.match(/the (\d)/)[1]), x = n[1], d = x.replace('.', '').replace(/^0+/, ''); return claim(A === d[k - 1]); }
  if (/^ca:frac/.test(sig)) { const m = g.match(/\((\S+) ([×+]) (\S+)\) ÷ (\S+) by/); return claim(close(A, calc(sf1(m[1]), m[2], sf1(m[3])) / sf1(m[4]))); }
  if (/^ca:/.test(sig)) { const m = g.match(/of (\S+) ([+−×÷]) (\S+) by/); return claim(close(A, calc(sf1(m[1]), m[2], sf1(m[3])))); }
  if (/^ov:/.test(sig)) {
    const m = g.match(/estimates (\S+) ([+×÷]) (\S+) as (\S+) . (\S+) = (\S+)\./), real = calc(Number(m[1]), m[2], Number(m[3])), est = Number(m[6]);
    return claim(close(sf1(m[1]), m[4]) && close(sf1(m[3]), m[5]) && close(est, calc(Number(m[4]), m[2], Number(m[5]))) && est !== real && /^An overestimate/.test(A) === est > real && /^An (over|under)estimate/.test(A));
  }
  if (/^ck:tf/.test(sig)) { const m = g.match(/\?\s+(\S+) ([+×÷]) (\S+) ≈ (\S+)/), est = calc(sf1(m[1]), m[2], sf1(m[3])), t = close(est, m[4]); return claim(/^True/.test(A) === t && A.includes(`= ${est}`) && (t || est / Number(m[4]) >= 3 || Number(m[4]) / est >= 3)); }
  if (/^ck:abc/.test(sig)) {
    const m = g.match(/to (\S+) × (\S+) is one of these numbers:\s+(\S+),\s+(\S+),\s+(\S+)\s+Use/), c = [m[3], m[4], m[5]], ia = (m[1].split('.')[1] || '').length, ib = (m[2].split('.')[1] || '').length;
    const product = BigInt(m[1].replace('.', '')) * BigInt(m[2].replace('.', '')), est = sf1(m[1]) * sf1(m[2]);
    const exactOnes = c.filter((v) => equalsFrac(v, [product, 10n ** BigInt(ia + ib)]));
    return claim(exactOnes.length === 1 && exactOnes[0] === A && c.every((v) => v === A || Math.abs(Number(v) - est) > 2 * Math.abs(Number(A) - est)));
  }
  if (/^ck:point/.test(sig)) {
    const m = g.match(/^(\S+) × (\S+) = (\d+), but/), ia = (m[1].split('.')[1] || '').length, ib = (m[2].split('.')[1] || '').length, product = BigInt(m[1].replace('.', '')) * BigInt(m[2].replace('.', '')), est = sf1(m[1]) * sf1(m[2]);
    return claim(String(product) === m[3] && ia + ib > 0 && A !== m[3] && A.replace('.', '').replace(/^0+/, '') === m[3] && equalsFrac(A, [product, 10n ** BigInt(ia + ib)]) && Math.abs(Number(A) - est) < Math.abs(Number(A) * 10 - est) && Math.abs(Number(A) - est) < Math.abs(Number(A) / 10 - est));
  }
  if (/^ck:wrong/.test(sig)) { const a = Number(n[0]), b = Number(n[1]), shown = Number(n[2]), est = sf1(a) * sf1(b), right = shown === a * b; return claim(/^It could be right/.test(A) === right && A.includes(`= ${est} `) && (right ? est / shown > 0.7 && est / shown < 1.4 : shown / est > 5 || est / shown > 5)); }
  if (/^wd:pens/.test(sig)) return claim(close(A, sf1(n[0]) * sf1(n[1]) / 100) && /pounds/.test(g) && Number.isInteger(Number(n[0])) && Number.isInteger(Number(n[1])));
  if (/^wd:share/.test(sig)) return claim(close(A, sf1(n[0]) / sf1(n[1])) && Number.isInteger(Number(n[1])));
  if (/^wd:three/.test(sig)) return claim(close(A, sf1(n[0]) * sf1(n[1]) * sf1(n[2])));
  if (/^wd:(bags|wage|runners)/.test(sig)) return claim(close(A, sf1(n[0]) * sf1(n[1])) && Number.isInteger(Number(n[0])) && /^\d+\.\d\d$/.test(n[1]));
  ok(false, `no truth check for ${sig}`);
}

// ---- 2. every generator, every kind
function shape(p, name) {
  ok(p.subject === 'y7est' && p.sig && p.given && p.answer !== undefined, `${name}: missing fields`);
  ok(p.steps.length >= 2 && p.steps.length <= 6, `${name}: ${p.steps.length} steps`);
  p.steps.forEach((st, i) => {
    ok(st.pool && st.pool.length >= 3 && new Set(st.pool).size === st.pool.length, `${name} step ${i + 1}: fewer than three different options [${(st.pool || []).join(' | ')}] in ${p.given}`);
    ok(st.pool.filter((v) => st.check(v).correct).length === 1, `${name} step ${i + 1}: not exactly one right option [${st.pool.join(' | ')}]`);
    // two options that are the same number written two ways would both be right
    const asNum = st.pool.filter((v) => /^\d+(\.\d+)?$/.test(v)).map(Number); ok(new Set(asNum).size === asNum.length, `${name} step ${i + 1}: two options are the same number [${st.pool.join(' | ')}]`);
    ok(st.prompt && st.hint && st.why && st.resultText, `${name} step ${i + 1}: no prompt, hint, why or result`);
    ok(!/undefined|NaN|null|Infinity|e[+-]\d/.test(st.prompt + st.hint + st.why + st.resultText + st.pool.join()), `${name} step ${i + 1}: a hole in the text: ${st.prompt} ${st.pool.join()}`);
    ok(!/\d\.\d{7,}/.test(st.prompt + st.hint + st.why + st.resultText + st.pool.join()), `${name} step ${i + 1}: a floating-point tail: ${st.prompt} ${st.why} ${st.pool.join()}`);
  });
  const last = p.steps[p.steps.length - 1];
  ok(last.isAnswer && last.check(String(p.answer)).correct && last.longWay, `${name}: the last step is not the answer`);
  ok(!/undefined|NaN|null|\d\.\d{7,}/.test(p.given + p.answer + last.longWay), `${name}: a hole in the question: ${p.given}`);
}
const K = W._estKinds;
const GENS = [...K.ROUNDS.map((k) => ['estRound', k]), ...['small', 'dec', 'zerod', 'whole', undefined].map((k) => ['estSigDigit', k]), ['estContext', 'big'], ['estContext', 'small'], ['estContext'], ...K.CALCS.map((k) => ['estCalc', k]),
  ...K.OVERS.map((k) => ['estOver', k]), ...K.CHECKS.map((k) => ['estCheck', k]), ...K.WORDS.map((k) => ['estWord', k]), ['estRound'], ['estCalc'], ['estOver'], ['estCheck'], ['estWord']];
for (const [gen, kd] of GENS) for (let r = 0; r < REPS; r++) { const p = W[gen](kd); shape(p, `${gen}:${kd || 'any'}`); truth(p); }

// the rounding function itself, on the numbers from the class book and the textbook
for (const [x, n, want] of [['476', 1, '500'], ['7036', 2, '7000'], ['79975', 3, '80000'], ['993', 1, '1000'], ['993', 2, '990'], ['11.806', 2, '12'], ['674.81', 3, '675'], ['0.0672', 2, '0.067'], ['0.000555', 1, '0.0006'], ['0.0197', 2, '0.020'],
  ['3.068', 3, '3.07'], ['2.06', 1, '2'], ['2.06', 2, '2.1'], ['0.182', 1, '0.2'], ['6053', 2, '6100'], ['1236', 2, '1200'], ['4.96', 2, '5.0'], ['2.675', 3, '2.68'], ['19.96', 3, '20.0'], ['0.0996', 2, '0.10'], ['99.6', 2, '100']]) {
  ok(W._estRoundSF(x, n) === want, `${x} to ${n} s.f. came out as ${W._estRoundSF(x, n)}, not ${want}`);
  ok(equalsFrac(want, sfExact(x, n)), `the test's own rounding disagrees about ${x} to ${n} s.f.`);
}

// the slips are on offer
for (let r = 0; r < REPS; r++) {
  let p = W.estRound('small'), x = nums(p.given)[0], k = asked(p.given), last = p.steps[p.steps.length - 1];
  ok(p.steps[0].pool.includes('At the first digit after the decimal point') && p.steps[0].pool.includes('At the first digit that is not zero'), 'small numbers: the first step does not ask where the figures start');
  const zeros = x.match(/^0\.(0*)/)[1].length;
  if (zeros > 0) ok(p.steps[1].pool.some((v) => v.indexOf('|') < p.steps[1].pool.find((o) => p.steps[1].check(o).correct).indexOf('|')), `${x}: no line is offered that counts the front zeros [${p.steps[1].pool.join(' ')}]`);
  p = W.estRound('zerow'); x = nums(p.given)[0]; k = asked(p.given); last = p.steps[p.steps.length - 1];
  ok(x.slice(0, k).includes('0'), `${x} to ${k} s.f. keeps no zero`);
  ok(last.pool.some((v) => v !== p.answer && Number(v) < Number(p.answer) / 5), `${x}: the answer without its place-value zeros is not on offer [${last.pool.join(' ')}]`);
  p = W.estRound('nine'); ok(Number(p.answer) > Number(nums(p.given)[0]) && /0/.test(p.answer), `${p.given}: the 9 did not carry`);
  p = W.estRound('dec'); x = nums(p.given)[0]; k = asked(p.given); last = p.steps[p.steps.length - 1];
  ok(p.steps.length === 4 && /draw a line/.test(p.steps[1].prompt) && /digit just after the line/.test(p.steps[2].prompt), 'rounding does not follow the class method: start, line, next digit, answer');
  p = W.estCalc('mul'); const m = p.given.match(/of (\S+) × (\S+) by/); last = p.steps[p.steps.length - 1];
  ok(last.pool.includes(String(Math.round(Number(m[1]) * Number(m[2])))), `${p.given}: the exact answer is not on offer as a slip [${last.pool.join(' ')}]`);
  p = W.estWord('pens'); ok(p.steps[p.steps.length - 1].pool.includes(String(Number(p.answer) * 100)), 'pens: the answer left in pence is not on offer');
}
ok(W._estProblems.length === 10, 'there should be ten guided problems');

// ---- 3. the menu
const subj = W.SUBJECTS.find((s) => s.id === 'y7est');
ok(!!subj && subj.year === 7, 'no Year 7 estimation tile');
const y7 = W.SUBJECTS.filter((s) => s.year === 7).map((s) => s.id);
ok(y7.indexOf('y7est') > y7.indexOf('y7frac') && y7.indexOf('y7est') < y7.indexOf('y7num'), `Year 7 tiles are out of order: ${y7}`);
const SD = /significant figure of/, RD = /^Round \d/, RDW = /^Round \d+ to/, RDD = /^Round \d+\.\d+ to/, CX = /Round this number/, CA = /^Estimate the value of/, OV = /bigger or smaller than the exact/, TF = /^True or false/, ABC = /is one of these numbers|decimal point has been left out/, WR = /on a calculator/, WD = /Estimate (the total|how much|\w+'s pay)/;
const LESSONS = { 'est7-les1': [SD, RDW, RDW, RDW, RDW, RDW, RDW, RDW, RD, CX], 'est7-les2': [SD, RDD, RDD, RDD, RDD, RDD, RDD, RDD, RDD, CX], 'est7-les3': Array(10).fill(CA), 'est7-les4': [OV, OV, OV, TF, TF, ABC, ABC, ABC, ABC, WR], 'est7-les5': Array(10).fill(WD) };
for (const [id, kinds] of Object.entries(LESSONS)) for (let r = 0; r < 20; r++) {
  const mm = W.buildMatchFor('y7est', id, 10);
  ok(mm.length === 10 && new Set(mm.map((p) => p.sig)).size === 10, `${id}: not ten different questions`);
  mm.forEach((p, i) => ok(kinds[i].test(p.given), `${id} Q${i + 1}: "${p.given}" is out of place`));
}
const ps = W.buildMatchFor('y7est', 'est7-ps', 10);
ok(ps.length === 10 && new Set(ps.map((p) => p.sig)).size === 10, 'the ten problems are not ten different questions');
const main = subj.levels.filter((l) => !l.drill), drills = subj.levels.filter((l) => l.drill);
ok(main.length === 12 && drills.length === 16 && subj.levels.findIndex((l) => l.drill) === main.length, `menu: ${main.length} main buttons, ${drills.length} drills`);
ok(new Set(subj.levels.map((l) => l.id)).size === subj.levels.length, 'a level id repeats');
for (const l of subj.levels) { const mm = W.buildMatchFor('y7est', l.id, l.len || 10); ok(mm.length === (l.len || 10), `${l.id}: a match of ${mm.length}`); mm.forEach((p) => { ok(p.subject === 'y7est', `${l.id}: a question from another tile`); truth(p); }); }
const appSrc = require('fs').readFileSync(require('path').join(__dirname, '../src/app.js'), 'utf8');
ok(/\by7est: 'Estimation'/.test(appSrc) && /\by7est: 'ESTIMATE'/.test(appSrc), 'app.js has no short name for the estimation tile');
// old phones: a regular-expression lookbehind stops the whole file from loading
ok(!/\(\?<[=!]/.test(require('fs').readFileSync(require('path').join(__dirname, '../src/estimation7.js'), 'utf8')), 'estimation7.js uses a lookbehind');

// ---- 4. the six exams
const exams = subj.levels.filter((l) => l.exam);
ok(exams.length === 6, `${exams.length} exams: there should be six`);
const KIND = [SD, RDW, RDW, RDW, RDD, RDD, RDD, RDD, RD, CX, CA, CA, CA, CA, /\(.* × .*\) ÷/, /\(.* \+ .*\) ÷/, OV, TF, ABC, WR];
for (const l of exams) for (let r = 0; r < Math.max(5, REPS / 20); r++) {
  const paper = W.buildMatchFor('y7est', l.id);
  ok(paper.length === 22 && l.len === 22 && paper.slice(20).every((p) => p.bonus) && paper.slice(0, 20).every((p) => !p.bonus), `${l.name}: not 20 + 2`);
  ok(new Set(paper.map((p) => p.sig)).size === 22, `${l.name}: a question repeats`);
  ok(String(paper[20].sig).split(':')[2] !== String(paper[21].sig).split(':')[2], `${l.name}: the two bonus questions are the same kind`);
  paper.forEach((p, i) => {
    const q = `${l.name} Q${i + 1}`, st = p.steps[0];
    ok(p.steps.length === 1 && st.isAnswer && p.examNo === i + 1 && p.subject === 'y7est', `${q}: not one numbered answer step`);
    ok(i >= 20 || KIND[i].test(p.given), `${q}: "${p.given}" is not what the blueprint puts there`);
    ok(i < 20 || (WD.test(p.given) && p.given.length > 50), `${q}: a bonus question should be a worded problem`);
    ok(st.pool.length >= 3 && st.pool.filter((v) => st.check(v).correct).length === 1, `${q}: not exactly one right option [${st.pool.join(' | ')}]`);
    ok(st.check(String(p.answer)).correct && (st.hint || '').includes(String(p.answer)), `${q}: the hint does not give the answer`);
    truth(p);
  });
}

// ---- typed answers: a plain number is typed, not chosen (test-typed.js covers the other kinds)
for (const l of exams) for (let r = 0; r < 5; r++) for (const p of W.buildMatchFor('y7est', l.id)) {
  const st = p.steps[0], numeric = /^−?\d+(\.\d+)?$/.test(String(p.answer));
  ok(!numeric || st.mode === 'type', `${l.name}: "${p.given}" (answer ${p.answer}) is ${st.mode}`);
  if (!numeric) continue;
  const A = String(p.answer), n = Number(A);
  // 5.0 may be typed as 5, and 0.050 as 0.05: the number is what is marked
  ok(st.check(A).correct && st.check(` ${A} `).correct && st.check(String(n)).correct && st.check(A.includes('.') ? A + '0' : A + '.0').correct, `typed: ${A} is refused in one of its spellings`);
  const off = n === 0 ? [1, 2] : [n * 10, n / 10];
  ok(!st.check(String(off[0])).correct && !st.check(String(off[1])).correct && !st.check('').correct && !st.check(`£${A}`).correct, `typed: a wrong entry is accepted for ${A}`);
  const miss = st.check(String(off[0])); ok(miss.id === 'g7-say' && !new RegExp(`(^|[^\\d.])${A.replace('.', '\\.')}([^\\d.]|$)`).test(miss.ctx.msg), `typed: the wrong-answer message gives ${A} away`);
}

console.log(`\n${checks} checks, ${fails} failure(s)`);
process.exit(fails ? 1 : 0);
