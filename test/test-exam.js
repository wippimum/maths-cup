/* test-exam.js — the exam format (unaided.js examPaper) and the Year 7 fractions work
   that feeds it (fracexam7.js): the worksheet levels, the twenty guided problems and
   the six exam papers.

   What has to hold:
     · an exam is 20 questions + 2 bonus, each ONE step, in the blueprint's order
     · a paper is the same every time it is opened, and the six differ from each other
     · every answer is TRUE: recomputed here with exact fractions from the words of the
       question, never from the steps that teach it
     · the worksheet's own questions give the worksheet's own answers
     · a guided step offers at least three options and exactly one of them is right

   Run: node test/test-exam.js */
const path = '../src/';
const W = {};
for (const f of ['numbers', 'format', 'fraction', 'mathfmt', 'unaided', 'parser', 'explanations', 'figures', 'steps', 'topics',
  'topics2', 'topics3', 'topics4', 'topics5', 'primes', 'coords', 'numeracy1', 'algebra1', 'curriculum1', 'curriculum2', 'year7', 'fracexam7', 'algebra7', 'sequences7', 'equations7', 'number7', 'estimation7', 'computing7', 'geometry7',
  'harder', 'harder2', 'bidmas', 'solving', 'problems']) Object.assign(W, require(path + f + '.js'));
const REPS = Number(process.env.REPS || 150);
const F = W.Fraction;
let checks = 0, fails = 0; const seen = new Set();
const ok = (c, m) => { checks++; if (!c) { fails++; if (!seen.has(m) && seen.size < 30) { seen.add(m); console.log('  ✗ ' + m); } } };

// "2 3/4" · "7/8" · "16" -> an exact Fraction
const Q = (s) => { const t = String(s).trim(); let m;
  if ((m = t.match(/^(\d+) (\d+)\/(\d+)$/))) return new F(+m[1] * +m[3] + +m[2], +m[3]);
  if ((m = t.match(/^(\d+)\/(\d+)$/))) return new F(+m[1], +m[2]);
  return new F(+t, 1); };
const quantities = (s) => (String(s).match(/\d+ \d+\/\d+|\d+\/\d+|\d+/g) || []).map(Q);
const same = (a, b) => a.equals(b);
// the answer string must be FINISHED: lowest terms, never top-heavy
const finished = (s) => { const m = String(s).match(/(\d+)\/(\d+)$/); return !m || (W.gcd(+m[1], +m[2]) === 1 && +m[1] < +m[2]); };

// ---- the truth of a question, from its words alone. Returns null when this suite has no formula for it.
function truthOf(p) {
  const g = p.given, sig = String(p.sig).replace(/^un:/, ''), n = quantities(g.replace(/^Work out\s+/, ''));
  let m;
  if ((m = g.match(/^Work out\s+\((.+?) − (.+?)\) ÷ (.+)$/))) return Q(m[1]).sub(Q(m[2])).div(Q(m[3]));
  if ((m = g.match(/^Work out\s+(.+?) \+ (.+?) − (.+)$/))) return Q(m[1]).add(Q(m[2])).sub(Q(m[3]));
  if ((m = g.match(/^Work out\s+(\d[\d /]*?) ([+−×÷]) (\d[\d /]*?)(\s+\(simplest form\))?$/))) {
    const a = Q(m[1]), b = Q(m[3]);
    return m[2] === '+' ? a.add(b) : m[2] === '−' ? a.sub(b) : m[2] === '×' ? a.mul(b) : a.div(b);
  }
  if (/^wp:tot:/.test(sig)) return n[0].add(n[1]);
  if (/^wp:of:/.test(sig)) return n[1].mul(n[0]);
  if (/^wp:left:|^wp:far:/.test(sig)) return n[0].sub(n[1]);
  if (/^wp:laps:|^wp:rec:|^wp:area:/.test(sig)) return n[0].mul(n[1]);
  if (/^wp:share:|^wp:pcs:/.test(sig)) return n[0].div(n[1]);
  if (/^cy:/.test(sig)) return n[2].sub(n[0]).sub(n[1]);
  if (/^fe:/.test(sig)) return n[0].mul(n[1]).add(n[2]);
  if (/^pe:/.test(sig)) return n[0].add(n[1]).mul(2);
  if (/^la:/.test(sig)) return n[0].sub(n[1].mul(n[2]));
  if (/^st:/.test(sig)) return n[0].add(n[1]).div(n[2]);
  if (/^cp:/.test(sig)) return new F(Math.floor(n[0].div(n[1]).value + 1e-12), 1);
  if (/^ra:/.test(sig)) return new F(1, 1).sub(n[1]).sub(n[2]).mul(n[0]);
  if (/^ch:/.test(sig)) { const t = quantities(g.split('loss earns 0.')[1]); return t[0].sub(t[1]).sub(t[2]).mul(2); }   // games − losses − points, doubled
  if (/^og:/.test(sig)) {                                   // working backwards: the part ÷ the fraction it is
    const fr = (g.match(/\d+\/\d+/g) || []).map(Q), ints = (g.replace(/\d+\/\d+/g, ' ').match(/\d+/g) || []).map(Number);
    if (ints.length !== 1) return null;
    const one = new F(1, 1), P = new F(ints[0], 1);
    if (/^og:(unit|is):/.test(sig)) return P.div(fr[0]);
    if (/^og:left:/.test(sig)) return P.div(one.sub(fr[0]));
    if (/^og:up:/.test(sig)) return P.div(one.add(fr[0]));
    if (/^og:two:/.test(sig)) return P.div(one.sub(fr[0]).sub(fr[1]));
  }
  if (/^rest:/.test(sig)) { const fr = (g.match(/\d+\/\d+/g) || []).map(Q); return new F(1, 1).sub(fr[0]).sub(fr[1]); }
  return null;
}

