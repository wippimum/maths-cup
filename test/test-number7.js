/* test-number7.js — Year 7 Topic 6, Number (number7.js) and its exam.

   What has to hold:
     · every answer is TRUE, worked out here a second way from the question as printed:
       factors by trial division, primes by trial division, HCF by Euclid, LCM by counting up
     · every step offers at least three options and exactly one is accepted
     · the slips the module is built against are on offer (a 4 left in a product of primes,
       the two numbers multiplied for the LCM, the LCM offered where the HCF is wanted)
     · the drawings agree with the numbers
     · an exam is 20 + 2, one step each, and the lessons run in order

   Run: node test/test-number7.js */
const W = {};
for (const f of ['numbers', 'format', 'fraction', 'mathfmt', 'unaided', 'parser', 'explanations', 'figures', 'steps', 'topics',
  'topics2', 'topics3', 'topics4', 'topics5', 'primes', 'coords', 'numeracy1', 'algebra1', 'curriculum1', 'curriculum2', 'year7', 'fracexam7', 'algebra7', 'sequences7', 'equations7', 'number7', 'estimation7', 'computing7', 'geometry7',
  'harder', 'harder2', 'bidmas', 'solving', 'problems']) Object.assign(W, require('../src/' + f + '.js'));
const REPS = Number(process.env.REPS || 200);
let checks = 0, fails = 0; const seen = new Set();
const ok = (c, m) => { checks++; if (!c) { fails++; if (!seen.has(m) && seen.size < 30) { seen.add(m); console.log('  ✗ ' + m); } } };
const nums = (s) => (String(s).match(/\d+/g) || []).map(Number);

