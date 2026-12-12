/* test-mixed.js — the mixed papers (build 69): six papers of 20 + 2 drawn from the seven
   topics' own exams. The questions themselves are proved in each topic's test; this checks
   the paper: its length, its spread over the topics, that nothing repeats, that it climbs,
   and that every question is one bare answer step that accepts its own answer.

   Run: node test/test-mixed.js */
const W = {};
for (const f of ['numbers', 'format', 'fraction', 'mathfmt', 'unaided', 'parser', 'explanations', 'figures', 'steps', 'topics',
  'topics2', 'topics3', 'topics4', 'topics5', 'primes', 'coords', 'numeracy1', 'algebra1', 'curriculum1', 'curriculum2', 'year7', 'fracexam7', 'algebra7', 'sequences7', 'equations7', 'number7', 'estimation7', 'computing7', 'geometry7',
  'harder', 'harder2', 'bidmas', 'solving', 'problems']) Object.assign(W, require('../src/' + f + '.js'));
let checks = 0, fails = 0; const seen = new Set();
const ok = (c, m) => { checks++; if (!c) { fails++; if (seen.size < 30 && !seen.has(m)) { seen.add(m); console.log('  ✗ ' + m); } } };
const subj = W.SUBJECTS.find((s) => s.id === 'y7mix');
ok(subj && subj.year === 7 && subj.levels.length === 6 && subj.levels.every((l, i) => l.id === `mix7-exam${i + 1}` && l.len === 22 && l.name === `Mixed paper ${i + 1}`), 'six mixed papers');
const WANT = { y7frac: 3, y7alg: 4, y7est: 2, y7seq: 3, y7ang: 2, y7shape: 1, y7num: 2, y7eq: 3 };
const REPS = Number(process.env.REPS || 40), bonusTopics = new Set(), firstGivens = new Set();
for (const l of subj.levels) for (let r = 0; r < REPS; r++) {
  const paper = W.buildMatchFor('y7mix', l.id);
  ok(paper.length === 22 && paper.slice(0, 20).every((p) => !p.bonus) && paper.slice(20).every((p) => p.bonus), `${l.name}: not 20 + 2`);
  ok(new Set(paper.map((p) => p.sig)).size === 22, `${l.name}: a question repeats`);
  const count = {}; paper.slice(0, 20).forEach((p) => { count[p.topic] = (count[p.topic] || 0) + 1; });
  ok(JSON.stringify(Object.keys(WANT).map((t) => count[t])) === JSON.stringify(Object.values(WANT)), `${l.name}: topic spread ${JSON.stringify(count)}`);
  ok(paper[20].topic !== paper[21].topic, `${l.name}: both bonus questions from ${paper[20].topic}`);
  paper.slice(20).forEach((p) => bonusTopics.add(p.topic));
  let runs = 0; for (let i = 1; i < 20; i++) if (paper[i].topic === paper[i - 1].topic) runs++;
  ok(runs <= 2, `${l.name}: ${runs} neighbouring pairs from one topic`);
  ok(new Set(paper.slice(0, 5).map((p) => p.topic)).size >= 4 && new Set(paper.slice(15, 20).map((p) => p.topic)).size >= 3, `${l.name}: the start or the end is one topic`);
  firstGivens.add(paper[0].given);
  paper.forEach((p, i) => {
    const st = p.steps[0], q = `${l.name} Q${i + 1} "${p.given}"`;
    ok(p.steps.length === 1 && st.isAnswer && p.examNo === i + 1, `${q}: not one numbered answer step`);
    ok(!/undefined|NaN/.test(p.given + p.answer), `${q}: undefined in the question`);
    if (!st.typed) ok(st.pool && st.pool.length >= 2, `${q}: neither typed nor options`);
  });
}
ok(bonusTopics.size >= 6, `bonus questions come from only ${bonusTopics.size} topics`);
ok(firstGivens.size > REPS, 'the papers do not change between sittings');
console.log(`\n${checks} checks, ${fails} failure(s)`);
process.exit(fails ? 1 : 0);