// ---- a guided question: every step sound, the last one accepts the answer
function guided(p, name) {
  ok(p && p.steps && p.steps.length >= 2, `${name}: not a guided question`);
  ok(finished(p.answer), `${name}: ${p.answer} is not finished ("${p.given}")`);
  const t = truthOf(p);
  ok(t !== null, `${name}: no independent formula for "${p.given}"`);
  if (t) ok(same(Q(p.answer), t), `${name}: "${p.given}" claims ${p.answer}, truth ${t}`);
  p.steps.forEach((st, i) => {
    ok((st.hint || '').length > 3 && (st.why || '').length > 20, `${name}/${st.key}: no hint or why`);
    if (st.pool) {
      ok(st.pool.length >= 3, `${name}/${st.key}: only ${st.pool.length} options`);
      ok(new Set(st.pool.map(String)).size === st.pool.length, `${name}/${st.key}: repeated option in [${st.pool.join(' | ')}]`);
      const right = st.pool.filter((v) => st.check(v).correct).length;
      ok(right === 1, `${name}/${st.key}: ${right} right options in [${st.pool.join(' | ')}]`);
    } else ok(st.pieces && st.pieces.length, `${name}/${st.key}: nothing to answer with`);
    ok(!!st.isAnswer === (i === p.steps.length - 1), `${name}/${st.key}: isAnswer is on the wrong step`);
  });
  const last = p.steps[p.steps.length - 1];
  ok(last.check(last.pool ? String(p.answer) : String(p.answer).replace('/', ' / ')).correct, `${name}: the last step rejects ${p.answer}`);
  ok(/=/.test(last.longWay || ''), `${name}: no worked chain`);
}

// ---- 1. the worksheet's own questions give the worksheet's own answers (worked by hand)
const L4 = ['1 2/5', '3 3/4', '6 1/4', '1 43/87', '3 1/3', '10 2/9', '3 9/22', '15 15/28'];
W.sheet4().forEach((p, i) => { ok(p.answer === L4[i], `sheet Level 4 Q${i + 1}: ${p.answer}, should be ${L4[i]}`); guided(p, `sheet4 Q${i + 1}`); });
const L5 = ['4 5/24', '2', '1 5/12', '3'];
W.sheet5().forEach((p, i) => { ok(p.answer === L5[i], `sheet Level 5 #${i + 1}: ${p.answer}, should be ${L5[i]}`); guided(p, `sheet5 #${i + 1}`); });
// the cancelling step must be there when it saves work: 6 3/7 × 2 5/12 without it is 1305/84
ok(W.sheet4()[7].steps.some((s) => /^Cancel before you multiply/.test(s.prompt)), 'sheet Level 4 Q8 has no cancelling step');