// ---- arithmetic done again, the slow way, sharing nothing with the module
const divides = (d, n) => Math.floor(n / d) * d === n;
const factors = (n) => { const r = []; for (let d = 1; d <= n; d++) if (divides(d, n)) r.push(d); return r; };
const prime = (n) => factors(n).length === 2;
const hcf = (...v) => { let g = Math.min(...v); while (!v.every((x) => divides(g, x))) g--; return g; };
const lcmOf = (...v) => { let m = Math.max(...v); while (!v.every((x) => divides(x, m))) m++; return m; };
const SUPS = { '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9 };
// "2³ × 3 × 5" → { value, primes: [2, 2, 2, 3, 5], onlyPrimes }
function readForm(s) {
  const out = []; let onlyPrimes = true;
  for (const part of String(s).split(' × ')) {
    const m = part.match(/^(\d+)([²³⁴⁵⁶⁷⁸⁹])?$/); if (!m) return null;
    const p = Number(m[1]), e = m[2] ? SUPS[m[2]] : 1; if (!prime(p)) onlyPrimes = false;
    for (let i = 0; i < e; i++) out.push(p);
  }
  return { value: out.reduce((a, b) => a * b, 1), primes: out.sort((a, b) => a - b), onlyPrimes };
}
const isIndexForm = (s) => { const parts = String(s).split(' × ').map((p) => parseInt(p, 10)); return parts.every((p, i) => i === 0 || p > parts[i - 1]); };
const candidates = (g) => nums(g.split('?')[1]);
const circled = (svg) => { const out = [], re = /<circle[^>]*r="15"[^>]*\/><text[^>]*>([^<]+)<\/text>/g; let m; while ((m = re.exec(svg))) out.push(m[1]); return out; };
const vennRows = (svg) => { const by = { 88: [], 170: [], 252: [] }, re = /<text x="(\d+)" y="\d+" font-size="17"[^>]*>(\d+)<\/text>/g; let m; while ((m = re.exec(svg))) by[Number(m[1]) < 130 ? 88 : Number(m[1]) < 212 ? 170 : 252].push(Number(m[2])); return by; };
const mul = (a) => a.reduce((x, y) => x * y, 1);

// ---- 1. is the stated answer true?
function truth(p) {
  const g = p.given, sig = String(p.sig).replace(/^un:/, ''), A = String(p.answer), n = nums(g), a = Number(A);
  const claim = (c) => ok(c, `not true: ${g} → ${A}  [${sig}]`);
  if (/^fa:is/.test(sig)) { const c = candidates(g); return claim(c.length === 4 && c.filter((d) => divides(d, n[0])).length === 1 && divides(a, n[0]) && c.includes(a)); }
  if (/^fa:(list|rows)/.test(sig)) return claim(A === factors(n[0]).join(', '));
  if (/^fa:pairs/.test(sig)) return claim(a === factors(n[0]).length);
  if (/^fa:common/.test(sig)) return claim(A === factors(n[0]).filter((d) => divides(d, n[1])).join(', '));
  if (/^mu:list/.test(sig)) return claim(A === [1, 2, 3, 4, 5].map((k) => k * n[0]).join(', '));
  if (/^mu:nth/.test(sig)) return claim(a === n[0] * n[1]);
  if (/^mu:range/.test(sig)) { const inside = []; for (let v = n[1] + 1; v < n[2]; v++) if (divides(n[0], v)) inside.push(v); return claim(inside.length === 1 && inside[0] === a); }
  if (/^mu:between/.test(sig)) { const inside = []; for (let v = n[1] + 1; v < n[2]; v++) if (divides(n[0], v)) inside.push(v); return claim(inside.length >= 3 && A === inside.join(', ')); }
  if (/^mu:shared/.test(sig)) { const inside = []; for (let v = 1; v < n[2]; v++) if (divides(n[0], v) && divides(n[1], v)) inside.push(v); return claim(inside.length >= 2 && n[2] <= 100 && A === inside.join(', ')); }
  if (/^mu:common/.test(sig)) { const c = candidates(g); return claim(c.length === 4 && c.filter((v) => divides(n[0], v) && divides(n[1], v)).length === 1 && divides(n[0], a) && divides(n[1], a) && c.includes(a)); }
  if (/^pr:which/.test(sig)) return claim(n.length === 4 && n.filter(prime).length === 1 && prime(a) && n.includes(a));
  if (/^pr:not/.test(sig)) return claim(n.length === 4 && n.filter((v) => !prime(v)).length === 1 && !prime(a) && n.includes(a));
  if (/^pr:count/.test(sig)) { let c = 0; for (let v = n[0] + 1; v < n[1]; v++) if (prime(v)) c++; return claim(a === c && c > 0); }
  if (/^pr:why/.test(sig)) { const m = nums(A); return claim(!prime(n[0]) && m[0] * m[1] === n[0] && m[2] === n[0] && m[0] > 1 && m[1] > 1); }
  if (/^pr:one/.test(sig)) return claim(/^No\. It has only one factor/.test(A) && factors(1).length === 1);
  if (/^dv:digit/.test(sig)) { const m = g.match(/(\d)□(\d)/); const fits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => divides(9, Number(m[1] + d + m[2]))); return claim(fits.length === 1 && fits[0] === a); }
  if (/^dv:/.test(sig)) { const d = n[0], c = candidates(g); return claim(c.length === 4 && c.filter((v) => divides(d, v)).length === 1 && divides(d, a) && c.includes(a)); }
  if (/^tr:(small|index|big)/.test(sig)) {
    const F = readForm(A); claim(!!F && F.value === n[0] && F.onlyPrimes && isIndexForm(A));
    if (p.diagram) { const c = circled(p.diagram); ok(c.length === F.primes.length && c.every((v) => v === '?') && p.diagram.includes(`>${n[0]}<`), `${sig}: the blank tree does not fit ${n[0]}`); }
    return;
  }
  if (/^tr:read/.test(sig)) { const c = circled(p.diagram || '').map(Number); return claim(c.length >= 3 && c.every(prime) && mul(c) === a && !p.diagram.includes(`>${a}<`)); }
  if (/^tr:value/.test(sig)) { const F = readForm(g.match(/factors is (.+?)\. What/)[1]); return claim(!!F && F.onlyPrimes && F.value === a); }
  if (/^tr:square/.test(sig)) {
    const F = readForm(g.match(/= (.+?)\. What/)[1]), sq = (v) => Number.isInteger(Math.sqrt(v)); let k = 1; while (!sq(n[0] * k)) k++;
    return claim(!!F && F.value === n[0] && k === a && a > 1);
  }
  if (/^li:(hcf|coprime)/.test(sig)) return claim(a === hcf(...n));
  if (/^li:lcm/.test(sig)) return claim(a === lcmOf(...n));
  if (/^ve:num/.test(sig)) { const V = vennRows(p.diagram); return claim([...V[88], ...V[170], ...V[252]].every(prime) && mul([...V[88], ...V[170]]) === a && V[170].length > 0 && hcf(a, mul([...V[170], ...V[252]])) === mul(V[170])); }
  if (/^ve:/.test(sig)) {
    const wantH = /HCF/.test(g), x = /^ve:i/.test(sig) ? nums(g.match(/of (\d+) and (\d+)\.$/)[0]) : n.slice(-2);
    claim(a === (wantH ? hcf(x[0], x[1]) : lcmOf(x[0], x[1])));
    if (/^ve:i/.test(sig)) { const m = g.match(/^(\d+) = (.+?) and (\d+) = (.+?)\. Use/); ok(readForm(m[2]).value === Number(m[1]) && readForm(m[4]).value === Number(m[3]) && readForm(m[2]).onlyPrimes && readForm(m[4]).onlyPrimes, `${sig}: a printed factorisation is wrong`); }
    if (/^ve:read/.test(sig)) { const V = vennRows(p.diagram); ok(mul([...V[88], ...V[170]]) === x[0] && mul([...V[170], ...V[252]]) === x[1] && mul(V[170]) === hcf(x[0], x[1]) && [...V[88], ...V[170], ...V[252]].every(prime), `${sig}: the Venn diagram does not fit ${x}`); }
    else if (p.diagram) ok(vennRows(p.diagram)[170].length === 0 && p.diagram.includes(`>${x[0]}<`), `${sig}: the blank Venn diagram is not blank`);
    return;
  }
  if (/^wd:plates/.test(sig)) { const h = hcf(n[0], n[1]); return claim(h > 1 && a === n[0] / h + n[1] / h); }
  if (/^wd:(buses|laps|visits|packs|piles):/.test(sig)) return claim(a === lcmOf(n[0], n[1]));
  if (/^wd:packs2/.test(sig)) return claim(a * n[1] === lcmOf(n[0], n[1]));
  if (/^wd:range/.test(sig)) { const inside = []; for (let v = n[0] + 1; v < n[1]; v++) if (divides(n[2], v) && divides(n[3], v)) inside.push(v); return claim(inside.length === 1 && inside[0] === a); }
  if (/^wd:(bags|ribbon|tiles|teams):/.test(sig)) return claim(a === hcf(n[0], n[1]) && a > 1);
  if (/^wd:bags2/.test(sig)) return claim(a * hcf(n[0], n[1]) === n[0]);
  ok(false, `no truth check for ${sig}`);
}

