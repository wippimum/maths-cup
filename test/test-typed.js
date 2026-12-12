/* test-typed.js — typed answers in the Year 7 exams (build 66).

   A real paper offers no options, so an exam here offers none wherever a machine can mark
   what is typed: numbers, fractions, lists, prime products and algebra. This suite holds
   the marking to four promises:

     · the right answer is accepted in every spelling a child would reasonably type
     · a wrong answer is refused, and the message never contains the right one
     · the right value in the wrong form is told so, not marked right and not marked "wrong"
     · nothing on a typed question holds the answer: no cards, no decoys

   and checks every exam of every Year 7 tile: each typed question accepts its own answer,
   and whatever keeps its options is a sentence, a name or a "which of these".

   Run: node test/test-typed.js */
const path = '../src/';
const W = {};
for (const f of ['numbers', 'format', 'fraction', 'mathfmt', 'unaided', 'parser', 'explanations', 'figures', 'steps', 'topics',
  'topics2', 'topics3', 'topics4', 'topics5', 'primes', 'coords', 'numeracy1', 'algebra1', 'curriculum1', 'curriculum2', 'year7', 'fracexam7', 'algebra7', 'sequences7', 'equations7', 'number7', 'estimation7', 'computing7', 'geometry7',
  'harder', 'harder2', 'bidmas', 'solving', 'problems']) {
  Object.assign(W, require(path + f + '.js'));
}
const REPS = Number(process.env.REPS || 40);
let checks = 0, fails = 0, shown = 0;
const ok = (c, m) => { checks++; if (!c) { fails++; if (shown++ < 25) console.log('  ✗ ' + m); } };

// a one-step question with options, as an exam hands it to typedFrom
const q = (given, answer, extra) => Object.assign({ given, answer, steps: [{ pool: [answer, 'zzz'], check: (v) => ({ correct: String(v) === String(answer) }), hint: `The answer is ${answer}.`, isAnswer: true }] }, extra || {});
const typed = (given, answer, extra) => W.typedFrom(q(given, answer, extra)).steps[0];
const right = (st, ...vs) => vs.forEach((v) => ok(st.check(v).correct === true, `"${v}" should be accepted`));
const wrong = (st, A, ...vs) => vs.forEach((v) => { const r = st.check(v); ok(r.correct === false, `"${v}" should be refused (answer ${A})`); ok(r.id === 'empty' || (r.id === 'g7-say' && !r.ctx.msg.includes(A)), `the message for "${v}" gives away ${A}: ${r.ctx && r.ctx.msg}`); });
const says = (st, v, re) => { const r = st.check(v); ok(!r.correct && re.test((r.ctx || {}).msg || ''), `"${v}" should be answered with ${re}, got: ${(r.ctx || {}).msg}`); };

// ---- kinds
const kind = (given, answer, extra) => W.typedKind(q(given, answer, extra));
ok(kind('Solve 2x = 30', 15) === 'num' && kind('Find x', 'x = 15') === 'num' && kind('Find the angle', '74°') === 'num' && kind('Work out', '−3.5') === 'num', 'numbers are not all typed');
ok(kind('Work out 1/2 + 1/4', '3/4') === 'frac' && kind('Work out', '2 3/4') === 'frac', 'fractions are not typed');
ok(kind('List the factors of 6', '1, 2, 3, 6') === 'list' && kind('Order them', '1/3, 1/2, 3/4') === 'list', 'lists are not typed');
ok(kind('Write 120 as a product of primes', '2³ × 3 × 5') === 'primes', 'prime products are not typed');
ok(kind('Simplify', '3x + 2') === 'expr' && kind('Find the nth term', '−4n + 23') === 'expr' && kind('Write a formula', 'C = 5h + 25') === 'expr' && kind('Simplify', '4p² + 6p − 1') === 'expr' && kind('Simplify', 'a/3') === 'expr', 'algebra is not typed');
for (const [g, a] of [['Is it an overestimate?', 'An overestimate: both were rounded up'], ['What kind of sequence?', 'arithmetic'], ['Are the lines parallel?', 'not parallel'], ['Which angle is ∠RQP?', 'p'], ['Which of these means 3 more than n?', 'n + 3'], ['What does 5a mean?', '5 × a'], ['Factorise 6x + 9', '3(2x + 3)'], ['Write 1/6 as a decimal', '0.1666…'], ['How do we write it?', 'AB ∥ DC']])
  ok(kind(g, a) === null, `"${g}" → ${a} should keep its options`);
ok(kind('Which angle is alternate to c?', 'f') === null && kind('Tom has 3 pens, which is 2 more than Sam. How many has Sam?', 1) === 'num', 'the "which" guard is wrong');
ok(kind('Solve', 15, { noType: true }) === null && W.typedFrom(q('Is it?', 'yes')).steps[0].mode !== 'type', 'noType or a word answer is typed');
{ const p = q('Solve', 15); p.steps[0].pieces = ['1', '5']; p.steps[0].distractors = ['7']; const st = W.typedFrom(p).steps[0]; ok(st.mode === 'type' && !st.pieces && !st.distractors && st.keys.length && p.steps[0].pieces, 'cards survive on a typed step, or the original was changed'); }