// ---- 2. the generators behind the new levels
for (let i = 0; i < REPS; i++) {
  guided(W.mixedPM(), 'mixedPM'); guided(W.advMulDiv(), 'advMulDiv');
  W._fracPS1.forEach((gen, k) => guided(gen(), `problem ${k + 1}`));
  W._fracPS2.forEach((gen, k) => guided(gen(), `problem ${k + 11}`));
  W._fracPS3.forEach((gen, k) => guided(gen(), `problem ${k + 21}`));
}
for (let i = 0; i < REPS; i++) {
  guided(W.divWhole(), 'divWhole');
  // a reciprocal: the number times its answer is 1, and every step has exactly one right option
  const r = W.recip(), from = Q(r.given.match(/of (.+)\.$/)[1]);
  ok(same(from.mul(Q(r.answer)), new F(1, 1)), `recip: "${r.given}" claims ${r.answer}`);
  r.steps.forEach((st) => ok(st.pool.length >= 3 && st.pool.filter((v) => st.check(v).correct).length === 1 && (st.why || '').length > 20, `recip/${st.key}: options [${st.pool.join(' | ')}]`));
  ok(r.steps[r.steps.length - 1].isAnswer && r.steps[r.steps.length - 1].check(r.answer).correct, 'recip: the last step rejects its answer');
}
ok(W._fracPS1.length + W._fracPS2.length === 20 && W._fracPS3.length === 10, 'there should be twenty guided problems and ten that work backwards');
// the two problem levels walk their ten in order
for (const lvl of ['y7-ps1', 'y7-ps2', 'y7-ps3', 'y7-adv-sheet', 'y7-adv', 'y7-mixpm']) {
  const m = W.buildMatchFor('y7frac', lvl, 10);
  ok(m.length === 10, `${lvl}: a match of ${m.length}`);
  ok(new Set(m.map((p) => p.sig)).size === 10, `${lvl}: a question repeats inside one match`);
}