// ---- 2. every generator, every kind
function shape(p, name) {
  ok(p.subject === 'y7num' && p.sig && p.given && p.answer !== undefined, `${name}: missing fields`);
  ok(p.steps.length >= 2 && p.steps.length <= 8, `${name}: ${p.steps.length} steps`);
  p.steps.forEach((st, i) => {
    ok(st.pool && st.pool.length >= 3 && new Set(st.pool).size === st.pool.length, `${name} step ${i + 1}: fewer than three different options [${(st.pool || []).join(' | ')}]`);
    ok(st.pool.filter((v) => st.check(v).correct).length === 1, `${name} step ${i + 1}: not exactly one right option [${st.pool.join(' | ')}]`);
    ok(st.prompt && st.hint && st.why && st.resultText, `${name} step ${i + 1}: no prompt, hint, why or result`);
    ok(!/undefined|NaN|null/.test(st.prompt + st.hint + st.why + st.resultText + st.pool.join()), `${name} step ${i + 1}: a hole in the text`);
  });
  const last = p.steps[p.steps.length - 1];
  ok(last.isAnswer && last.check(String(p.answer)).correct && last.longWay, `${name}: the last step is not the answer`);
  ok(!/undefined|NaN|null/.test(p.given + p.answer + last.longWay), `${name}: a hole in the question`);
  ok(!/[.,]\d{3}|\d \d{3}/.test(p.given.replace(/\d+:\d+/, '')) || /□/.test(p.given), `${name}: a number is written with a separator`);
}
const K = W._numKinds;
const GENS = { numFactors: K.FACTORS, numMultiples: K.MULTIPLES, numPrime: K.PRIMES, numDivis: K.DIVIS, numTree: K.TREES, numList: K.LISTS, numVenn: K.VENNS, numWord: K.WORDS };
for (const [gen, kinds] of Object.entries(GENS)) for (const kd of kinds) for (let r = 0; r < REPS; r++) { const p = W[gen](kd); shape(p, `${gen}:${kd}`); truth(p); }
for (const gen of Object.keys(GENS)) for (let r = 0; r < REPS; r++) { const p = W[gen](); shape(p, gen); truth(p); }