// ---- numbers
let st = typed('Solve', '−3.5');
right(st, '−3.5', '-3.5', ' −3.5 ', '−3.50', 'x = −3.5', 'x=-3.5'); wrong(st, '−3.5', '3.5', '−3', '', '−35'); says(st, '−3.5 cm', /just the number/);
st = typed('Find the angle', '74°'); right(st, '74', '74°', '74.0'); wrong(st, '74', '75', '106', '');
st = typed('Find x', 'x = 15'); right(st, '15', 'x = 15', 'x=15'); wrong(st, '15', '16', '51');

// ---- fractions
st = typed('Work out', '3/4');
right(st, '3/4', ' 3 / 4 ', '3 /4'); wrong(st, '3/4', '4/3', '1/4', '', '2/4');
says(st, '6/8', /cancel/); says(st, '0.75', /as a fraction/); says(st, '3/0', /Type a fraction/); says(st, 'three quarters', /Type a fraction/);
st = typed('Work out', '2 3/4');
right(st, '2 3/4', '2  3/4'); says(st, '11/4', /mixed number/); says(st, '1 7/4', /mixed number/); says(st, '2 6/8', /cancel/); wrong(st, '2 3/4', '3 2/4', '23/4', '2 1/4');
st = typed('Write as an improper fraction', '11/4'); right(st, '11/4'); says(st, '2 3/4', /top-heavy/); says(st, '22/8', /cancel/);
st = typed('Work out', '−1/2'); right(st, '−1/2', '-1/2'); wrong(st, '−1/2', '1/2');

// ---- lists
st = typed('List the first four multiples of 3', '3, 6, 9, 12');
right(st, '3, 6, 9, 12', '3,6,9,12', '3 6 9 12', '3; 6; 9; 12'); wrong(st, '3, 6, 9, 12', '3, 6, 9', '3, 6, 9, 13', '', '3, 6, 9, 12, 15');
says(st, '12, 9, 6, 3', /wrong order/); says(st, '3, six', /comma/);
st = typed('List the factors of 12', '1, 2, 3, 4, 6, 12', { anyOrder: true });
right(st, '1, 2, 3, 4, 6, 12', '12, 6, 4, 3, 2, 1', '1 12 2 6 3 4'); says(st, '1, 2, 3, 4, 6', /not complete/); says(st, '1, 1, 2, 3, 4, 6, 12', /twice/); wrong(st, '1, 2, 3, 4, 6, 12', '1, 2, 3, 4, 5, 6, 12', '1, 2, 3, 4, 6, 8, 12');
st = typed('Put in order, smallest first', '1/3, 1/2, 3/4'); right(st, '1/3, 1/2, 3/4', '1/3,1/2,3/4', '2/6, 1/2, 3/4'); says(st, '1/2, 1/3, 3/4', /wrong order/); wrong(st, '1/3, 1/2, 3/4', '1/3, 1/2');

// ---- prime products
st = typed('Write 120 as a product of primes in index form', '2³ × 3 × 5');
right(st, '2³ × 3 × 5', '2³×3×5', '5 × 3 × 2³', '2^3 x 3 x 5', '2^3 * 3 * 5');
says(st, '2 × 2 × 2 × 3 × 5', /index form/); says(st, '8 × 3 × 5', /8 is not a prime/); says(st, '2³ × 15', /15 is not a prime/); says(st, '1 × 2³ × 3 × 5', /does not belong/); says(st, '2² × 3 × 5', /multiplies to 60/); says(st, '120', /120 is not a prime/); says(st, 'two', /with × between/);
wrong(st, '2³ × 3 × 5', '2² × 3 × 5', '', '2³ × 3');