// ---- 3. the six exams
const subj = W.SUBJECTS.find((s) => s.id === 'y7frac');
const exams = subj.levels.filter((l) => l.exam);
ok(exams.length >= 6, `${exams.length} exams: there should be at least six shadow papers`);
const papers = exams.map((l) => W.buildMatchFor('y7frac', l.id));
const KIND = [/Fill in|Find b/, /lowest terms/, /as an improper fraction/, /as a mixed number$/, /mixed number in its lowest terms/, /Put in order/,
  / [+−] /, / \+ /, / − /, / − /, / [+−] /, / \+ /, / − /, /×|of /, /decimal|fraction in its simplest/, / × /, / ÷ /, / × /, / ÷ /, /\+ .* − |\(/];
papers.forEach((paper, e) => {
  const name = exams[e].name;
  ok(paper.length === 22 && exams[e].len === 22, `${name}: ${paper.length} questions, should be 20 + 2`);
  ok(paper.slice(0, 20).every((p) => !p.bonus) && paper.slice(20).every((p) => p.bonus), `${name}: the bonus questions are not the last two`);
  ok(paper.every((p, i) => p.examNo === i + 1), `${name}: the questions are not numbered 1 to 22`);
  ok(new Set(paper.map((p) => p.given)).size === 22, `${name}: a question repeats`);
  // fresh numbers at every sitting: the second paper is not the first one again
  const again = W.buildMatchFor('y7frac', exams[e].id);
  ok(again.filter((p, i) => p.given === paper[i].given).length <= 4, `${name}: the same paper came back on the second sitting`);
  ok(again.length === 22 && again.every((p, i) => i >= 20 || KIND[i].test(p.given)), `${name}: the second sitting does not follow the blueprint`);
  ok(new Set([Math.random(), Math.random(), Math.random()]).size === 3, `${name}: left Math.random seeded`);
  paper.forEach((p, i) => {
    const q = `${name} Q${i + 1}`, st = p.steps[0];
    ok(p.steps.length === 1 && st.isAnswer, `${q}: ${p.steps.length} steps, an exam question has one`);
    ok(i >= 20 || KIND[i].test(p.given), `${q}: "${p.given}" is not what the blueprint puts there`);
    ok(i < 20 || p.given.length > 60, `${q}: a bonus question should be a word problem`);
    ok(st.check(st.pool ? String(p.answer) : String(p.answer).replace('/', ' / ')).correct, `${q}: rejects its own answer ${p.answer}`);
    if (st.pool) { ok(st.pool.length >= 3, `${q}: a coin toss`); ok(st.pool.filter((v) => st.check(v).correct).length === 1, `${q}: not exactly one right option`); }
    else { const a = String(p.answer).match(/^(\d+) (\d+)\/(\d+)$/); if (a) ok(!st.check(`${+a[1] * +a[3] + +a[2]} / ${a[3]}`).correct, `${q}: accepts the answer left top-heavy`); }
    ok((st.hint || '').includes(String(p.answer)) && (st.longWay || '').length > 3, `${q}: no worked solution behind Hint`);
    const t = truthOf(p);
    if (t) ok(same(Q(p.answer), t), `${q}: "${p.given}" claims ${p.answer}, truth ${t}`);
    ok(i < 6 || i === 14 || i === 13 || t !== null, `${q}: no independent check for "${p.given}"`);
  });
});
// shadow papers: sitting one must not teach the answers to another
for (let a = 0; a < papers.length; a++) for (let b = a + 1; b < papers.length; b++) {
  const shared = papers[a].filter((p) => papers[b].some((q) => q.given === p.given)).length;
  ok(shared <= 4, `${exams[a].name} and ${exams[b].name} share ${shared} questions`);
  const kind = (p) => String(p.sig).replace(/^un:/, '').split(':').slice(0, 2).join(':').replace(/^(cy|fe|pe|la|st|cp|ra|ch):.*/, '$1').replace(/^og:is:.*/, 'og:is').replace(/^og:left:.*/, 'og:left');
  ok(kind(papers[a][20]) !== kind(papers[b][20]) && kind(papers[a][21]) !== kind(papers[b][21]), `${exams[a].name} and ${exams[b].name} have the same kind of bonus problem`);
}
// a seeded paper (for a printed mock) is the same every time, and hands Math.random back
const mock = () => W.examPaper({ seed: 42, main: Array(20).fill(() => W.mixedPM()), bonus: [W._fracPS2[1], W._fracPS2[9]], bare: (p) => W.examFrom(p) }).map((p) => p.given).join('|');
ok(mock() === mock(), 'a seeded paper changed between two builds');
ok(new Set([Math.random(), Math.random(), Math.random()]).size === 3, 'a seeded paper left Math.random seeded');

// ---- 4. the five lessons: ten questions, in the order the lesson climbs, and every old level still reachable
const LESSONS = { 'y7-les1': [/Fill in|Find b/, /Fill in|Find b/, /lowest terms/, /lowest terms/, /lowest terms/, /Put in order/, /Put in order/, /Put in order/, /decimal|as a fraction/, /decimal|as a fraction/],
  'y7-les3': Array(10).fill(/ \+ /), 'y7-les4': Array(10).fill(/ − /), 'y7-les5': [/×|of /, /×|of /, / × /, /reciprocal/, / ÷ /, / × /, / ÷ /, / × /, / ÷ /, / ÷ /] };
for (const [id, kinds] of Object.entries(LESSONS)) for (let r = 0; r < 20; r++) {
  const m = W.buildMatchFor('y7frac', id, 10);
  ok(m.length === 10 && new Set(m.map((p) => p.sig)).size === 10, `${id}: not ten different questions`);
  m.forEach((p, i) => ok(kinds[i].test(p.given), `${id} Q${i + 1}: "${p.given}" is out of place`));
}
const main = subj.levels.filter((l) => !l.drill), drills = subj.levels.filter((l) => l.drill);
ok(main.length <= 15, `the fractions menu shows ${main.length} buttons: the point of the lessons was to keep it short`);
ok(drills.length === 19 && subj.levels.findIndex((l) => l.drill) === main.length, 'the drill levels should all sit together after the main list');

// ---- 5. Year 7 angles on the same format
const ang = W.SUBJECTS.find((s) => s.id === 'y7ang'), angExams = ang.levels.filter((l) => l.exam);
ok(angExams.length >= 6, `${angExams.length} angle exams: there should be six`);
for (const l of angExams) for (let r = 0; r < 10; r++) {
  const paper = W.buildMatchFor('y7ang', l.id);
  ok(paper.length === 22 && paper.slice(20).every((p) => p.bonus) && paper.slice(0, 20).every((p) => !p.bonus), `angles ${l.name}: not 20 + 2`);
  ok(new Set(paper.map((p) => p.sig || p.given)).size === 22, `angles ${l.name}: a question repeats`);
  paper.forEach((p, i) => {
    const q = `angles ${l.name} Q${i + 1}`, st = p.steps[0];
    ok(p.steps.length === 1 && st.isAnswer, `${q}: not a single answer step`);
    ok(st.pool && st.pool.length >= 3 && st.pool.filter((v) => st.check(v).correct).length === 1, `${q}: not exactly one right option out of three or more`);
    ok((st.hint || '').includes(String(p.answer)), `${q}: the hint does not give the answer`);
    ok(i < 2 || !!p.diagram, `${q}: "${p.given}" has lost its diagram`);
    ok(i < 20 || /Find x|Work out x/.test(p.given), `${q}: a bonus question should be a multi-step one`);
  });
}

// the format refuses anything that is not 20 + 2
let threw = false; try { W.examPaper({ seed: 1, main: [], bonus: [] }); } catch (e) { threw = true; }
ok(threw, 'examPaper accepted a paper that is not 20 + 2');

console.log(`\n${checks} checks, ${fails} failure(s)`);
process.exit(fails ? 1 : 0);