// the slips are on offer
for (let r = 0; r < REPS; r++) {
  let p = W.numTree('index'), last = p.steps[p.steps.length - 1];
  ok(last.pool.some((v) => { const F = readForm(v); return v !== p.answer && F && !F.onlyPrimes && F.value === nums(p.given)[0]; }), `tree: no option leaves a 4, 6 or 9 in the product [${last.pool.join(' | ')}]`);
  ok(/smallest prime/i.test(p.steps[0].prompt) && p.steps[0].pool.includes('1'), 'tree: 1 is not offered as a prime to start with');
  p = W.numVenn('lcm'); last = p.steps[p.steps.length - 1]; const n = nums(p.given);
  ok(last.pool.includes(String(n[0] * n[1])) && last.pool.includes(String(hcf(n[0], n[1]))), `Venn LCM: a × b and the HCF are not both on offer [${last.pool.join(' | ')}]`);
  p = W.numVenn('hcf'); ok(p.steps[p.steps.length - 1].pool.includes(String(lcmOf(...nums(p.given)))), 'Venn HCF: the LCM is not on offer');
  p = W.numWord(); const w = p.steps[0];
  ok(w.pool.some((v) => /^The HCF/.test(v)) && w.pool.some((v) => /^The LCM/.test(v)) && /^The (HCF|LCM)/.test(w.pool.find((v) => w.check(v).correct)), 'word problem: the first step does not ask HCF or LCM');
  ok(K.WORD_LCM.includes(String(p.sig).split(':')[1]) === /^The LCM/.test(w.pool.find((v) => w.check(v).correct)), `${p.sig}: the wrong one of HCF and LCM is marked right`);
  p = W.numPrime('which'); ok(nums(p.given).filter((v) => !prime(v) && v % 2 === 1).length === 3, 'prime: the wrong options should be odd numbers that look prime');
  p = W.numTree('value'); ok(p.steps[0].pool.includes(String(nums(p.steps[0].prompt)[0] * SUPS[p.steps[0].prompt.match(/[²³⁴⁵⁶⁷⁸⁹]/)[0]])), `value: base × power is not on offer [${p.steps[0].prompt}]`);
}
ok(W._numProblems.length === 10, 'there should be ten guided problems');

// ---- 3. the menu
const subj = W.SUBJECTS.find((s) => s.id === 'y7num');
ok(!!subj && subj.year === 7, 'no Year 7 number tile');
const FA = /factor of|factors of|factors does|equal rows/, MU = /multiples? of/, PR = /prime/, DV = /divisible by/, TR = /product of its prime factors|factor tree|square number/, HL = /highest common factor|lowest common multiple|HCF|LCM/;
const LC = /Bus A|library|Burgers|lap of|between \d+ and \d+|marbles/, HC = /sweets|ribbons|floor|teams|carrots/, WD = new RegExp(LC.source + '|' + HC.source);
const LESSONS = { 'num7-les1': [FA, FA, FA, MU, MU, MU, PR, PR, PR, PR], 'num7-les2': Array(10).fill(DV), 'num7-les3': Array(10).fill(TR), 'num7-les4': Array(10).fill(HL), 'num7-les5': [LC, HC, LC, HC, LC, HC, LC, HC, WD, LC] };
for (const [id, kinds] of Object.entries(LESSONS)) for (let r = 0; r < 20; r++) {
  const mm = W.buildMatchFor('y7num', id, 10);
  ok(mm.length === 10 && new Set(mm.map((p) => p.sig)).size === 10, `${id}: not ten different questions`);
  mm.forEach((p, i) => ok(kinds[i].test(p.given), `${id} Q${i + 1}: "${p.given}" is out of place`));
}
const ps = W.buildMatchFor('y7num', 'num7-ps', 10);
ok(ps.length === 10 && new Set(ps.map((p) => String(p.sig).split(':').slice(0, 2).join(':'))).size >= 9, 'the ten problems are not different kinds');
const main = subj.levels.filter((l) => !l.drill), drills = subj.levels.filter((l) => l.drill);
ok(main.length === 12 && drills.length === 16 && subj.levels.findIndex((l) => l.drill) === main.length, `menu: ${main.length} main buttons, ${drills.length} drills`);
ok(new Set(subj.levels.map((l) => l.id)).size === subj.levels.length, 'a level id repeats');
for (const l of subj.levels) { const mm = W.buildMatchFor('y7num', l.id, l.len || 10); ok(mm.length === (l.len || 10), `${l.id}: a match of ${mm.length}`); mm.forEach((p) => { ok(p.subject === 'y7num', `${l.id}: a question from another tile`); truth(p); }); }
const appSrc = require('fs').readFileSync(require('path').join(__dirname, '../src/app.js'), 'utf8');
ok(/\by7num: 'Number'/.test(appSrc) && /\by7num: 'WORK OUT'/.test(appSrc), 'app.js has no short name for the number tile');