// ---- algebra
st = typed('Simplify 5x + 2 − 2x', '3x + 2');
right(st, '3x + 2', '3x+2', '2 + 3x', '3X + 2', '2+3x', '+3x + 2'); wrong(st, '3x + 2', '3x − 2', '2x + 3', '5x', '', '3x', '3 + 2x');
says(st, '5x + 2 − 2x', /not fully simplified/); says(st, '3 × x + 2', /leave out the ×/); says(st, 'x3 + 2', /FRONT/); says(st, '(3x + 2)', /brackets/); says(st, 'y = 3x + 2', /without an = sign/); says(st, '3x +', /nothing after/);
st = typed('Find the nth term', '−4n + 23'); right(st, '−4n + 23', '23 − 4n', '-4n+23', '23-4n'); wrong(st, '−4n + 23', '4n + 23', '−4n − 23', '23 − 4', '−4n + 32');
st = typed('Simplify', '4p² + 6p − 1'); right(st, '4p² + 6p − 1', '6p + 4p² − 1', '4p^2 + 6p - 1', '−1 + 6p + 4p²'); wrong(st, '4p² + 6p − 1', '4p + 6p − 1', '10p − 1', '4p³ + 6p − 1'); says(st, '4pp + 6p − 1', /power/); says(st, '4p² + 3p + 3p − 1', /not fully simplified/);
st = typed('Simplify 2a × 3b', '6ab'); right(st, '6ab', '6ba'); says(st, '6 × a × b', /leave out the ×/); says(st, '2a × 3b', /leave out the ×/); wrong(st, '6ab', '5ab', '6a + b', '6a');
st = typed('Simplify a ÷ 3', 'a/3'); right(st, 'a/3'); says(st, 'a ÷ 3', /fraction/); wrong(st, 'a/3', '3/a', '3a', 'a/0');
st = typed('Write a formula for the cost C', 'C = 5h + 25'); right(st, 'C = 5h + 25', 'C=5h+25', 'c = 25 + 5h'); says(st, '5h + 25', /starting with C =/); says(st, 'h = 5C + 25', /start with C =/); wrong(st, 'C = 5h + 25', 'C = 5h − 25', 'C = 25h + 5');
st = typed('Simplify 3x − 2x', 'x'); right(st, 'x', '1x'); wrong(st, 'x', '2x', 'y', 'x²');

// ---- every exam of every Year 7 tile
const TILES = { y7frac: /^y7-exam/, y7alg: /^alg7-exam/, y7seq: /^seq7-exam/, y7est: /^est7-exam/, y7eq: /^eq7-exam/, y7num: /^num7-exam/, y7ang: /^a7-exam/, y7shape: /^s7-exam/, y7mix: /^mix7-exam/ };
const WORDY = /[a-zA-Z]{4,}|[∥∠…()=×]|^[a-z]$/, ASKS_WHICH = /^which\b|which (of|one|statement)/i;
const share = {};
for (const [subj, re] of Object.entries(TILES)) {
  const levels = W.SUBJECTS.find((s) => s.id === subj).levels.filter((l) => re.test(l.id)); ok(levels.length === 6, `${subj}: ${levels.length} exams, not six`);
  let all = 0, ty = 0;
  for (const l of levels) for (let r = 0; r < REPS; r++) for (const p of W.buildMatchFor(subj, l.id)) {
    const s = p.steps[0], A = String(p.answer), where = `${subj} ${l.name}: "${p.given}" → ${A}`; all++;
    if (s.mode === 'type') {
      ty++;
      ok(!s.pieces && !s.distractors && Array.isArray(s.keys) && (s.typed === 'word' ? s.keys.length === 0 && s.names.length >= 5 : s.keys.length >= 12) && (s.keyCols === 3 || s.keyCols === 4), `${where}: cards left behind, or no key pad`);
      ok(s.check(A).correct === true && s.check(A.replace(/−/g, '-')).correct === true, `${where}: its own answer is refused`);
      ok(s.check('').id === 'empty', `${where}: an empty box is marked`);
      const keys = s.keys.map((k) => (typeof k === 'string' ? k : k.tok).trim()).join('');
      if (s.typed === 'word') { ok(s.check(A.toUpperCase()).correct === true && s.check(A.slice(0, -1)).correct === false && !s.check(A.slice(0, -1)).ctx.msg.includes(A) && /spelling/.test(s.check(A.slice(0, -2) + 'x' + A.slice(-1)).ctx.msg), `${where}: capitals or a spelling slip are handled wrongly`);
        const other = s.names.find((n) => n !== A); ok(/Not that shape/.test(s.check(other).ctx.msg), `${where}: another shape is not refused plainly`); }
      else ok([...(s.typed === 'num' ? A.replace(/^[a-z] = /, '') : A).replace(/[\s,°]/g, '').replace(/-/g, '−')].every((ch) => keys.includes(ch)), `${where}: the key pad [${keys}] cannot type it`);
      ok(/type the answer/.test(s.prompt) && !/choose|pick|tap the/i.test(s.prompt), `${where}: the prompt still talks of choosing`);
      ok((s.hint || '').includes(A), `${where}: the hint does not give the answer`);
    } else {
      ok(s.pool && s.pool.length >= 2, `${where}: neither typed nor a choice`);
      ok(!/^−?\d+(\.\d+)?°?$/.test(A), `${where}: a plain number is still a choice`);
      ok(WORDY.test(A) || ASKS_WHICH.test(p.given), `${where}: this could be typed and is still a choice`);
    }
  }
  share[subj] = `${Math.round(100 * ty / all)}%`;
  ok(ty / all >= (subj === 'y7shape' ? 0.75 : subj === 'y7ang' ? 0.6 : 0.8), `${subj}: only ${share[subj]} of exam answers are typed`);
}
console.log('typed share of exam answers: ' + Object.entries(share).map(([k, v]) => `${k} ${v}`).join(', '));
console.log(`${checks} checks, ${fails} failure(s)`);
process.exit(fails ? 1 : 0);