// ---- 4. the six exams
const exams = subj.levels.filter((l) => l.exam);
ok(exams.length === 6, `${exams.length} exams: there should be six`);
const TREE = /^Write \d+ as a product/;
const KIND = [FA, MU, MU, PR, PR, DV, DV, /□/, TREE, TREE, /What is the number\?$/, /^Find the highest/, /^Find the lowest/, /^The Venn diagram/, /^The Venn diagram.*LCM/,
  TREE, /^Use prime factors.*HCF/, /^Use prime factors.*LCM/, HL, /square number/];
for (const l of exams) for (let r = 0; r < Math.max(5, REPS / 20); r++) {
  const paper = W.buildMatchFor('y7num', l.id);
  ok(paper.length === 22 && l.len === 22 && paper.slice(20).every((p) => p.bonus) && paper.slice(0, 20).every((p) => !p.bonus), `${l.name}: not 20 + 2`);
  ok(new Set(paper.map((p) => p.sig)).size === 22, `${l.name}: a question repeats`);
  const b = paper.slice(20).map((p) => LC.test(p.given));
  ok(b[0] !== b[1], `${l.name}: the two bonus questions should be one LCM story and one HCF story`);
  paper.forEach((p, i) => {
    const q = `${l.name} Q${i + 1}`, st = p.steps[0];
    ok(p.steps.length === 1 && st.isAnswer && p.examNo === i + 1 && p.subject === 'y7num', `${q}: not one numbered answer step`);
    ok(i >= 20 || KIND[i].test(p.given), `${q}: "${p.given}" is not what the blueprint puts there`);
    ok(i < 20 || (WD.test(p.given) && p.given.length > 60), `${q}: a bonus question should be a story`);
    ok(!TREE.test(p.given) || !p.diagram, `${q}: an exam tree question shows the shape of the tree`);
    ok(!/Venn diagram shows|tree for a number is shown/.test(p.given) || /<svg/.test(p.diagram || ''), `${q}: a diagram question with no picture`);
    ok(st.pool.length >= 3 && st.pool.filter((v) => st.check(v).correct).length === 1, `${q}: not exactly one right option [${st.pool.join(' | ')}]`);
    ok(st.check(String(p.answer)).correct && (st.hint || '').includes(String(p.answer)), `${q}: the hint does not give the answer`);
    truth(p);
  });
}
// the first bonus question is not always the same kind of story
ok(new Set(exams.map((l) => LC.test(W.buildMatchFor('y7num', l.id)[20].given))).size === 2, 'bonus 1 is always the same one of HCF and LCM');

// ---- typed answers: a plain number is typed, not chosen (test-typed.js covers the other kinds)
for (const l of exams) for (let r = 0; r < 5; r++) for (const p of W.buildMatchFor('y7num', l.id)) {
  const st = p.steps[0], numeric = /^−?\d+(\.\d+)?$/.test(String(p.answer));
  ok(!numeric || st.mode === 'type', `${l.name}: "${p.given}" (answer ${p.answer}) is ${st.mode}`);
  if (!numeric) continue;
  const A = String(p.answer), n = Number(A);
  ok(st.check(A).correct && st.check(` ${A} `).correct && st.check(n.toFixed(1)).correct, `typed: ${A} is refused in one of its spellings`);
  ok(!st.check(String(n + 1)).correct && !st.check('').correct && !st.check(`${A} cm`).correct, `typed: a wrong entry is accepted for ${A}`);
  const miss = st.check(String(n + 1)); ok(miss.id === 'g7-say' && !new RegExp(`(^|[^\\d.−])${A}([^\\d.]|$)`).test(miss.ctx.msg), `typed: the wrong-answer message gives ${A} away`);
  // everything needed to answer is in the question itself, since no options are shown
  ok(!/^Which one/.test(p.given) || candidates(p.given).includes(n), `typed: "${p.given}" needs its options and they are hidden`);
}

console.log(`\n${checks} checks, ${fails} failure(s)`);
process.exit(fails ? 1 : 0);
